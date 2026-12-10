const JSON_HEADERS = {
  'content-type': 'application/json; charset=utf-8',
  'cache-control': 'no-store, no-cache, must-revalidate, max-age=0',
  'x-content-type-options': 'nosniff'
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });
}

function text(value, max = 500) {
  return String(value ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);
}

function safeHttpsUrl(value) {
  try {
    const url = new URL(String(value ?? ''));
    return url.protocol === 'https:' ? url.toString() : '';
  } catch {
    return '';
  }
}

function slugify(value) {
  const normalized = String(value ?? '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90);
  return normalized || 'anime-tanpa-judul';
}

function cleanTitle(value) {
  let title = text(value, 240);
  title = title.replace(/^\s*\[Animeku\]\s*/i, '');
  title = title.replace(/\.(mp4|mkv|webm|avi)$/i, '');
  title = title.replace(/[._]+/g, ' ');
  title = title.replace(/[\s-]*(?:\(\s*(?:2160p|1080p|720p|480p|360p|4k|uhd)\s*\)|\[\s*(?:2160p|1080p|720p|480p|360p|4k|uhd)\s*\])/gi, ' ');
  title = title.replace(/\s+/g, ' ').trim();
  return title || 'Tanpa Judul';
}

function normalizeSeasonTitle(title) {
  let result = title;
  result = result.replace(/\b(1st|2nd|3rd|\d+th)\s+season\b/gi, (_, ordinal) => {
    const number = ordinal.match(/\d+/)?.[0] || '1';
    return `Season ${number}`;
  });
  result = result.replace(/\bseason\s*0*(\d+)\b/gi, (_, number) => `Season ${Number(number)}`);
  result = result.replace(/\bs\s*0*(\d+)\b/gi, (_, number) => `Season ${Number(number)}`);
  return result.replace(/\s+/g, ' ').trim();
}

function splitSeriesSeason(value) {
  const normalized = normalizeSeasonTitle(value);
  const match = normalized.match(/^(.*?)\s+(?:season|s)\s*0*(\d+)(?:\s+(?:part|cour)\s*0*(\d+))?$/i);
  if (match && match[1].trim()) {
    const number = Number(match[2]) || 1;
    const suffix = match[3] ? ` Part ${Number(match[3])}` : '';
    return {
      title: match[1].trim(),
      seasonLabel: `Season ${number}${suffix}`,
      seasonNumber: number
    };
  }
  return { title: normalized, seasonLabel: 'Season 1', seasonNumber: 1 };
}

function parseVideoTitle(rawTitle) {
  const title = normalizeSeasonTitle(cleanTitle(rawTitle));
  const episodeMatch = title.match(/^(.*?)[\s._-]+(?:episodes?|eps?|ep|e)\.?[\s._-]*0*(\d+(?:\.\d+)?)(?:\s+.*)?$/i);
  let fullSeriesTitle = title;
  let episodeNumber = 0;
  let episodeLabel = 'Video Lengkap';
  if (episodeMatch) {
    fullSeriesTitle = episodeMatch[1].trim();
    episodeNumber = Number(episodeMatch[2]);
    episodeLabel = `Episode ${Number(episodeMatch[2])}`;
  }

  const season = splitSeriesSeason(fullSeriesTitle);
  const seriesTitle = season.title || fullSeriesTitle || title;
  const isMovie = /\b(movie|film|gekijouban|the movie)\b/i.test(seriesTitle) || /\b(movie|film)\b/i.test(title);
  return {
    title: seriesTitle,
    slug: slugify(seriesTitle),
    mediaType: isMovie ? 'movie' : 'tv',
    episodeNumber,
    episodeLabel,
    seasonLabel: isMovie ? 'Movie' : season.seasonLabel,
    seasonNumber: season.seasonNumber
  };
}

function validId(id) {
  return /^[a-zA-Z0-9]{9}$/.test(String(id ?? ''));
}

function cleanQualities(items) {
  if (!Array.isArray(items)) return [];
  const seen = new Set();
  const output = [];
  for (const item of items) {
    const value = text(item?.value, 8);
    const label = text(item?.label, 16);
    const url = safeHttpsUrl(item?.url);
    if (!value || !label || !url || seen.has(value)) continue;
    seen.add(value);
    output.push({ value, label, url });
  }
  return output;
}

function placeholders(rowCount, columnCount) {
  const row = `(${Array(columnCount).fill('?').join(',')})`;
  return Array(rowCount).fill(row).join(',');
}

// Cloudflare D1 allows at most 100 bound parameters in one SQL statement.
// Keep a small margin and batch prepared INSERT statements to reduce round trips.
const D1_SAFE_BOUND_PARAMETERS = 90;
const D1_STATEMENTS_PER_BATCH = 50;

async function existingKeys(db, table, keyColumn, keys) {
  const found = new Set();
  // json_each(?) uses one binding regardless of the number of IDs in the JSON array.
  // Split very large lists to keep the bound JSON payload comfortably below D1 row limits.
  const lookupChunkSize = 5000;
  for (let offset = 0; offset < keys.length; offset += lookupChunkSize) {
    const part = keys.slice(offset, offset + lookupChunkSize);
    if (!part.length) continue;
    const result = await db.prepare(
      `SELECT ${keyColumn} AS item_key FROM ${table} WHERE ${keyColumn} IN (SELECT value FROM json_each(?))`
    ).bind(JSON.stringify(part)).all();
    for (const row of result.results ?? []) found.add(String(row.item_key));
  }
  return found;
}

async function bulkUpsert(db, config, rows) {
  if (!rows.length) return { created: 0, updated: 0 };
  const keys = [...new Set(rows.map(row => String(row[config.keyIndex])))];
  const already = await existingKeys(db, config.table, config.keyColumn, keys);
  const parametersPerRow = config.columns.length;
  const chunkSize = Math.max(1, Math.floor(D1_SAFE_BOUND_PARAMETERS / parametersPerRow));
  const statements = [];

  for (let offset = 0; offset < rows.length; offset += chunkSize) {
    const chunk = rows.slice(offset, offset + chunkSize);
    const sql = `INSERT INTO ${config.table} (${config.columns.join(',')}) VALUES ${placeholders(chunk.length, config.columns.length)} ${config.onConflict}`;
    const values = chunk.flat();
    // Defensive assertion: every prepared statement must stay within D1's bind limit.
    if (values.length > 100) {
      throw new Error(`Internal D1 batching error: ${values.length} bound parameters exceeds the 100-parameter limit.`);
    }
    statements.push(db.prepare(sql).bind(...values));
  }

  // D1 batch commits statements in order. Smaller groups keep each request manageable.
  for (let offset = 0; offset < statements.length; offset += D1_STATEMENTS_PER_BATCH) {
    await db.batch(statements.slice(offset, offset + D1_STATEMENTS_PER_BATCH));
  }

  let updated = 0;
  for (const key of keys) if (already.has(key)) updated++;
  return { created: keys.length - updated, updated };
}

function normalizeComparable(value) {
  return String(value ?? '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\b(season|tv|uncensored|sub)\b/g, ' ')
    .replace(/\s+/g, ' ').trim();
}

function matchScore(query, candidateValues) {
  const q = normalizeComparable(query);
  if (!q) return 0;
  let best = 0;
  for (const candidateValue of candidateValues) {
    const candidate = normalizeComparable(candidateValue);
    if (!candidate) continue;
    if (candidate === q) return 1;
    if (candidate.includes(q) || q.includes(candidate)) best = Math.max(best, 0.82);
    const qWords = new Set(q.split(' ').filter(word => word.length > 1));
    const cWords = new Set(candidate.split(' ').filter(word => word.length > 1));
    if (qWords.size && cWords.size) {
      let same = 0;
      for (const word of qWords) if (cWords.has(word)) same++;
      best = Math.max(best, same / Math.max(qWords.size, cWords.size));
    }
  }
  return best;
}

function cleanDescription(value, max = 6000) {
  return text(String(value ?? '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' '), max);
}

function aniListTrailerUrl(trailer) {
  const id = text(trailer?.id, 120);
  const site = text(trailer?.site, 40).toLowerCase();
  if (!id) return '';
  if (site === 'youtube') return `https://www.youtube.com/watch?v=${encodeURIComponent(id)}`;
  if (site === 'dailymotion') return `https://www.dailymotion.com/video/${encodeURIComponent(id)}`;
  return '';
}

async function fetchMalMetadata(title) {
  const url = `https://api.jikan.moe/v4/anime?q=${encodeURIComponent(title)}&limit=8&sfw=true`;
  const response = await fetch(url, {
    headers: { accept: 'application/json', 'user-agent': 'AnimeStream-AutoSite/1.3' },
    signal: AbortSignal.timeout(12000)
  });
  if (!response.ok) throw new Error(`MAL/Jikan metadata HTTP ${response.status}`);
  const payload = await response.json();
  const candidates = Array.isArray(payload.data) ? payload.data : [];
  let selected = null;
  let score = 0;
  for (const item of candidates) {
    const current = matchScore(title, [item.title, item.title_english, item.title_japanese, ...(item.title_synonyms ?? [])]);
    if (current > score) { selected = item; score = current; }
  }
  if (!selected || score < 0.40) return null;
  const image = selected.images?.webp ?? selected.images?.jpg ?? {};
  const trailerUrl = safeHttpsUrl(selected.trailer?.url || (selected.trailer?.youtube_id ? `https://www.youtube.com/watch?v=${selected.trailer.youtube_id}` : ''));
  return {
    source: 'MAL',
    id: String(selected.mal_id ?? ''),
    mediaType: String(selected.type ?? '').toLowerCase() === 'movie' ? 'movie' : 'tv',
    synopsis: cleanDescription(selected.synopsis, 6000),
    poster: safeHttpsUrl(image.large_image_url || image.image_url),
    cover: safeHttpsUrl(image.large_image_url || image.image_url),
    trailerUrl,
    score: Number.isFinite(Number(selected.score)) && Number(selected.score) > 0 ? Number(selected.score) : null,
    status: text(selected.status, 60),
    year: Number(selected.year || selected.aired?.prop?.from?.year) || null,
    season: text(selected.season, 30),
    genres: Array.isArray(selected.genres) ? selected.genres.map(item => text(item.name, 40)).filter(Boolean) : []
  };
}

async function fetchAniListMetadata(title) {
  const query = `query ($search: String!) { Page(perPage: 8) { media(search: $search, type: ANIME, isAdult: false) { id idMal title { romaji english native } synonyms coverImage { extraLarge large } bannerImage trailer { id site } description(asHtml: false) averageScore status seasonYear season genres format } } }`;
  const response = await fetch('https://graphql.anilist.co', {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({ query, variables: { search: title } }),
    signal: AbortSignal.timeout(12000)
  });
  if (!response.ok) throw new Error(`AniList metadata HTTP ${response.status}`);
  const payload = await response.json();
  if (payload?.errors?.length) throw new Error(text(payload.errors[0]?.message || 'AniList GraphQL error', 300));
  const candidates = payload?.data?.Page?.media ?? [];
  let item = null;
  let score = 0;
  for (const candidate of candidates) {
    const current = matchScore(title, [candidate.title?.romaji, candidate.title?.english, candidate.title?.native, ...(candidate.synonyms ?? [])]);
    if (current > score) { item = candidate; score = current; }
  }
  if (!item || score < 0.40) return null;
  const poster = safeHttpsUrl(item.coverImage?.extraLarge || item.coverImage?.large);
  const banner = safeHttpsUrl(item.bannerImage || poster);
  return {
    source: 'AniList',
    id: String(item.id ?? ''),
    malId: String(item.idMal ?? ''),
    mediaType: String(item.format ?? '').toUpperCase() === 'MOVIE' ? 'movie' : 'tv',
    synopsis: cleanDescription(item.description, 6000),
    poster,
    banner: safeHttpsUrl(item.bannerImage),
    cover: banner || poster,
    trailerUrl: aniListTrailerUrl(item.trailer),
    score: Number.isFinite(Number(item.averageScore)) && Number(item.averageScore) > 0 ? Number(item.averageScore) / 10 : null,
    status: text(item.status, 60),
    year: Number(item.seasonYear) || null,
    season: text(item.season, 30),
    genres: Array.isArray(item.genres) ? item.genres.map(value => text(value, 40)).filter(Boolean) : []
  };
}

function combineMetadata(mal, aniList, priority = 'mal_first') {
  const sources = priority === 'anilist_first' ? [aniList, mal] : [mal, aniList];
  const available = sources.filter(Boolean);
  if (!available.length) return null;
  const first = available[0];
  const second = available[1] || {};
  const take = key => first[key] !== null && first[key] !== undefined && first[key] !== '' ? first[key] : (second[key] ?? '');
  const genres = [...new Set([...(first.genres || []), ...(second.genres || [])])];
  return {
    source: available.map(item => item.source).join(' + '),
    id: take('id'),
    malId: mal?.source === 'MAL' ? mal.id : (mal?.id || aniList?.malId || ''),
    aniListId: aniList?.id || '',
    mediaType: take('mediaType') || 'tv',
    synopsis: take('synopsis'),
    poster: take('poster'),
    cover: (aniList?.banner || '') || take('cover') || take('poster'),
    trailerUrl: take('trailerUrl'),
    score: take('score'),
    status: take('status'),
    year: take('year'),
    season: take('season'),
    genres
  };
}

async function lookupCombinedMetadata(title, priority = 'mal_first', useMal = true, useAniList = true) {
  let mal = null;
  let aniList = null;
  const order = priority === 'anilist_first' ? ['AniList', 'MAL'] : ['MAL', 'AniList'];
  for (const provider of order) {
    if (provider === 'MAL' && !useMal) continue;
    if (provider === 'AniList' && !useAniList) continue;
    try {
      if (provider === 'MAL') mal = await fetchMalMetadata(title);
      else aniList = await fetchAniListMetadata(title);
    } catch (error) {
      console.warn(`[AnimeStream] ${provider} metadata lookup failed:`, error?.message ?? error);
    }
  }
  return combineMetadata(mal, aniList, priority);
}

async function appSetting(db, key, fallback = '') {
  const row = await db.prepare('SELECT setting_value FROM app_settings WHERE setting_key = ?').bind(key).first();
  return row?.setting_value ?? fallback;
}

async function enrichPendingMetadata(env, maxItems = 10, priority = 'mal_first', onlySlug = '') {
  const pendingQuery = onlySlug
    ? `SELECT slug, title FROM anime WHERE slug = ? AND metadata_status = 'pending' AND manual_metadata = 0 LIMIT 1`
    : `SELECT slug, title FROM anime WHERE metadata_status = 'pending' AND manual_metadata = 0 ORDER BY created_at ASC LIMIT ?`;
  const pending = onlySlug
    ? await env.DB.prepare(pendingQuery).bind(onlySlug).all()
    : await env.DB.prepare(pendingQuery).bind(maxItems).all();
  let updated = 0;
  const useMal = (await appSetting(env.DB, 'use_mal', '1')) !== '0';
  const useAniList = (await appSetting(env.DB, 'use_anilist', '1')) !== '0';
  for (const [index, item] of (pending.results ?? []).entries()) {
    if (index > 0) await new Promise(resolve => setTimeout(resolve, 900));
    const metadata = await lookupCombinedMetadata(item.title, priority, useMal, useAniList);
    if (metadata) {
      const status = metadata.poster ? 'done' : 'partial';
      await env.DB.prepare(`UPDATE anime SET synopsis = CASE WHEN ? != '' THEN ? ELSE synopsis END,
        poster_url = CASE WHEN ? != '' THEN ? ELSE poster_url END,
        cover_url = CASE WHEN ? != '' THEN ? ELSE cover_url END,
        trailer_url = CASE WHEN ? != '' THEN ? ELSE trailer_url END,
        score = COALESCE(?, score), status = CASE WHEN ? != '' THEN ? ELSE status END,
        year = COALESCE(?, year), season = CASE WHEN ? != '' THEN ? ELSE season END,
        genres_json = CASE WHEN ? != '[]' THEN ? ELSE genres_json END,
        metadata_source = ?, metadata_id = ?, mal_id = ?, anilist_id = ?,
        media_type = CASE WHEN ? = 'movie' THEN 'movie' ELSE media_type END,
        metadata_status = ?, metadata_error = '', updated_at = CURRENT_TIMESTAMP
        WHERE slug = ? AND manual_metadata = 0`)
        .bind(metadata.synopsis || '', metadata.synopsis || '', metadata.poster || '', metadata.poster || '',
          metadata.cover || '', metadata.cover || '', metadata.trailerUrl || '', metadata.trailerUrl || '',
          metadata.score, metadata.status || '', metadata.status || '', metadata.year,
          metadata.season || '', metadata.season || '', JSON.stringify(metadata.genres || []), JSON.stringify(metadata.genres || []),
          metadata.source, metadata.id || '', metadata.malId || '', metadata.aniListId || '', metadata.mediaType || 'tv', status, item.slug).run();
      updated++;
    } else {
      await env.DB.prepare(`UPDATE anime SET metadata_status = 'not_found', metadata_error = 'Tidak ditemukan pada MAL/Jikan maupun AniList.' WHERE slug = ? AND manual_metadata = 0`).bind(item.slug).run();
    }
  }
  return updated;
}

async function consolidateSeasonRows(db, canonicalSlugs) {
  if (!canonicalSlugs.size) return 0;
  const existing = await db.prepare('SELECT slug, title FROM anime').all();
  let merged = 0;
  for (const row of existing.results ?? []) {
    const parsed = parseVideoTitle(row.title);
    if (parsed.slug === row.slug || !canonicalSlugs.has(parsed.slug)) continue;
    await db.batch([
      db.prepare('UPDATE episodes SET anime_slug = ?, season_label = ? WHERE anime_slug = ?')
        .bind(parsed.slug, parsed.seasonLabel, row.slug),
      db.prepare('DELETE FROM anime WHERE slug = ?').bind(row.slug)
    ]);
    merged++;
  }
  return merged;
}

async function runSync(env) {
  const endpoint = safeHttpsUrl(env.R2_SYNC_API_URL);
  const apiKey = String(env.R2_SYNC_API_KEY ?? '').trim();
  if (!endpoint) throw new Error('R2_SYNC_API_URL belum diatur sebagai URL HTTPS endpoint WordPress Sync.');
  if (!apiKey) throw new Error('Secret R2_SYNC_API_KEY belum diatur.');

  const runInsert = await env.DB.prepare(`INSERT INTO sync_runs (status) VALUES ('running')`).run();
  const runId = runInsert.meta?.last_row_id;
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { authorization: `Bearer ${apiKey}`, accept: 'application/json' },
      signal: AbortSignal.timeout(25000)
    });
    const payload = await response.json().catch(() => null);
    if (!response.ok || payload?.success !== true || !payload?.data) {
      const message = text(payload?.error || payload?.message || `API R2 mengembalikan HTTP ${response.status}`, 1000);
      throw new Error(message);
    }

    const rawVideos = Array.isArray(payload.data.videos) ? payload.data.videos : [];
    const rawBatches = Array.isArray(payload.data.batches) ? payload.data.batches : [];
    const animeMap = new Map();
    const videoMap = new Map();
    for (const raw of rawVideos) {
      const id = String(raw?.id ?? '');
      const title = cleanTitle(raw?.title);
      const embedUrl = safeHttpsUrl(raw?.embed_url);
      const downloadUrl = safeHttpsUrl(raw?.download_url);
      if (!validId(id) || title === 'Tanpa Judul' || !embedUrl) continue;
      const parsed = parseVideoTitle(title);
      const animeRecord = {
        slug: parsed.slug,
        title: parsed.title,
        media_type: parsed.mediaType
      };
      animeMap.set(parsed.slug, animeRecord);
      videoMap.set(id, {
        r2_id: id,
        anime_slug: parsed.slug,
        title: parsed.episodeLabel,
        episode_number: parsed.episodeNumber,
        episode_label: parsed.episodeLabel,
        season_label: parsed.seasonLabel,
        embed_url: embedUrl,
        download_url: downloadUrl,
        qualities_json: JSON.stringify(cleanQualities(raw?.qualities))
      });
    }

    const batchMap = new Map();
    for (const raw of rawBatches) {
      const id = String(raw?.id ?? '');
      const title = cleanTitle(raw?.title);
      if (!validId(id) || title === 'Tanpa Judul') continue;
      batchMap.set(id, {
        r2_id: id,
        title,
        download_url: safeHttpsUrl(raw?.download_url),
        qualities_json: JSON.stringify(cleanQualities(raw?.qualities))
      });
    }

    const animeRows = [...animeMap.values()].map(item => [item.slug, item.title, item.media_type]);
    const animeResult = await bulkUpsert(env.DB, {
      table: 'anime', keyColumn: 'slug', keyIndex: 0,
      columns: ['slug', 'title', 'media_type'],
      onConflict: `ON CONFLICT(slug) DO UPDATE SET title = excluded.title, media_type = excluded.media_type,
        metadata_status = CASE WHEN anime.title != excluded.title THEN 'pending' ELSE anime.metadata_status END,
        updated_at = CASE WHEN anime.title != excluded.title OR anime.media_type != excluded.media_type THEN CURRENT_TIMESTAMP ELSE anime.updated_at END`
    }, animeRows);

    await consolidateSeasonRows(env.DB, new Set(animeMap.keys()));

    const episodeRows = [...videoMap.values()].map(item => [item.r2_id, item.anime_slug, item.title, item.episode_number, item.episode_label, item.season_label, item.embed_url, item.download_url, item.qualities_json]);
    const episodeResult = await bulkUpsert(env.DB, {
      table: 'episodes', keyColumn: 'r2_id', keyIndex: 0,
      columns: ['r2_id', 'anime_slug', 'title', 'episode_number', 'episode_label', 'season_label', 'embed_url', 'download_url', 'qualities_json'],
      onConflict: `ON CONFLICT(r2_id) DO UPDATE SET anime_slug = excluded.anime_slug, title = excluded.title,
        episode_number = excluded.episode_number, episode_label = excluded.episode_label, season_label = excluded.season_label,
        embed_url = excluded.embed_url, download_url = excluded.download_url, qualities_json = excluded.qualities_json,
        updated_at = CASE WHEN episodes.anime_slug != excluded.anime_slug OR episodes.title != excluded.title
          OR episodes.episode_number != excluded.episode_number OR episodes.season_label != excluded.season_label
          OR episodes.embed_url != excluded.embed_url OR episodes.download_url != excluded.download_url
          OR episodes.qualities_json != excluded.qualities_json
          THEN CURRENT_TIMESTAMP ELSE episodes.updated_at END`
    }, episodeRows);

    const batchRows = [...batchMap.values()].map(item => [item.r2_id, item.title, item.download_url, item.qualities_json]);
    const batchResult = await bulkUpsert(env.DB, {
      table: 'batches', keyColumn: 'r2_id', keyIndex: 0,
      columns: ['r2_id', 'title', 'download_url', 'qualities_json'],
      onConflict: `ON CONFLICT(r2_id) DO UPDATE SET title = excluded.title, download_url = excluded.download_url,
        qualities_json = excluded.qualities_json,
        updated_at = CASE WHEN batches.title != excluded.title OR batches.download_url != excluded.download_url
          OR batches.qualities_json != excluded.qualities_json THEN CURRENT_TIMESTAMP ELSE batches.updated_at END`
    }, batchRows);

    const metadataPerSync = Math.min(20, Math.max(1, Number(await appSetting(env.DB, 'metadata_per_sync', env.METADATA_PER_SYNC || '10')) || 10));
    const metadataPriority = await appSetting(env.DB, 'metadata_priority', 'mal_first');
    const metadataUpdated = await enrichPendingMetadata(env, metadataPerSync, metadataPriority);
    await env.DB.prepare(`UPDATE sync_runs SET finished_at = CURRENT_TIMESTAMP, status = 'success', videos_total = ?, batches_total = ?,
      anime_created = ?, episodes_created = ?, episodes_updated = ?, batches_created = ?, batches_updated = ?, metadata_updated = ? WHERE id = ?`)
      .bind(videoMap.size, batchMap.size, animeResult.created, episodeResult.created, episodeResult.updated, batchResult.created, batchResult.updated, metadataUpdated, runId).run();

    return {
      success: true,
      run_id: runId,
      videos_total: videoMap.size,
      batches_total: batchMap.size,
      anime_created: animeResult.created,
      episodes_created: episodeResult.created,
      episodes_updated: episodeResult.updated,
      batches_created: batchResult.created,
      batches_updated: batchResult.updated,
      metadata_updated: metadataUpdated,
      source_generated_at: text(payload.data.generated_at, 80),
      source_app_version: text(payload.data.app_version, 30)
    };
  } catch (error) {
    const message = text(error?.message ?? error, 1000);
    await env.DB.prepare(`UPDATE sync_runs SET finished_at = CURRENT_TIMESTAMP, status = 'error', error_message = ? WHERE id = ?`)
      .bind(message, runId).run().catch(() => {});
    throw error;
  }
}

function parseGenres(value) {
  try {
    const parsed = JSON.parse(value || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function mapAnime(row) {
  return {
    slug: row.slug,
    title: row.title,
    media_type: row.media_type,
    synopsis: row.synopsis || '',
    poster_url: row.poster_url || '',
    cover_url: row.cover_url || '',
    score: row.score === null ? null : Number(row.score),
    status: row.status || '',
    year: row.year ? Number(row.year) : null,
    season: row.season || '',
    genres: parseGenres(row.genres_json),
    metadata_source: row.metadata_source || '',
    metadata_status: row.metadata_status || 'pending',
    metadata_error: row.metadata_error || '',
    mal_id: row.mal_id || '',
    anilist_id: row.anilist_id || '',
    trailer_url: row.trailer_url || '',
    manual_metadata: Number(row.manual_metadata || 0) === 1,
    episode_count: Number(row.episode_count || 0),
    latest_episode: row.latest_episode || ''
  };
}

function mapEpisode(row) {
  let qualities = [];
  try { qualities = JSON.parse(row.qualities_json || '[]'); } catch { qualities = []; }
  return {
    id: row.r2_id,
    title: row.title,
    number: Number(row.episode_number || 0),
    label: row.episode_label || row.title,
    season_label: row.season_label || 'Season 1',
    embed_url: row.embed_url,
    download_url: row.download_url || '',
    qualities: Array.isArray(qualities) ? qualities : [],
    anime_slug: row.anime_slug,
    anime_title: row.anime_title || '',
    poster_url: row.poster_url || '',
    created_at: row.created_at || '',
    updated_at: row.updated_at || ''
  };
}

async function adminAuthorized(request, env) {
  const expected = String(env.ADMIN_TOKEN ?? '');
  if (!expected) return false;
  const auth = request.headers.get('authorization') || '';
  const supplied = auth.toLowerCase().startsWith('bearer ') ? auth.slice(7).trim() : (request.headers.get('x-animestream-admin') || '');
  if (!supplied || supplied.length !== expected.length) return false;
  let difference = 0;
  for (let i = 0; i < expected.length; i++) difference |= supplied.charCodeAt(i) ^ expected.charCodeAt(i);
  return difference === 0;
}

async function requireAdmin(request, env) {
  if (!await adminAuthorized(request, env)) return json({ success: false, error: 'Token admin tidak valid.' }, 401);
  return null;
}

async function handleApi(request, env) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, '') || '/';
  const method = request.method.toUpperCase();

  // Proxy metadata artwork from the known MAL/Jikan and AniList CDNs.
  // This avoids browser hotlink/referrer issues without creating an open proxy.
  if (path === '/api/image' && method === 'GET') {
    const target = safeHttpsUrl(url.searchParams.get('url'));
    if (!target) return new Response('Invalid image URL', { status: 400 });
    let targetUrl;
    try { targetUrl = new URL(target); } catch { return new Response('Invalid image URL', { status: 400 }); }
    const hostAllowed = targetUrl.hostname === 'cdn.myanimelist.net' || /^s[1-4]\.anilist\.co$/i.test(targetUrl.hostname);
    if (!hostAllowed) return new Response('Image host not allowed', { status: 403 });
    try {
      const upstream = await fetch(targetUrl.toString(), {
        headers: { accept: 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8' },
        signal: AbortSignal.timeout(10000)
      });
      if (!upstream.ok) return new Response('Image provider unavailable', { status: upstream.status === 404 ? 404 : 502 });
      const contentType = upstream.headers.get('content-type') || '';
      if (!/^image\/(?:jpeg|png|webp|gif|avif|svg\+xml)(?:\s*;|$)/i.test(contentType)) {
        return new Response('Provider did not return an image', { status: 415 });
      }
      const length = Number(upstream.headers.get('content-length') || 0);
      if (length > 6 * 1024 * 1024) return new Response('Image is too large', { status: 413 });
      return new Response(upstream.body, {
        headers: {
          'content-type': contentType,
          'cache-control': 'public, max-age=86400, s-maxage=604800',
          'x-content-type-options': 'nosniff',
          'access-control-allow-origin': '*'
        }
      });
    } catch (error) {
      return new Response(text(error?.message || 'Image fetch failed', 200), { status: 502 });
    }
  }

  if (path === '/api/health' && method === 'GET') {
    try {
      const [anime, episodes, batches] = await Promise.all([
        env.DB.prepare('SELECT COUNT(*) AS n FROM anime').first(),
        env.DB.prepare('SELECT COUNT(*) AS n FROM episodes').first(),
        env.DB.prepare('SELECT COUNT(*) AS n FROM batches').first()
      ]);
      return json({ success: true, database: 'connected', counts: { anime: anime.n, episodes: episodes.n, batches: batches.n } });
    } catch (error) {
      return json({ success: false, database: 'error', error: text(error?.message, 300) }, 503);
    }
  }

  if (path === '/api/home' && method === 'GET') {
    const latest = await env.DB.prepare(`SELECT e.*, a.title AS anime_title, a.slug AS anime_slug, a.poster_url
      FROM episodes e JOIN anime a ON a.slug = e.anime_slug
      ORDER BY e.updated_at DESC, e.created_at DESC LIMIT 20`).all();
    const hot = await env.DB.prepare(`SELECT a.*, COUNT(e.r2_id) AS episode_count, MAX(e.updated_at) AS latest_episode
      FROM anime a LEFT JOIN episodes e ON e.anime_slug = a.slug
      WHERE a.media_type = 'tv' GROUP BY a.slug
      HAVING COUNT(e.r2_id) > 0 ORDER BY COALESCE(a.score, 0) DESC, episode_count DESC, latest_episode DESC LIMIT 10`).all();
    const movies = await env.DB.prepare(`SELECT a.*, COUNT(e.r2_id) AS episode_count, MAX(e.updated_at) AS latest_episode
      FROM anime a LEFT JOIN episodes e ON e.anime_slug = a.slug
      WHERE a.media_type = 'movie' GROUP BY a.slug HAVING COUNT(e.r2_id) > 0 ORDER BY latest_episode DESC LIMIT 8`).all();
    const genres = await env.DB.prepare(`SELECT genres_json FROM anime WHERE genres_json != '[]' LIMIT 200`).all();
    const genreSet = new Set();
    for (const row of genres.results ?? []) for (const genre of parseGenres(row.genres_json)) genreSet.add(genre);
    const siteName = await appSetting(env.DB, 'site_name', env.SITE_NAME || 'AnimeStream');
    return json({ success: true, site_name: siteName, latest: (latest.results ?? []).map(mapEpisode), hot: (hot.results ?? []).map(mapAnime), movies: (movies.results ?? []).map(mapAnime), genres: [...genreSet].sort() });
  }

  if (path === '/api/anime' && method === 'GET') {
    const query = text(url.searchParams.get('q'), 100);
    const type = text(url.searchParams.get('type'), 12);
    const genre = text(url.searchParams.get('genre'), 60);
    const status = text(url.searchParams.get('status'), 60);
    const season = text(url.searchParams.get('season'), 30);
    const limit = Math.min(60, Math.max(1, Number(url.searchParams.get('limit') || 40)));
    const offset = Math.max(0, Number(url.searchParams.get('offset') || 0));
    const where = [];
    const args = [];
    if (query) { where.push('a.title LIKE ?'); args.push(`%${query}%`); }
    if (type === 'tv' || type === 'movie') { where.push('a.media_type = ?'); args.push(type); }
    if (genre) { where.push('a.genres_json LIKE ?'); args.push(`%${genre}%`); }
    if (status === 'Currently Airing') { where.push("(a.status LIKE ? OR a.status LIKE '%RELEASING%')"); args.push('%Currently Airing%'); }
    else if (status === 'Finished Airing') { where.push("(a.status LIKE ? OR a.status LIKE '%FINISHED%')"); args.push('%Finished Airing%'); }
    else if (status) { where.push('a.status LIKE ?'); args.push(`%${status}%`); }
    if (season) { where.push('a.season LIKE ?'); args.push(`%${season}%`); }
    const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const rows = await env.DB.prepare(`SELECT a.*, COUNT(e.r2_id) AS episode_count, MAX(e.updated_at) AS latest_episode
      FROM anime a LEFT JOIN episodes e ON e.anime_slug = a.slug ${clause}
      GROUP BY a.slug HAVING COUNT(e.r2_id) > 0 ORDER BY COALESCE(MAX(e.updated_at), a.updated_at) DESC LIMIT ? OFFSET ?`)
      .bind(...args, limit, offset).all();
    const countClause = where.length ? `WHERE ${where.join(' AND ')} AND EXISTS (SELECT 1 FROM episodes e WHERE e.anime_slug = a.slug)` : `WHERE EXISTS (SELECT 1 FROM episodes e WHERE e.anime_slug = a.slug)`;
    const count = await env.DB.prepare(`SELECT COUNT(*) AS n FROM anime a ${countClause}`).bind(...args).first();
    return json({ success: true, items: (rows.results ?? []).map(mapAnime), total: Number(count?.n || 0), limit, offset });
  }

  if (path.startsWith('/api/anime/') && method === 'GET') {
    const slug = decodeURIComponent(path.slice('/api/anime/'.length));
    const anime = await env.DB.prepare(`SELECT a.*, COUNT(e.r2_id) AS episode_count, MAX(e.updated_at) AS latest_episode
      FROM anime a LEFT JOIN episodes e ON e.anime_slug = a.slug WHERE a.slug = ? GROUP BY a.slug HAVING COUNT(e.r2_id) > 0`).bind(slug).first();
    if (!anime) return json({ success: false, error: 'Anime tidak ditemukan.' }, 404);
    const episodes = await env.DB.prepare(`SELECT * FROM episodes WHERE anime_slug = ? ORDER BY episode_number DESC, created_at DESC`).bind(slug).all();
    const mappedEpisodes = (episodes.results ?? []).map(mapEpisode);
    const seasons = [...new Set(mappedEpisodes.map(item => item.season_label || 'Season 1'))];
    return json({ success: true, anime: mapAnime(anime), seasons, episodes: mappedEpisodes });
  }

  if (path.startsWith('/api/watch/') && method === 'GET') {
    const id = decodeURIComponent(path.slice('/api/watch/'.length));
    const row = await env.DB.prepare(`SELECT e.*, a.title AS anime_title FROM episodes e JOIN anime a ON a.slug = e.anime_slug WHERE e.r2_id = ?`).bind(id).first();
    if (!row) return json({ success: false, error: 'Episode tidak ditemukan.' }, 404);
    return json({ success: true, episode: mapEpisode(row) });
  }

  if (path === '/api/batches' && method === 'GET') {
    const rows = await env.DB.prepare('SELECT * FROM batches ORDER BY created_at DESC LIMIT 100').all();
    return json({ success: true, items: (rows.results ?? []).map(row => ({ id: row.r2_id, title: row.title, download_url: row.download_url, qualities: parseGenres(row.qualities_json) })) });
  }

  if (path.startsWith('/api/batch/') && method === 'GET') {
    const id = decodeURIComponent(path.slice('/api/batch/'.length));
    const row = await env.DB.prepare('SELECT * FROM batches WHERE r2_id = ?').bind(id).first();
    if (!row) return json({ success: false, error: 'Batch tidak ditemukan.' }, 404);
    return json({ success: true, item: { id: row.r2_id, title: row.title, download_url: row.download_url, qualities: parseGenres(row.qualities_json) } });
  }

  if (path === '/api/admin/status' && method === 'GET') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    const [anime, episodes, batches, last] = await Promise.all([
      env.DB.prepare('SELECT COUNT(*) AS n FROM anime').first(),
      env.DB.prepare('SELECT COUNT(*) AS n FROM episodes').first(),
      env.DB.prepare('SELECT COUNT(*) AS n FROM batches').first(),
      env.DB.prepare('SELECT * FROM sync_runs ORDER BY id DESC LIMIT 1').first()
    ]);
    return json({ success: true, counts: { anime: Number(anime.n), episodes: Number(episodes.n), batches: Number(batches.n) }, last_sync: last || null });
  }

  if (path === '/api/admin/settings' && method === 'GET') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    const rows = await env.DB.prepare('SELECT setting_key, setting_value FROM app_settings').all();
    const settings = Object.fromEntries((rows.results ?? []).map(row => [row.setting_key, row.setting_value]));
    return json({ success: true, settings: {
      site_name: settings.site_name || 'AnimeStream',
      auto_sync_enabled: settings.auto_sync_enabled !== '0',
      metadata_priority: settings.metadata_priority || 'mal_first',
      metadata_per_sync: Math.min(20, Math.max(1, Number(settings.metadata_per_sync || env.METADATA_PER_SYNC || 10))),
      use_mal: settings.use_mal !== '0',
      use_anilist: settings.use_anilist !== '0'
    }});
  }

  if (path === '/api/admin/settings' && method === 'POST') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    const body = await request.json().catch(() => ({}));
    const priority = body.metadata_priority === 'anilist_first' ? 'anilist_first' : 'mal_first';
    const perSync = Math.min(20, Math.max(1, Number(body.metadata_per_sync || 10)));
    const settings = {
      site_name: text(body.site_name || 'AnimeStream', 80) || 'AnimeStream',
      auto_sync_enabled: body.auto_sync_enabled === false ? '0' : '1',
      metadata_priority: priority,
      metadata_per_sync: String(perSync),
      use_mal: body.use_mal === false ? '0' : '1',
      use_anilist: body.use_anilist === false ? '0' : '1'
    };
    if (settings.use_mal === '0' && settings.use_anilist === '0') return json({ success: false, error: 'Aktifkan minimal satu sumber metadata.' }, 400);
    const statements = Object.entries(settings).map(([key, value]) => env.DB.prepare(`INSERT INTO app_settings (setting_key, setting_value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP) ON CONFLICT(setting_key) DO UPDATE SET setting_value = excluded.setting_value, updated_at = CURRENT_TIMESTAMP`).bind(key, value));
    await env.DB.batch(statements);
    return json({ success: true, message: 'Pengaturan berhasil disimpan.', settings });
  }

  if (path === '/api/admin/series' && method === 'GET') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    const q = text(url.searchParams.get('q'), 100);
    const limit = Math.min(100, Math.max(1, Number(url.searchParams.get('limit') || 50)));
    const where = q ? 'WHERE a.title LIKE ?' : '';
    const args = q ? [`%${q}%`, limit] : [limit];
    const rows = await env.DB.prepare(`SELECT a.*, COUNT(e.r2_id) AS episode_count FROM anime a LEFT JOIN episodes e ON e.anime_slug = a.slug ${where} GROUP BY a.slug ORDER BY a.title COLLATE NOCASE LIMIT ?`).bind(...args).all();
    return json({ success: true, items: (rows.results ?? []).map(mapAnime) });
  }

  if (path === '/api/admin/logs' && method === 'GET') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    const rows = await env.DB.prepare('SELECT * FROM sync_runs ORDER BY id DESC LIMIT 30').all();
    return json({ success: true, items: rows.results ?? [] });
  }

  if (path.startsWith('/api/admin/series/') && method === 'PATCH') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    const slug = decodeURIComponent(path.slice('/api/admin/series/'.length));
    const body = await request.json().catch(() => ({}));
    const title = text(body.title, 240);
    const posterUrl = safeHttpsUrl(body.poster_url);
    const coverUrl = safeHttpsUrl(body.cover_url);
    const trailerUrl = safeHttpsUrl(body.trailer_url);
    const synopsis = cleanDescription(body.synopsis, 6000);
    const score = body.score === '' || body.score === null || body.score === undefined ? null : Math.min(10, Math.max(0, Number(body.score)));
    const year = body.year === '' || body.year === null || body.year === undefined ? null : Math.min(2100, Math.max(1900, Number(body.year)));
    const genres = String(body.genres || '').split(',').map(value => text(value, 40)).filter(Boolean).slice(0, 30);
    const exists = await env.DB.prepare('SELECT slug FROM anime WHERE slug = ?').bind(slug).first();
    if (!exists) return json({ success: false, error: 'Series tidak ditemukan.' }, 404);
    await env.DB.prepare(`UPDATE anime SET title = CASE WHEN ? != '' THEN ? ELSE title END,
      synopsis = ?, poster_url = ?, cover_url = ?, trailer_url = ?, score = ?, year = ?,
      status = ?, genres_json = ?, metadata_source = 'Manual', metadata_status = 'manual', manual_metadata = 1,
      updated_at = CURRENT_TIMESTAMP WHERE slug = ?`)
      .bind(title, title, synopsis, posterUrl, coverUrl, trailerUrl, Number.isFinite(score) ? score : null,
        Number.isFinite(year) ? year : null, text(body.status, 60), JSON.stringify(genres), slug).run();
    return json({ success: true, message: 'Data series berhasil diperbarui.' });
  }

  if (path.startsWith('/api/admin/series/') && path.endsWith('/refresh') && method === 'POST') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    const slug = decodeURIComponent(path.slice('/api/admin/series/'.length, -'/refresh'.length));
    const exists = await env.DB.prepare('SELECT slug FROM anime WHERE slug = ?').bind(slug).first();
    if (!exists) return json({ success: false, error: 'Series tidak ditemukan.' }, 404);
    await env.DB.prepare(`UPDATE anime SET metadata_status = 'pending', metadata_error = '', manual_metadata = 0 WHERE slug = ?`).bind(slug).run();
    const priority = await appSetting(env.DB, 'metadata_priority', 'mal_first');
    const updated = await enrichPendingMetadata(env, 1, priority, slug);
    return json({ success: true, updated, message: updated ? 'Metadata berhasil diperbarui dari sumber yang tersedia.' : 'Series belum ditemukan pada sumber metadata. Coba periksa ejaan judul atau gunakan editor manual.' });
  }

  if (path === '/api/admin/sync' && method === 'POST') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    try {
      const result = await runSync(env);
      return json(result);
    } catch (error) {
      return json({ success: false, error: text(error?.message ?? error, 1000) }, 502);
    }
  }

  if (path === '/api/admin/retry-metadata' && method === 'POST') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    await env.DB.prepare(`UPDATE anime SET metadata_status = 'pending', manual_metadata = 0, metadata_error = '' WHERE manual_metadata = 0 AND (metadata_status IN ('not_found', 'partial') OR poster_url = '')`).run();
    const priority = await appSetting(env.DB, 'metadata_priority', 'mal_first');
    const limit = Math.min(20, Math.max(1, Number(await appSetting(env.DB, 'metadata_per_sync', env.METADATA_PER_SYNC || '10')) || 10));
    const updated = await enrichPendingMetadata(env, limit, priority);
    const remaining = await env.DB.prepare(`SELECT COUNT(*) AS n FROM anime WHERE metadata_status = 'pending' AND manual_metadata = 0`).first();
    return json({ success: true, updated, message: `${updated} metadata diperbarui. Sisa antrean: ${Number(remaining?.n || 0)} series.` });
  }

  return json({ success: false, error: 'Endpoint API tidak ditemukan.' }, 404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) return handleApi(request, env);

    if (url.pathname === '/admin' || url.pathname === '/admin/') {
      url.pathname = '/admin.html';
      return env.ASSETS.fetch(new Request(url, request));
    }

    return env.ASSETS.fetch(request);
  },

  async scheduled(_event, env, ctx) {
    ctx.waitUntil((async () => {
      const enabled = await appSetting(env.DB, 'auto_sync_enabled', '1');
      if (enabled === '0') return;
      await runSync(env);
    })().catch(error => console.error('[AnimeStream scheduled sync]', error?.message ?? error)));
  }
};
