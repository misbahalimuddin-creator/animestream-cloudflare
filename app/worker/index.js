const JSON_HEADERS = {
  'content-type': 'application/json; charset=utf-8',
  'cache-control': 'no-store, no-cache, must-revalidate, max-age=0',
  'x-content-type-options': 'nosniff'
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });
}

// Public catalogue responses can be cached briefly by the browser. Admin and
// mutation endpoints continue using json() with no-store headers.
function publicJson(data, status = 200, maxAge = 60) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': `public, max-age=${maxAge}, stale-while-revalidate=120`,
      'x-content-type-options': 'nosniff'
    }
  });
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

function normalizeCanonicalOrigin(value) {
  const safe = safeHttpsUrl(value);
  if (!safe) return '';
  try { return new URL(safe).origin; } catch { return ''; }
}

function normalizeGoogleVerification(value) {
  let raw = text(value, 500);
  const content = raw.match(/content\s*=\s*[\"']([^\"']+)[\"']/i);
  if (content) raw = content[1];
  raw = raw.replace(/^google-site-verification\s*=\s*/i, '').trim();
  return /^[A-Za-z0-9_-]{8,200}$/.test(raw) ? raw : '';
}

function xmlEscape(value) {
  return String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\"/g, '&quot;').replace(/'/g, '&apos;');
}

function htmlEscapeAttribute(value) {
  return String(value ?? '').replace(/&/g, '&amp;').replace(/\"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function canonicalOriginFor(request, configured) {
  return normalizeCanonicalOrigin(configured) || new URL(request.url).origin;
}

function lastmodIso(value) {
  if (!value) return '';
  const raw = String(value).trim().replace(' ', 'T');
  const date = new Date(/[zZ]|[+-]\d\d:\d\d$/.test(raw) ? raw : `${raw}Z`);
  return Number.isNaN(date.getTime()) ? '' : date.toISOString();
}

function buildSitemapXsl(siteName = 'AnimeStream') {
  const safeName = xmlEscape(siteName || 'AnimeStream');
  return `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="2.0"
  xmlns:html="http://www.w3.org/TR/REC-html40"
  xmlns:sitemap="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:output method="html" version="1.0" encoding="UTF-8" indent="yes"/>
  <xsl:template match="/">
    <html xmlns="http://www.w3.org/1999/xhtml" lang="id">
      <head>
        <title>XML Sitemap - ${safeName}</title>
        <meta http-equiv="Content-Type" content="text/html; charset=utf-8"/>
        <meta name="viewport" content="width=device-width, initial-scale=1"/>
        <style type="text/css">
          body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Oxygen-Sans,Ubuntu,Cantarell,"Helvetica Neue",sans-serif;color:#333;background:#fff;margin:0;padding:0;font-size:14px}
          #content{margin:0 auto;max-width:1040px;padding:24px 20px 48px}
          .header{background:#a4286a;color:#fff;padding:24px 28px;border-radius:6px 6px 0 0}
          .header h1{margin:0 0 6px;font-size:24px;font-weight:700;letter-spacing:-.2px}
          .header p{margin:0;font-size:13px;opacity:.92;line-height:1.5}
          .header a{color:#ffd6ea;text-decoration:underline}
          .summary{background:#f7f7f7;border:1px solid #e5e5e5;border-top:0;padding:12px 28px;font-size:13px;color:#555;display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;border-radius:0 0 6px 6px;margin-bottom:20px}
          .summary strong{color:#111}
          .back-link{display:inline-block;margin-bottom:14px;color:#a4286a;font-weight:600;text-decoration:none}
          .back-link:hover{text-decoration:underline}
          table{width:100%;border-collapse:collapse;background:#fff;border:1px solid #e5e5e5;border-radius:6px;overflow:hidden}
          th{background:#f7f7f7;color:#333;text-align:left;padding:11px 14px;font-size:12px;text-transform:uppercase;letter-spacing:.4px;border-bottom:2px solid #e5e5e5}
          td{padding:10px 14px;border-bottom:1px solid #f0f0f0;font-size:13px;word-break:break-word}
          tr:nth-child(even) td{background:#fcfcfc}
          tr:hover td{background:#fdf2f8}
          td a{color:#0b5cad;text-decoration:none;font-weight:500}
          td a:hover{text-decoration:underline;color:#a4286a}
          .num{color:#777;width:44px}
          .date{color:#666;white-space:nowrap;width:190px}
          .meta{color:#666;white-space:nowrap;width:95px}
          @media(max-width:680px){.meta,.date{white-space:normal;width:auto}th,td{padding:8px 10px}}
        </style>
      </head>
      <body>
        <div id="content">
          <div class="header">
            <h1>XML Sitemap</h1>
            <p>Generated for <strong>${safeName}</strong> — peta situs terstruktur untuk mesin pencari seperti Google Search Console.</p>
          </div>
          <xsl:choose>
            <xsl:when test="sitemap:sitemapindex">
              <div class="summary">
                <span>Tipe: <strong>Sitemap Index</strong></span>
                <span>Total Sub-Sitemap: <strong><xsl:value-of select="count(sitemap:sitemapindex/sitemap:sitemap)"/></strong></span>
              </div>
              <table>
                <thead>
                  <tr>
                    <th class="num">#</th>
                    <th>Sitemap</th>
                    <th class="date">Last Modified</th>
                  </tr>
                </thead>
                <tbody>
                  <xsl:for-each select="sitemap:sitemapindex/sitemap:sitemap">
                    <tr>
                      <td class="num"><xsl:value-of select="position()"/></td>
                      <td>
                        <xsl:variable name="loc"><xsl:value-of select="sitemap:loc"/></xsl:variable>
                        <a href="{$loc}"><xsl:value-of select="sitemap:loc"/></a>
                      </td>
                      <td class="date"><xsl:value-of select="substring(sitemap:lastmod, 1, 19)"/></td>
                    </tr>
                  </xsl:for-each>
                </tbody>
              </table>
            </xsl:when>
            <xsl:otherwise>
              <div class="summary">
                <span>Tipe: <strong>URL Sitemap</strong></span>
                <span>Total URL: <strong><xsl:value-of select="count(sitemap:urlset/sitemap:url)"/></strong></span>
              </div>
              <a class="back-link" href="/sitemap.xml">&#8592; Kembali ke Sitemap Index</a>
              <table>
                <thead>
                  <tr>
                    <th class="num">#</th>
                    <th>URL</th>
                    <th class="meta">Priority</th>
                    <th class="meta">Change Freq.</th>
                    <th class="date">Last Modified</th>
                  </tr>
                </thead>
                <tbody>
                  <xsl:for-each select="sitemap:urlset/sitemap:url">
                    <tr>
                      <td class="num"><xsl:value-of select="position()"/></td>
                      <td>
                        <xsl:variable name="loc"><xsl:value-of select="sitemap:loc"/></xsl:variable>
                        <a href="{$loc}"><xsl:value-of select="sitemap:loc"/></a>
                      </td>
                      <td class="meta"><xsl:value-of select="sitemap:priority"/></td>
                      <td class="meta"><xsl:value-of select="sitemap:changefreq"/></td>
                      <td class="date"><xsl:value-of select="substring(sitemap:lastmod, 1, 19)"/></td>
                    </tr>
                  </xsl:for-each>
                </tbody>
              </table>
            </xsl:otherwise>
          </xsl:choose>
        </div>
      </body>
    </html>
  </xsl:template>
</xsl:stylesheet>`;
}

function renderSitemapUrlsetXml(entries) {
  const body = entries.map(item =>
    `  <url><loc>${xmlEscape(item.loc)}</loc>${item.lastmod ? `<lastmod>${item.lastmod}</lastmod>` : ''}<changefreq>${item.changefreq}</changefreq><priority>${item.priority}</priority></url>`
  ).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<?xml-stylesheet type="text/xsl" href="/sitemap.xsl"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>`;
}

async function buildSitemap(request, env, kind = 'index') {
  const settings = await readPublicSiteSettings(env.DB, env);
  const origin = canonicalOriginFor(request, settings.site_canonical_url);
  if (kind === 'xsl') {
    return new Response(buildSitemapXsl(settings.site_name), {
      headers: { 'content-type': 'text/xml; charset=utf-8', 'cache-control': 'public, max-age=3600', 'x-content-type-options': 'nosniff' }
    });
  }
  if (!settings.seo_index_enabled) {
    return new Response('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>', {
      headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=300' }
    });
  }
  const xmlHeaders = { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=900, s-maxage=3600', 'x-content-type-options': 'nosniff' };

  if (kind === 'index') {
    const [latestAnime, latestEp, latestBatch] = await Promise.all([
      env.DB.prepare('SELECT MAX(updated_at) AS lm FROM anime').first(),
      env.DB.prepare('SELECT MAX(updated_at) AS lm FROM episodes').first(),
      env.DB.prepare('SELECT MAX(updated_at) AS lm FROM batches').first()
    ]);
    const nowIso = new Date().toISOString();
    const sitemaps = [
      { loc: `${origin}/page-sitemap.xml`, lastmod: lastmodIso(latestEp?.lm || latestAnime?.lm) || nowIso },
      { loc: `${origin}/anime-sitemap.xml`, lastmod: lastmodIso(latestAnime?.lm) || nowIso },
      { loc: `${origin}/episode-sitemap.xml`, lastmod: lastmodIso(latestEp?.lm) || nowIso },
      { loc: `${origin}/batch-sitemap.xml`, lastmod: lastmodIso(latestBatch?.lm) || nowIso }
    ];
    const body = sitemaps.map(s => `  <sitemap><loc>${xmlEscape(s.loc)}</loc><lastmod>${s.lastmod}</lastmod></sitemap>`).join('\n');
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<?xml-stylesheet type="text/xsl" href="/sitemap.xsl"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</sitemapindex>`;
    return new Response(xml, { headers: xmlHeaders });
  }

  if (kind === 'pages') {
    const latestEp = await env.DB.prepare('SELECT MAX(updated_at) AS lm FROM episodes').first();
    const latestLm = lastmodIso(latestEp?.lm);
    const pages = [
      ['/', latestLm, '1.0', 'daily'],
      ['/anime', latestLm, '0.9', 'daily'],
      ['/movies', latestLm, '0.7', 'weekly'],
      ['/batch', latestLm, '0.7', 'daily'],
      ['/cara-jadi-member', '', '0.6', 'monthly'],
      ['/faq', '', '0.6', 'monthly'],
      ['/syarat-ketentuan', '', '0.5', 'yearly'],
      ['/kebijakan-refund', '', '0.5', 'yearly'],
      ['/kebijakan-privasi', '', '0.5', 'yearly']
    ].map(([p, lm, priority, changefreq]) => ({ loc: `${origin}${p}`, lastmod: lm, priority, changefreq }));
    return new Response(renderSitemapUrlsetXml(pages), { headers: xmlHeaders });
  }

  if (kind === 'anime') {
    const rows = await env.DB.prepare(`SELECT a.slug, MAX(COALESCE(e.updated_at, a.updated_at)) AS lastmod
      FROM anime a LEFT JOIN episodes e ON e.anime_slug = a.slug
      GROUP BY a.slug HAVING COUNT(e.r2_id) > 0 ORDER BY lastmod DESC LIMIT 12000`).all();
    const entries = (rows.results || []).map(row => ({
      loc: `${origin}/anime/${encodeURIComponent(row.slug)}`,
      lastmod: lastmodIso(row.lastmod),
      priority: '0.8',
      changefreq: 'weekly'
    }));
    return new Response(renderSitemapUrlsetXml(entries), { headers: xmlHeaders });
  }

  if (kind === 'episodes') {
    const rows = await env.DB.prepare('SELECT r2_id, anime_slug, season_label, episode_number, episode_label, title, updated_at FROM episodes ORDER BY updated_at DESC LIMIT 30000').all();
    const entries = (rows.results || []).map(row => ({
      loc: `${origin}/episode/${encodeURIComponent(episodeSlugFromParts(row.anime_slug, row.season_label, row.episode_number, row.episode_label, row.title))}`,
      lastmod: lastmodIso(row.updated_at),
      priority: '0.6',
      changefreq: 'monthly'
    }));
    return new Response(renderSitemapUrlsetXml(entries), { headers: xmlHeaders });
  }

  if (kind === 'batches') {
    const rows = await env.DB.prepare('SELECT r2_id, updated_at FROM batches ORDER BY updated_at DESC LIMIT 7000').all();
    const entries = (rows.results || []).map(row => ({
      loc: `${origin}/batch/${encodeURIComponent(row.r2_id)}`,
      lastmod: lastmodIso(row.updated_at),
      priority: '0.6',
      changefreq: 'monthly'
    }));
    return new Response(renderSitemapUrlsetXml(entries), { headers: xmlHeaders });
  }

  return new Response('Not found', { status: 404 });
}

async function buildRobots(request, env) {
  const settings = await readPublicSiteSettings(env.DB, env);
  const origin = canonicalOriginFor(request, settings.site_canonical_url);
  const body = settings.seo_index_enabled
    ? `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/admin\nDisallow: /api/auth\n\nSitemap: ${origin}/sitemap.xml\n`
    : `User-agent: *\nDisallow: /\n`;
  return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=300', 'x-content-type-options': 'nosniff' } });
}

function canonicalMediaUrl(rawUrl, origin) {
  const safe = safeHttpsUrl(rawUrl);
  if (!safe) return '';
  try {
    const parsed = new URL(safe);
    if (parsed.pathname.startsWith('/media/')) {
      return `${origin}${parsed.pathname}${parsed.search}`;
    }
  } catch {}
  return safe;
}

function truncateSeoText(raw, maxLen = 160) {
  const clean = String(raw || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, maxLen - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > maxLen * 0.6 ? sliced.slice(0, lastSpace) : sliced).trim()}…`;
}

async function resolvePublicRouteSeo(requestUrl, origin, settings, env) {
  const path = requestUrl.pathname === '/' ? '/' : requestUrl.pathname.replace(/\/+$/, '');
  const siteName = settings.site_name || 'AnimeStream';
  const defaultDesc = settings.site_description || 'Tempat menonton anime sub Indo dengan pembaruan episode otomatis.';
  const defaultImage = canonicalMediaUrl(settings.site_logo_url || settings.site_favicon_url || '', origin);
  const allowIndex = settings.seo_index_enabled;

  let siteSearchDesc = truncateSeoText(defaultDesc, 160);
  if (path === '/' || path === '/anime' || path === '/movies' || path === '/batch') {
    try {
      const rnd = await env.DB.prepare(`SELECT title, synopsis_id, synopsis FROM anime
        WHERE COALESCE(NULLIF(TRIM(synopsis_id), ''), NULLIF(TRIM(synopsis), '')) IS NOT NULL
        ORDER BY RANDOM() LIMIT 1`).first();
      if (rnd) {
        const syn = String(rnd.synopsis_id || rnd.synopsis || '').trim();
        if (syn) {
          siteSearchDesc = truncateSeoText(`${defaultDesc} — ${rnd.title}: ${syn}`, 160);
        }
      }
    } catch {}
  }

  const baseResult = {
    status: 200,
    canonicalPath: path,
    title: `${siteName} - Anime Streaming`,
    description: siteSearchDesc,
    ogType: 'website',
    image: defaultImage,
    robots: allowIndex ? 'index,follow,max-image-preview:large' : 'noindex,nofollow',
    jsonLd: [{ '@context': 'https://schema.org', '@type': 'WebSite', name: siteName, description: siteSearchDesc, url: origin }],
    ssrHtml: ''
  };

  if (path === '/bookmark') {
    return {
      ...baseResult,
      title: `Bookmark - ${siteName}`,
      robots: 'noindex,follow',
      ssrHtml: `<article class="seo-ssr"><h1>Bookmark - ${escHtml(siteName)}</h1><p>Daftar anime tersimpan di peramban Anda.</p></article>`
    };
  }

  if (path === '/') {
    try {
      const [animeRes, epRes] = await Promise.all([
        env.DB.prepare('SELECT slug, title, poster_url FROM anime ORDER BY updated_at DESC LIMIT 20').all(),
        env.DB.prepare(`SELECT e.anime_slug, e.season_label, e.episode_number, e.episode_label, e.title, a.title AS anime_title
          FROM episodes e JOIN anime a ON a.slug = e.anime_slug ORDER BY e.created_at DESC LIMIT 20`).all()
      ]);
      const animeLinks = (animeRes.results || [])
        .map(a => `<li><a href="/anime/${encodeURIComponent(a.slug)}">${escHtml(a.title)}</a></li>`).join('');
      const epLinks = (epRes.results || []).map(ep => {
        const epSlug = episodeSlugFromParts(ep.anime_slug, ep.season_label, ep.episode_number, ep.episode_label, ep.title);
        const label = `${ep.anime_title || ep.anime_slug} ${ep.episode_label || ep.title}`;
        return `<li><a href="/episode/${encodeURIComponent(epSlug)}">${escHtml(label)}</a></li>`;
      }).join('');
      return {
        ...baseResult,
        title: `${siteName} - ${truncateSeoText(defaultDesc, 70)}`,
        ssrHtml: `<article class="seo-ssr"><h1>${escHtml(siteName)}</h1><p>${escHtml(siteSearchDesc)}</p><h2>Rilis Episode Terbaru</h2><ul>${epLinks}</ul><h2>Daftar Anime</h2><ul>${animeLinks}</ul></article>`
      };
    } catch {
      return baseResult;
    }
  }

  if (path === '/anime' || path === '/movies') {
    const isMovie = path === '/movies';
    try {
      const rows = isMovie
        ? await env.DB.prepare("SELECT slug, title FROM anime WHERE media_type = 'movie' ORDER BY title ASC LIMIT 500").all()
        : await env.DB.prepare('SELECT slug, title FROM anime ORDER BY title ASC LIMIT 500').all();
      const itemsHtml = (rows.results || [])
        .map(a => `<li><a href="/anime/${encodeURIComponent(a.slug)}">${escHtml(a.title)}</a></li>`).join('');
      const heading = isMovie ? `Daftar Anime Movie - ${siteName}` : `Daftar Anime Sub Indo - ${siteName}`;
      return {
        ...baseResult,
        title: heading,
        description: siteSearchDesc,
        ssrHtml: `<article class="seo-ssr"><h1>${escHtml(heading)}</h1><p>${escHtml(defaultDesc)}</p><ul>${itemsHtml}</ul></article>`
      };
    } catch {
      return baseResult;
    }
  }

  if (path === '/batch') {
    try {
      const rows = await env.DB.prepare('SELECT r2_id, title FROM batches ORDER BY created_at DESC LIMIT 500').all();
      const itemsHtml = (rows.results || [])
        .map(b => `<li><a href="/batch/${encodeURIComponent(b.r2_id)}">${escHtml(b.title)}</a></li>`).join('');
      return {
        ...baseResult,
        title: `Download Anime Batch Sub Indo - ${siteName}`,
        description: truncateSeoText(`Daftar paket download anime batch lengkap di ${siteName}.`, 160),
        ssrHtml: `<article class="seo-ssr"><h1>Anime Batch - ${escHtml(siteName)}</h1><ul>${itemsHtml}</ul></article>`
      };
    } catch {
      return baseResult;
    }
  }

  if (path.startsWith('/anime/')) {
    let slug = '';
    try { slug = decodeURIComponent(path.slice('/anime/'.length)); } catch { slug = ''; }
    if (!slug || slug.includes('/')) {
      return { ...baseResult, status: 404, robots: 'noindex,nofollow', title: `Anime Tidak Ditemukan - ${siteName}`, ssrHtml: `<h1>Anime Tidak Ditemukan</h1><p><a href="/anime">Daftar Anime</a></p>` };
    }
    const anime = await env.DB.prepare('SELECT * FROM anime WHERE slug = ?').bind(slug).first();
    if (!anime) {
      return { ...baseResult, status: 404, robots: 'noindex,nofollow', title: `Anime Tidak Ditemukan - ${siteName}`, ssrHtml: `<h1>Anime Tidak Ditemukan</h1><p><a href="/anime">Daftar Anime</a></p>` };
    }
    const epsRes = await env.DB.prepare('SELECT r2_id, season_label, episode_number, episode_label, title FROM episodes WHERE anime_slug = ? ORDER BY episode_number ASC, created_at ASC').bind(slug).all();
    const eps = epsRes.results || [];
    const syn = String(anime.synopsis_id || anime.synopsis || '').trim();
    const desc = truncateSeoText(syn || `Nonton streaming dan download ${anime.title} subtitle Indonesia lengkap di ${siteName}.`, 160);
    const poster = canonicalMediaUrl(anime.poster_url || anime.cover_url || '', origin) || defaultImage;
    const canonical = `${origin}/anime/${encodeURIComponent(anime.slug)}`;
    let genres = [];
    try { genres = JSON.parse(anime.genres_json || '[]'); } catch { genres = []; }
    const seriesSchema = {
      '@context': 'https://schema.org',
      '@type': anime.media_type === 'movie' ? 'Movie' : 'TVSeries',
      name: anime.title,
      description: desc,
      url: canonical,
      image: poster || undefined,
      genre: Array.isArray(genres) && genres.length ? genres : undefined,
      numberOfEpisodes: anime.media_type === 'movie' ? undefined : eps.length
    };
    const breadcrumb = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
        { '@type': 'ListItem', position: 2, name: 'Daftar Anime', item: `${origin}/anime` },
        { '@type': 'ListItem', position: 3, name: anime.title, item: canonical }
      ]
    };
    const epLinks = eps.map(ep => {
      const epSlug = episodeSlugFromParts(anime.slug, ep.season_label, ep.episode_number, ep.episode_label, ep.title);
      return `<li><a href="/episode/${encodeURIComponent(epSlug)}">${escHtml(`${anime.title} ${ep.episode_label || ep.title}`)}</a></li>`;
    }).join('');
    return {
      ...baseResult,
      canonicalPath: `/anime/${encodeURIComponent(anime.slug)}`,
      title: `Nonton ${anime.title} Sub Indo - ${siteName}`,
      description: desc,
      ogType: anime.media_type === 'movie' ? 'video.movie' : 'video.tv_show',
      image: poster,
      jsonLd: [seriesSchema, breadcrumb],
      ssrHtml: `<article class="seo-ssr"><h1>${escHtml(anime.title)} Sub Indo</h1>${poster ? `<img src="${escHtml(poster)}" alt="${escHtml(anime.title)}" width="180">` : ''}<p>${escHtml(syn || desc)}</p><h2>Daftar Episode ${escHtml(anime.title)}</h2><ul>${epLinks}</ul></article>`
    };
  }

  if (path.startsWith('/episode/')) {
    let epSlug = '';
    try { epSlug = decodeURIComponent(path.slice('/episode/'.length)); } catch { epSlug = ''; }
    const parsed = parseEpisodeSlug(epSlug);
    if (!parsed) {
      return { ...baseResult, status: 404, robots: 'noindex,nofollow', title: `Episode Tidak Ditemukan - ${siteName}`, ssrHtml: `<h1>Episode Tidak Ditemukan</h1><p><a href="/anime">Daftar Anime</a></p>` };
    }
    const rows = await env.DB.prepare(`SELECT e.*, a.title AS anime_title, a.poster_url AS anime_poster_url, a.cover_url AS anime_cover_url, a.synopsis_id, a.synopsis
      FROM episodes e JOIN anime a ON a.slug = e.anime_slug WHERE e.anime_slug = ? ORDER BY e.created_at ASC`).bind(parsed.animeSlug).all();
    const list = rows.results || [];
    const found = list.find(row => episodeSlugFromParts(row.anime_slug, row.season_label, row.episode_number, row.episode_label, row.title) === epSlug);
    if (!found) {
      return { ...baseResult, status: 404, robots: 'noindex,nofollow', title: `Episode Tidak Ditemukan - ${siteName}`, ssrHtml: `<h1>Episode Tidak Ditemukan</h1><p><a href="/anime/${encodeURIComponent(parsed.animeSlug)}">Kembali ke Daftar Episode</a></p>` };
    }
    const epLabel = found.episode_label || found.title;
    const seasonPart = found.season_label && found.season_label !== 'Season 1' ? `${found.season_label} ` : '';
    const fullTitle = `${found.anime_title} ${seasonPart}${epLabel}`.trim();
    const syn = String(found.synopsis_id || found.synopsis || '').trim();
    const desc = truncateSeoText(`Nonton streaming dan download ${fullTitle} Sub Indo di ${siteName}. ${syn}`, 160);
    const poster = canonicalMediaUrl(found.anime_poster_url || found.poster_url || found.anime_cover_url || '', origin) || defaultImage;
    const canonical = `${origin}/episode/${encodeURIComponent(epSlug)}`;
    const epSchema = {
      '@context': 'https://schema.org',
      '@type': 'TVEpisode',
      name: fullTitle,
      episodeNumber: Number(found.episode_number || 0) || undefined,
      description: desc,
      url: canonical,
      image: poster || undefined,
      partOfSeries: { '@type': 'TVSeries', name: found.anime_title, url: `${origin}/anime/${encodeURIComponent(found.anime_slug)}` }
    };
    const breadcrumb = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
        { '@type': 'ListItem', position: 2, name: found.anime_title, item: `${origin}/anime/${encodeURIComponent(found.anime_slug)}` },
        { '@type': 'ListItem', position: 3, name: epLabel, item: canonical }
      ]
    };
    const siblingLinks = list.slice(0, 50).map(item => {
      const s = episodeSlugFromParts(item.anime_slug, item.season_label, item.episode_number, item.episode_label, item.title);
      return `<li><a href="/episode/${encodeURIComponent(s)}">${escHtml(`${item.anime_title} ${item.episode_label || item.title}`)}</a></li>`;
    }).join('');
    return {
      ...baseResult,
      canonicalPath: `/episode/${encodeURIComponent(epSlug)}`,
      title: `Nonton ${fullTitle} Sub Indo - ${siteName}`,
      description: desc,
      ogType: 'video.episode',
      image: poster,
      jsonLd: [epSchema, breadcrumb],
      ssrHtml: `<article class="seo-ssr"><h1>${escHtml(fullTitle)} Sub Indo</h1><p>${escHtml(desc)}</p><p><a href="/anime/${encodeURIComponent(found.anime_slug)}">Semua Episode ${escHtml(found.anime_title)}</a></p><ul>${siblingLinks}</ul></article>`
    };
  }

  if (path.startsWith('/batch/')) {
    let bid = '';
    try { bid = decodeURIComponent(path.slice('/batch/'.length)); } catch { bid = ''; }
    const batch = validId(bid) ? await env.DB.prepare('SELECT r2_id, title FROM batches WHERE r2_id = ?').bind(bid).first() : null;
    if (!batch) {
      return { ...baseResult, status: 404, robots: 'noindex,nofollow', title: `Batch Tidak Ditemukan - ${siteName}`, ssrHtml: `<h1>Batch Tidak Ditemukan</h1><p><a href="/batch">Daftar Batch</a></p>` };
    }
    const canonical = `${origin}/batch/${encodeURIComponent(batch.r2_id)}`;
    return {
      ...baseResult,
      canonicalPath: `/batch/${encodeURIComponent(batch.r2_id)}`,
      title: `Download Batch ${batch.title} Sub Indo - ${siteName}`,
      description: truncateSeoText(`Download paket anime batch ${batch.title} subtitle Indonesia di ${siteName}.`, 160),
      jsonLd: [{
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
          { '@type': 'ListItem', position: 2, name: 'Anime Batch', item: `${origin}/batch` },
          { '@type': 'ListItem', position: 3, name: batch.title, item: canonical }
        ]
      }],
      ssrHtml: `<article class="seo-ssr"><h1>Download Batch ${escHtml(batch.title)}</h1><p><a href="/batch">Lihat Semua Anime Batch</a></p></article>`
    };
  }

  // Known standalone pages that might pass through injectPublicSeo
  const knownStatic = ['/cara-jadi-member', '/faq', '/syarat-ketentuan', '/kebijakan-refund', '/kebijakan-privasi', '/member'];
  if (knownStatic.includes(path) || path.startsWith('/user/')) return baseResult;

  // Unknown SPA path -> return real HTTP 404 (prevents Soft-404 in Google Search Console)
  return {
    ...baseResult,
    status: 404,
    robots: 'noindex,nofollow',
    title: `Halaman Tidak Ditemukan - ${siteName}`,
    ssrHtml: `<article class="seo-ssr"><h1>Halaman Tidak Ditemukan</h1><p><a href="/">Kembali ke Beranda</a></p></article>`
  };
}

async function injectPublicSeo(response, request, env) {
  const contentType = response.headers.get('content-type') || '';
  if (!response.ok || !contentType.toLowerCase().includes('text/html')) return response;
  const settings = await readPublicSiteSettings(env.DB, env);
  const origin = canonicalOriginFor(request, settings.site_canonical_url);
  const requestUrl = new URL(request.url);
  const seo = await resolvePublicRouteSeo(requestUrl, origin, settings, env);
  const canonical = `${origin}${seo.canonicalPath}`;
  const tags = [
    `<link rel="canonical" href="${htmlEscapeAttribute(canonical)}">`,
    `<meta name="robots" content="${htmlEscapeAttribute(seo.robots)}">`,
    `<meta property="og:site_name" content="${htmlEscapeAttribute(settings.site_name)}">`,
    `<meta property="og:title" content="${htmlEscapeAttribute(seo.title)}">`,
    `<meta property="og:description" content="${htmlEscapeAttribute(seo.description)}">`,
    `<meta property="og:url" content="${htmlEscapeAttribute(canonical)}">`,
    seo.image ? `<meta property="og:image" content="${htmlEscapeAttribute(seo.image)}">` : '',
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${htmlEscapeAttribute(seo.title)}">`,
    `<meta name="twitter:description" content="${htmlEscapeAttribute(seo.description)}">`,
    seo.image ? `<meta name="twitter:image" content="${htmlEscapeAttribute(seo.image)}">` : '',
    settings.google_site_verification ? `<meta name="google-site-verification" content="${htmlEscapeAttribute(settings.google_site_verification)}">` : '',
    ...seo.jsonLd.map(obj => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`)
  ].filter(Boolean).join('\n  ');

  let html = await response.text();
  if (!/<\/head>/i.test(html)) return new Response(html, { status: seo.status, headers: response.headers });
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escHtml(seo.title)}</title>`);
  html = html.replace(/<meta\s+id="site-description-meta"\s+name="description"\s+content="[^"]*"\s*>/i,
    `<meta id="site-description-meta" name="description" content="${htmlEscapeAttribute(seo.description)}">`);
  html = html.replace(/<meta\s+property="og:type"\s+content="[^"]*"\s*>/i,
    `<meta property="og:type" content="${htmlEscapeAttribute(seo.ogType)}">`);
  html = html.replace(/<\/head>/i, `  ${tags}\n</head>`);
  if (seo.ssrHtml) {
    html = html.replace(
      /<div class="loading-panel"><span class="spinner"><\/span>\s*Memuat AnimeStream\.\.\.<\/div>/i,
      seo.ssrHtml
    );
  }

  const headers = new Headers(response.headers);
  headers.delete('content-length');
  headers.delete('content-encoding');
  headers.delete('etag');
  headers.set('cache-control', (seo.status === 404 || seo.canonicalPath === '/') ? 'no-store' : 'public, max-age=60, s-maxage=300');
  return new Response(html, { status: seo.status, headers });
}

function safeHexColor(value, fallback = '#0c70de') {
  const color = String(value ?? '').trim();
  return /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(color) ? color : fallback;
}

const AD_SLOT_KEYS = ['toprec', 'topf', 'tople', 'reader1', 'reader2', 'overplay', 'floatcenter', 'floattop', 'floatleft', 'floatright', 'floatbottom'];
// ---- Iklan: bentuk baru berupa daftar butir (gambar/script + posisi) --------
// Nama posisi tetap memakai kunci lama agar halaman publik tidak perlu berubah.

const AD_SLOT_LABELS = {
  toprec: 'Header', topf: 'Top Hot Series', tople: 'Top Latest',
  reader1: 'Single Post Atas', reader2: 'Single Post Bawah', overplay: 'Overlay Player',
  floatcenter: 'Floating Tengah', floattop: 'Floating Atas', floatleft: 'Floating Kiri',
  floatright: 'Floating Kanan', floatbottom: 'Floating Bawah'
};

function adAttr(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;').replace(/"/g, '&quot;')
    .replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function adVideoMime(url) {
  const bersih = String(url || '').split('?')[0].toLowerCase();
  if (bersih.endsWith('.webm')) return 'video/webm';
  if (bersih.endsWith('.ogv') || bersih.endsWith('.ogg')) return 'video/ogg';
  if (bersih.endsWith('.mov')) return 'video/quicktime';
  return 'video/mp4';
}

function adItemHtml(item) {
  const penanda = adAttr(item.id || '');
  const layout = ['auto', 'single', 'dual', 'grid'].includes(item.layout) ? item.layout : 'auto';
  if (item.jenis === 'image' || item.jenis === 'video') {
    const batas = [];
    if (item.lebar > 0) batas.push(`max-width:min(${item.lebar}px,100%)!important`);
    if (item.tinggi > 0) batas.push(`max-height:${item.tinggi}px!important`);
    const gayaMedia = `display:block;width:auto;max-width:100%;height:auto;object-fit:contain;margin:0 auto;border:0;${batas.join(';')}`;
    const media = item.jenis === 'video'
      ? `<video autoplay muted loop playsinline preload="metadata" aria-label="${adAttr(item.judul || 'Iklan')}" title="${adAttr(item.judul || 'Iklan')}" style="${gayaMedia}"><source src="${adAttr(item.gambar)}" type="${adVideoMime(item.gambar)}"></video>`
      : `<img src="${adAttr(item.gambar)}" alt="${adAttr(item.judul || 'Iklan')}" loading="lazy" decoding="async" referrerpolicy="no-referrer" style="${gayaMedia}">`;
    return `<div class="ad-item ad-item-${item.jenis} ad-layout-${layout}" data-ad-item="${penanda}" data-ad-layout="${layout}" style="margin:10px auto">`
      + `<a href="${adAttr(item.tautan)}" target="_blank" rel="noopener sponsored nofollow">${media}</a></div>`;
  }
  // Iklan berbentuk kode disisipkan APA ADANYA — tanpa bungkus, tanpa atribut,
  // tanpa tombol. Yang tersimpan adalah kode itu sendiri, persis seperti yang
  // diberikan jaringan iklan, supaya tidak ada apa pun dari sistem yang
  // mengubah tampilannya atau menggeser tata letak halaman.
  return item.kode;
}

function normalizeAdItems(value) {
  const daftar = Array.isArray(value) ? value : [];
  const keluar = [];
  let urutan = 0;
  for (const raw of daftar.slice(0, 40)) {
    const posisi = AD_SLOT_KEYS.includes(raw?.posisi) ? raw.posisi : '';
    if (!posisi) continue;
    urutan += 1;
    const id = text(raw?.id || `ad-${urutan}`, 40) || `ad-${urutan}`;
    if (raw?.jenis === 'script') {
      const kode = String(raw?.kode || '').replace(/\u0000/g, '').slice(0, 30000).trim();
      if (!kode) continue;
      keluar.push({ id, jenis: 'script', posisi, kode, jaringan: text(raw?.jaringan || '', 40), aktif: raw?.aktif !== false });
      continue;
    }
    const gambar = safeHttpsUrl(raw?.gambar);
    const tautan = safeHttpsUrl(raw?.tautan);
    if (!gambar || !tautan) continue;
    const jenis = raw?.jenis === 'video' ? 'video' : 'image';
    const layout = ['auto', 'single', 'dual', 'grid'].includes(raw?.layout) ? raw.layout : 'auto';
    const lebar = Math.min(3000, Math.max(0, Number.parseInt(raw?.lebar, 10) || 0));
    const tinggi = Math.min(3000, Math.max(0, Number.parseInt(raw?.tinggi, 10) || 0));
    keluar.push({
      id, jenis, posisi, gambar, tautan,
      judul: text(raw?.judul || '', 120),
      layout, lebar, tinggi,
      aktif: raw?.aktif !== false
    });
  }
  return keluar;
}

// Susun butir iklan menjadi isi tiap posisi. Beberapa iklan pada posisi yang sama
// akan berbaris (masing-masing punya wadah sendiri), jadi semuanya tetap tampil.
function compileAdItemsToSlots(items) {
  const slots = {};
  for (const key of AD_SLOT_KEYS) slots[key] = { enabled: false, html: '' };
  for (const item of items) {
    if (!item.aktif) continue;
    slots[item.posisi].html += adItemHtml(item);
  }
  for (const key of AD_SLOT_KEYS) {
    const slot = slots[key];
    slot.html = slot.html.trim().slice(0, 30000);
    slot.enabled = Boolean(slot.html);
  }
  return slots;
}

function normalizeAdsSettings(value) {
  const source = typeof value === 'string' ? parseSettingJson(value, {}) : (value && typeof value === 'object' ? value : {});
  const inputSlots = source.slots && typeof source.slots === 'object' ? source.slots : {};
  const lama = {};
  for (const key of AD_SLOT_KEYS) {
    const raw = inputSlots[key];
    const html = String(typeof raw === 'string' ? raw : (raw?.html || '')).replace(/\u0000/g, '').slice(0, 30000).trim();
    const enabled = raw && typeof raw === 'object' ? raw.enabled !== false : Boolean(html);
    lama[key] = { enabled: Boolean(enabled && html), html };
  }
  const items = normalizeAdItems(source.items);
  return {
    enabled: source.enabled !== false,
    show_float_mobile: source.show_float_mobile === true,
    items,
    // Selama masih ada butir iklan, posisi disusun dari butir itu. Kalau tidak ada,
    // isi posisi lama dibiarkan apa adanya agar pengaturan lama tidak hilang.
    slots: items.length ? compileAdItemsToSlots(items) : lama
  };
}


const DEFAULT_PUBLIC_NAVIGATION = [
  { label: 'Home', url: '/', action: 'link', enabled: true, open_new_tab: false, icon: '🏠' },
  { label: 'Anime Lists', url: '/anime', action: 'link', enabled: true, open_new_tab: false, icon: '📺' },
  { label: 'Movies', url: '/movies', action: 'link', enabled: true, open_new_tab: false, icon: '🎬' },
  { label: 'Bookmark', url: '/bookmark', action: 'link', enabled: true, open_new_tab: false, icon: '🔖' },
  { label: 'Surprise Me!', url: '#surprise', action: 'surprise', enabled: true, open_new_tab: false, icon: '🎲' }
];

function normalizePublicMenuUrl(value) {
  const raw = text(value, 300);
  if (raw.startsWith('/') && !raw.startsWith('//') && !raw.includes('\\')) return raw;
  try {
    const url = new URL(raw);
    return url.protocol === 'https:' ? url.toString() : '';
  } catch {
    return '';
  }
}

function normalizePublicNavigation(value) {
  let source = value;
  if (typeof source === 'string') source = parseSettingJson(source, null);
  if (!Array.isArray(source)) return DEFAULT_PUBLIC_NAVIGATION.map(item => ({ ...item }));
  return source.slice(0, 15).map(item => {
    const action = item?.action === 'surprise' ? 'surprise' : 'link';
    const label = text(item?.label, 40);
    const url = action === 'surprise' ? '#surprise' : normalizePublicMenuUrl(item?.url);
    if (!label || (!url && action !== 'surprise')) return null;
    return {
      label,
      url,
      action,
      enabled: item?.enabled !== false,
      open_new_tab: item?.open_new_tab === true && action !== 'surprise',
      icon: text(item?.icon, 8)
    };
  }).filter(Boolean);
}

async function readPublicSiteSettings(db, env) {
  const rows = await db.prepare(`SELECT setting_key, setting_value FROM app_settings WHERE setting_key IN (
    'site_name','site_description','site_logo_text','site_logo_url','site_favicon_url',
    'theme_layout','default_theme','theme_color','hot_series_count','hot_series_color','latest_release_count','latest_card_style',
    'home_slides_json','home_slider_enabled','home_slider_autoplay','home_slider_interval','ads_settings_json',
    'site_canonical_url','google_site_verification','seo_index_enabled','anime_sort_order','episode_sort_order','latest_release_mode','nav_menu_json'
  )`).all();
  const saved = Object.fromEntries((rows.results || []).map(row => [row.setting_key, row.setting_value]));
  return {
    site_name: text(saved.site_name || env.SITE_NAME || 'AnimeStream', 80),
    site_description: text(saved.site_description || 'Tempat menonton anime dengan pembaruan episode otomatis.', 320),
    site_logo_text: text(saved.site_logo_text || saved.site_name || 'AnimeStream', 80),
    site_logo_url: safeHttpsUrl(saved.site_logo_url),
    site_favicon_url: safeHttpsUrl(saved.site_favicon_url),
    site_canonical_url: normalizeCanonicalOrigin(saved.site_canonical_url),
    google_site_verification: normalizeGoogleVerification(saved.google_site_verification),
    seo_index_enabled: saved.seo_index_enabled !== '0',
    theme_layout: saved.theme_layout === '2' ? '2' : '1',
    default_theme: saved.theme_layout === '2' ? 'darkmode' : (saved.default_theme === 'lightmode' ? 'lightmode' : 'darkmode'),
    theme_color: safeHexColor(saved.theme_color),
    hot_series_count: Math.max(0, Math.min(20, Number(saved.hot_series_count ?? 10) || 0)),
    hot_series_color: saved.hot_series_color ? safeHexColor(saved.hot_series_color, '') : '',
    latest_release_count: Math.max(1, Math.min(60, Number(saved.latest_release_count || 20) || 20)),
    latest_card_style: String(Math.max(1, Math.min(9, Number(saved.latest_card_style || 1) || 1))),
    anime_sort_order: saved.anime_sort_order === 'za' ? 'za' : 'az',
    episode_sort_order: saved.episode_sort_order === 'desc' ? 'desc' : 'asc',
    latest_release_mode: saved.latest_release_mode === 'series' ? 'series' : 'episode',
    home_slides: normalizeHomeSlides(parseSettingJson(saved.home_slides_json, [])),
    home_slider_enabled: saved.home_slider_enabled !== '0',
    home_slider_autoplay: saved.home_slider_autoplay !== '0',
    home_slider_interval: Math.min(20, Math.max(3, Number(saved.home_slider_interval || 6))),
    ads_settings: normalizeAdsSettings(saved.ads_settings_json || '{}'),
    nav_menu: normalizePublicNavigation(saved.nav_menu_json ? parseSettingJson(saved.nav_menu_json, null) : null)
  };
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

function episodeSlugFromParts(animeSlug, seasonLabel, episodeNumber, episodeLabel = '', episodeTitle = '') {
  const seasonMatch = String(seasonLabel || 'Season 1').match(/season\s*0*(\d+)(?:\s*part\s*0*(\d+))?/i);
  const seasonNumber = Math.max(1, Number(seasonMatch?.[1] || 1));
  const seasonPart = Number(seasonMatch?.[2] || 0);
  let number = Number(episodeNumber);
  if (!Number.isFinite(number) || number < 0 || (number === 0 && !/\b(?:episode|ep|eps|e)\s*0*0\b/i.test(String(episodeLabel || episodeTitle || '')))) {
    const match = `${episodeLabel || ''} ${episodeTitle || ''}`.match(/(?:episode|episodes|ep|eps|e)\s*0*(\d+(?:\.\d+)?)/i);
    if (match) number = Number(match[1]);
  }
  if (!Number.isFinite(number) || number < 0) number = 0;
  const episodePart = Number.isInteger(number) ? String(number) : String(number);
  return `${String(animeSlug || 'anime').toLowerCase()}-season-${seasonNumber}${seasonPart ? `-part-${seasonPart}` : ''}-episode-${episodePart}`;
}

function parseEpisodeSlug(value) {
  const match = String(value || '').match(/^(.+)-season-(\d+)(?:-part-(\d+))?-episode-(\d+(?:\.\d+)?)$/i);
  if (!match) return null;
  return {
    animeSlug: match[1],
    seasonLabel: `Season ${Number(match[2])}${match[3] ? ` Part ${Number(match[3])}` : ''}`,
    episodeNumber: Number(match[4])
  };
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

function cleanStreamSources(items) {
  if (!Array.isArray(items)) return [];
  const seen = new Set();
  const output = [];
  for (const item of items) {
    const value = text(item?.value, 8);
    const label = text(item?.label, 16);
    const rawKey = String(item?.r2_key ?? '').replace(/\\/g, '/').replace(/^\/+/, '').trim();
    if (!value || !label || !rawKey || rawKey.length > 512 || rawKey.includes('..') || seen.has(value)) continue;
    seen.add(value);
    output.push({ value, label, r2_key: rawKey });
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

async function bulkUpsert(db, config, rows, onProgress = null) {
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
    const group = statements.slice(offset, offset + D1_STATEMENTS_PER_BATCH);
    await db.batch(group);
    if (onProgress) await onProgress({ done: Math.min(offset + group.length, statements.length), total: statements.length });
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

function metadataSearchVariants(value) {
  const original = text(normalizeSeasonTitle(cleanTitle(value)), 180);
  if (!original) return [];
  const variants = [original];
  const withoutSeason = original
    .replace(/\s+(?:season\s*\d+|s\s*\d+)(?:\s+(?:part|cour)\s*\d+)?$/i, '')
    .replace(/\s+(?:part|cour)\s*\d+$/i, '')
    .trim();
  if (withoutSeason && withoutSeason.toLowerCase() !== original.toLowerCase()) variants.push(withoutSeason);
  const punctuationClean = original.replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
  if (punctuationClean && !variants.some(item => item.toLowerCase() === punctuationClean.toLowerCase())) variants.push(punctuationClean);
  return [...new Set(variants)].slice(0, 3);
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

function detectSynopsisSourceLanguage(value) {
  const source = String(value || '');
  if (/[\u3040-\u30ff]/.test(source)) return 'ja';
  if (/[\uac00-\ud7af]/.test(source)) return 'ko';
  if (/[\u0600-\u06ff]/.test(source)) return 'ar';
  if (/[\u0400-\u04ff]/.test(source)) return 'ru';
  if (/[\u4e00-\u9fff]/.test(source)) return 'zh';
  return 'en';
}

function looksIndonesianSynopsis(value) {
  const words = String(value || '').toLowerCase().match(/[a-z]+/g) || [];
  if (!words.length) return false;
  const idCommon = new Set(['yang','dan','di','ke','dari','untuk','dengan','dalam','pada','adalah','sebuah','ini','itu','ketika','karena','mereka','akan','telah','sebagai','namun','setelah','sebelum','oleh','dapat','tidak','lebih','menjadi','saat','kembali','hidup','dunia','seorang','kisah','cerita','mulai','hingga','sampai','setiap','antara','tentang','melalui','ingin','bisa','harus','anak','orang','sekolah','mencoba','menemukan','membantu','pertama','kedua','sangat','bertemu','tinggal','memiliki','kehidupan','perjalanan','bersama','meskipun','sementara','akhirnya','berusaha']);
  const enCommon = new Set(['the','and','of','to','in','is','that','for','with','his','her','from','this','was','are','but','not','they','have','when','who','their','into','after','about','world','story','life','one','has','will','been','were','them','she','him']);
  let idMatches = 0, enMatches = 0;
  for (const word of words) {
    if (idCommon.has(word)) idMatches++;
    if (enCommon.has(word)) enMatches++;
  }
  if (idMatches < 2) return false;
  if (words.length < 8) return idMatches > enMatches;
  return (idMatches >= 3 || (words.length >= 8 && idMatches >= 2)) && idMatches > enMatches;
}

function validasiHasilTerjemahan(original, translated, target = 'en') {
  const src = cleanDescription(original, 6000);
  let out = cleanDescription(translated, 6000);
  if ((out.startsWith('"') && out.endsWith('"') && !src.startsWith('"')) || (out.startsWith('“') && out.endsWith('”') && !src.startsWith('“'))) {
    out = out.slice(1, -1).trim();
  }
  if (!out) return { ok: false, reason: 'Hasil terjemahan kosong.' };
  const minRatio = target === 'id' ? 0.6 : 0.55;
  if (src.length >= 120 && out.length < Math.floor(src.length * minRatio)) {
    return { ok: false, reason: `Hasil terjemahan terlalu pendek (${out.length}/${src.length} karakter), kemungkinan terpotong.` };
  }
  if (target === 'id' && out.length >= 40 && !looksIndonesianSynopsis(out)) {
    return { ok: false, reason: 'Hasil terjemahan ke Bahasa Indonesia masih belum berbahasa Indonesia.' };
  }
  if (target === 'en' && out.length >= 40 && looksIndonesianSynopsis(out)) {
    return { ok: false, reason: 'Hasil terjemahan ke Bahasa Inggris masih berbahasa Indonesia.' };
  }
  return { ok: true, text: out };
}

function decodeGoogleTranslatedText(value) {
  return String(value ?? '')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_, code) => {
      const point = Number(code);
      return Number.isFinite(point) && point >= 0 && point <= 0x10ffff ? String.fromCodePoint(point) : _;
    })
    .replace(/&#x([\da-f]+);/gi, (_, code) => {
      const point = parseInt(code, 16);
      return Number.isFinite(point) && point >= 0 && point <= 0x10ffff ? String.fromCodePoint(point) : _;
    });
}

async function translateWithGoogleCloud(env, original, target = 'en') {
  const apiKey = String(env.GOOGLE_TRANSLATE_API_KEY || '').trim();
  if (!apiKey) throw new Error('Google Cloud Translation belum dikonfigurasi. Tambahkan Secret GOOGLE_TRANSLATE_API_KEY pada Worker Production.');

  const endpoint = 'https://translation.googleapis.com/language/translate/v2';
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'content-type': 'application/json; charset=utf-8', accept: 'application/json', 'x-goog-api-key': apiKey },
    body: JSON.stringify({ q: original.slice(0, 5000), target: target === 'id' ? 'id' : 'en', format: 'text' }),
    signal: AbortSignal.timeout(15000)
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = payload?.error?.message || `Google Cloud Translation mengembalikan HTTP ${response.status}.`;
    throw new Error(text(message, 240));
  }
  const first = payload?.data?.translations?.[0];
  const translated = cleanDescription(decodeGoogleTranslatedText(first?.translatedText || ''), 6000);
  if (!translated) throw new Error('Google Cloud Translation tidak mengembalikan teks terjemahan.');
  return {
    text: translated,
    sourceLanguage: text(first?.detectedSourceLanguage || detectSynopsisSourceLanguage(original), 12),
    provider: 'google_translate'
  };
}

async function translateWithWorkersAI(env, original, target = 'en') {
  if (!env.AI || typeof env.AI.run !== 'function') {
    throw new Error('Cloudflare Workers AI belum tersedia. Periksa binding [ai] binding = "AI".');
  }
  const namaTarget = target === 'id' ? 'Bahasa Indonesia' : 'Bahasa Inggris';
  const messages = [
    {
      role: 'system',
      content: `Kamu adalah penerjemah profesional sinopsis anime. Terjemahkan seluruh teks sumber secara lengkap ke ${namaTarget} yang alami, jelas, dan setia pada makna asli. Jangan meringkas, memotong, menambah informasi, atau membuat fakta baru. Pertahankan nama karakter, judul anime, nama tempat, organisasi, istilah khusus, dan keterangan sumber di akhir teks. Jika teks sudah berbahasa ${namaTarget}, kembalikan tanpa perubahan. Keluarkan hanya hasil terjemahan utuh tanpa pengantar, catatan tambahan, atau tanda kutip pembungkus.`
    },
    {
      role: 'user',
      content: `Terjemahkan sinopsis berikut secara utuh ke ${namaTarget}. Jangan memotong kalimat.\n\n${original.slice(0, 5000)}`
    }
  ];
  const kandidatModel = [
    { id: '@cf/meta/llama-3.3-70b-instruct-fp8-fast', params: { messages, max_tokens: 2048, temperature: 0.1, top_p: 0.85 } },
    { id: '@cf/zai-org/glm-4.7-flash', params: { messages, max_completion_tokens: 4096, temperature: 0.1, top_p: 0.85 } }
  ];
  const errors = [];
  for (const model of kandidatModel) {
    try {
      const result = await env.AI.run(model.id, model.params);
      const finishReason = String(result?.choices?.[0]?.finish_reason || '').toLowerCase();
      if (finishReason === 'length') {
        throw new Error(`Terjemahan terpotong batas token (${model.id}).`);
      }
      const generated = result?.choices?.[0]?.message?.content || result?.response || result?.translated_text || '';
      const cek = validasiHasilTerjemahan(original, generated, target);
      if (!cek.ok) throw new Error(`${model.id}: ${cek.reason}`);
      return {
        text: cek.text,
        sourceLanguage: detectSynopsisSourceLanguage(original),
        provider: 'cloudflare_ai'
      };
    } catch (error) {
      errors.push(`${model.id}: ${text(error?.message || 'Gagal.', 120)}`);
    }
  }
  throw new Error(text(errors.join(' | ') || 'Cloudflare Workers AI gagal menerjemahkan.', 240));
}

async function translateWithProvider(env, provider, original, target = 'en') {
  if (provider === 'google_translate') return translateWithGoogleCloud(env, original, target);
  if (provider === 'cloudflare_ai') return translateWithWorkersAI(env, original, target);
  throw new Error('Provider terjemahan tidak dikenal.');
}

async function translationProviderOrder(db) {
  const primarySaved = await appSetting(db, 'translation_primary_provider', 'cloudflare_ai');
  const primary = primarySaved === 'google_translate' ? 'google_translate' : 'cloudflare_ai';
  const fallbackEnabled = (await appSetting(db, 'translation_fallback_enabled', '1')) !== '0';
  const fallback = primary === 'google_translate' ? 'cloudflare_ai' : 'google_translate';
  return fallbackEnabled ? [primary, fallback] : [primary];
}


// Terjemahkan sinopsis ke bahasa yang diminta ('en' bawaan, atau 'id') dan
// simpan hasilnya di database. Dipanggil sekali saja per judul supaya pemanggilan
// AI (Cloudflare / Google) tidak berulang.
async function terjemahkanSinopsisKe(env, value, arah = 'en') {
  const original = cleanDescription(value, 6000);
  const kosong = { text: '', status: 'empty', provider: '' };
  if (!original) return kosong;
  const sudahBenar = arah === 'id'
    ? looksIndonesianSynopsis(original)
    : (detectSynopsisSourceLanguage(original) === 'en' && !looksIndonesianSynopsis(original));
  if (sudahBenar) return { text: original, status: arah === 'id' ? 'already_id' : 'already_en', provider: 'none' };
  const order = await translationProviderOrder(env.DB);
  const errors = [];
  for (const provider of order) {
    try {
      const hasil = await translateWithProvider(env, provider, original, arah);
      const cek = validasiHasilTerjemahan(original, hasil.text, arah);
      if (!cek.ok) throw new Error(cek.reason);
      return { text: cek.text, status: 'translated', provider: hasil.provider || provider };
    } catch (error) {
      errors.push(`${provider}: ${text(error?.message || 'Terjemahan gagal.', 160)}`);
    }
  }
  return { text: '', status: 'failed', provider: order[0] || '', error: text(errors.join(' | '), 300) };
}

// Isi kolom sinopsis dua bahasa (synopsis_id dari synopsis EN, dan synopsis EN dari synopsis_id)
// untuk judul yang belum lengkap. Dijalankan bertahap oleh cron.
async function lengkapiSinopsisIndonesia(env, batas = 3) {
  if ((await appSetting(env.DB, 'translate_synopsis_enabled', '1')) === '0') return { diperiksa: 0, terisi: 0, gagal: 0, sisa: 0 };
  const kuota = Math.min(6, Math.max(1, batas));
  let diperiksa = 0, terisi = 0, gagal = 0;

  const barisId = await env.DB.prepare(`SELECT slug, synopsis FROM anime
    WHERE synopsis != '' AND synopsis_id = '' ORDER BY updated_at ASC LIMIT ?`).bind(kuota).all();
  for (const row of barisId.results || []) {
    diperiksa++;
    const hasil = await terjemahkanSinopsisKe(env, row.synopsis, 'id');
    if (hasil.text) {
      await env.DB.prepare(`UPDATE anime SET synopsis_id = ?, updated_at = CURRENT_TIMESTAMP WHERE slug = ?`).bind(hasil.text, row.slug).run();
      terisi++;
    } else { gagal++; }
  }

  const sisaKuota = kuota - diperiksa;
  if (sisaKuota > 0) {
    const barisEn = await env.DB.prepare(`SELECT slug, synopsis_id FROM anime
      WHERE synopsis = '' AND synopsis_id != '' ORDER BY updated_at ASC LIMIT ?`).bind(sisaKuota).all();
    for (const row of barisEn.results || []) {
      diperiksa++;
      const hasil = await terjemahkanSinopsisKe(env, row.synopsis_id, 'en');
      if (hasil.text) {
        await env.DB.prepare(`UPDATE anime SET synopsis = ?, synopsis_translation_status = ?, synopsis_translation_language = 'en', synopsis_translation_provider = ?, updated_at = CURRENT_TIMESTAMP WHERE slug = ?`)
          .bind(hasil.text, hasil.status, hasil.provider || '', row.slug).run();
        terisi++;
      } else { gagal++; }
    }
  }

  const sisa = await env.DB.prepare(`SELECT COUNT(*) AS n FROM anime
    WHERE (synopsis != '' AND synopsis_id = '') OR (synopsis = '' AND synopsis_id != '')`).first();
  return { diperiksa, terisi, gagal, sisa: Number(sisa?.n || 0) };
}

async function translateSynopsisToEnglish(env, value, enabled = true) {
  const original = cleanDescription(value, 6000);
  if (!original) return { text: '', original: '', status: 'empty', sourceLanguage: '', provider: '' };
  if (!enabled) return { text: original, original, status: 'disabled', sourceLanguage: detectSynopsisSourceLanguage(original), provider: '' };
  // Sudah bahasa Inggris (dan bukan Indonesia): tidak perlu diterjemahkan lagi.
  if (detectSynopsisSourceLanguage(original) === 'en' && !looksIndonesianSynopsis(original)) {
    return { text: original, original, status: 'already_en', sourceLanguage: 'en', provider: 'none' };
  }

  const order = await translationProviderOrder(env.DB);
  const errors = [];
  for (const provider of order) {
    try {
      const result = await translateWithProvider(env, provider, original, 'en');
      const cek = validasiHasilTerjemahan(original, result.text, 'en');
      if (!cek.ok) throw new Error(cek.reason);
      return {
        text: cek.text,
        original,
        status: cek.text === original ? 'unchanged' : 'translated',
        sourceLanguage: result.sourceLanguage || detectSynopsisSourceLanguage(original),
        provider: result.provider || provider,
        error: ''
      };
    } catch (error) {
      errors.push(`${provider}: ${text(error?.message || 'Terjemahan gagal.', 180)}`);
    }
  }
  return {
    text: original,
    original,
    status: 'failed',
    sourceLanguage: detectSynopsisSourceLanguage(original),
    provider: order[0] || '',
    error: text(errors.join(' | ') || 'Semua provider terjemahan gagal.', 400)
  };
}

function aniListTrailerUrl(trailer) {
  const id = text(trailer?.id, 120);
  const site = text(trailer?.site, 40).toLowerCase();
  if (!id) return '';
  if (site === 'youtube') return `https://www.youtube.com/watch?v=${encodeURIComponent(id)}`;
  if (site === 'dailymotion') return `https://www.dailymotion.com/video/${encodeURIComponent(id)}`;
  return '';
}

async function requestMetadataJson(url, provider, options = {}, retry429 = 0) {
  let response = null;
  let latencyMs = 0;
  for (let attempt = 0; attempt <= retry429; attempt++) {
    const started = Date.now();
    response = await fetch(url, { ...options, signal: AbortSignal.timeout(15000) });
    latencyMs += Date.now() - started;
    if (response.status !== 429 || attempt === retry429) break;
    const retryValue = Number(response.headers.get('retry-after'));
    const retryAfter = Number.isFinite(retryValue) && retryValue > 0 ? Math.min(30, Math.max(1, retryValue)) : 2;
    try { await response.body?.cancel(); } catch { /* response may already be closed */ }
    await new Promise(resolve => setTimeout(resolve, retryAfter * 1000));
  }
  if (!response?.ok) {
    const error = new Error(`${provider} HTTP ${response?.status || 'network error'}${response?.status === 429 ? ' (rate limit)' : ''}`);
    error.httpStatus = response?.status || 0;
    error.latencyMs = latencyMs;
    throw error;
  }
  return { payload: await response.json(), httpStatus: response.status, latencyMs, headers: response.headers };
}

function metadataScore(value) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : null;
}

async function fetchMalMetadata(title, env) {
  const clientId = String(env.MAL_CLIENT_ID || '').trim();
  if (!clientId) {
    const error = new Error('MAL_CLIENT_ID belum diatur. Buat aplikasi di MyAnimeList Developer API lalu simpan Client ID sebagai Secret Production.');
    error.notConfigured = true;
    error.httpStatus = 0;
    error.latencyMs = 0;
    throw error;
  }
  const url = new URL('https://api.myanimelist.net/v2/anime');
  url.searchParams.set('q', title);
  url.searchParams.set('limit', '10');
  url.searchParams.set('fields', 'main_picture,alternative_titles,synopsis,mean,status,start_date,media_type,genres,num_episodes');
  const request = await requestMetadataJson(url.toString(), 'MyAnimeList Official', {
    headers: { accept: 'application/json', 'X-MAL-CLIENT-ID': clientId }
  }, 1);
  const candidates = Array.isArray(request.payload?.data) ? request.payload.data.map(row => row.node || row) : [];
  let selected = null;
  let score = 0;
  for (const item of candidates) {
    const alternatives = item.alternative_titles || {};
    const current = matchScore(title, [item.title, alternatives.en, alternatives.ja, ...(alternatives.synonyms || [])]);
    if (current > score) { selected = item; score = current; }
  }
  if (!selected || score < 0.30) return { metadata: null, httpStatus: request.httpStatus, latencyMs: request.latencyMs };
  const picture = selected.main_picture || {};
  const poster = safeHttpsUrl(picture.large || picture.medium || '');
  const startDate = String(selected.start_date || '');
  return {
    httpStatus: request.httpStatus, latencyMs: request.latencyMs,
    metadata: {
      source: 'MyAnimeList Official API', id: String(selected.id ?? ''), malId: String(selected.id ?? ''),
      mediaType: String(selected.media_type || '').toLowerCase() === 'movie' ? 'movie' : 'tv',
      synopsis: cleanDescription(selected.synopsis, 6000), poster, cover: poster, trailerUrl: '',
      score: metadataScore(selected.mean), status: text(selected.status, 60),
      year: Number(startDate.slice(0, 4)) || null, season: '',
      genres: Array.isArray(selected.genres) ? selected.genres.map(item => text(item.name, 40)).filter(Boolean) : []
    }
  };
}

function mapJikanCompatibleResult(item, sourceLabel) {
  if (!item) return null;
  const webp = item.images?.webp || {};
  const jpg = item.images?.jpg || {};
  const poster = safeHttpsUrl(webp.large_image_url || jpg.large_image_url || webp.image_url || jpg.image_url || webp.small_image_url || jpg.small_image_url || '');
  const trailerUrl = safeHttpsUrl(item.trailer?.url || (item.trailer?.youtube_id ? `https://www.youtube.com/watch?v=${item.trailer.youtube_id}` : ''));
  return {
    source: sourceLabel, id: String(item.mal_id ?? ''), malId: String(item.mal_id ?? ''),
    mediaType: String(item.type || '').toLowerCase() === 'movie' ? 'movie' : 'tv',
    synopsis: cleanDescription(item.synopsis, 6000), poster, cover: poster, trailerUrl,
    score: metadataScore(item.score), status: text(item.status, 60),
    year: Number(item.year || item.aired?.prop?.from?.year) || null,
    season: text(item.season, 30),
    genres: Array.isArray(item.genres) ? item.genres.map(value => text(value.name, 40)).filter(Boolean) : []
  };
}

async function fetchTenraiMetadata(title, env) {
  const url = new URL('https://api.tenrai.org/v1/anime');
  url.searchParams.set('q', title);
  url.searchParams.set('limit', '10');
  url.searchParams.set('sfw', 'true');
  const request = await requestMetadataJson(url.toString(), 'Tenrai', {
    headers: { accept: 'application/json', 'user-agent': 'AnimeStreamMetadata/1.7', ...(String(env.TENRAI_SERVER_KEY || '').trim() ? { 'X-Server-Key': String(env.TENRAI_SERVER_KEY).trim() } : {}) }
  }, 1);
  const candidates = Array.isArray(request.payload?.data) ? request.payload.data : [];
  let selected = null;
  let score = 0;
  for (const item of candidates) {
    const current = matchScore(title, [item.title, item.title_english, item.title_japanese, ...(item.title_synonyms || [])]);
    if (current > score) { selected = item; score = current; }
  }
  if (!selected || score < 0.30) return { metadata: null, httpStatus: request.httpStatus, latencyMs: request.latencyMs };
  return { httpStatus: request.httpStatus, latencyMs: request.latencyMs, metadata: mapJikanCompatibleResult(selected, 'Tenrai (MAL-compatible API)') };
}

async function fetchJikanPrivateMetadata(title, env) {
  const configuredBase = String(env.JIKAN_API_BASE_URL || '').trim().replace(/\/+$/, '');
  if (!configuredBase) {
    const error = new Error('Jikan Public API telah dihentikan. Untuk menguji Jikan, atur JIKAN_API_BASE_URL ke instance Jikan milik sendiri. Gunakan Tenrai untuk API pengganti publik.');
    error.notConfigured = true;
    error.httpStatus = 0;
    error.latencyMs = 0;
    throw error;
  }
  const base = configuredBase.endsWith('/v4') ? configuredBase : `${configuredBase}/v4`;
  const url = new URL(`${base}/anime`);
  url.searchParams.set('q', title);
  url.searchParams.set('limit', '10');
  url.searchParams.set('sfw', 'true');
  const request = await requestMetadataJson(url.toString(), 'Jikan Self-hosted', {
    headers: { accept: 'application/json', 'user-agent': 'AnimeStreamMetadata/1.7' }
  }, 1);
  const candidates = Array.isArray(request.payload?.data) ? request.payload.data : [];
  let selected = null;
  let score = 0;
  for (const item of candidates) {
    const current = matchScore(title, [item.title, item.title_english, item.title_japanese, ...(item.title_synonyms || [])]);
    if (current > score) { selected = item; score = current; }
  }
  if (!selected || score < 0.30) return { metadata: null, httpStatus: request.httpStatus, latencyMs: request.latencyMs };
  return { httpStatus: request.httpStatus, latencyMs: request.latencyMs, metadata: mapJikanCompatibleResult(selected, 'Jikan Self-hosted') };
}

async function fetchAniListMetadata(title) {
  const query = `query ($search: String!) { Page(perPage: 10) { media(search: $search, type: ANIME, isAdult: false) { id idMal title { romaji english native userPreferred } synonyms coverImage { extraLarge large medium } bannerImage trailer { id site } description(asHtml: false) averageScore status seasonYear season genres format } } }`;
  const request = await requestMetadataJson('https://graphql.anilist.co', 'AniList', {
    method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({ query, variables: { search: title } })
  }, 1);
  if (request.payload?.errors?.length) {
    const error = new Error(text(request.payload.errors[0]?.message || 'AniList GraphQL error', 300));
    error.httpStatus = Number(request.payload.errors[0]?.status || request.httpStatus);
    error.latencyMs = request.latencyMs;
    throw error;
  }
  const candidates = request.payload?.data?.Page?.media ?? [];
  let item = null;
  let score = 0;
  for (const candidate of candidates) {
    const current = matchScore(title, [candidate.title?.romaji, candidate.title?.english, candidate.title?.native, candidate.title?.userPreferred, ...(candidate.synonyms ?? [])]);
    if (current > score) { item = candidate; score = current; }
  }
  if (!item || score < 0.30) return { metadata: null, httpStatus: request.httpStatus, latencyMs: request.latencyMs };
  const poster = safeHttpsUrl(item.coverImage?.extraLarge || item.coverImage?.large || item.coverImage?.medium || '');
  const banner = safeHttpsUrl(item.bannerImage);
  return {
    httpStatus: request.httpStatus, latencyMs: request.latencyMs,
    metadata: {
      source: 'AniList', id: String(item.id ?? ''), aniListId: String(item.id ?? ''), malId: String(item.idMal ?? ''),
      mediaType: String(item.format ?? '').toUpperCase() === 'MOVIE' ? 'movie' : 'tv',
      synopsis: cleanDescription(item.description, 6000), poster, banner, cover: banner || poster,
      trailerUrl: aniListTrailerUrl(item.trailer),
      score: Number.isFinite(Number(item.averageScore)) && Number(item.averageScore) > 0 ? Number(item.averageScore) / 10 : null,
      status: text(item.status, 60), year: Number(item.seasonYear) || null,
      season: text(item.season, 30), genres: Array.isArray(item.genres) ? item.genres.map(value => text(value, 40)).filter(Boolean) : []
    }
  };
}

async function fetchKitsuMetadata(title) {
  const url = new URL('https://kitsu.io/api/edge/anime');
  url.searchParams.set('filter[text]', title);
  url.searchParams.set('page[limit]', '10');
  const request = await requestMetadataJson(url.toString(), 'Kitsu', {
    headers: { accept: 'application/vnd.api+json', 'content-type': 'application/vnd.api+json', 'user-agent': 'AnimeStreamMetadata/1.7' }
  }, 1);
  const candidates = Array.isArray(request.payload?.data) ? request.payload.data : [];
  let selected = null;
  let score = 0;
  for (const item of candidates) {
    const attr = item.attributes || {};
    const names = attr.titles || {};
    const current = matchScore(title, [attr.canonicalTitle, names.en, names.en_us, names.en_jp, names.ja_jp, attr.slug]);
    if (current > score) { selected = item; score = current; }
  }
  if (!selected || score < 0.30) return { metadata: null, httpStatus: request.httpStatus, latencyMs: request.latencyMs };
  const attr = selected.attributes || {};
  const posterImage = attr.posterImage || {};
  const coverImage = attr.coverImage || {};
  const poster = safeHttpsUrl(posterImage.original || posterImage.large || posterImage.medium || posterImage.small || posterImage.tiny || '');
  const cover = safeHttpsUrl(coverImage.original || coverImage.large || coverImage.small || '') || poster;
  const youtubeId = text(attr.youtubeVideoId, 100);
  const rating = metadataScore(attr.averageRating);
  const parsedYear = Number(String(attr.startDate || '').slice(0, 4)) || null;
  return {
    httpStatus: request.httpStatus, latencyMs: request.latencyMs,
    metadata: {
      source: 'Kitsu', id: String(selected.id || ''), kitsuId: String(selected.id || ''),
      mediaType: String(attr.subtype || '').toLowerCase() === 'movie' ? 'movie' : 'tv',
      synopsis: cleanDescription(attr.synopsis, 6000), poster, cover,
      trailerUrl: youtubeId ? `https://www.youtube.com/watch?v=${encodeURIComponent(youtubeId)}` : '',
      score: rating ? rating / 10 : null, status: text(attr.status, 60), year: parsedYear,
      season: '', genres: []
    }
  };
}

const TMDB_TV_GENRES = {
  16: 'Animation', 18: 'Drama', 35: 'Comedy', 80: 'Crime', 99: 'Documentary',
  10751: 'Family', 10759: 'Action & Adventure', 10762: 'Kids', 9648: 'Mystery',
  10763: 'News', 10764: 'Reality', 10765: 'Sci-Fi & Fantasy', 10766: 'Soap',
  10767: 'Talk', 10768: 'War & Politics', 37: 'Western'
};
const TMDB_MOVIE_GENRES = {
  12: 'Adventure', 14: 'Fantasy', 16: 'Animation', 18: 'Drama', 27: 'Horror',
  28: 'Action', 35: 'Comedy', 36: 'History', 37: 'Western', 53: 'Thriller',
  80: 'Crime', 99: 'Documentary', 878: 'Science Fiction', 9648: 'Mystery',
  10402: 'Music', 10749: 'Romance', 10751: 'Family', 10752: 'War', 10770: 'TV Movie'
};

async function fetchTMDBMetadata(title, env) {
  const token = String(env.TMDB_ACCESS_TOKEN || '').trim();
  if (!token) {
    const error = new Error('TMDB_ACCESS_TOKEN belum diatur sebagai Secret Production.');
    error.notConfigured = true;
    error.httpStatus = 0;
    error.latencyMs = 0;
    throw error;
  }
  const headers = { accept: 'application/json', authorization: `Bearer ${token}` };
  const search = async kind => {
    const url = new URL(`https://api.themoviedb.org/3/search/${kind}`);
    url.searchParams.set('query', title);
    url.searchParams.set('include_adult', 'false');
    url.searchParams.set('language', 'en-US');
    url.searchParams.set('page', '1');
    return requestMetadataJson(url.toString(), 'TMDB', { headers }, 1);
  };
  let request = await search('tv');
  let candidates = Array.isArray(request.payload?.results) ? request.payload.results : [];
  let selected = null;
  let score = 0;
  const pick = (items, keys) => {
    let chosen = null; let chosenScore = 0;
    for (const candidate of items) {
      const current = matchScore(title, keys.map(key => candidate[key]));
      if (current > chosenScore) { chosen = candidate; chosenScore = current; }
    }
    return { selected: chosen, score: chosenScore };
  };
  ({ selected, score } = pick(candidates, ['name', 'original_name']));
  let mediaType = 'tv';
  let totalLatency = request.latencyMs;
  if (!selected || score < 0.30) {
    request = await search('movie');
    totalLatency += request.latencyMs;
    candidates = Array.isArray(request.payload?.results) ? request.payload.results : [];
    ({ selected, score } = pick(candidates, ['title', 'original_title']));
    mediaType = 'movie';
  }
  if (!selected || score < 0.30) return { metadata: null, httpStatus: request.httpStatus, latencyMs: totalLatency };
  const poster = selected.poster_path ? safeHttpsUrl(`https://image.tmdb.org/t/p/w500${selected.poster_path}`) : '';
  const cover = selected.backdrop_path ? safeHttpsUrl(`https://image.tmdb.org/t/p/w1280${selected.backdrop_path}`) : poster;
  const genreIds = Array.isArray(selected.genre_ids) ? selected.genre_ids : [];
  const firstDate = mediaType === 'movie' ? selected.release_date : selected.first_air_date;
  return {
    httpStatus: request.httpStatus, latencyMs: totalLatency,
    metadata: {
      source: 'TMDB', id: String(selected.id || ''), tmdbId: String(selected.id || ''),
      mediaType, synopsis: cleanDescription(selected.overview, 6000), poster, cover,
      trailerUrl: '', score: metadataScore(selected.vote_average), status: '',
      year: Number(String(firstDate || '').slice(0, 4)) || null, season: '',
      genres: genreIds.map(id => (mediaType === 'movie' ? TMDB_MOVIE_GENRES : TMDB_TV_GENRES)[id]).filter(Boolean)
    }
  };
}

function decodeXmlEntities(value) {
  return String(value ?? '')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'").replace(/&amp;/g, '&')
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)));
}

function xmlAttribute(attributes, name) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = String(attributes || '').match(new RegExp(`(?:^|\\s)${escaped}\\s*=\\s*(["'])(.*?)\\1`, 'i'));
  return match ? decodeXmlEntities(match[2]) : '';
}

function xmlElementText(fragment) {
  return decodeXmlEntities(String(fragment || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim());
}

function normalizeAnnArtwork(value) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  if (raw.startsWith('//')) return safeHttpsUrl(`https:${raw}`);
  if (raw.startsWith('/')) return safeHttpsUrl(`https://cdn.animenewsnetwork.com${raw}`);
  return safeHttpsUrl(raw);
}

function parseAnnAnimeXml(xml, requestedTitle) {
  const entries = [...String(xml || '').matchAll(/<anime\b([^>]*)>([\s\S]*?)<\/anime\s*>/gi)];
  let selected = null;
  let bestScore = 0;
  for (const entry of entries) {
    const rootAttributes = entry[1] || '';
    const body = entry[2] || '';
    const rootName = xmlAttribute(rootAttributes, 'name');
    const id = xmlAttribute(rootAttributes, 'id');
    const infoItems = [];
    const infoRegex = /<info\b([^>]*?)(?:\s*\/\s*>|>([\s\S]*?)<\/info\s*>)/gi;
    for (const info of body.matchAll(infoRegex)) {
      const attrs = info[1] || '';
      const type = xmlAttribute(attrs, 'type');
      const src = xmlAttribute(attrs, 'src') || xmlAttribute(info[2] || '', 'src');
      const value = xmlElementText(info[2] || '');
      infoItems.push({ type, src, value, lang: xmlAttribute(attrs, 'lang') });
    }
    // Some ANN responses include name on the <anime> element, while others expose
    // the canonical name only through <info type="Main title">.
    const mainTitle = infoItems.find(item => /main title/i.test(item.type))?.value || '';
    const name = rootName || mainTitle;
    const alternativeTitles = infoItems.filter(item => /alternative title/i.test(item.type)).map(item => item.value).filter(Boolean);
    const score = matchScore(requestedTitle, [rootName, mainTitle, ...alternativeTitles]);
    if (score > bestScore) {
      selected = { id, name, type: xmlAttribute(rootAttributes, 'type'), infoItems };
      bestScore = score;
    }
  }
  if (!selected || bestScore < 0.30) return null;
  const getInfo = pattern => selected.infoItems.find(item => pattern.test(item.type))?.value || '';
  const picture = selected.infoItems.find(item => /picture/i.test(item.type) && item.src)?.src || '';
  const poster = normalizeAnnArtwork(picture);
  const vintage = getInfo(/vintage/i);
  const year = Number(vintage.match(/\b(?:19|20)\d{2}\b/)?.[0]) || null;
  const genresValue = getInfo(/genres/i);
  const ratingValue = getInfo(/average\s*rating/i);
  const episodeValue = getInfo(/(?:number of )?episodes/i);
  const id = String(selected.id || '');
  return {
    source: 'Anime News Network', id, annId: id,
    sourceUrl: id ? `https://www.animenewsnetwork.com/encyclopedia/anime.php?id=${encodeURIComponent(id)}` : '',
    mediaType: /movie/i.test(selected.type) ? 'movie' : 'tv',
    synopsis: cleanDescription(getInfo(/plot summary/i), 6000),
    poster, cover: poster, trailerUrl: '', score: metadataScore(ratingValue),
    status: '', year, season: '', episodeCount: Number(episodeValue) || null,
    genres: genresValue.split(/[,;]/).map(value => text(value, 40)).filter(Boolean)
  };
}

async function requestAnnXml(url) {
  let response = null;
  let latencyMs = 0;
  for (let attempt = 0; attempt < 3; attempt++) {
    const started = Date.now();
    response = await fetch(url, {
      headers: { accept: 'application/xml,text/xml;q=0.9,*/*;q=0.5', 'user-agent': 'AnimeStreamMetadata/1.7 (+https://www.animenewsnetwork.com/encyclopedia/)' },
      signal: AbortSignal.timeout(18000)
    });
    latencyMs += Date.now() - started;
    if (response.ok) break;
    const status = response.status;
    try { await response.body?.cancel(); } catch { /* response may already be closed */ }
    if (![429, 503].includes(status) || attempt === 2) {
      const error = new Error(`Anime News Network HTTP ${status}`);
      error.httpStatus = status;
      error.latencyMs = latencyMs;
      throw error;
    }
    await new Promise(resolve => setTimeout(resolve, 1500 * (attempt + 1)));
  }
  if (!response?.ok) {
    const error = new Error(`Anime News Network HTTP ${response?.status || 'network error'}`);
    error.httpStatus = response?.status || 0;
    error.latencyMs = latencyMs;
    throw error;
  }
  return { xml: await response.text(), httpStatus: response.status, latencyMs };
}

async function fetchANNMetadata(title, env) {
  const cacheKey = normalizeComparable(title).slice(0, 180) || String(title).toLowerCase();
  const cached = await env.DB.prepare(`SELECT payload_json, expires_at FROM metadata_response_cache WHERE provider = 'ann' AND cache_key = ?`).bind(cacheKey).first();
  if (cached && Number(cached.expires_at) > Date.now()) {
    let metadata = null;
    try { metadata = JSON.parse(cached.payload_json); } catch { metadata = null; }
    return { metadata, httpStatus: 200, latencyMs: 0, cached: true };
  }
  const url = new URL('https://cdn.animenewsnetwork.com/encyclopedia/api.xml');
  url.searchParams.set('anime', `~${title}`);
  const request = await requestAnnXml(url.toString());
  const metadata = parseAnnAnimeXml(request.xml, title);
  // ANN asks API clients to cache results and avoid repeated requests. Positive results are cached for 30 days,
  // negative searches for 12 hours so a typo or a newly-added entry can be checked again later.
  const expiresAt = Date.now() + (metadata ? 30 * 24 * 60 * 60 * 1000 : 12 * 60 * 60 * 1000);
  await env.DB.prepare(`INSERT INTO metadata_response_cache (provider, cache_key, payload_json, expires_at, updated_at)
    VALUES ('ann', ?, ?, ?, CURRENT_TIMESTAMP)
    ON CONFLICT(provider, cache_key) DO UPDATE SET payload_json = excluded.payload_json, expires_at = excluded.expires_at, updated_at = CURRENT_TIMESTAMP`)
    .bind(cacheKey, JSON.stringify(metadata), expiresAt).run();
  return { metadata, httpStatus: request.httpStatus, latencyMs: request.latencyMs, cached: false };
}

const METADATA_PROVIDER_ORDER = ['kitsu', 'ann', 'tenrai', 'tmdb', 'mal', 'anilist', 'jikan'];
const METADATA_PROVIDER_LABELS = {
  kitsu: 'Kitsu', ann: 'Anime News Network', tenrai: 'Tenrai (MAL-compatible)', tmdb: 'TMDB',
  mal: 'MyAnimeList Official', anilist: 'AniList', jikan: 'Jikan (self-hosted)'
};

function parseMetadataPriority(value) {
  const aliases = {
    mal_first: ['mal', 'tenrai', 'kitsu', 'ann', 'tmdb', 'anilist', 'jikan'],
    anilist_first: ['anilist', 'kitsu', 'ann', 'tenrai', 'tmdb', 'mal', 'jikan'],
    kitsu_first: ['kitsu', 'ann', 'tenrai', 'tmdb', 'mal', 'anilist', 'jikan'],
    ann_first: ['ann', 'kitsu', 'tenrai', 'tmdb', 'mal', 'anilist', 'jikan'],
    tmdb_first: ['tmdb', 'kitsu', 'ann', 'tenrai', 'mal', 'anilist', 'jikan'],
    tenrai_first: ['tenrai', 'kitsu', 'ann', 'tmdb', 'mal', 'anilist', 'jikan']
  };
  if (aliases[value]) return aliases[value];
  const parsed = String(value || '').split(',').map(item => item.trim().toLowerCase()).filter(item => METADATA_PROVIDER_ORDER.includes(item));
  return [...new Set([...parsed, ...METADATA_PROVIDER_ORDER])];
}

async function fetchOneMetadataProvider(title, provider, env) {
  const started = Date.now();
  try {
    let result;
    if (provider === 'kitsu') result = await fetchKitsuMetadata(title);
    else if (provider === 'ann') result = await fetchANNMetadata(title, env);
    else if (provider === 'tenrai') result = await fetchTenraiMetadata(title, env);
    else if (provider === 'tmdb') result = await fetchTMDBMetadata(title, env);
    else if (provider === 'mal') result = await fetchMalMetadata(title, env);
    else if (provider === 'anilist') result = await fetchAniListMetadata(title);
    else if (provider === 'jikan') result = await fetchJikanPrivateMetadata(title, env);
    else throw new Error(`Provider tidak dikenal: ${provider}`);
    return {
      provider, label: METADATA_PROVIDER_LABELS[provider], metadata: result.metadata || null,
      httpStatus: Number(result.httpStatus || 0), latencyMs: Number(result.latencyMs || (Date.now() - started)),
      configured: true, error: '', found: Boolean(result.metadata)
    };
  } catch (error) {
    return {
      provider, label: METADATA_PROVIDER_LABELS[provider], metadata: null,
      httpStatus: Number(error?.httpStatus || 0), latencyMs: Number(error?.latencyMs || (Date.now() - started)),
      configured: !error?.notConfigured, error: text(error?.message || `${METADATA_PROVIDER_LABELS[provider]} gagal`, 250), found: false
    };
  }
}

async function lookupSingleProvider(title, provider, env) {
  const variants = metadataSearchVariants(title);
  let lastResult = { provider, label: METADATA_PROVIDER_LABELS[provider], metadata: null, httpStatus: 0, latencyMs: 0, configured: true, error: '', found: false };
  let totalLatency = 0;
  for (const variant of variants) {
    lastResult = await fetchOneMetadataProvider(variant, provider, env);
    totalLatency += Number(lastResult.latencyMs || 0);
    if (lastResult.metadata || lastResult.error) return { ...lastResult, latencyMs: totalLatency };
  }
  return { ...lastResult, latencyMs: totalLatency };
}

function combineMetadata(providerResults, priority) {
  const ordered = parseMetadataPriority(priority).map(provider => providerResults[provider]?.metadata).filter(Boolean);
  if (!ordered.length) return null;
  const take = key => ordered.find(item => item[key] !== null && item[key] !== undefined && item[key] !== '')?.[key] ?? '';
  const genres = [...new Set(ordered.flatMap(item => item.genres || []))];
  const idSource = ordered[0];
  return {
    source: ordered.map(item => item.source).join(' + '), id: idSource.id || '',
    kitsuId: providerResults.kitsu?.metadata?.id || '', tmdbId: providerResults.tmdb?.metadata?.id || '',
    annId: providerResults.ann?.metadata?.annId || '',
    malId: providerResults.mal?.metadata?.malId || providerResults.tenrai?.metadata?.malId || providerResults.jikan?.metadata?.malId || '',
    aniListId: providerResults.anilist?.metadata?.aniListId || '',
    mediaType: take('mediaType') || 'tv', synopsis: take('synopsis'), poster: take('poster'), cover: ordered.find(item => item.banner)?.banner || ordered.find(item => item.cover && item.cover !== item.poster)?.cover || take('poster'),
    trailerUrl: take('trailerUrl'), score: take('score'), status: take('status'), year: take('year'), season: take('season'), genres
  };
}

async function lookupCombinedMetadataDetailed(title, priority, enabled, env) {
  const providerResults = {};
  const errors = [];
  const order = parseMetadataPriority(priority);
  for (const provider of order) {
    if (enabled && enabled[provider] === false) continue;
    const result = await lookupSingleProvider(title, provider, env);
    providerResults[provider] = result;
    if (result.error) errors.push(`${result.label}: ${result.error}`);
  }
  return { metadata: combineMetadata(providerResults, order.join(',')), providers: providerResults, errors };
}

async function loadMetadataProviderSettings(db, env) {
  const keys = ['kitsu', 'ann', 'tenrai', 'tmdb', 'mal', 'anilist', 'jikan'];
  const [priority, ...values] = await Promise.all([
    appSetting(db, 'metadata_priority', 'kitsu,ann,tenrai,tmdb,mal,anilist,jikan'),
    ...keys.map(key => appSetting(db, `use_${key}`, ['tmdb', 'mal', 'jikan'].includes(key) ? '0' : '1'))
  ]);
  const flags = Object.fromEntries(keys.map((key, index) => [key, values[index] !== '0']));
  return {
    priority: parseMetadataPriority(priority).join(','), enabled: flags,
    tmdbConfigured: Boolean(String(env.TMDB_ACCESS_TOKEN || '').trim()),
    malConfigured: Boolean(String(env.MAL_CLIENT_ID || '').trim()),
    jikanConfigured: Boolean(String(env.JIKAN_API_BASE_URL || '').trim())
  };
}

function isAllowedArtworkUrl(value) {
  const safe = safeHttpsUrl(value);
  if (!safe) return false;
  try {
    const host = new URL(safe).hostname.toLowerCase();
    return host === 'cdn.myanimelist.net' || /^s[1-4]\.anilist\.co$/.test(host) || host === 'media.kitsu.io' || host === 'image.tmdb.org' || host === 'cdn.animenewsnetwork.com';
  } catch {
    return false;
  }
}

function artworkProxyPath(value) {
  const safe = safeHttpsUrl(value);
  return safe && isAllowedArtworkUrl(safe) ? `/api/image?url=${encodeURIComponent(safe)}` : safe;
}

async function probeArtworkUrl(value) {
  const target = safeHttpsUrl(value);
  if (!target || !isAllowedArtworkUrl(target)) return { ok: false, status: 0, content_type: '', error: 'URL gambar bukan dari CDN metadata yang diizinkan.' };
  let response;
  try {
    const host = new URL(target).hostname;
    const headers = {
      accept: 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8',
      referer: host.endsWith('anilist.co') ? 'https://anilist.co/' : host === 'media.kitsu.io' ? 'https://kitsu.io/' : host === 'image.tmdb.org' ? 'https://www.themoviedb.org/' : host === 'cdn.animenewsnetwork.com' ? 'https://www.animenewsnetwork.com/' : 'https://myanimelist.net/'
    };
    response = await fetch(target, { method: 'HEAD', headers, signal: AbortSignal.timeout(9000) });
    if (!response.ok || !String(response.headers.get('content-type') || '').toLowerCase().startsWith('image/')) {
      try { await response.body?.cancel(); } catch { /* nothing to cancel */ }
      response = await fetch(target, { headers: { ...headers, range: 'bytes=0-0' }, signal: AbortSignal.timeout(9000) });
    }
    const contentType = response.headers.get('content-type') || '';
    const result = { ok: response.ok && /^image\//i.test(contentType), status: response.status, content_type: contentType, error: '' };
    try { await response.body?.cancel(); } catch { /* response may already be closed */ }
    if (!result.ok) result.error = 'CDN tidak mengembalikan respons gambar yang valid.';
    return result;
  } catch (error) {
    try { await response?.body?.cancel(); } catch { /* nothing to cancel */ }
    return { ok: false, status: 0, content_type: '', error: text(error?.message || 'Gagal mengakses CDN gambar.', 200) };
  }
}

async function appSetting(db, key, fallback = '') {
  const row = await db.prepare('SELECT setting_value FROM app_settings WHERE setting_key = ?').bind(key).first();
  return row?.setting_value ?? fallback;
}

function parseSettingJson(value, fallback) {
  try { return JSON.parse(String(value ?? '')); } catch { return fallback; }
}

function safeSlideLink(value) {
  const raw = text(value, 1000);
  if (raw.startsWith('/') && !raw.startsWith('//') && !raw.includes('\\')) return raw;
  return safeHttpsUrl(raw);
}

function normalizeHomeSlides(value) {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 8).map((item, index) => ({
    id: text(item?.id || `slide-${index + 1}`, 48) || `slide-${index + 1}`,
    enabled: item?.enabled !== false,
    eyebrow: text(item?.eyebrow || 'ANIMESTREAM FEATURED', 70),
    title: text(item?.title, 180),
    description: text(item?.description, 600),
    image_url: safeHttpsUrl(item?.image_url),
    poster_url: safeHttpsUrl(item?.poster_url),
    button_label: text(item?.button_label || 'Lihat Detail', 40) || 'Lihat Detail',
    link_url: safeSlideLink(item?.link_url)
  })).filter(item => item.title && item.image_url);
}

async function enrichPendingMetadata(env, maxItems = 10, priority = '', onlySlug = '', onProgress = null) {
  const pendingQuery = onlySlug
    ? `SELECT slug, title FROM anime WHERE slug = ? AND metadata_status = 'pending' AND manual_metadata = 0 LIMIT 1`
    : `SELECT slug, title FROM anime WHERE metadata_status = 'pending' AND manual_metadata = 0 ORDER BY created_at ASC LIMIT ?`;
  const pending = onlySlug
    ? await env.DB.prepare(pendingQuery).bind(onlySlug).all()
    : await env.DB.prepare(pendingQuery).bind(maxItems).all();
  const items = pending.results ?? [];
  let updated = 0;
  const providerSettings = await loadMetadataProviderSettings(env.DB, env);
  const translationEnabled = (await appSetting(env.DB, 'translate_synopsis_enabled', '1')) !== '0';
  const activePriority = priority ? parseMetadataPriority(priority).join(',') : providerSettings.priority;
  for (const [index, item] of items.entries()) {
    // AniList may be temporarily rate-limited; spacing metadata jobs reduces bursts.
    if (index > 0) await new Promise(resolve => setTimeout(resolve, 2200));
    const detail = await lookupCombinedMetadataDetailed(item.title, activePriority, providerSettings.enabled, env);
    const metadata = detail.metadata;
    if (metadata) {
      const status = metadata.poster ? 'done' : 'partial';
      const metadataError = metadata.poster ? '' : (detail.errors.join(' | ') || 'Metadata ditemukan, tetapi sumber tidak mengembalikan URL poster.');
      const synopsisTranslation = await translateSynopsisToEnglish(env, metadata.synopsis || '', translationEnabled);
      await env.DB.prepare(`UPDATE anime SET synopsis = CASE WHEN ? != '' THEN ? ELSE synopsis END,
        synopsis_original = CASE WHEN ? != '' THEN ? ELSE synopsis_original END,
        synopsis_translation_status = CASE WHEN ? != '' THEN ? ELSE synopsis_translation_status END,
        synopsis_translation_language = CASE WHEN ? != '' THEN ? ELSE synopsis_translation_language END,
        synopsis_translation_provider = CASE WHEN ? != '' THEN ? ELSE synopsis_translation_provider END,
        poster_url = CASE WHEN ? != '' THEN ? ELSE poster_url END,
        cover_url = CASE WHEN ? != '' THEN ? ELSE cover_url END,
        trailer_url = CASE WHEN ? != '' THEN ? ELSE trailer_url END,
        score = COALESCE(?, score), status = CASE WHEN ? != '' THEN ? ELSE status END,
        year = COALESCE(?, year), season = CASE WHEN ? != '' THEN ? ELSE season END,
        genres_json = CASE WHEN ? != '[]' THEN ? ELSE genres_json END,
        metadata_source = ?, metadata_id = ?, kitsu_id = ?, tmdb_id = ?, ann_id = ?, mal_id = ?, anilist_id = ?,
        media_type = CASE WHEN ? = 'movie' THEN 'movie' ELSE media_type END,
        metadata_status = ?, metadata_error = ?, updated_at = CURRENT_TIMESTAMP
        WHERE slug = ? AND manual_metadata = 0`)
        .bind(synopsisTranslation.text || '', synopsisTranslation.text || '',
          synopsisTranslation.original || '', synopsisTranslation.original || '',
          synopsisTranslation.status || '', synopsisTranslation.status || '',
          synopsisTranslation.sourceLanguage || '', synopsisTranslation.sourceLanguage || '',
          synopsisTranslation.provider || '', synopsisTranslation.provider || '',
          metadata.poster || '', metadata.poster || '',
          metadata.cover || '', metadata.cover || '', metadata.trailerUrl || '', metadata.trailerUrl || '',
          metadata.score, metadata.status || '', metadata.status || '', metadata.year,
          metadata.season || '', metadata.season || '', JSON.stringify(metadata.genres || []), JSON.stringify(metadata.genres || []),
          metadata.source, metadata.id || '', metadata.kitsuId || '', metadata.tmdbId || '', metadata.annId || '', metadata.malId || '', metadata.aniListId || '',
          metadata.mediaType || 'tv', status, metadataError, item.slug).run();
      updated++;
    } else {
      const diagnostic = detail.errors.length ? detail.errors.join(' | ') : 'Judul tidak ditemukan pada seluruh sumber metadata yang aktif.';
      await env.DB.prepare(`UPDATE anime SET metadata_status = 'not_found', metadata_error = ?, updated_at = CURRENT_TIMESTAMP WHERE slug = ? AND manual_metadata = 0`)
        .bind(text(diagnostic, 800), item.slug).run();
    }
    if (onProgress) await onProgress({ done: index + 1, total: items.length, title: item.title, found: Boolean(metadata?.poster), source: metadata?.source || '' });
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

async function appendSyncJobEvent(db, runId, eventType, stage, message, percent = 0, done = 0, total = 0, level = 'info') {
  await db.prepare(`INSERT INTO sync_job_events (run_id, event_type, stage, level, message, progress_percent, progress_done, progress_total)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
    .bind(Number(runId), text(eventType, 24), text(stage, 40), text(level, 12), text(message, 500),
      Math.max(0, Math.min(100, Number(percent) || 0)), Math.max(0, Number(done) || 0), Math.max(0, Number(total) || 0)).run();
}

async function updateSyncProgress(db, runId, percent, stage, message, done = 0, total = 0) {
  const safePercent = Math.max(0, Math.min(100, Math.round(percent)));
  const safeStage = text(stage, 40);
  const safeMessage = text(message, 240);
  const safeDone = Math.max(0, Number(done) || 0);
  const safeTotal = Math.max(0, Number(total) || 0);
  await db.batch([
    db.prepare(`UPDATE sync_runs SET progress_percent = ?, progress_stage = ?, progress_message = ?, progress_done = ?, progress_total = ?, heartbeat_at = CURRENT_TIMESTAMP WHERE id = ?`)
      .bind(safePercent, safeStage, safeMessage, safeDone, safeTotal, runId),
    db.prepare(`INSERT INTO sync_job_events (run_id, event_type, stage, level, message, progress_percent, progress_done, progress_total)
      VALUES (?, 'progress', ?, 'info', ?, ?, ?, ?)`)
      .bind(runId, safeStage, safeMessage, safePercent, safeDone, safeTotal)
  ]);
  return { run_id: runId, percent: safePercent, stage: safeStage, message: safeMessage, done: safeDone, total: safeTotal };
}

async function enqueueSyncJob(db, triggerSource = 'manual', autoSyncSlot = null) {
  if (autoSyncSlot) {
    const inserted = await db.prepare(`INSERT OR IGNORE INTO sync_runs
      (status, progress_percent, progress_stage, progress_message, queued_at, trigger_source, auto_sync_slot)
      VALUES ('queued', 0, 'queued', 'Menunggu jadwal sinkronisasi otomatis.', CURRENT_TIMESTAMP, 'automatic', ?)`)
      .bind(String(autoSyncSlot)).run();
    const row = await db.prepare('SELECT id, status FROM sync_runs WHERE auto_sync_slot = ?').bind(String(autoSyncSlot)).first();
    const created = Number(inserted.meta?.changes || 0) === 1;
    if (row && created) await appendSyncJobEvent(db, row.id, 'queued', 'queued', 'Sinkronisasi otomatis masuk antrean.', 0, 0, 0);
    return row ? { run_id: Number(row.id), status: row.status, reused: !created } : null;
  }
  const active = await db.prepare(`SELECT id, status FROM sync_runs WHERE status IN ('queued','running') ORDER BY id ASC LIMIT 1`).first();
  if (active) return { run_id: Number(active.id), status: active.status, reused: true };
  const inserted = await db.prepare(`INSERT INTO sync_runs
    (status, progress_percent, progress_stage, progress_message, queued_at, trigger_source, cancel_requested)
    VALUES ('queued', 0, 'queued', 'Pekerjaan masuk antrean background.', CURRENT_TIMESTAMP, ?, 0)`)
    .bind(text(triggerSource || 'manual', 24)).run();
  const runId = Number(inserted.meta?.last_row_id || 0);
  if (runId) await appendSyncJobEvent(db, runId, 'queued', 'queued', 'Pekerjaan masuk antrean background dan menunggu Cron Worker.', 0, 0, 0);
  return runId ? { run_id: runId, status: 'queued', reused: false } : null;
}

async function runSync(env, onProgress = null, existingRunId = null) {
  const endpoint = safeHttpsUrl(env.R2_SYNC_API_URL);
  const apiKey = String(env.R2_SYNC_API_KEY ?? '').trim();

  let runId = Number(existingRunId || 0);
  if (!runId) {
    const runInsert = await env.DB.prepare(`INSERT INTO sync_runs (status, progress_percent, progress_stage, progress_message, started_at, heartbeat_at, trigger_source) VALUES ('running', 0, 'prepare', 'Menyiapkan sinkronisasi…', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'direct')`).run();
    runId = Number(runInsert.meta?.last_row_id || 0);
  } else {
    await env.DB.prepare(`UPDATE sync_runs SET status = 'running', started_at = COALESCE(started_at, CURRENT_TIMESTAMP), finished_at = NULL,
      progress_stage = 'prepare', progress_message = 'Background Worker mengambil pekerjaan…', heartbeat_at = CURRENT_TIMESTAMP WHERE id = ? AND status IN ('queued','running')`).bind(runId).run();
    await appendSyncJobEvent(env.DB, runId, 'started', 'prepare', 'Background Worker mulai memproses sinkronisasi.', 0, 0, 0);
  }
  const emit = async (percent, stage, message, done = 0, total = 0) => {
    const state = await env.DB.prepare('SELECT cancel_requested FROM sync_runs WHERE id = ?').bind(runId).first();
    if (Number(state?.cancel_requested || 0) === 1) {
      const cancelled = new Error('Pekerjaan dibatalkan oleh administrator.');
      cancelled.code = 'SYNC_CANCELLED';
      throw cancelled;
    }
    const progress = await updateSyncProgress(env.DB, runId, percent, stage, message, done, total);
    if (onProgress) await onProgress(progress);
    return progress;
  };
  try {
    if (!endpoint) throw new Error('R2_SYNC_API_URL belum diatur sebagai URL HTTPS endpoint WordPress Sync.');
    if (!apiKey) throw new Error('Secret R2_SYNC_API_KEY belum diatur.');
    await emit(2, 'fetch', 'Menghubungkan ke WordPress Sync R2 Cloud Drive…');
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
    await emit(5, 'normalize', `Membaca ${rawVideos.length} video dan ${rawBatches.length} batch dari R2…`, rawVideos.length + rawBatches.length, rawVideos.length + rawBatches.length);
    const animeMap = new Map();
    const videoMap = new Map();
    for (const raw of rawVideos) {
      const id = String(raw?.id ?? '');
      const title = cleanTitle(raw?.title);
      const embedUrl = safeHttpsUrl(raw?.embed_url);
      const downloadUrl = safeHttpsUrl(raw?.download_url);
      if (!validId(id) || title === 'Tanpa Judul' || !embedUrl) continue;
      const parsed = parseVideoTitle(title);
      const animeRecord = { slug: parsed.slug, title: parsed.title, media_type: parsed.mediaType };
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
        qualities_json: JSON.stringify(cleanQualities(raw?.qualities)),
        stream_sources_json: JSON.stringify(cleanStreamSources(raw?.stream_sources))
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
    await emit(7, 'series', `Menyimpan ${animeRows.length} series…`, 0, animeRows.length);
    const animeResult = await bulkUpsert(env.DB, {
      table: 'anime', keyColumn: 'slug', keyIndex: 0,
      columns: ['slug', 'title', 'media_type'],
      onConflict: `ON CONFLICT(slug) DO UPDATE SET title = excluded.title, media_type = excluded.media_type,
        metadata_status = CASE WHEN anime.title != excluded.title THEN 'pending' ELSE anime.metadata_status END,
        updated_at = CASE WHEN anime.title != excluded.title OR anime.media_type != excluded.media_type THEN CURRENT_TIMESTAMP ELSE anime.updated_at END`
    }, animeRows, async progress => emit(7 + (progress.total ? (progress.done / progress.total) * 13 : 13), 'series', `Menyimpan series (${progress.done}/${progress.total} kelompok SQL)…`, progress.done, progress.total));

    await emit(21, 'seasons', 'Menggabungkan data season ke series induk…');
    await consolidateSeasonRows(env.DB, new Set(animeMap.keys()));

    const episodeRows = [...videoMap.values()].map(item => [item.r2_id, item.anime_slug, item.title, item.episode_number, item.episode_label, item.season_label, item.embed_url, item.download_url, item.qualities_json, item.stream_sources_json]);
    await emit(24, 'episodes', `Menyimpan ${episodeRows.length} episode…`, 0, episodeRows.length);
    const episodeResult = await bulkUpsert(env.DB, {
      table: 'episodes', keyColumn: 'r2_id', keyIndex: 0,
      columns: ['r2_id', 'anime_slug', 'title', 'episode_number', 'episode_label', 'season_label', 'embed_url', 'download_url', 'qualities_json', 'stream_sources_json'],
      onConflict: `ON CONFLICT(r2_id) DO UPDATE SET anime_slug = excluded.anime_slug, title = excluded.title,
        episode_number = excluded.episode_number, episode_label = excluded.episode_label, season_label = excluded.season_label,
        embed_url = excluded.embed_url, download_url = excluded.download_url, qualities_json = excluded.qualities_json,
        stream_sources_json = excluded.stream_sources_json,
        updated_at = CASE WHEN episodes.anime_slug != excluded.anime_slug OR episodes.title != excluded.title
          OR episodes.episode_number != excluded.episode_number OR episodes.season_label != excluded.season_label
          OR episodes.embed_url != excluded.embed_url OR episodes.download_url != excluded.download_url
          OR episodes.qualities_json != excluded.qualities_json OR episodes.stream_sources_json != excluded.stream_sources_json
          THEN CURRENT_TIMESTAMP ELSE episodes.updated_at END`
    }, episodeRows, async progress => emit(24 + (progress.total ? (progress.done / progress.total) * 50 : 50), 'episodes', `Menyimpan episode (${progress.done}/${progress.total} kelompok SQL)…`, progress.done, progress.total));

    const batchRows = [...batchMap.values()].map(item => [item.r2_id, item.title, item.download_url, item.qualities_json]);
    await emit(76, 'batches', `Menyimpan ${batchRows.length} batch…`, 0, batchRows.length);
    const batchResult = await bulkUpsert(env.DB, {
      table: 'batches', keyColumn: 'r2_id', keyIndex: 0,
      columns: ['r2_id', 'title', 'download_url', 'qualities_json'],
      onConflict: `ON CONFLICT(r2_id) DO UPDATE SET title = excluded.title, download_url = excluded.download_url,
        qualities_json = excluded.qualities_json,
        updated_at = CASE WHEN batches.title != excluded.title OR batches.download_url != excluded.download_url
          OR batches.qualities_json != excluded.qualities_json THEN CURRENT_TIMESTAMP ELSE batches.updated_at END`
    }, batchRows, async progress => emit(76 + (progress.total ? (progress.done / progress.total) * 12 : 12), 'batches', `Menyimpan batch (${progress.done}/${progress.total} kelompok SQL)…`, progress.done, progress.total));

    const metadataPerSync = Math.min(20, Math.max(1, Number(await appSetting(env.DB, 'metadata_per_sync', env.METADATA_PER_SYNC || '5')) || 5));
    const metadataPriority = await appSetting(env.DB, 'metadata_priority', 'kitsu,ann,tenrai,tmdb,mal,anilist,jikan');
    const pendingTotalRow = await env.DB.prepare(`SELECT COUNT(*) AS n FROM anime WHERE metadata_status = 'pending' AND manual_metadata = 0`).first();
    const metadataTotal = Math.min(metadataPerSync, Number(pendingTotalRow?.n || 0));
    await emit(89, 'metadata', metadataTotal ? `Mencari poster dan metadata (${metadataTotal} series)…` : 'Tidak ada metadata tertunda.', 0, metadataTotal);
    const metadataUpdated = await enrichPendingMetadata(env, metadataPerSync, metadataPriority, '', async progress => {
      const percent = 89 + (progress.total ? (progress.done / progress.total) * 10 : 10);
      await emit(percent, 'metadata', `Metadata ${progress.done}/${progress.total}: ${progress.title}${progress.found ? ' · poster ditemukan' : ' · poster belum ditemukan'}`, progress.done, progress.total);
    });

    await env.DB.prepare(`UPDATE sync_runs SET finished_at = CURRENT_TIMESTAMP, status = 'success', progress_percent = 100,
      progress_stage = 'complete', progress_message = 'Sinkronisasi selesai.', progress_done = ?, progress_total = ?, heartbeat_at = CURRENT_TIMESTAMP,
      videos_total = ?, batches_total = ?, anime_created = ?, episodes_created = ?, episodes_updated = ?,
      batches_created = ?, batches_updated = ?, metadata_updated = ? WHERE id = ?`)
      .bind(rawVideos.length + rawBatches.length, rawVideos.length + rawBatches.length, videoMap.size, batchMap.size,
        animeResult.created, episodeResult.created, episodeResult.updated, batchResult.created, batchResult.updated, metadataUpdated, runId).run();
    await appendSyncJobEvent(env.DB, runId, 'completed', 'complete', 'Sinkronisasi selesai.', 100, rawVideos.length + rawBatches.length, rawVideos.length + rawBatches.length);
    const result = {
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
    if (onProgress) await onProgress({ run_id: runId, percent: 100, stage: 'complete', message: 'Sinkronisasi selesai.', done: rawVideos.length + rawBatches.length, total: rawVideos.length + rawBatches.length });
    return result;
  } catch (error) {
    const message = text(error?.message ?? error, 1000);
    const cancelled = error?.code === 'SYNC_CANCELLED';
    await env.DB.prepare(`UPDATE sync_runs SET finished_at = CURRENT_TIMESTAMP, status = ?, progress_stage = ?, progress_message = ?, error_message = ?, heartbeat_at = CURRENT_TIMESTAMP WHERE id = ?`)
      .bind(cancelled ? 'cancelled' : 'error', cancelled ? 'cancelled' : 'error', message, cancelled ? '' : message, runId).run().catch(() => {});
    await appendSyncJobEvent(env.DB, runId, cancelled ? 'cancelled' : 'failed', cancelled ? 'cancelled' : 'error', message, 100, 0, 0, cancelled ? 'warning' : 'error').catch(() => {});
    if (onProgress) await onProgress({ run_id: runId, percent: 100, stage: cancelled ? 'cancelled' : 'error', message, error: !cancelled, cancelled });
    throw error;
  }
}

// Bersihkan riwayat pekerjaan background sekali per 24 jam. Tanpa ini tabel
// sync_runs/sync_job_events terus bertambah setiap cron menit. Yang disimpan:
// 5 pekerjaan terbaru (plus yang masih running/queued) dan 5 log terbaru.
async function cleanupBackgroundHistory(env) {
  const terakhir = await appSetting(env.DB, 'background_cleanup_at', '');
  const terakhirMs = terakhir ? new Date(terakhir).getTime() : 0;
  if (Number.isFinite(terakhirMs) && terakhirMs > 0 && Date.now() - terakhirMs < 24 * 60 * 60 * 1000) return;

  await env.DB.prepare(`DELETE FROM sync_job_events WHERE id NOT IN (
    SELECT id FROM sync_job_events ORDER BY id DESC LIMIT 5
  )`).run();
  await env.DB.prepare(`DELETE FROM sync_runs
    WHERE status NOT IN ('running', 'queued')
      AND id NOT IN (
        SELECT id FROM sync_runs
        WHERE status NOT IN ('running', 'queued')
        ORDER BY id DESC LIMIT 5
      )`).run();
  await env.DB.prepare(`DELETE FROM sync_job_events WHERE run_id NOT IN (SELECT id FROM sync_runs)`).run();
  await env.DB.prepare(`INSERT INTO app_settings (setting_key, setting_value, updated_at)
    VALUES ('background_cleanup_at', ?, CURRENT_TIMESTAMP)
    ON CONFLICT(setting_key) DO UPDATE SET setting_value = excluded.setting_value, updated_at = CURRENT_TIMESTAMP`)
    .bind(new Date().toISOString()).run();
}

async function processBackgroundSyncQueue(env, scheduledTime = Date.now()) {
  // Isi versi sinopsis dua bahasa (ID/EN) yang belum lengkap, bertahap per menit.
  try { await lengkapiSinopsisIndonesia(env, 3); } catch { /* jangan ganggu sinkronisasi */ }
  // Keep the event table bounded. Delete at most 1,000 old entries per Cron run.
  await env.DB.prepare(`DELETE FROM sync_job_events WHERE id IN (
    SELECT id FROM sync_job_events WHERE created_at < datetime('now', '-60 days') ORDER BY id LIMIT 1000
  )`).run();

  // Mark a job as failed if a previous scheduled invocation was interrupted.
  const staleJobs = await env.DB.prepare(`SELECT id FROM sync_runs
    WHERE status = 'running' AND COALESCE(heartbeat_at, started_at) < datetime('now', '-20 minutes')`).all();
  if (staleJobs.results?.length) {
    await env.DB.prepare(`UPDATE sync_runs SET status = 'error', finished_at = CURRENT_TIMESTAMP,
        progress_stage = 'error', progress_message = 'Background Worker tidak mengirim heartbeat selama lebih dari 20 menit.',
        error_message = 'Pekerjaan dihentikan oleh batas eksekusi atau worker tidak aktif. Silakan ulangi pekerjaan.', heartbeat_at = CURRENT_TIMESTAMP
      WHERE status = 'running' AND COALESCE(heartbeat_at, started_at) < datetime('now', '-20 minutes')`).run();
    for (const stale of staleJobs.results) {
      await appendSyncJobEvent(env.DB, stale.id, 'failed', 'error',
        'Pekerjaan tidak mengirim heartbeat selama lebih dari 20 menit dan ditandai gagal. Pekerjaan dapat diulang dari dashboard.',
        100, 0, 0, 'error');
    }
  }

  const active = await env.DB.prepare(`SELECT id FROM sync_runs WHERE status = 'running' ORDER BY id ASC LIMIT 1`).first();
  if (active) return { status: 'busy', run_id: Number(active.id) };

  let queued = await env.DB.prepare(`SELECT id FROM sync_runs WHERE status = 'queued' ORDER BY id ASC LIMIT 1`).first();
  if (!queued) {
    const autoEnabled = (await appSetting(env.DB, 'auto_sync_enabled', '1')) !== '0';
    const time = new Date(Number(scheduledTime) || Date.now());
    if (autoEnabled && time.getUTCMinutes() % 10 === 0) {
      const slot = time.toISOString().slice(0, 16);
      await enqueueSyncJob(env.DB, 'automatic', slot);
      queued = await env.DB.prepare(`SELECT id FROM sync_runs WHERE auto_sync_slot = ? AND status = 'queued'`).bind(slot).first();
    }
  }
  if (!queued) return { status: 'idle' };

  const jobId = Number(queued.id);
  const claim = await env.DB.prepare(`UPDATE sync_runs SET status = 'running', started_at = CURRENT_TIMESTAMP, heartbeat_at = CURRENT_TIMESTAMP,
      cancel_requested = 0, progress_stage = 'prepare', progress_message = 'Pekerjaan diambil oleh Background Worker.'
    WHERE id = ? AND status = 'queued'`).bind(jobId).run();
  if (Number(claim.meta?.changes || 0) !== 1) return { status: 'claim_lost', run_id: jobId };

  try {
    await runSync(env, null, jobId);
    return { status: 'completed', run_id: jobId };
  } catch (error) {
    console.error('[AnimeStream background sync]', jobId, error?.message ?? error);
    return { status: error?.code === 'SYNC_CANCELLED' ? 'cancelled' : 'failed', run_id: jobId, error: text(error?.message ?? error, 500) };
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
    synopsis_id: row.synopsis_id || '',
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
    kitsu_id: row.kitsu_id || '',
    tmdb_id: row.tmdb_id || '',
    ann_id: row.ann_id || '',
    mal_id: row.mal_id || '',
    anilist_id: row.anilist_id || '',
    trailer_url: row.trailer_url || '',
    manual_metadata: Number(row.manual_metadata || 0) === 1,
    episode_count: Number(row.episode_count || 0),
    latest_episode: row.latest_episode || '',
    has_batch: Boolean(row.has_batch),
    post_member_only: Number(row.post_member_only || 0) === 1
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
    slug: episodeSlugFromParts(row.anime_slug, row.season_label, row.episode_number, row.episode_label, row.title),
    poster_url: row.poster_url || '',
    anime_poster_url: row.anime_poster_url || '',
    anime_cover_url: row.anime_cover_url || '',
    download_member_only: Number(row.download_member_only || 0) === 1,
    anime_post_member_only: Number(row.anime_post_member_only || 0) === 1,
    created_at: row.created_at || '',
    updated_at: row.updated_at || ''
  };
}

function constantTimeEqual(a, b) {
  const left = String(a ?? '');
  const right = String(b ?? '');
  if (left.length !== right.length) return false;
  let difference = 0;
  for (let i = 0; i < left.length; i++) difference |= left.charCodeAt(i) ^ right.charCodeAt(i);
  return difference === 0;
}

function base64UrlEncodeBytes(bytes) {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

function base64UrlEncodeText(value) {
  return base64UrlEncodeBytes(new TextEncoder().encode(value));
}

function base64UrlDecodeText(value) {
  const normalized = String(value).replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '='.repeat((4 - normalized.length % 4) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, char => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

async function sessionSignature(payload, env) {
  const secret = String(env.ADMIN_SESSION_SECRET || env.ADMIN_PASSWORD || '');
  if (secret.length < 16) throw new Error('ADMIN_SESSION_SECRET harus tersedia dan minimal 16 karakter.');
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload));
  return base64UrlEncodeBytes(new Uint8Array(signature));
}

const STREAM_URL_TTL_MS = 6 * 3600 * 1000;

async function buildSignedStreamSources(row, origin, env) {
  let rawSources = [];
  try { rawSources = JSON.parse(row?.stream_sources_json || '[]'); } catch { rawSources = []; }
  const cleaned = cleanStreamSources(rawSources);
  if (!cleaned.length || !validId(row?.r2_id)) return [];
  const secret = String(env.ADMIN_SESSION_SECRET || env.ADMIN_PASSWORD || '');
  if (secret.length < 16) return [];
  const exp = Date.now() + STREAM_URL_TTL_MS;
  const result = [];
  for (const item of cleaned) {
    const sig = await sessionSignature(`stream\n${row.r2_id}\n${item.value}\n${exp}`, env);
    result.push({
      value: item.value,
      label: item.label,
      url: `${origin}/api/stream/${encodeURIComponent(row.r2_id)}?q=${encodeURIComponent(item.value)}&exp=${exp}&sig=${encodeURIComponent(sig)}`
    });
  }
  return result;
}

function parseStreamRangeHeader(headerValue) {
  const raw = String(headerValue || '').trim();
  if (!raw) return { hasRange: false, valid: true, r2Range: undefined };
  if (raw.length > 128) return { hasRange: true, valid: false };
  const match = raw.match(/^bytes=(?:(\d+)-(\d*)|-(\d+))$/);
  if (!match) return { hasRange: true, valid: false };
  if (match[3] !== undefined) {
    const suffix = Number(match[3]);
    if (!Number.isSafeInteger(suffix) || suffix <= 0) return { hasRange: true, valid: false };
    return { hasRange: true, valid: true, r2Range: { suffix } };
  }
  const start = Number(match[1]);
  if (!Number.isSafeInteger(start) || start < 0) return { hasRange: true, valid: false };
  if (match[2] === '') return { hasRange: true, valid: true, r2Range: { offset: start }, start };
  const end = Number(match[2]);
  if (!Number.isSafeInteger(end) || end < start) return { hasRange: true, valid: false };
  return { hasRange: true, valid: true, r2Range: { offset: start, length: end - start + 1 }, start, end };
}

async function hmacSha256Hex(payload, secret) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload));
  return [...new Uint8Array(sig)].map(b => b.toString(16).padStart(2, '0')).join('');
}

function guessMimeFromKey(r2Key) {
  const lower = String(r2Key || '').toLowerCase();
  if (lower.endsWith('.mp4') || lower.endsWith('.m4v')) return 'video/mp4';
  if (lower.endsWith('.webm')) return 'video/webm';
  if (lower.endsWith('.mkv')) return 'video/x-matroska';
  if (lower.endsWith('.zip')) return 'application/zip';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.webp')) return 'image/webp';
  return 'application/octet-stream';
}

async function serveR2RangeObject(request, env, r2Key, { contentType = '', disposition = 'inline', cacheControl = 'private, max-age=3600' } = {}) {
  if (!env.MEDIA) return new Response('R2 storage belum dikonfigurasi.', { status: 503 });
  const method = request.method.toUpperCase();
  const parsedRange = parseStreamRangeHeader(request.headers.get('range'));
  if (!parsedRange.valid) return new Response('Range tidak valid.', { status: 416 });

  if (method === 'HEAD') {
    const headObj = await env.MEDIA.head(r2Key);
    if (!headObj) return new Response('Objek tidak ditemukan di R2.', { status: 404 });
    const headers = new Headers();
    headObj.writeHttpMetadata(headers);
    headers.set('content-type', contentType || headers.get('content-type') || guessMimeFromKey(r2Key));
    headers.set('accept-ranges', 'bytes');
    headers.set('content-disposition', disposition);
    headers.set('content-length', String(headObj.size));
    headers.set('x-content-type-options', 'nosniff');
    headers.set('cache-control', cacheControl);
    if (headObj.httpEtag) headers.set('etag', headObj.httpEtag);
    return new Response(null, { status: 200, headers });
  }

  const obj = await env.MEDIA.get(r2Key, parsedRange.hasRange ? { range: parsedRange.r2Range } : undefined);
  if (!obj) return new Response('Objek tidak ditemukan di R2.', { status: 404 });

  if (parsedRange.hasRange && parsedRange.start !== undefined && parsedRange.start >= obj.size) {
    return new Response('Range melewati ukuran berkas.', {
      status: 416,
      headers: { 'content-range': `bytes */${obj.size}` }
    });
  }

  const headers = new Headers();
  obj.writeHttpMetadata(headers);
  headers.set('content-type', contentType || headers.get('content-type') || guessMimeFromKey(r2Key));
  headers.set('accept-ranges', 'bytes');
  headers.set('content-disposition', disposition);
  headers.set('x-content-type-options', 'nosniff');
  headers.set('cache-control', cacheControl);
  if (obj.httpEtag) headers.set('etag', obj.httpEtag);

  let status = 200;
  if (parsedRange.hasRange && obj.range) {
    let start = 0;
    let len = obj.size;
    if (typeof obj.range.suffix === 'number') {
      start = Math.max(0, obj.size - obj.range.suffix);
      len = obj.size - start;
    } else {
      start = Number(obj.range.offset || 0);
      len = obj.range.length !== undefined ? Number(obj.range.length) : (obj.size - start);
    }
    if (len <= 0 || start >= obj.size) {
      return new Response('Range tidak memadai.', {
        status: 416,
        headers: { 'content-range': `bytes */${obj.size}` }
      });
    }
    const end = Math.min(obj.size - 1, start + len - 1);
    const actualLen = end - start + 1;
    headers.set('content-range', `bytes ${start}-${end}/${obj.size}`);
    headers.set('content-length', String(actualLen));
    status = 206;
  } else {
    headers.set('content-length', String(obj.size));
  }
  return new Response(obj.body, { status, headers });
}

function buildAttachmentDisposition(filename) {
  const safeAscii = String(filename || 'video.mp4').replace(/[^A-Za-z0-9._-]/g, '_') || 'video.mp4';
  return `attachment; filename="${safeAscii}"; filename*=UTF-8''${encodeURIComponent(filename || safeAscii)}`;
}

async function handleDriveEdge(request, env, ctx, url) {
  const method = request.method.toUpperCase();
  const action = url.searchParams.get('action') || '';

  if (action === 's3_asset' && (method === 'GET' || method === 'HEAD')) {
    const s3Secret = String(env.S3_PUBLIC_SECRET || '').trim();
    if (!s3Secret || !env.MEDIA) return fetch(request);
    const encodedKey = String(url.searchParams.get('key') || '');
    const mode = String(url.searchParams.get('mode') || 'inline');
    const sig = String(url.searchParams.get('sig') || '').toLowerCase();
    let r2Key = '';
    try { r2Key = base64UrlDecodeText(encodedKey); } catch { r2Key = ''; }
    const cleanKey = r2Key.replace(/\\/g, '/').replace(/^\/+/, '').trim();
    if (!cleanKey || cleanKey.length > 1024 || cleanKey.includes('..') || !['inline', 'download'].includes(mode) || !/^[a-f0-9]{64}$/.test(sig)) {
      return new Response('Tautan S3 tidak valid.', { status: 403 });
    }
    const expected = await hmacSha256Hex(`animeku-s3-auto-v1\n${mode}\n${r2Key}`, s3Secret);
    if (!constantTimeEqual(expected, sig)) {
      return new Response('Tautan S3 tidak valid.', { status: 403 });
    }
    const filename = cleanKey.split('/').pop() || 'file.mp4';
    const disposition = mode === 'download'
      ? buildAttachmentDisposition(filename)
      : `inline; filename="${filename.replace(/[^A-Za-z0-9._-]/g, '_') || 'file'}"`;
    return serveR2RangeObject(request, env, cleanKey, {
      contentType: guessMimeFromKey(cleanKey),
      disposition,
      cacheControl: mode === 'download' ? 'private, no-store' : 'private, max-age=3600'
    });
  }

  if (action === 'dl' && url.searchParams.get('track_only') !== '1' && (method === 'GET' || method === 'HEAD')) {
    const gid = String(url.searchParams.get('id') || '');
    const q = String(url.searchParams.get('q') || '');
    if (!validId(gid) || !['2160', '1080', '720', '480', '360'].includes(q) || !env.MEDIA || !env.DB) {
      return fetch(request);
    }
    const row = await env.DB.prepare(`SELECT e.r2_id, e.title, e.episode_label, e.season_label, e.stream_sources_json, a.title AS anime_title
      FROM episodes e JOIN anime a ON a.slug = e.anime_slug WHERE e.r2_id = ?`).bind(gid).first();
    if (!row) return fetch(request);
    let sources = [];
    try { sources = JSON.parse(row.stream_sources_json || '[]'); } catch { sources = []; }
    const matched = cleanStreamSources(sources).find(item => item.value === q);
    if (!matched) return fetch(request);

    const parsedRange = parseStreamRangeHeader(request.headers.get('range'));
    if (method === 'GET' && (!parsedRange.hasRange || parsedRange.start === 0)) {
      const trackUrl = new URL(url.toString());
      trackUrl.searchParams.set('track_only', '1');
      const trackHeaders = new Headers();
      const ip = request.headers.get('cf-connecting-ip') || request.headers.get('x-forwarded-for') || '';
      const ua = request.headers.get('user-agent') || '';
      if (ip) trackHeaders.set('x-forwarded-for', ip);
      if (ua) trackHeaders.set('user-agent', ua);
      const trackTask = fetch(trackUrl.toString(), { method: 'GET', headers: trackHeaders }).catch(() => {});
      if (ctx && typeof ctx.waitUntil === 'function') ctx.waitUntil(trackTask);
    }

    const baseName = `${row.anime_title || 'Anime'} ${row.episode_label || row.title || ''}`.trim()
      .replace(/[^a-zA-Z0-9 _-]/g, '').replace(/\s+/g, '_').replace(/^[_-]+|[_-]+$/g, '') || 'video';
    const qLabel = q === '2160' ? '4K' : `${q}p`;
    return serveR2RangeObject(request, env, matched.r2_key, {
      contentType: 'application/octet-stream',
      disposition: buildAttachmentDisposition(`${baseName}_${qLabel}.mp4`),
      cacheControl: 'private, no-store'
    });
  }

  return fetch(request);
}

function getCookie(request, name) {
  const cookieHeader = request.headers.get('cookie') || '';
  for (const part of cookieHeader.split(';')) {
    const index = part.indexOf('=');
    if (index < 0) continue;
    if (part.slice(0, index).trim() === name) return part.slice(index + 1).trim();
  }
  return '';
}

async function hasValidAdminSession(request, env) {
  const username = String(env.ADMIN_USERNAME || '');
  if (!username || !env.ADMIN_PASSWORD) return false;
  const token = getCookie(request, 'animestream_admin');
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  let payload;
  try { payload = base64UrlDecodeText(parts[0]); } catch { return false; }
  const [sessionUsername, expiryText] = payload.split('|');
  const expiry = Number(expiryText);
  if (sessionUsername !== username || !Number.isFinite(expiry) || expiry <= Math.floor(Date.now() / 1000)) return false;
  try {
    const expected = await sessionSignature(parts[0], env);
    return constantTimeEqual(expected, parts[1]);
  } catch { return false; }
}

async function adminAuthorized(request, env) {
  if (await hasValidAdminSession(request, env)) return true;
  // Backward compatibility while existing deployments transition from ADMIN_TOKEN.
  const expected = String(env.ADMIN_TOKEN ?? '');
  if (!expected) return false;
  const auth = request.headers.get('authorization') || '';
  const supplied = auth.toLowerCase().startsWith('bearer ') ? auth.slice(7).trim() : (request.headers.get('x-animestream-admin') || '');
  return constantTimeEqual(supplied, expected);
}

async function requireAdmin(request, env) {
  if (!await adminAuthorized(request, env)) return json({ success: false, error: 'Sesi admin tidak valid. Silakan login kembali.' }, 401);
  return null;
}

async function handleApi(request, env, ctx) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, '') || '/';
  const method = request.method.toUpperCase();

  if (path === '/api/admin/login' && method === 'POST') {
    const body = await request.json().catch(() => ({}));
    const expectedUsername = String(env.ADMIN_USERNAME || '');
    const expectedPassword = String(env.ADMIN_PASSWORD || '');
    const username = String(body.username || '').trim();
    const password = String(body.password || '');
    if (!expectedUsername || !expectedPassword) {
      return json({ success: false, error: 'Secret ADMIN_USERNAME dan ADMIN_PASSWORD belum diatur pada Cloudflare Worker.' }, 503);
    }
    if (!constantTimeEqual(username, expectedUsername) || !constantTimeEqual(password, expectedPassword)) {
      return json({ success: false, error: 'Username atau password tidak sesuai.' }, 401);
    }
    const expires = Math.floor(Date.now() / 1000) + 12 * 60 * 60;
    const payload = base64UrlEncodeText(`${expectedUsername}|${expires}`);
    let signature;
    try { signature = await sessionSignature(payload, env); }
    catch (error) { return json({ success: false, error: text(error?.message ?? error, 250) }, 503); }
    const cookie = `animestream_admin=${payload}.${signature}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=43200`;
    return new Response(JSON.stringify({ success: true, message: 'Login admin berhasil.', username: expectedUsername }), {
      status: 200,
      headers: { ...JSON_HEADERS, 'set-cookie': cookie }
    });
  }

  if (path === '/api/admin/logout' && method === 'POST') {
    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { ...JSON_HEADERS, 'set-cookie': 'animestream_admin=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0' }
    });
  }

  // Proxy metadata artwork from the known MAL/Jikan and AniList CDNs.
  // This avoids browser hotlink/referrer issues without creating an open proxy.
  if (path === '/api/image' && method === 'GET') {
    const target = safeHttpsUrl(url.searchParams.get('url'));
    if (!target) return new Response('Invalid image URL', { status: 400 });
    let targetUrl;
    try { targetUrl = new URL(target); } catch { return new Response('Invalid image URL', { status: 400 }); }
    const hostAllowed = isAllowedArtworkUrl(targetUrl.toString());
    if (!hostAllowed) return new Response('Image host not allowed', { status: 403 });
    try {
      const upstream = await fetch(targetUrl.toString(), {
        headers: { accept: 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8', referer: targetUrl.hostname.endsWith('anilist.co') ? 'https://anilist.co/' : targetUrl.hostname === 'media.kitsu.io' ? 'https://kitsu.io/' : targetUrl.hostname === 'image.tmdb.org' ? 'https://www.themoviedb.org/' : 'https://myanimelist.net/' },
        signal: AbortSignal.timeout(10000)
      });
      let finalHost = targetUrl.hostname;
      try { finalHost = new URL(upstream.url || targetUrl.toString()).hostname; } catch { /* retain original host */ }
      if (!isAllowedArtworkUrl(`https://${finalHost}/`)) return new Response('Image redirect host not allowed', { status: 403 });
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

  if (path === '/api/site-config' && method === 'GET') {
    const settings = await readPublicSiteSettings(env.DB, env);
    const pengguna = await bacaPengguna(request, env);
    const perangkat = await readMember(request, env);
    const anggota = penggunaAnggota(pengguna) || Boolean(perangkat);
    // Endpoint ini TIDAK BOLEH di-cache publik. Bukan hanya agar respons anggota
    // tidak bocor ke orang lain, tetapi juga sebaliknya: respons non-anggota yang
    // tersimpan 20 detik di edge akan disajikan ke anggota dan iklannya muncul
    // kembali. Muatannya kecil, jadi lebih baik selalu diambil segar.
    return new Response(JSON.stringify({ success: true, ...settings, member: anggota }), {
      status: 200,
      headers: {
        ...JSON_HEADERS,
        'cache-control': 'private, no-store, max-age=0',
        'vary': 'Cookie'
      }
    });
  }

  if (path === '/api/legal' && method === 'GET') {
    const info = await bacaInfoLegal(env);
    // Halaman dokumen tidak boleh menampilkan data basi.
    return new Response(JSON.stringify({ success: true, ...info }), {
      status: 200,
      headers: { ...JSON_HEADERS, 'cache-control': 'public, max-age=60' }
    });
  }

  if (path === '/api/admin/legal' && method === 'GET') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    return json({ success: true, ...(await bacaInfoLegal(env)) });
  }

  if (path === '/api/admin/legal' && method === 'POST') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    const body = await request.json().catch(() => ({}));
    const usaha = body.usaha && typeof body.usaha === 'object' ? body.usaha : {};
    const emailUsaha = text(usaha.email || '', 120);
    if (emailUsaha && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(emailUsaha)) {
      return json({ success: false, error: 'Alamat email usaha tidak sah.' }, 400);
    }
    const simpan = async (kunci, nilai) => {
      await env.DB.prepare(`INSERT INTO app_settings (setting_key, setting_value, updated_at)
        VALUES (?, ?, CURRENT_TIMESTAMP)
        ON CONFLICT(setting_key) DO UPDATE SET setting_value = excluded.setting_value, updated_at = CURRENT_TIMESTAMP`)
        .bind(kunci, JSON.stringify(nilai)).run();
    };
    const tanggal = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    await simpan('legal_info_json', {
      nama: text(usaha.nama || '', 80),
      bentuk: text(usaha.bentuk || '', 40),
      alamat: text(usaha.alamat || '', 160),
      email: emailUsaha,
      telepon: text(usaha.telepon || '', 40),
      diperbarui: tanggal
    });
    await simpan('membership_plans_json', rapikanPaket(body.paket));
    await simpan('payment_methods_json', rapikanCaraBayar(body.cara_bayar));
    return json({ success: true, message: 'Info legal, harga, dan cara pembayaran disimpan.' });
  }

  if (path === '/api/member/redeem' && method === 'POST') {
    const body = await request.json().catch(() => ({}));
    const kode = String(body.code || '').trim();
    if (kode.replace(/[^A-Za-z0-9]/g, '').length < 8) return json({ success: false, error: 'Kode terlalu pendek. Periksa kembali penulisannya.' }, 400);
    const hash = await memberCodeHash(kode);
    const baris = await env.DB.prepare('SELECT id, label, months, days, active, used_at, expires_at FROM membership_codes WHERE code_hash = ?')
      .bind(hash).first();
    if (!baris) return json({ success: false, error: 'Kode tidak dikenali. Periksa kembali penulisannya.' }, 404);
    if (!baris.active) return json({ success: false, error: 'Kode ini sudah dinonaktifkan.' }, 403);
    if (baris.used_at) return json({ success: false, error: 'Kode ini sudah dipakai di perangkat lain.' }, 409);
    // expires_at pada kode adalah batas waktu KODE-nya boleh ditukar, bukan
    // akhir masa keanggotaan. Masa keanggotaan baru mulai saat ditukar.
    if (baris.expires_at && new Date(baris.expires_at).getTime() < Date.now()) {
      return json({ success: false, error: 'Kode ini sudah lewat batas waktunya. Minta kode baru ke pengelola.' }, 410);
    }
    // months=0 & days=0 berarti kode Permanen; months=0 & days=7 berarti 7 hari.
    const bulanKode = Math.max(0, Number(baris.months || 0));
    const hariKode = Math.max(0, Number(baris.days || 0));
    const permanenKode = bulanKode === 0 && hariKode === 0;
    const durasiHariKode = permanenKode ? 0 : Math.max(1, (hariKode > 0 ? hariKode : Math.max(1, bulanKode) * 30) - 1);
    const masaMs = durasiHariKode * 86400000;
    // Kode diklaim lebih dulu supaya dua orang tidak bisa memakai kode yang sama.
    const diklaim = await env.DB.prepare('UPDATE membership_codes SET used_at = CURRENT_TIMESTAMP WHERE id = ? AND used_at IS NULL')
      .bind(baris.id).run();
    if (Number(diklaim.meta?.changes || 0) !== 1) return json({ success: false, error: 'Kode ini baru saja dipakai orang lain.' }, 409);

    // Bila pengunjung sedang masuk, kode menaikkan AKUN-nya — bukan hanya
    // perangkat yang dipakai sekarang.
    const pengguna = await bacaPengguna(request, env);
    if (pengguna) {
      // Catat siapa pemakainya, supaya penonaktifan kode bisa mencabut status
      // anggota orang yang tepat. Kode sudah diklaim di atas, jadi ini aman.
      await env.DB.prepare('UPDATE membership_codes SET used_by = ?, used_by_username = ? WHERE id = ?')
        .bind(pengguna.id, pengguna.username, baris.id).run();
      const paket = permanenKode
        ? (await bacaDaftarPaket(env)).find(p => p.permanen === true) || null
        : (hariKode > 0 ? null : (await bacaDaftarPaket(env)).find(p => Number(p.bulan || 0) === bulanKode) || null);
      const sampai = await tambahMasaAnggota(env, pengguna, bulanKode, {
        hari: hariKode,
        plan: paket ? paket.nama : (permanenKode ? NAMA_PAKET_PERMANEN : (hariKode > 0 ? NAMA_PAKET_GRATIS_7 : (bulanKode + ' Bulan'))),
        harga: paket ? paket.harga : 0,
        catatan: baris.label || 'kode akses'
      });
      jalankanLatar(ctx, kirimNotifikasi(env, 'anggota', {
        email: pengguna.email || '', username: pengguna.username, sampai, label: baris.label || ''
      }).catch(() => {}));
      return json({
        success: true, akun: true, expires_at: sampai, sisa_hari: permanenKode ? 0 : hariTersisa(sampai),
        message: permanenKode
          ? `Akun ${pengguna.username} kini anggota permanen — iklan tidak ditampilkan selama kamu masuk.`
          : `Akun ${pengguna.username} kini anggota sampai ${String(sampai).slice(0, 10)} — sisa ${hariTersisa(sampai)} hari. Iklan tidak ditampilkan selama kamu masuk.`
      });
    }
    const masaPerangkat = permanenKode ? MASA_PERMANEN : new Date(Date.now() + masaMs).toISOString();
    jalankanLatar(ctx, kirimNotifikasi(env, 'anggota-perangkat', { sampai: masaPerangkat, label: baris.label || '' }).catch(() => {}));
    const nilai = await memberCookieValue(env, baris.id, new Date(masaPerangkat).getTime());
    return new Response(JSON.stringify({
      success: true, expires_at: masaPerangkat, sisa_hari: permanenKode ? 0 : hariTersisa(masaPerangkat),
      message: permanenKode
        ? 'Berhasil. Iklan dimatikan permanen untuk perangkat ini.'
        : `Berhasil. Iklan dimatikan untuk perangkat ini selama ${hariTersisa(masaPerangkat)} hari.`
    }), { status: 200, headers: { ...JSON_HEADERS, 'set-cookie': memberCookieHeader(nilai) } });
  }

  if (path === '/api/user/register/otp' && method === 'POST') {
    const body = await request.json().catch(() => ({}));
    const email = text(body.email || '', 120).toLowerCase();
    if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      return json({ success: false, error: 'Masukkan alamat email yang valid.' }, 400);
    }
    const dipakai = await env.DB.prepare('SELECT id FROM users WHERE email = ? COLLATE NOCASE').bind(email).first();
    if (dipakai) return json({ success: false, error: 'Email itu sudah terdaftar. Silakan masuk ke akunmu.' }, 409);
    const baru = await env.DB.prepare(`SELECT created_at FROM email_otps WHERE lower(email) = ? AND used = 0 ORDER BY id DESC LIMIT 1`).bind(email).first();
    if (baru?.created_at) {
      const jeda = Date.now() - new Date(String(baru.created_at).replace(' ', 'T') + 'Z').getTime();
      if (Number.isFinite(jeda) && jeda < 60000) {
        return json({ success: false, error: 'Tunggu 60 detik sebelum meminta kode OTP baru.' }, 429);
      }
    }
    const cfgEmail = await bacaPengaturanEmail(env);
    if (!cfgEmail.aktif || !perlengkapanEmailAda(cfgEmail)) {
      return json({ success: false, error: 'Pengiriman email OTP belum diaktifkan pengelola.' }, 503);
    }
    const kodeOtp = buatKodeOtp6();
    const hashOtp = await hashOtpEmail(email, kodeOtp);
    const berlaku = new Date(Date.now() + 10 * 60000).toISOString();
    await env.DB.prepare(`INSERT INTO email_otps (email, code_hash, expires_at) VALUES (?, ?, ?)`)
      .bind(email, hashOtp, berlaku).run();
    const hasil = await kirimEmail(env, {
      to: email,
      subject: 'Kode OTP pendaftaran Animeku ID',
      html: kerangkaEmail('Verifikasi email pendaftaran',
        `Gunakan kode OTP berikut untuk menyelesaikan pendaftaran akunmu:<br/><br/>
         <div style="font-size:28px;font-weight:800;letter-spacing:.22em;color:#58a6ff;margin:8px 0">${kodeOtp}</div><br/>
         Kode berlaku selama <b>10 menit</b>. Jangan bagikan kode ini kepada siapa pun.`)
    }, true);
    if (!hasil.ok) return json({ success: false, error: 'Gagal mengirim kode OTP: ' + hasil.pesan }, 502);
    return json({ success: true, message: 'Kode OTP telah dikirim ke emailmu. Periksa kotak masuk atau folder spam.' });
  }

  if (path === '/api/user/register' && method === 'POST') {
    const body = await request.json().catch(() => ({}));
    const username = String(body.username || '').trim();
    const sandi = String(body.password || '');
    const email = text(body.email || '', 120).toLowerCase();
    const otp = String(body.otp || '').replace(/\D/g, '');
    if (!/^[A-Za-z0-9_]{3,24}$/.test(username)) return json({ success: false, error: 'Nama pengguna 3–24 karakter, hanya huruf, angka, dan garis bawah.' }, 400);
    if (sandi.length < 8) return json({ success: false, error: 'Kata sandi minimal 8 karakter.' }, 400);
    if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ success: false, error: 'Email wajib diisi dan harus valid.' }, 400);
    if (!/^\d{6}$/.test(otp)) return json({ success: false, error: 'Masukkan kode OTP 6 digit yang dikirim ke emailmu.' }, 400);
    const sudah = await env.DB.prepare('SELECT id FROM users WHERE username = ? COLLATE NOCASE').bind(username).first();
    if (sudah) return json({ success: false, error: 'Nama pengguna itu sudah dipakai. Coba yang lain.' }, 409);
    const emailDipakai = await env.DB.prepare('SELECT id FROM users WHERE email = ? COLLATE NOCASE').bind(email).first();
    if (emailDipakai) return json({ success: false, error: 'Email itu sudah terdaftar di akun lain.' }, 409);
    const barisOtp = await env.DB.prepare(`SELECT id, code_hash, expires_at, attempts FROM email_otps
        WHERE lower(email) = ? AND used = 0 ORDER BY id DESC LIMIT 1`).bind(email).first();
    if (!barisOtp || new Date(barisOtp.expires_at).getTime() < Date.now() || Number(barisOtp.attempts || 0) >= 5) {
      return json({ success: false, error: 'Kode OTP kedaluwarsa atau belum diminta. Minta kode OTP baru.' }, 400);
    }
    const hashOtp = await hashOtpEmail(email, otp);
    if (hashOtp !== barisOtp.code_hash) {
      await env.DB.prepare('UPDATE email_otps SET attempts = attempts + 1 WHERE id = ?').bind(barisOtp.id).run();
      return json({ success: false, error: 'Kode OTP salah. Periksa kembali emailmu.' }, 400);
    }
    await env.DB.prepare('UPDATE email_otps SET used = 1 WHERE id = ?').bind(barisOtp.id).run();
    const hash = await hashSandi(sandi);
    // Pendaftaran biasa otomatis mendapat paket 'Gratis 7 Hari' (sekali saja,
    // tidak bisa diperpanjang). Setelah 7 hari habis, pengguna harus naik ke
    // paket berbayar minimal 1 bulan.
    const sampaiGratis = new Date(Date.now() + Math.max(1, HARI_PAKET_GRATIS - 1) * 86400000).toISOString();
    const hasil = await env.DB.prepare(`INSERT INTO users (username, email, pass_hash, display_name, member_plan, member_until, member_days)
        VALUES (?, ?, ?, ?, ?, ?, ?)`)
      .bind(username, email, hash, username, NAMA_PAKET_GRATIS_7, sampaiGratis, HARI_PAKET_GRATIS).run();
    const id = Number(hasil.meta?.last_row_id || 0);
    const nilai = await cookiePengguna(env, id, Date.now() + 90 * 86400000);
    if (email) jalankanLatar(ctx, kirimNotifikasi(env, 'daftar', { email, username }).catch(() => {}));
    return new Response(JSON.stringify({
      success: true, username, member: true, member_until: sampaiGratis,
      message: `Selamat datang, ${username}. Akunmu sudah dibuat dengan paket ${NAMA_PAKET_GRATIS_7} (${HARI_PAKET_GRATIS} hari, sekali saja).`
    }), {
      status: 200, headers: { ...JSON_HEADERS, 'set-cookie': setCookiePengguna(nilai) }
    });
  }

  if (path === '/api/user/login' && method === 'POST') {
    const body = await request.json().catch(() => ({}));
    const username = String(body.username || '').trim();
    const sandi = String(body.password || '');
    if (!username || !sandi) return json({ success: false, error: 'Isi nama pengguna dan kata sandi.' }, 400);
    const user = await env.DB.prepare('SELECT id, username, pass_hash, member_until, member_plan, member_days, member_permanent, active FROM users WHERE username = ? COLLATE NOCASE').bind(username).first();
    // Akun yang dibuat lewat Google tidak punya kata sandi ('google' adalah
    // penanda, bukan tiris kata sandi), jadi masuk dengan sandi harus ditolak.
    // Pesan galat disamakan untuk nama pengguna maupun sandi, supaya tidak
    // memberi tahu nama pengguna mana yang benar-benar ada.
    if (!user || !user.active || String(user.pass_hash) === 'google' || !(await cekSandi(sandi, user.pass_hash))) {
      return json({ success: false, error: 'Nama pengguna atau kata sandi tidak cocok.' }, 401);
    }
    await env.DB.prepare('UPDATE users SET last_login_at = CURRENT_TIMESTAMP WHERE id = ?').bind(user.id).run();
    const nilai = await cookiePengguna(env, user.id, Date.now() + 90 * 86400000);
    return new Response(JSON.stringify({
      success: true, username: user.username, member: penggunaAnggota(user), member_until: user.member_until || '',
      message: `Halo lagi, ${user.username}.`
    }), { status: 200, headers: { ...JSON_HEADERS, 'set-cookie': setCookiePengguna(nilai) } });
  }

  if (path === '/api/user/logout' && method === 'POST') {
    return new Response(JSON.stringify({ success: true, message: 'Sudah keluar dari akun.' }), {
      status: 200, headers: { ...JSON_HEADERS, 'set-cookie': setCookiePengguna('') }
    });
  }

  if (path === '/api/user/me' && method === 'GET') {
    const user = await bacaPengguna(request, env);
    return new Response(JSON.stringify(user
      ? {
          success: true, masuk: true, username: user.username,
          display_name: user.display_name || user.username,
          email: user.email || '', whatsapp: user.whatsapp || '', avatar_url: user.avatar_url || '',
          lewat_google: Boolean(user.google_sub),
          member: penggunaAnggota(user), member_until: user.member_until || '',
          member_plan: user.member_plan || '',
          member_days: Number(user.member_days || 0),
          member_permanent: Number(user.member_permanent || 0) === 1
        }
      : { success: true, masuk: false, member: false }), {
      status: 200, headers: { ...JSON_HEADERS, 'cache-control': 'private, no-store, max-age=0' }
    });
  }

  // Simpan perubahan profil sendiri (nama tampilan + email + WhatsApp).
  if (path === '/api/user/profile' && method === 'POST') {
    const user = await bacaPengguna(request, env);
    if (!user) return json({ success: false, error: 'Kamu belum masuk.' }, 401);
    const body = await request.json().catch(() => ({}));
    const nama = text(body.display_name || '', 60);
    const email = text(body.email || '', 120);
    const whatsapp = normalisasiWhatsapp(body.whatsapp || '');
    if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ success: false, error: 'Alamat email tidak sah.' }, 400);
    if (whatsapp === null) return json({ success: false, error: 'Nomor WhatsApp tidak sah. Gunakan format 08xxx atau 628xxx.' }, 400);
    if (email) {
      const dipakai = await env.DB.prepare('SELECT id FROM users WHERE email = ? COLLATE NOCASE AND id <> ?')
        .bind(email, user.id).first();
      if (dipakai) return json({ success: false, error: 'Email itu sudah dipakai akun lain.' }, 409);
    }
    await env.DB.prepare('UPDATE users SET display_name = ?, email = ?, whatsapp = ? WHERE id = ?').bind(nama, email, whatsapp, user.id).run();
    return json({ success: true, message: 'Profil disimpan.', display_name: nama || user.username, email, whatsapp });
  }

  // Profil publik per nama pengguna. Email hanya dikembalikan kepada pemilik
  // akun itu sendiri, tidak pernah kepada pengunjung lain.
  if (path.startsWith('/api/user/profile/') && method === 'GET') {
    const nama = decodeURIComponent(path.slice('/api/user/profile/'.length)).trim();
    if (!nama) return json({ success: false, error: 'Nama pengguna kosong.' }, 400);
    const u = await env.DB.prepare(`SELECT id, username, display_name, avatar_url, member_until, created_at,
          member_plan, member_harga, member_months, member_days, member_permanent
        FROM users WHERE username = ? COLLATE NOCASE`).bind(nama).first();
    if (!u) return json({ success: false, error: 'Pengguna tidak ditemukan.' }, 404);
    const pengunjung = await bacaPengguna(request, env);
    const milikSendiri = Boolean(pengunjung && pengunjung.id === u.id);
    const permanen = Number(u.member_permanent || 0) === 1;
    // Total masa paket: paket harian (mis. Gratis 7 Hari) memakai member_days,
    // paket bulanan memakai member_months × 30.
    const totalHari = Number(u.member_days || 0) > 0
      ? Number(u.member_days)
      : Math.max(0, Number(u.member_months || 0)) * 30;
    return new Response(JSON.stringify({
      success: true,
      profil: {
        username: u.username,
        display_name: u.display_name || u.username,
        avatar_url: u.avatar_url || '',
        gabung: u.created_at || '',
        member: penggunaAnggota(u),
        member_until: u.member_until || '',
        milik_sendiri: milikSendiri,
        email: milikSendiri ? (pengunjung.email || '') : '',
        whatsapp: milikSendiri ? (pengunjung.whatsapp || '') : '',
        // Rincian paket hanya untuk pemilik akun: harga dan sisa masa aktif
        // adalah urusan pribadi, bukan untuk dilihat pengunjung lain.
        member_plan: milikSendiri ? (u.member_plan || '') : '',
        member_harga: milikSendiri ? Number(u.member_harga || 0) : 0,
        // Padanan dolar dihitung di server dengan kurs & pembulatan yang sama
        // seperti saat menagih PayPal, supaya angka di halaman tidak berbeda.
        member_harga_usd: milikSendiri && Number(u.member_harga || 0) > 0
          ? await padananDolarHarga(env, Number(u.member_harga || 0))
          : 0,
        member_bulan: milikSendiri ? Number(u.member_months || 0) : 0,
        member_days: milikSendiri ? Number(u.member_days || 0) : 0,
        member_permanent: milikSendiri ? permanen : false,
        member_total_hari: milikSendiri ? totalHari : 0,
        member_sisa_hari: milikSendiri && !permanen ? hariTersisa(u.member_until) : 0
      }
    }), { status: 200, headers: { ...JSON_HEADERS, 'cache-control': 'private, no-store, max-age=0' } });
  }

  if (path === '/api/member/status' && method === 'GET') {
    const anggota = await readMember(request, env);
    return new Response(JSON.stringify(anggota
      ? { success: true, member: true, label: anggota.label || '', expires_at: anggota.expires_at || '' }
      : { success: true, member: false }), {
      status: 200, headers: { ...JSON_HEADERS, 'cache-control': 'private, no-store, max-age=0' }
    });
  }

  if (path === '/api/member/logout' && method === 'POST') {
    return new Response(JSON.stringify({ success: true, message: 'Keluar dari status anggota di perangkat ini.' }), {
      status: 200,
      headers: { ...JSON_HEADERS, 'set-cookie': 'animeku_member=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax' }
    });
  }

  // ---- PayPal: pembayaran keanggotaan otomatis ----
  if (path === '/api/paypal/config' && method === 'GET') {
    const cfg = await bacaPengaturanPaypal(env);
    const daftar = await bacaDaftarPaket(env);
    // Kurs hanya diambil bila memang ada paket yang harganya perlu dihitung.
    const perluKurs = daftar.some(p => !(Number(p.usd || 0) > 0));
    const kurs = perluKurs ? await kursUsdIdr(env) : { kurs: 0, sumber: '', diperbarui: '' };
    const paket = daftar.map(p => {
      const harga = hargaUsdPaket(p, kurs.kurs);
      return {
        nama: p.nama, bulan: Number(p.bulan || 0), rupiah: Number(p.harga || 0),
        usd: harga.usd, sumber: harga.sumber
      };
    }).filter(p => p.usd > 0);
    const pengguna = await bacaPengguna(request, env);
    const alasan = !cfg.aktif ? 'belum-diaktifkan'
      : (!kredensialPaypalAda(cfg) ? 'kredensial-belum-diisi' : (!paket.length ? 'harga-belum-diisi' : ''));
    return new Response(JSON.stringify({
      success: true,
      siap: paypalSiap(cfg) && paket.length > 0,
      alasan,
      mata_uang: cfg.mata_uang,
      kurs: kurs.kurs, kurs_sumber: kurs.sumber, kurs_diperbarui: kurs.diperbarui,
      paket,
      masuk: Boolean(pengguna),
      username: pengguna ? pengguna.username : ''
    }), { status: 200, headers: { ...JSON_HEADERS, 'cache-control': 'private, no-store, max-age=0' } });
  }

  if (path === '/api/paypal/order' && method === 'POST') {
    const cfg = await bacaPengaturanPaypal(env);
    if (!paypalSiap(cfg)) return json({ success: false, error: 'Pembayaran PayPal belum diaktifkan pengelola.' }, 503);
    const pengguna = await bacaPengguna(request, env);
    if (!pengguna) return json({ success: false, error: 'Masuk ke akunmu dulu, lalu ulangi pembayarannya.' }, 401);
    const body = await request.json().catch(() => ({}));
    const bulan = Math.max(0, Math.round(Number(body.bulan || 0)));
    const paket = (await bacaDaftarPaket(env)).find(p => Number(p.bulan || 0) === bulan) || null;
    if (!paket) return json({ success: false, error: 'Paket itu tidak ditemukan. Muat ulang halaman harga.' }, 400);
    // Nominal dihitung di server memakai kurs terkini; angka dari peramban diabaikan.
    const harga = hargaUsdPaket(paket, (await kursUsdIdr(env)).kurs);
    if (!(harga.usd > 0)) return json({ success: false, error: 'Harga paket itu belum diisi pengelola.' }, 400);
    const asal = new URL(request.url).origin;
    let pesanan;
    try {
      pesanan = await paypalFetch(cfg, '/v2/checkout/orders', {
        method: 'POST',
        body: JSON.stringify({
          intent: 'CAPTURE',
          purchase_units: [{
            reference_id: String(bulan),
            custom_id: String(pengguna.id),
            description: `Keanggotaan ${paket.nama} - Animeku ID`.slice(0, 127),
            amount: { currency_code: cfg.mata_uang, value: harga.usd.toFixed(2) }
          }],
          application_context: {
            brand_name: 'Animeku ID',
            user_action: 'PAY_NOW',
            return_url: `${asal}/api/paypal/kembali`,
            cancel_url: `${asal}/api/paypal/batal`
          }
        })
      });
    } catch (error) {
      const rincian = [error.paypal_issue, error.paypal_debug_id ? `debug_id ${error.paypal_debug_id}` : '']
        .filter(Boolean).join(' \u00b7 ');
      console.error('[paypal order]', error?.message || error, rincian);
      return json({
        success: false,
        error: `PayPal menolak pembuatan pesanan: ${error.message}` + (rincian ? ` (${rincian})` : ''),
        issue: error.paypal_issue || '',
        debug_id: error.paypal_debug_id || ''
      }, 502);
    }
    const setuju = tautanSetujuiPaypal(pesanan);
    if (!pesanan?.id || !setuju) return json({ success: false, error: 'PayPal tidak mengembalikan tautan pembayaran.' }, 502);
    await env.DB.prepare(`INSERT INTO paypal_payments
        (order_id, user_id, username, plan_nama, bulan, jumlah, mata_uang, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'dibuat')`)
      .bind(pesanan.id, pengguna.id, pengguna.username, paket.nama, bulan, harga.usd, cfg.mata_uang).run();
    return json({
      success: true, order_id: pesanan.id, ke: setuju, paket: paket.nama,
      jumlah: harga.usd, mata_uang: cfg.mata_uang, sumber_harga: harga.sumber
    });
  }

  // Pembeli kembali dari PayPal: tangkap pembayarannya, lalu aktifkan keanggotaan.
  if (path === '/api/paypal/kembali' && method === 'GET') {
    const cfg = await bacaPengaturanPaypal(env);
    const asal = new URL(request.url).origin;
    const orderId = new URL(request.url).searchParams.get('token') || '';
    const kembaliKe = (kata, nama) => Response.redirect(
      `${asal}${nama ? `/user/${encodeURIComponent(nama)}` : '/member'}?bayar=${kata}`, 302);
    if (!paypalSiap(cfg) || !orderId) return kembaliKe('gagal');
    try {
      const ringkas = ringkasPembayaranPaypal(await paypalFetch(cfg, `/v2/checkout/orders/${encodeURIComponent(orderId)}/capture`, { method: 'POST', body: '{}' }));
      if (!ringkas.lunas) return kembaliKe('menunggu');
      const hasil = await lunasiPembayaranPaypal(env, orderId, ringkas);
      if (!hasil.ok) {
        console.error('[paypal kembali]', hasil.pesan);
        return kembaliKe('gagal', hasil.username);
      }
      if (!hasil.sudah) {
        jalankanLatar(ctx, kirimNotifikasi(env, 'anggota', {
          email: hasil.email || '', username: hasil.username, sampai: hasil.sampai, label: 'paypal',
          kode: hasil.kode || '', bulan: hasil.bulan || 0
        }).catch(() => {}));
        if (hasil.kode) {
          jalankanLatar(ctx, kirimNotifikasi(env, 'kode', {
            email: hasil.email || '', codes: [hasil.kode], bulan: hasil.bulan || 1, durasi: hasil.durasi || '',
            catatan: `Terima kasih, pembayaranmu sudah diterima. Akunmu aktif sampai ${String(hasil.sampai).slice(0, 10)}.`
          }).catch(() => {}));
        }
      }
      return kembaliKe('sukses', hasil.username);
    } catch (error) {
      console.error('[paypal kembali]', error?.message || error);
      return kembaliKe('gagal');
    }
  }

  if (path === '/api/paypal/batal' && method === 'GET') {
    const asal = new URL(request.url).origin;
    return Response.redirect(`${asal}/cara-jadi-member?bayar=batal`, 302);
  }

  // Webhook PayPal: sumber kebenaran kalau pembeli menutup peramban sebelum kembali.
  if (path === '/api/paypal/webhook' && method === 'POST') {
    const cfg = await bacaPengaturanPaypal(env);
    if (!paypalSiap(cfg) || !cfg.webhook_id) return json({ success: false, error: 'Webhook PayPal belum diatur.' }, 503);
    let peristiwa = {};
    try { peristiwa = JSON.parse(await request.text()); } catch { return json({ success: false, error: 'Badan permintaan bukan JSON.' }, 400); }
    let sah = false;
    try { sah = await verifikasiWebhookPaypal(cfg, request, peristiwa); }
    catch (error) { console.error('[paypal webhook verifikasi]', error?.message || error); }
    if (!sah) return json({ success: false, error: 'Tanda tangan webhook tidak sah.' }, 401);

    const jenis = String(peristiwa.event_type || '');
    const sumber = peristiwa.resource || {};
    const orderId = String(sumber?.supplementary_data?.related_ids?.order_id || '');
    if (jenis === 'PAYMENT.CAPTURE.COMPLETED' && orderId) {
      const ringkas = { lunas: true, capture_id: String(sumber?.id || ''), jumlah: Number(sumber?.amount?.value || 0),
        mata_uang: String(sumber?.amount?.currency_code || ''), email: String(sumber?.payer?.email_address || '') };
      const hasil = await lunasiPembayaranPaypal(env, orderId, ringkas);
      if (!hasil.ok) console.error('[paypal webhook]', hasil.pesan);
      else if (!hasil.sudah) {
        jalankanLatar(ctx, kirimNotifikasi(env, 'anggota', {
          email: hasil.email || '', username: hasil.username, sampai: hasil.sampai, label: 'paypal',
          kode: hasil.kode || '', bulan: hasil.bulan || 0
        }).catch(() => {}));
        if (hasil.kode) {
          jalankanLatar(ctx, kirimNotifikasi(env, 'kode', {
            email: hasil.email || '', codes: [hasil.kode], bulan: hasil.bulan || 1, durasi: hasil.durasi || '',
            catatan: `Terima kasih, pembayaranmu sudah diterima. Akunmu aktif sampai ${String(hasil.sampai).slice(0, 10)}.`
          }).catch(() => {}));
        }
      }
    }
    if ((jenis === 'PAYMENT.CAPTURE.REFUNDED' || jenis === 'PAYMENT.CAPTURE.REVERSED') && sumber?.id) {
      const hasil = await kembalikanPembayaranPaypal(env, String(sumber.id));
      if (!hasil.ok) console.error('[paypal refund]', hasil.pesan);
      else if (!hasil.sudah) {
        jalankanLatar(ctx, kirimNotifikasi(env, 'anggota-refund', {
          email: hasil.email || '', username: hasil.username, paket: hasil.paket,
          jumlah: hasil.jumlah, sisa: Boolean(hasil.sisa)
        }).catch(() => {}));
      }
    }
    // Peristiwa lain tetap dijawab 200 supaya PayPal tidak mengirim ulang.
    return json({ success: true });
  }

  // ---- Info Trakteer (publik): alamat halaman dukungan ----
  if (path === '/api/trakteer/config' && method === 'GET') {
    const t = await bacaPengaturanTrakteer(env);
    return publicJson({
      siap: t.aktif && Boolean(t.url),
      url: t.url,
      username: t.username,
      unit_price: t.unit_price || 0,
      instruksi_id: 'Dukung paket {paket} ({harga}) lewat Trakteer, lalu tulis `username: <namamu di AnimeStream>` di kolom pesan dukungan. Status anggota aktif sendiri setelah pembayaran masuk — tanpa mengirim bukti.',
      instruksi_en: 'Support the {paket} plan ({harga}) via Trakteer, then write `username: <your AnimeStream username>` in the support message field. Member status activates automatically once payment is received — no need to send proof.'
    }, 200, 300);
  }

  // ---- Webhook Trakteer: aktivasi anggota otomatis ----
  if (path === '/api/trakteer/webhook' && method === 'POST') {
    const tokenTrakteer = String(env.TRAKTEER_WEBHOOK_TOKEN || '').trim();
    if (!tokenTrakteer) return json({ success: false, error: 'Webhook Trakteer belum diatur (TRAKTEER_WEBHOOK_TOKEN kosong).' }, 503);

    const tokenHeader = request.headers.get('x-webhook-token') || '';
    if (!constantTimeEqual(tokenHeader, tokenTrakteer)) return json({ success: false, error: 'Token webhook tidak sah.' }, 401);

    // Semua galat SETELAH token sah dijawab 200 supaya Trakteer tidak mengirim ulang.
    let body = {};
    try { body = await request.json(); } catch { body = null; }
    // Trakteer mengirim payload dalam { data: {...} } atau langsung datar.
    const data = body && body.data && typeof body.data === 'object' ? body.data : body;
    if (!data || typeof data !== 'object') return json({ success: true, status: 'diabaikan', message: 'Payload kosong/bukan JSON; diabaikan.' });

    const supporterName = text(data.supporter_name || '', 80);
    const supporterEmail = text(data.supporter_email || '', 120);
    const supporterMessage = text(data.supporter_message || '', 500);
    // Payload uji dari tombol "Send Webhook Test" memakai transaction_id berawalan
    // "test-". Jawab sukses singkat tanpa mencatat pembayaran, supaya tidak
    // mengotori daftar tinjauan dan pesannya muat di panel Trakteer.
    if (String(data.transaction_id || '').toLowerCase().startsWith('test-')) {
      return json({ success: true, status: 'ok', message: 'Test webhook diterima.' });
    }
    // Dokumentasi Trakteer: type 'tip' untuk trakteeran. Event lain diabaikan
    // agar tidak salah mengaktifkan anggota.
    const jenisEvent = String(data.type || 'tip').toLowerCase();
    if (jenisEvent !== 'tip') {
      return json({ success: true, status: 'diabaikan', message: `Event ${jenisEvent} bukan tip; diabaikan.` });
    }

    // `price` pada payload Trakteer adalah harga SATU unit (contoh "Rp 5.000"),
    // sedangkan `quantity` jumlah unit. Total = harga unit × quantity. Contoh:
    // 5.000 × 2 = 10.000.
    const hargaMentah = data.price ?? 0;
    const hargaAngka = Number(hargaMentah);
    const hargaPerUnit = Math.max(0, Math.round(
      Number.isFinite(hargaAngka) && hargaAngka > 0
        ? hargaAngka
        : Number(String(hargaMentah).replace(/[^0-9]/g, '')) || 0
    ));
    const quantityMentah = Math.max(1, Math.round(Number(data.quantity || 1)));
    const totalRupiah = hargaPerUnit * quantityMentah;
    // Trakteer kadang mengirim quantity=1 walau nominalnya beberapa unit.
    // Normalisasi ke harga unit yang diatur di panel (mis. Kopi Rp5.000:
    // Rp10.000 = 2 unit). Bila pengaturan kosong, pakai 5.000.
    const tcfg = await bacaPengaturanTrakteer(env);
    const hargaUnit = tcfg.unit_price > 0 ? tcfg.unit_price : 5000;
    const quantity = Math.max(quantityMentah, Math.round(totalRupiah / hargaUnit) || 1);

    // Cocokkan total ke paket (nominal 0 / tidak cocok ⇒ cocok null ⇒ perlu_tinjau).
    const daftar = await bacaDaftarPaket(env);
    const cocok = totalRupiah > 0 ? daftar.find(p => p.harga === totalRupiah) : null;

    // Cari user dari supporter_message (format: username: NAMAUSER), lalu supporter_email.
    const usernameMatch = supporterMessage.match(/username\s*:\s*([a-zA-Z0-9_-]{3,24})/i);
    let username = text(usernameMatch?.[1] || '', 24);
    let user = null;
    const kolomPengguna = 'id, username, email, member_until, member_plan, member_harga, member_months, member_days, member_permanent';
    if (username) {
      user = await env.DB.prepare(`SELECT ${kolomPengguna} FROM users WHERE username = ? COLLATE NOCASE`)
        .bind(username).first();
    }
    if (!user && supporterEmail && /@/.test(supporterEmail)) {
      user = await env.DB.prepare(`SELECT ${kolomPengguna} FROM users WHERE email = ? COLLATE NOCASE`)
        .bind(supporterEmail).first();
      if (user) username = user.username;
    }

    // Kunci anti-duplikat + reservasi baris lebih dulu (idempoten) supaya webhook
    // berulang tidak menambah masa anggota dua kali. INSERT OR IGNORE: changes=0
    // berarti order_key ini sudah pernah tercatat.
    const orderKey = await trakteerOrderKey(data);
    // Notifikasi admin (email + Telegram) untuk hasil transaksi Trakteer.
    const beritahuAdmin = (status, pesan) => {
      const info = {
        status, username: username || '', supporter: supporterName,
        jumlah: totalRupiah, quantity, paket: cocok ? cocok.nama : '',
        order: orderKey, pesan
      };
      jalankanLatar(ctx, kirimNotifikasi(env, 'trakteer-admin', info).catch(() => {}));
      const judul = status === 'dibayar' ? 'BERHASIL' : 'PERLU TINJAU';
      const teks = `<b>Trakteer ${judul}</b>\n`
        + `Supporter: ${escHtml(supporterName || '-')}\n`
        + `Akun: ${escHtml(username || '-')}\n`
        + `Nominal: Rp${Number(totalRupiah || 0).toLocaleString('id-ID')} (${quantity} unit)\n`
        + `Paket: ${escHtml(cocok ? cocok.nama : '-')}\n`
        + `Order: ${escHtml(orderKey)}\n`
        + (pesan ? `Catatan: ${escHtml(pesan)}` : '');
      jalankanLatar(ctx, kirimTelegramAdmin(env, teks).catch(() => {}));
    };
    const reservasi = await env.DB.prepare(`INSERT OR IGNORE INTO trakteer_payments
        (order_key, user_id, username, plan_nama, bulan, jumlah_rupiah, quantity, unit, supporter_name, supporter_email, supporter_message, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`)
      .bind(orderKey, user ? user.id : 0, username || '', cocok ? cocok.nama : '', cocok ? cocok.bulan : 0,
        totalRupiah, quantity, text(data.unit || '', 40), supporterName, supporterEmail, supporterMessage).run();
    if (Number(reservasi?.meta?.changes || 0) === 0) {
      const ada = await env.DB.prepare('SELECT status FROM trakteer_payments WHERE order_key = ?').bind(orderKey).first();
      return json({ success: true, status: ada?.status || 'pending', message: 'Sudah tercatat; diabaikan.' });
    }

    // Nominal tidak cocok paket mana pun → perlu_tinjau (jangan aktifkan).
    if (!cocok) {
      await env.DB.prepare(`UPDATE trakteer_payments SET status = 'perlu_tinjau' WHERE order_key = ?`).bind(orderKey).run();
      beritahuAdmin('perlu_tinjau', 'Nominal tidak cocok paket');
      return json({ success: true, status: 'perlu_tinjau', message: 'Nominal tidak cocok paket; dicatat.' });
    }

    // Pengguna tidak ketemu → perlu_tinjau (jangan aktifkan).
    if (!user) {
      await env.DB.prepare(`UPDATE trakteer_payments SET status = 'perlu_tinjau' WHERE order_key = ?`).bind(orderKey).run();
      beritahuAdmin('perlu_tinjau', 'Pendukung bukan pengguna');
      return json({ success: true, status: 'perlu_tinjau', message: 'Pendukung bukan pengguna; dicatat.' });
    }

    // Aktivasi: pakai tambahMasaAnggota() (menangani perpanjangan), lalu tandai dibayar.
    const sampai = await tambahMasaAnggota(env, user, cocok.bulan,
      { plan: cocok.nama, harga: cocok.harga, catatan: 'Trakteer: ' + supporterName });
    await env.DB.prepare(`UPDATE trakteer_payments SET status = 'dibayar', plan_nama = ?, bulan = ?, sampai = ?, dibayar = ? WHERE order_key = ?`)
      .bind(cocok.nama, cocok.bulan, sampai, new Date().toISOString(), orderKey).run();
    beritahuAdmin('dibayar', `Aktif sampai ${String(sampai).slice(0, 10)}`);

    return json({ success: true, status: 'dibayar',
      message: `Anggota ${username} aktif sampai ${String(sampai).slice(0, 10)}.` });
  }

  // ---- Masuk lewat Google ----
  if (path === '/api/auth/google/start' && method === 'GET') {
    const g = await bacaPengaturanGoogle(env);
    if (!g.aktif || !g.client_id) return Response.redirect(`${new URL(request.url).origin}/member?galat=google-belum-diatur`, 302);
    const balik = alamatBalikGoogle(request);
    const state = `${Date.now()}.${await memberHmac(env, `google:${Date.now()}`)}`;
    const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    url.searchParams.set('client_id', g.client_id);
    url.searchParams.set('redirect_uri', balik);
    url.searchParams.set('response_type', 'code');
    url.searchParams.set('scope', 'openid email profile');
    url.searchParams.set('state', state);
    url.searchParams.set('prompt', 'select_account');
    return Response.redirect(url.toString(), 302);
  }

  if (path === '/api/auth/google/callback' && method === 'GET') {
    const asal = new URL(request.url).origin;
    const gagal = pesan => Response.redirect(`${asal}/member?galat=${encodeURIComponent(pesan)}`, 302);
    const g = await bacaPengaturanGoogle(env);
    if (!g.aktif || !g.client_id || !g.client_secret) return gagal('Masuk dengan Google belum diatur.');
    if (url.searchParams.get('error')) return gagal('Kamu membatalkan proses masuk dengan Google.');

    // Periksa state: harus bertanda tangan yang sah dan berumur pendek.
    const state = url.searchParams.get('state') || '';
    const [cap, tanda] = state.split('.');
    const capUmur = Number(cap);
    if (!capUmur || Math.abs(Date.now() - capUmur) > 10 * 60 * 1000 || await memberHmac(env, `google:${cap}`) !== tanda) {
      return gagal('Sesi masuk kedaluwarsa. Coba lagi.');
    }

    const kode = url.searchParams.get('code') || '';
    if (!kode) return gagal('Google tidak mengirim kode izin.');

    let token, info;
    try {
      const tukar = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          code: kode, client_id: g.client_id, client_secret: g.client_secret,
          redirect_uri: alamatBalikGoogle(request), grant_type: 'authorization_code'
        }).toString()
      });
      token = await tukar.json();
      if (!tukar.ok || !token.access_token) return gagal('Google menolak penukaran kode izin.');
      const resp = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { authorization: `Bearer ${token.access_token}` }
      });
      info = await resp.json();
      if (!resp.ok || !info.sub) return gagal('Gagal membaca data akun Google.');
    } catch (error) {
      return gagal(`Gagal menghubungi Google: ${error.message}`);
    }

    const email = String(info.email || '').toLowerCase();
    const nama = text(info.name || '', 60);
    const foto = safeHttpsUrl(info.picture) || '';

    try {
      let user = await env.DB.prepare('SELECT id, username, email, display_name, avatar_url, google_sub FROM users WHERE google_sub = ?')
        .bind(String(info.sub)).first();

      if (!user && email) {
        // Sudah ada akun dengan email sama: hubungkan ke Google, jangan buat ganda.
        const sejenis = await env.DB.prepare('SELECT id, username FROM users WHERE email = ? COLLATE NOCASE').bind(email).first();
        if (sejenis) {
          await env.DB.prepare('UPDATE users SET google_sub = ?, avatar_url = ?, display_name = COALESCE(NULLIF(display_name, ""), ?) WHERE id = ?')
            .bind(String(info.sub), foto, nama || sejenis.username, sejenis.id).run();
          user = sejenis;
        }
      }

      if (!user) {
        if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
          return gagal('Akun Google tidak menyertakan alamat email yang valid.');
        }
        const cfgEmail = await bacaPengaturanEmail(env);
        if (!cfgEmail.aktif || !perlengkapanEmailAda(cfgEmail)) {
          return gagal('Pengiriman email OTP belum diaktifkan pengelola.');
        }
        const kodeOtp = buatKodeOtp6();
        const hashOtp = await hashOtpEmail(email, kodeOtp);
        const berlaku = new Date(Date.now() + 10 * 60000).toISOString();
        await env.DB.prepare(`INSERT INTO email_otps (email, code_hash, expires_at) VALUES (?, ?, ?)`)
          .bind(email, hashOtp, berlaku).run();
        const hasilOtp = await kirimEmail(env, {
          to: email,
          subject: 'Kode OTP pendaftaran Google Animeku ID',
          html: kerangkaEmail('Verifikasi email pendaftaran Google',
            `Gunakan kode OTP berikut untuk menyelesaikan pendaftaran akunmu melalui Google:<br/><br/>
             <div style="font-size:28px;font-weight:800;letter-spacing:.22em;color:#58a6ff;margin:8px 0">${kodeOtp}</div><br/>
             Kode berlaku selama <b>10 menit</b>. Jangan bagikan kode ini kepada siapa pun.`)
        }, true);
        if (!hasilOtp.ok) return gagal('Gagal mengirim kode OTP ke email Google: ' + hasilOtp.pesan);
        const pendingCookie = await buatCookieGooglePending(env, {
          sub: String(info.sub), email, name: nama, picture: foto, exp: Date.now() + 15 * 60000
        });
        return new Response(null, {
          status: 302,
          headers: {
            location: `/member?google_otp=1&email=${encodeURIComponent(email)}`,
            'set-cookie': setCookieGooglePending(pendingCookie)
          }
        });
      }

      await env.DB.prepare('UPDATE users SET last_login_at = CURRENT_TIMESTAMP WHERE id = ?').bind(user.id).run();
      const nilai = await cookiePengguna(env, user.id, Date.now() + 90 * 86400000);
      return new Response(null, {
        status: 302,
        headers: { location: '/member?masuk=google', 'set-cookie': setCookiePengguna(nilai) }
      });
    } catch (error) {
      return gagal(`Gagal menyiapkan akun: ${error.message}`);
    }
  }

  if (path === '/api/auth/google/otp-resend' && method === 'POST') {
    const pending = await bacaCookieGooglePending(request, env);
    if (!pending) return json({ success: false, error: 'Sesi pendaftaran Google kedaluwarsa. Ulangi masuk dengan Google.' }, 401);
    const baru = await env.DB.prepare(`SELECT created_at FROM email_otps WHERE lower(email) = ? AND used = 0 ORDER BY id DESC LIMIT 1`)
      .bind(pending.email).first();
    if (baru?.created_at) {
      const jeda = Date.now() - new Date(String(baru.created_at).replace(' ', 'T') + 'Z').getTime();
      if (Number.isFinite(jeda) && jeda < 60000) {
        return json({ success: false, error: 'Tunggu 60 detik sebelum meminta kode OTP baru.' }, 429);
      }
    }
    const cfgEmail = await bacaPengaturanEmail(env);
    if (!cfgEmail.aktif || !perlengkapanEmailAda(cfgEmail)) {
      return json({ success: false, error: 'Pengiriman email OTP belum diaktifkan pengelola.' }, 503);
    }
    const kodeOtp = buatKodeOtp6();
    const hashOtp = await hashOtpEmail(pending.email, kodeOtp);
    const berlaku = new Date(Date.now() + 10 * 60000).toISOString();
    await env.DB.prepare(`INSERT INTO email_otps (email, code_hash, expires_at) VALUES (?, ?, ?)`)
      .bind(pending.email, hashOtp, berlaku).run();
    const hasilOtp = await kirimEmail(env, {
      to: pending.email,
      subject: 'Kode OTP pendaftaran Google Animeku ID',
      html: kerangkaEmail('Verifikasi email pendaftaran Google',
        `Gunakan kode OTP berikut untuk menyelesaikan pendaftaran akunmu melalui Google:<br/><br/>
         <div style="font-size:28px;font-weight:800;letter-spacing:.22em;color:#58a6ff;margin:8px 0">${kodeOtp}</div><br/>
         Kode berlaku selama <b>10 menit</b>. Jangan bagikan kode ini kepada siapa pun.`)
    }, true);
    if (!hasilOtp.ok) return json({ success: false, error: 'Gagal mengirim kode OTP: ' + hasilOtp.pesan }, 502);
    return json({ success: true, message: 'Kode OTP baru telah dikirim ke ' + pending.email + '.' });
  }

  if (path === '/api/auth/google/otp-verify' && method === 'POST') {
    const pending = await bacaCookieGooglePending(request, env);
    if (!pending) return json({ success: false, error: 'Sesi pendaftaran Google kedaluwarsa. Ulangi masuk dengan Google.' }, 401);
    const body = await request.json().catch(() => ({}));
    const otp = String(body.otp || '').replace(/\D/g, '');
    if (!/^\d{6}$/.test(otp)) return json({ success: false, error: 'Masukkan kode OTP 6 digit yang dikirim ke email Google-mu.' }, 400);
    const barisOtp = await env.DB.prepare(`SELECT id, code_hash, expires_at, attempts FROM email_otps
        WHERE lower(email) = ? AND used = 0 ORDER BY id DESC LIMIT 1`).bind(pending.email).first();
    if (!barisOtp || new Date(barisOtp.expires_at).getTime() < Date.now() || Number(barisOtp.attempts || 0) >= 5) {
      return json({ success: false, error: 'Kode OTP kedaluwarsa. Tekan Kirim ulang OTP.' }, 400);
    }
    const hashOtp = await hashOtpEmail(pending.email, otp);
    if (hashOtp !== barisOtp.code_hash) {
      await env.DB.prepare('UPDATE email_otps SET attempts = attempts + 1 WHERE id = ?').bind(barisOtp.id).run();
      return json({ success: false, error: 'Kode OTP salah. Periksa email Google-mu.' }, 400);
    }
    await env.DB.prepare('UPDATE email_otps SET used = 1 WHERE id = ?').bind(barisOtp.id).run();

    let user = await env.DB.prepare('SELECT id, username FROM users WHERE google_sub = ? OR email = ? COLLATE NOCASE')
      .bind(pending.sub, pending.email).first();
    if (!user) {
      let dasar = (pending.email.split('@')[0] || 'pengguna').replace(/[^A-Za-z0-9_]/g, '').slice(0, 18) || 'pengguna';
      if (dasar.length < 3) dasar = 'pengguna';
      let namaPengguna = dasar;
      for (let n = 1; n <= 40; n++) {
        const ada = await env.DB.prepare('SELECT id FROM users WHERE username = ? COLLATE NOCASE').bind(namaPengguna).first();
        if (!ada) break;
        namaPengguna = (dasar.slice(0, 18) + (n + 1)).slice(0, 24);
      }
      const sampaiGratis = new Date(Date.now() + Math.max(1, HARI_PAKET_GRATIS - 1) * 86400000).toISOString();
      const hasil = await env.DB.prepare(`INSERT INTO users (username, email, pass_hash, display_name, avatar_url, google_sub, member_plan, member_until, member_days, member_permanent)
        VALUES (?, ?, 'google', ?, ?, ?, ?, ?, ?, 0)`)
        .bind(namaPengguna, pending.email, pending.name || namaPengguna, pending.picture || '', pending.sub, NAMA_PAKET_GRATIS_7, sampaiGratis, HARI_PAKET_GRATIS).run();
      user = { id: Number(hasil.meta?.last_row_id || 0), username: namaPengguna };
      jalankanLatar(ctx, kirimNotifikasi(env, 'daftar', { email: pending.email, username: namaPengguna }).catch(() => {}));
    }
    await env.DB.prepare('UPDATE users SET last_login_at = CURRENT_TIMESTAMP WHERE id = ?').bind(user.id).run();
    const nilai = await cookiePengguna(env, user.id, Date.now() + 90 * 86400000);
    const headers = new Headers(JSON_HEADERS);
    headers.append('set-cookie', setCookiePengguna(nilai));
    headers.append('set-cookie', setCookieGooglePending(''));
    return new Response(JSON.stringify({
      success: true, username: user.username,
      message: `Selamat datang, ${user.username}. Akun Google-mu sudah terverifikasi dan aktif.`
    }), { status: 200, headers });
  }

  // ---- Panel: pengaturan masuk lewat Google ----
  if (path === '/api/admin/google' && method === 'GET') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    const g = await bacaPengaturanGoogle(env);
    return json({
      success: true,
      pengaturan: { aktif: g.aktif, client_id: g.client_id, rahasia_terisi: Boolean(g.client_secret) },
      alamat_balik: alamatBalikGoogle(request),
      catatan: 'Daftarkan alamat balik di atas pada Google Cloud Console (Credentials → OAuth client ID → Authorized redirect URIs).'
    });
  }

  if (path === '/api/admin/google' && method === 'POST') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    const body = await request.json().catch(() => ({}));
    const lama = await bacaPengaturanGoogle(env);
    const nilai = {
      aktif: body.aktif === true,
      client_id: text(body.client_id || '', 200),
      // Rahasia hanya ditimpa bila yang baru diisi.
      client_secret: String(body.client_secret || '').trim() || lama.client_secret
    };
    await env.DB.prepare(`INSERT INTO app_settings (setting_key, setting_value, updated_at)
      VALUES ('google_login_json', ?, CURRENT_TIMESTAMP)
      ON CONFLICT(setting_key) DO UPDATE SET setting_value = excluded.setting_value, updated_at = CURRENT_TIMESTAMP`)
      .bind(JSON.stringify(nilai)).run();
    return json({ success: true, message: 'Pengaturan masuk lewat Google disimpan.', rahasia_terisi: Boolean(nilai.client_secret) });
  }

  // ---- Panel: pengaturan Trakteer ----
  if (path === '/api/admin/trakteer' && method === 'GET') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    const t = await bacaPengaturanTrakteer(env);
    const webhookSiap = Boolean(String(env.TRAKTEER_WEBHOOK_TOKEN || '').trim());
    const asal = new URL(request.url).origin;
    return json({
      success: true,
      pengaturan: {
        aktif: t.aktif, username: t.username, url: t.url,
        unit_price: t.unit_price || 0,
        telegram_aktif: t.telegram_aktif,
        telegram_token_terisi: Boolean(t.telegram_bot_token),
        telegram_chat_id: t.telegram_chat_id,
        url_terisi: Boolean(t.url),
        webhook_siap: webhookSiap,
        alamat_webhook: `${asal}/api/trakteer/webhook`
      },
      catatan: 'Daftarkan URL webhook di atas pada dashboard Trakteer (Integrasi > Webhook). Token disimpan sebagai Secret Worker (TRAKTEER_WEBHOOK_TOKEN), diisi melalui wrangler secret put.'
    });
  }

  if (path === '/api/admin/trakteer' && method === 'POST') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    const body = await request.json().catch(() => ({}));
    const lama = await bacaPengaturanTrakteer(env);
    const nilai = {
      aktif: body.aktif === true,
      username: text(body.username || '', 60),
      unit_price: Math.max(0, Math.round(Number(body.unit_price || 0))),
      telegram_aktif: body.telegram_aktif === true,
      telegram_bot_token: String(body.telegram_bot_token || '').trim() || lama.telegram_bot_token,
      telegram_chat_id: text(body.telegram_chat_id || '', 80),
      url: safeHttpsUrl(body.url || '') || (text(body.username || '', 60) ? `https://trakteer.id/${encodeURIComponent(text(body.username || '', 60))}` : '')
    };
    await env.DB.prepare(`INSERT INTO app_settings (setting_key, setting_value, updated_at)
      VALUES ('trakteer_settings_json', ?, CURRENT_TIMESTAMP)
      ON CONFLICT(setting_key) DO UPDATE SET setting_value = excluded.setting_value, updated_at = CURRENT_TIMESTAMP`)
      .bind(JSON.stringify(nilai)).run();
    return json({ success: true, message: 'Pengaturan Trakteer disimpan.',
      url: nilai.url, webhook_siap: Boolean(String(env.TRAKTEER_WEBHOOK_TOKEN || '').trim()) });
  }

  // ---- Panel: kontrol akses postingan & tombol download ----
  if (path === '/api/admin/postingan' && method === 'GET') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    const rows = await env.DB.prepare(`SELECT a.slug, a.title, a.genres_json, a.post_member_only,
        COUNT(e.r2_id) AS episode_count
      FROM anime a LEFT JOIN episodes e ON e.anime_slug = a.slug
      GROUP BY a.slug ORDER BY a.title COLLATE NOCASE LIMIT 300`).all();
    const genreSet = new Set();
    const items = (rows.results || []).map(a => {
      const genres = parseGenres(a.genres_json);
      genres.forEach(g => { if (g) genreSet.add(g); });
      return {
        slug: a.slug, title: a.title, genres,
        episode_count: Number(a.episode_count || 0),
        post_member_only: Number(a.post_member_only || 0) === 1
      };
    });
    return json({ success: true, items, genres: [...genreSet].sort((a, b) => a.localeCompare(b)) });
  }

  if (path.startsWith('/api/admin/postingan/') && method === 'GET') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    const slug = decodeURIComponent(path.slice('/api/admin/postingan/'.length)).trim();
    if (!slug) return json({ success: false, error: 'Slug anime kosong.' }, 400);
    const anime = await env.DB.prepare('SELECT slug, title, genres_json, post_member_only FROM anime WHERE slug = ?').bind(slug).first();
    if (!anime) return json({ success: false, error: 'Anime tidak ditemukan.' }, 404);
    const episodes = await env.DB.prepare(`SELECT r2_id, title, episode_label, episode_number, season_label, download_member_only
      FROM episodes WHERE anime_slug = ? ORDER BY episode_number ASC, created_at ASC`).bind(slug).all();
    const batches = await env.DB.prepare(`SELECT r2_id, title, download_member_only FROM batches
      WHERE lower(title) LIKE '%' || lower(?) || '%' ORDER BY title LIMIT 200`).bind(anime.title).all();
    return json({
      success: true,
      anime: {
        slug: anime.slug, title: anime.title, genres: parseGenres(anime.genres_json),
        post_member_only: Number(anime.post_member_only || 0) === 1
      },
      episodes: (episodes.results || []).map(e => ({
        id: e.r2_id,
        title: e.title || e.episode_label || '',
        label: e.episode_label || e.title || '',
        number: Number(e.episode_number || 0),
        season: e.season_label || 'Season 1',
        download_member_only: Number(e.download_member_only || 0) === 1
      })),
      batches: (batches.results || []).map(b => ({
        id: b.r2_id,
        title: b.title || '',
        download_member_only: Number(b.download_member_only || 0) === 1
      }))
    });
  }

  if (path.startsWith('/api/admin/postingan/') && method === 'POST') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    const slug = decodeURIComponent(path.slice('/api/admin/postingan/'.length)).trim();
    if (!slug) return json({ success: false, error: 'Slug anime kosong.' }, 400);
    const body = await request.json().catch(() => ({}));
    const exists = await env.DB.prepare('SELECT slug FROM anime WHERE slug = ?').bind(slug).first();
    if (!exists) return json({ success: false, error: 'Anime tidak ditemukan.' }, 404);
    await env.DB.prepare('UPDATE anime SET post_member_only = ? WHERE slug = ?')
      .bind(body.post_member_only === true ? 1 : 0, slug).run();
    const daftar = Array.isArray(body.episodes) ? body.episodes : [];
    for (const ep of daftar) {
      const id = text(ep.id || '', 120);
      if (!id) continue;
      await env.DB.prepare('UPDATE episodes SET download_member_only = ? WHERE r2_id = ? AND anime_slug = ?')
        .bind(ep.download_member_only === true ? 1 : 0, id, slug).run();
    }
    const daftarBatch = Array.isArray(body.batches) ? body.batches : [];
    for (const b of daftarBatch) {
      const id = text(b.id || '', 120);
      if (!id) continue;
      await env.DB.prepare('UPDATE batches SET download_member_only = ? WHERE r2_id = ?')
        .bind(b.download_member_only === true ? 1 : 0, id).run();
    }
    return json({ success: true, message: `Pengaturan postingan ${slug} disimpan.` });
  }

  // ---- Panel: daftar pengguna ----
  if (path === '/api/admin/users' && method === 'GET') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    const cari = text(url.searchParams.get('cari') || '', 40);
    const kolom = 'id, username, email, display_name, avatar_url, google_sub, member_until, member_plan, member_days, member_permanent, created_at, last_login_at';
    const rows = cari
      ? await env.DB.prepare(`SELECT ${kolom} FROM users WHERE username LIKE ? OR email LIKE ? ORDER BY id DESC LIMIT 100`)
          .bind(`%${cari}%`, `%${cari}%`).all()
      : await env.DB.prepare(`SELECT ${kolom} FROM users ORDER BY id DESC LIMIT 100`).all();
    const total = await env.DB.prepare('SELECT COUNT(*) AS n FROM users').first();
    const anggota = await env.DB.prepare('SELECT COUNT(*) AS n FROM users WHERE member_until IS NOT NULL AND member_until > ?')
      .bind(new Date().toISOString()).first();
    return json({
      success: true,
      items: (rows.results || []).map(u => ({
        id: u.id, username: u.username, email: u.email || '',
        display_name: u.display_name || '', avatar_url: u.avatar_url || '',
        lewat_google: Boolean(u.google_sub),
        member: penggunaAnggota(u),
        member_plan: u.member_plan || '',
        member_permanent: Number(u.member_permanent || 0) === 1,
        member_until: u.member_until || '', created_at: u.created_at || '', last_login_at: u.last_login_at || ''
      })),
      total: Number(total?.n || 0), anggota: Number(anggota?.n || 0)
    });
  }

  // Menghapus akun pengguna secara permanen. Dipakai pengelola untuk akun yang
  // melanggar syarat & ketentuan atau dilaporkan kena hack. Sesi pengguna otomatis
  // tidak berlaku karena baris users-nya sudah tidak ada.
  if (path === '/api/admin/users/delete' && method === 'POST') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    const body = await request.json().catch(() => ({}));
    const nama = text(body.username || '', 40);
    const alasan = text(body.alasan || body.reason || '', 200);
    if (!nama) return json({ success: false, error: 'Sebutkan username akun yang akan dihapus.' }, 400);
    if (!alasan) return json({ success: false, error: 'Alasan penghapusan wajib diisi.' }, 400);
    const pengguna = await env.DB.prepare('SELECT id, username, email FROM users WHERE username = ? COLLATE NOCASE')
      .bind(nama).first();
    if (!pengguna) return json({ success: false, error: 'Akun itu tidak ditemukan.' }, 404);
    // Kode akses yang sudah dipakai akun ini tetap tercatat sebagai terpakai,
    // tetapi tautan ke akunnya dilepas supaya tidak menunjuk baris yang hilang.
    await env.DB.prepare('UPDATE membership_codes SET used_by = NULL, used_by_username = ? WHERE used_by = ?')
      .bind('', pengguna.id).run().catch(() => {});
    await env.DB.prepare('DELETE FROM users WHERE id = ?').bind(pengguna.id).run();
    return json({
      success: true, username: pengguna.username,
      message: `Akun ${pengguna.username} dihapus permanen. Alasan: ${alasan}`
    });
  }

  // Membatalkan paket seorang anggota dari panel: statusnya dicabut seketika dan
  // iklan tampil lagi untuk akun itu. Berbeda dari menonaktifkan kode akses —
  // yang memotong masa aktif sebanyak bulan kode itu — pembatalan di sini
  // menghapus sisa masa aktif sekaligus, karena memang dikehendaki pengelola.
  if (path === '/api/admin/membership/batalkan' && method === 'POST') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    const body = await request.json().catch(() => ({}));
    const nama = text(body.username || '', 40);
    const catatan = text(body.catatan || '', 120);
    if (!nama) return json({ success: false, error: 'Sebutkan nama pengguna yang paketnya dibatalkan.' }, 400);
    const pengguna = await env.DB.prepare('SELECT id, username, email, member_until, member_plan FROM users WHERE username = ? COLLATE NOCASE')
      .bind(nama).first();
    if (!pengguna) return json({ success: false, error: 'Akun itu tidak ditemukan.' }, 404);
    const sebelumnya = pengguna.member_until || '';
    const masihAnggota = Boolean(sebelumnya && new Date(sebelumnya).getTime() > Date.now());
    await env.DB.prepare(`UPDATE users SET member_until = NULL, member_plan = '', member_harga = 0,
        member_months = 0, member_days = 0, member_permanent = 0, member_reminder_at = NULL, member_note = ? WHERE id = ?`)
      .bind(text(`dibatalkan pengelola${catatan ? ': ' + catatan : ''}`, 80), pengguna.id).run();
    // Beri tahu pemilik akun bahwa paketnya dibatalkan (bila emailnya terisi).
    jalankanLatar(ctx, kirimNotifikasi(env, 'anggota-batal', {
      email: pengguna.email || '', username: pengguna.username, catatan
    }).catch(() => {}));
    return json({
      success: true, username: pengguna.username, sebelumnya, sudah_anggota: masihAnggota,
      message: masihAnggota
        ? `Paket akun ${pengguna.username} dibatalkan. Sisa masa aktifnya dihapus dan statusnya kembali pengunjung biasa.`
        : `Akun ${pengguna.username} memang belum berstatus anggota. Catatannya sudah diperbarui.`
    });
  }

  // ---- Panel: pengaturan email & notifikasi ----
  if (path === '/api/admin/email' && method === 'GET') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    const cfg = await bacaPengaturanEmail(env);
    return json({
      success: true,
      pengaturan: {
        aktif: cfg.aktif, penyedia: cfg.penyedia,
        kunci_terisi: Boolean(cfg.kunci),
        smtp_host: cfg.smtp_host, smtp_port: cfg.smtp_port, smtp_user: cfg.smtp_user,
        smtp_pass_terisi: Boolean(cfg.smtp_pass),
        dari_nama: cfg.dari_nama, dari_email: cfg.dari_email,
        balas_ke: cfg.balas_ke, admin_email: cfg.admin_email,
        notif_daftar: cfg.notif_daftar, notif_anggota: cfg.notif_anggota, notif_admin: cfg.notif_admin
      },
      penyedia_tersedia: Object.entries(PROVIDER_EMAIL).map(([k, v]) => ({ kode: k, nama: v.nama })),
      catatan: 'Hostinger dikirim lewat perantara di VPS, karena Cloudflare Worker tidak bisa SMTP langsung. Penyedia lain memakai kunci API. Sandi SMTP tidak pernah dikirim balik ke panel.'
    });
  }

  if (path === '/api/admin/email' && method === 'POST') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    const body = await request.json().catch(() => ({}));
    const email = text(body.dari_email || '', 120);
    if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ success: false, error: 'Alamat pengirim tidak sah.' }, 400);
    const adminEmail = text(body.admin_email || '', 120);
    if (adminEmail && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(adminEmail)) return json({ success: false, error: 'Alamat email pengelola tidak sah.' }, 400);
    const lama = await bacaPengaturanEmail(env);
    // Kunci API hanya ditimpa bila yang baru diisi — supaya menyimpan pengaturan
    // lain tidak menghapus kunci yang sudah ada.
    const kunci = String(body.kunci || '').trim() || lama.kunci;
    // Sama seperti kunci API: sandi SMTP hanya ditimpa bila kolomnya diisi,
    // supaya menyimpan pengaturan lain tidak menghapus sandi yang sudah ada.
    const sandiSmtp = String(body.smtp_pass || '').trim() || lama.smtp_pass;
    const nilai = {
      aktif: body.aktif === true,
      penyedia: PROVIDER_EMAIL[body.penyedia] ? body.penyedia : lama.penyedia,
      kunci,
      smtp_host: text(body.smtp_host || '', 120) || 'smtp.hostinger.com',
      smtp_port: Math.max(1, Math.min(65535, Math.round(Number(body.smtp_port || 465)))),
      smtp_user: text(body.smtp_user || '', 120),
      smtp_pass: sandiSmtp,
      dari_nama: text(body.dari_nama || '', 60),
      dari_email: email,
      balas_ke: text(body.balas_ke || '', 120),
      admin_email: adminEmail,
      notif_daftar: body.notif_daftar !== false,
      notif_anggota: body.notif_anggota !== false,
      notif_admin: body.notif_admin === true
    };
    await env.DB.prepare(`INSERT INTO app_settings (setting_key, setting_value, updated_at)
      VALUES ('email_settings_json', ?, CURRENT_TIMESTAMP)
      ON CONFLICT(setting_key) DO UPDATE SET setting_value = excluded.setting_value, updated_at = CURRENT_TIMESTAMP`)
      .bind(JSON.stringify(nilai)).run();
    return json({ success: true, message: 'Pengaturan email disimpan.',
      kunci_terisi: Boolean(kunci), smtp_pass_terisi: Boolean(sandiSmtp) });
  }

  if (path === '/api/admin/email/uji' && method === 'POST') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    const body = await request.json().catch(() => ({}));
    const tujuan = text(body.tujuan || '', 120);
    if (!tujuan) return json({ success: false, error: 'Isi alamat tujuan uji.' }, 400);
    const hasil = await kirimEmail(env, {
      to: tujuan, subject: 'Uji pengiriman email — Animeku ID',
      html: kerangkaEmail('Pengiriman email berhasil',
        'Kalau kamu membaca ini, pengaturan email di panel sudah benar dan notifikasi siap dipakai.',
        'Email uji dari panel admin Animeku ID.')
    }, true);
    return json({ success: hasil.ok, message: hasil.pesan, ...(hasil.ok ? {} : { error: hasil.pesan }) });
  }

  // ---- Panel: pengaturan WhatsApp (Fonnte) ----
  if (path === '/api/admin/whatsapp' && method === 'GET') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    const cfg = await bacaPengaturanWhatsapp(env);
    return json({
      success: true,
      pengaturan: {
        aktif: cfg.aktif,
        kunci_terisi: Boolean(cfg.fonnte_key),
        sumber_kunci: cfg.sumber_kunci,
        admin_nomor: cfg.admin_nomor,
        notif_daftar: cfg.notif_daftar,
        notif_anggota: cfg.notif_anggota,
        notif_admin: cfg.notif_admin
      }
    });
  }

  if (path === '/api/admin/whatsapp' && method === 'POST') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    const body = await request.json().catch(() => ({}));
    const adminNomor = normalisasiWhatsapp(body.admin_nomor || '');
    if (adminNomor === null) return json({ success: false, error: 'Nomor WhatsApp pengelola tidak sah.' }, 400);
    const lama = await bacaPengaturanWhatsapp(env, true);
    const fonnteKey = String(body.fonnte_key || '').trim() || lama.fonnte_key;
    const nilai = {
      aktif: body.aktif === true,
      fonnte_key: fonnteKey,
      admin_nomor: adminNomor,
      notif_daftar: body.notif_daftar !== false,
      notif_anggota: body.notif_anggota !== false,
      notif_admin: body.notif_admin === true
    };
    await env.DB.prepare(`INSERT INTO app_settings (setting_key, setting_value, updated_at)
      VALUES ('whatsapp_settings_json', ?, CURRENT_TIMESTAMP)
      ON CONFLICT(setting_key) DO UPDATE SET setting_value = excluded.setting_value, updated_at = CURRENT_TIMESTAMP`)
      .bind(JSON.stringify(nilai)).run();
    const efektif = await bacaPengaturanWhatsapp(env);
    return json({
      success: true,
      message: 'Pengaturan WhatsApp (Fonnte) disimpan.',
      kunci_terisi: Boolean(efektif.fonnte_key),
      sumber_kunci: efektif.sumber_kunci
    });
  }

  if (path === '/api/admin/whatsapp/uji' && method === 'POST') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    const body = await request.json().catch(() => ({}));
    const tujuan = normalisasiWhatsapp(body.tujuan || '');
    if (!tujuan) return json({ success: false, error: 'Isi nomor WhatsApp tujuan uji yang valid (08xxx / 628xxx).' }, 400);
    const hasil = await kirimWhatsapp(env, tujuan,
      'Uji pengiriman WhatsApp Animeku ID berhasil. Pengaturan Fonnte API sudah aktif.', true);
    return json({ success: hasil.ok, message: hasil.pesan, ...(hasil.ok ? {} : { error: hasil.pesan }) });
  }

  // ---- Panel: pengaturan PayPal ----
  if (path === '/api/admin/paypal' && method === 'GET') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    const cfg = await bacaPengaturanPaypal(env);
    const daftarPaket = await bacaDaftarPaket(env);
    const perluKurs = daftarPaket.some(p => !(Number(p.usd || 0) > 0));
    const kurs = perluKurs ? await kursUsdIdr(env) : { kurs: 0, sumber: '(harga tetap diisi manual)', diperbarui: '' };
    const paketDolar = daftarPaket.map(p => {
      const h = hargaUsdPaket(p, kurs.kurs);
      return { nama: p.nama, bulan: Number(p.bulan || 0), rupiah: Number(p.harga || 0), usd: h.usd, sumber: h.sumber };
    });
    const jumlah = await env.DB.prepare('SELECT COUNT(*) AS n FROM paypal_payments').first();
    const terakhir = await env.DB.prepare(`SELECT username, plan_nama, jumlah, mata_uang, status, dibuat
        FROM paypal_payments ORDER BY id DESC LIMIT 5`).all();
    return json({
      success: true, aktif: cfg.aktif, lingkungan: cfg.lingkungan, client_id: cfg.client_id,
      mata_uang: cfg.mata_uang, webhook_id: cfg.webhook_id,
      client_secret_terisi: Boolean(cfg.client_secret),
      kredensial_siap: kredensialPaypalAda(cfg),
      webhook_siap: Boolean(cfg.webhook_id),
      alamat_webhook: `${new URL(request.url).origin}/api/paypal/webhook`,
      kurs: kurs.kurs, kurs_sumber: kurs.sumber, kurs_diperbarui: kurs.diperbarui,
      paket: paketDolar,
      jumlah_pembayaran: Number(jumlah?.n || 0),
      terakhir: (terakhir.results || []).map(b => ({
        username: b.username, paket: b.plan_nama, jumlah: Number(b.jumlah || 0),
        mata_uang: b.mata_uang, status: b.status, dibuat: b.dibuat
      }))
    });
  }

  if (path === '/api/admin/paypal' && method === 'POST') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    const body = await request.json().catch(() => ({}));
    const lama = await bacaPengaturanPaypal(env);
    // Rahasia hanya ditimpa bila kolomnya diisi, supaya menyimpan pengaturan
    // lain tidak menghapus Client Secret yang sudah ada. Rahasia tidak pernah
    // dikirim balik ke panel.
    const rahasia = String(body.client_secret || '').trim() || lama.client_secret;
    const mataUang = String(body.mata_uang || '').trim().toUpperCase();
    const nilai = {
      aktif: body.aktif === true,
      lingkungan: body.lingkungan === 'live' ? 'live' : 'sandbox',
      client_id: text(body.client_id || '', 200) || lama.client_id,
      client_secret: rahasia,
      webhook_id: text(body.webhook_id || '', 200) || lama.webhook_id,
      mata_uang: /^[A-Z]{3}$/.test(mataUang) ? mataUang : lama.mata_uang
    };
    await env.DB.prepare(`INSERT INTO app_settings (setting_key, setting_value, updated_at)
      VALUES ('paypal_settings_json', ?, CURRENT_TIMESTAMP)
      ON CONFLICT(setting_key) DO UPDATE SET setting_value = excluded.setting_value, updated_at = CURRENT_TIMESTAMP`)
      .bind(JSON.stringify(nilai)).run();
    return json({
      success: true, message: 'Pengaturan PayPal disimpan.',
      client_secret_terisi: Boolean(rahasia), kredensial_siap: kredensialPaypalAda(nilai)
    });
  }

  if (path === '/api/admin/paypal/kurs' && method === 'POST') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    const kurs = await kursUsdIdr(env, { paksa: true });
    if (!(kurs.kurs > 0)) return json({ success: false, error: 'Kurs tidak bisa diambil sekarang. Coba lagi nanti.' });
    return json({
      success: true,
      message: `Kurs diperbarui: Rp${Number(kurs.kurs).toLocaleString('id-ID')} per US$1 (${kurs.sumber}).`,
      kurs: kurs.kurs, sumber: kurs.sumber, diperbarui: kurs.diperbarui
    });
  }

  if (path === '/api/admin/paypal/uji' && method === 'POST') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    const cfg = await bacaPengaturanPaypal(env);
    if (!kredensialPaypalAda(cfg)) return json({ success: false, error: 'Isi Client ID dan Client Secret dahulu.' }, 400);
    try {
      await tokenPaypal(cfg);
      return json({
        success: true,
        message: `Kredensial diterima PayPal (${cfg.lingkungan === 'live' ? 'mode asli' : 'mode uji'}).`
      });
    } catch (error) {
      return json({ success: false, error: error.message });
    }
  }

  // ---- Panel: kelola kode akses ----
  if (path === '/api/admin/membership' && method === 'GET') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    const rows = await env.DB.prepare(`SELECT id, code_hint, label, months, days, active, used_at, expires_at, created_at, used_by_username
      FROM membership_codes ORDER BY id DESC LIMIT 200`).all();
    const item = rows.results || [];
    // Ringkasan akun pengguna: berguna untuk melihat berapa yang sudah mendaftar
    // dan berapa yang statusnya anggota aktif.
    const jumlahPengguna = await env.DB.prepare('SELECT COUNT(*) AS n FROM users').first();
    const jumlahAnggota = await env.DB.prepare('SELECT COUNT(*) AS n FROM users WHERE member_until IS NOT NULL AND member_until > ?')
      .bind(new Date().toISOString()).first();
    const penggunaBaru = await env.DB.prepare('SELECT username, email, member_until, created_at, last_login_at FROM users ORDER BY id DESC LIMIT 10').all();
    return json({
      success: true,
      items: item.map(r => ({ ...r, status: !r.active ? 'nonaktif' : (r.used_at ? 'dipakai' : 'tersedia') })),
      total: item.length,
      tersedia: item.filter(r => r.active && !r.used_at).length,
      terpakai: item.filter(r => r.used_at).length,
      pengguna_total: Number(jumlahPengguna?.n || 0),
      pengguna_anggota: Number(jumlahAnggota?.n || 0),
      pengguna_terbaru: (penggunaBaru.results || []).map(u => ({
        username: u.username, email: u.email || '', member_until: u.member_until || '',
        created_at: u.created_at || '', last_login_at: u.last_login_at || ''
      }))
    });
  }

  if (path === '/api/admin/membership' && method === 'POST') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    const body = await request.json().catch(() => ({}));
    const jumlah = Math.max(1, Math.min(25, Number(body.jumlah || 1)));
    // Durasi dipilih lewat dropdown: '7hari', '1', '3', '6', '12', '24',
    // atau 'permanen'. months=0 + days=7 = 7 hari; months=0 + days=0 = permanen.
    const pilihan = String(body.durasi || body.bulan || '1').trim().toLowerCase();
    let bulan = 1, hari = 0, permanen = false;
    if (pilihan === 'permanen') {
      bulan = 0; permanen = true;
    } else if (pilihan === '7hari' || pilihan === '7') {
      bulan = 0; hari = 7;
    } else {
      bulan = Math.max(1, Math.min(60, Math.round(Number(pilihan) || 1)));
    }
    const label = text(body.label || '', 80);
    const email = text(body.email || '', 120);
    if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ success: false, error: 'Alamat email tujuan tidak sah.' }, 400);
    // Ini batas waktu KODE boleh ditukar, bukan durasi keanggotaan.
    const kadaluarsa = new Date(Date.now() + (permanen ? 365 : 30) * 86400000).toISOString();
    const dibuat = [];
    for (let i = 0; i < jumlah; i++) {
      const kode = buatKodeAnggota();
      const hint = kode.slice(-4);
      await env.DB.prepare(`INSERT INTO membership_codes (code_hash, code_hint, label, months, days, active, expires_at)
        VALUES (?, ?, ?, ?, ?, 1, ?)`).bind(await memberCodeHash(kode), hint, label, bulan, hari, kadaluarsa).run();
      dibuat.push(kode);
    }
    const durasi = permanen ? 'permanen' : (hari ? `${hari} hari` : `${bulan} bulan`);
    // Kode bisa langsung dikirim ke alamat pembeli; hasilnya dilaporkan apa adanya
    // supaya pengelola tahu kapan harus menyalin manual.
    let kabarEmail = '';
    if (email) {
      const hasil = await kirimNotifikasi(env, 'kode', {
        email, codes: dibuat, bulan, hari, durasi, permanen,
        catatan: label ? `Keterangan: ${label}` : ''
      });
      kabarEmail = (hasil && hasil.ok)
        ? ` Kodenya sudah dikirim ke ${email}.`
        : ` Email belum terkirim${hasil && hasil.pesan ? `: ${hasil.pesan}` : ''} — salin manual di bawah.`;
    }
    return json({
      success: true, codes: dibuat, bulan, hari, permanen, durasi, expires_at: kadaluarsa, email_terkirim: Boolean(email && kabarEmail.includes('sudah dikirim')),
      message: `${dibuat.length} kode dibuat (berlaku ${durasi} bila dipakai).${kabarEmail || ' Salin sekarang — kode hanya ditampilkan sekali ini.'}`
    });
  }

  if (path.startsWith('/api/admin/membership/') && path.endsWith('/revoke') && method === 'POST') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    const id = Number(path.slice('/api/admin/membership/'.length, -'/revoke'.length));
    if (!Number.isInteger(id) || id <= 0) return json({ success: false, error: 'ID kode tidak valid.' }, 400);
    const kode = await env.DB.prepare('SELECT id, months, days, used_at, used_by, used_by_username FROM membership_codes WHERE id = ?')
      .bind(id).first();
    if (!kode) return json({ success: false, error: 'Kode tidak ditemukan.' }, 404);
    await env.DB.prepare('UPDATE membership_codes SET active = 0 WHERE id = ?').bind(id).run();

    // Cabut status anggota orang yang memakai kode ini. Pemakainya hanya
    // tercatat sejak migrasi 0019; kode yang dipakai sebelumnya tidak punya
    // penanda itu, dan itu disebutkan apa adanya di pesannya.
    let pesan = 'Kode dinonaktifkan. Kode ini belum dipakai, jadi tidak ada status anggota yang perlu diubah.';
    if (kode.used_by) {
      const pemakai = await env.DB.prepare('SELECT id, username, member_until, member_permanent FROM users WHERE id = ?').bind(kode.used_by).first();
      if (pemakai) {
        const kodePermanen = Number(kode.months || 0) === 0 && Number(kode.days || 0) === 0;
        if (kodePermanen || Number(pemakai.member_permanent || 0) === 1) {
          await env.DB.prepare(`UPDATE users SET member_until = NULL, member_plan = '', member_harga = 0,
              member_months = 0, member_days = 0, member_permanent = 0, member_reminder_at = NULL,
              member_note = ? WHERE id = ?`)
            .bind('status permanen dicabut bersama kodenya', pemakai.id).run();
          pesan = `Kode dinonaktifkan. Status permanen ${pemakai.username} dicabut — iklan tampil kembali untuk akun itu.`;
        } else {
          const sampai = potongMasaAnggota(pemakai.member_until, kode.months, kode.days);
          await env.DB.prepare('UPDATE users SET member_until = ?, member_note = ? WHERE id = ?')
            .bind(sampai, sampai ? 'sebagian masa anggota dicabut bersama kodenya' : '', pemakai.id).run();
          const durasi = Number(kode.days || 0) > 0 ? `${Number(kode.days)} hari` : `${Number(kode.months || 1)} bulan`;
          pesan = sampai
            ? `Kode dinonaktifkan. Masa anggota ${pemakai.username} dikurangi ${durasi}, kini berlaku sampai ${String(sampai).slice(0, 10)}.`
            : `Kode dinonaktifkan. Status anggota ${pemakai.username} kini dicabut — iklan tampil kembali untuk akun itu.`;
        }
      }
    } else if (kode.used_at) {
      pesan = 'Kode dinonaktifkan. Kode ini dipakai sebelum catatan pemakai ada, jadi status anggotanya tidak ikut berubah — periksa akunnya di daftar pengguna bila perlu dicabut.';
    }
    return json({ success: true, message: pesan });
  }


  if (path === '/api/home' && method === 'GET') {
    const siteSettings = await readPublicSiteSettings(env.DB, env);
    const latest = siteSettings.latest_release_mode === 'series'
      ? await env.DB.prepare(`SELECT a.*, COUNT(e.r2_id) AS episode_count, MAX(e.updated_at) AS latest_episode,
            EXISTS(SELECT 1 FROM batches b WHERE lower(b.title) LIKE '%' || lower(a.title) || '%') AS has_batch
          FROM anime a JOIN episodes e ON e.anime_slug = a.slug
          GROUP BY a.slug ORDER BY latest_episode DESC LIMIT ?`).bind(siteSettings.latest_release_count).all()
      : await env.DB.prepare(`SELECT e.*, a.title AS anime_title, a.slug AS anime_slug, a.poster_url
          FROM episodes e JOIN anime a ON a.slug = e.anime_slug
          ORDER BY e.updated_at DESC, e.created_at DESC LIMIT ?`).bind(siteSettings.latest_release_count).all();
    const hot = siteSettings.hot_series_count > 0
      ? await env.DB.prepare(`SELECT a.*, COUNT(e.r2_id) AS episode_count, MAX(e.updated_at) AS latest_episode,
            EXISTS(SELECT 1 FROM batches b WHERE lower(b.title) LIKE '%' || lower(a.title) || '%') AS has_batch
          FROM anime a LEFT JOIN episodes e ON e.anime_slug = a.slug
          WHERE a.media_type = 'tv' GROUP BY a.slug
          HAVING COUNT(e.r2_id) > 0 ORDER BY COALESCE(a.score, 0) DESC, episode_count DESC, latest_episode DESC LIMIT ?`).bind(siteSettings.hot_series_count).all()
      : { results: [] };
    const movies = await env.DB.prepare(`SELECT a.*, COUNT(e.r2_id) AS episode_count, MAX(e.updated_at) AS latest_episode
      FROM anime a LEFT JOIN episodes e ON e.anime_slug = a.slug
      WHERE a.media_type = 'movie' GROUP BY a.slug HAVING COUNT(e.r2_id) > 0 ORDER BY latest_episode DESC LIMIT 8`).all();
    const genres = await env.DB.prepare(`SELECT genres_json FROM anime WHERE genres_json != '[]' LIMIT 200`).all();
    const genreSet = new Set();
    for (const row of genres.results ?? []) for (const genre of parseGenres(row.genres_json)) genreSet.add(genre);
    return publicJson({
      success: true,
      ...siteSettings,
      latest: (latest.results ?? []).map(siteSettings.latest_release_mode === 'series' ? mapAnime : mapEpisode),
      hot: (hot.results ?? []).map(mapAnime),
      movies: (movies.results ?? []).map(mapAnime),
      genres: [...genreSet].sort()
    });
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
    const sortOrder = await appSetting(env.DB, 'anime_sort_order', 'az');
    const rows = await env.DB.prepare(`SELECT a.*, COUNT(e.r2_id) AS episode_count, MAX(e.updated_at) AS latest_episode,
        EXISTS(SELECT 1 FROM batches b WHERE lower(b.title) LIKE '%' || lower(a.title) || '%') AS has_batch
      FROM anime a LEFT JOIN episodes e ON e.anime_slug = a.slug ${clause}
      GROUP BY a.slug HAVING COUNT(e.r2_id) > 0 ORDER BY CASE WHEN ? = 'za' THEN a.title END COLLATE NOCASE DESC, CASE WHEN ? = 'az' THEN a.title END COLLATE NOCASE ASC LIMIT ? OFFSET ?`)
      .bind(...args, sortOrder, sortOrder, limit, offset).all();
    const countClause = where.length ? `WHERE ${where.join(' AND ')} AND EXISTS (SELECT 1 FROM episodes e WHERE e.anime_slug = a.slug)` : `WHERE EXISTS (SELECT 1 FROM episodes e WHERE e.anime_slug = a.slug)`;
    const count = await env.DB.prepare(`SELECT COUNT(*) AS n FROM anime a ${countClause}`).bind(...args).first();
    return publicJson({ success: true, items: (rows.results ?? []).map(mapAnime), total: Number(count?.n || 0), limit, offset }, 200, 45);
  }

  if (path.startsWith('/api/anime/') && method === 'GET') {
    const slug = decodeURIComponent(path.slice('/api/anime/'.length));
    const anime = await env.DB.prepare(`SELECT a.*, COUNT(e.r2_id) AS episode_count, MAX(e.updated_at) AS latest_episode,
        EXISTS(SELECT 1 FROM batches b WHERE lower(b.title) LIKE '%' || lower(a.title) || '%') AS has_batch
      FROM anime a LEFT JOIN episodes e ON e.anime_slug = a.slug WHERE a.slug = ? GROUP BY a.slug HAVING COUNT(e.r2_id) > 0`).bind(slug).first();
    if (!anime) return json({ success: false, error: 'Anime tidak ditemukan.' }, 404);
    // Postingan member-only: jangan kirim daftar episode ke pengunjung biasa.
    const anggotaDetail = penggunaAnggota(await bacaPengguna(request, env)) || Boolean(await readMember(request, env));
    if (Number(anime.post_member_only || 0) === 1 && !anggotaDetail) {
      return new Response(JSON.stringify({ success: true, anime: mapAnime(anime), seasons: [], episodes: [], locked: true }), {
        status: 200, headers: { ...JSON_HEADERS, 'cache-control': 'private, no-store, max-age=0' }
      });
    }
    const episodes = await env.DB.prepare(`SELECT * FROM episodes WHERE anime_slug = ? ORDER BY episode_number DESC, created_at DESC`).bind(slug).all();
    const mappedEpisodes = (episodes.results ?? []).map(mapEpisode);
    const seasons = [...new Set(mappedEpisodes.map(item => item.season_label || 'Season 1'))];
    if (Number(anime.post_member_only || 0) === 1) {
      return new Response(JSON.stringify({ success: true, anime: mapAnime(anime), seasons, episodes: mappedEpisodes }), {
        status: 200, headers: { ...JSON_HEADERS, 'cache-control': 'private, no-store, max-age=0' }
      });
    }
    return publicJson({ success: true, anime: mapAnime(anime), seasons, episodes: mappedEpisodes }, 200, 60);
  }

  if (path.startsWith('/api/episode/') && method === 'GET') {
    const requestedSlug = decodeURIComponent(path.slice('/api/episode/'.length));
    const parsed = parseEpisodeSlug(requestedSlug);
    if (!parsed) return json({ success: false, error: 'Permalink episode tidak valid.' }, 400);
    // Return the full series episode sequence so Prev/Next can cross season boundaries.
    const rows = await env.DB.prepare(`SELECT e.*, a.title AS anime_title, a.poster_url, a.cover_url AS anime_cover_url, a.post_member_only AS anime_post_member_only
      FROM episodes e JOIN anime a ON a.slug = e.anime_slug
      WHERE e.anime_slug = ? ORDER BY e.created_at ASC`).bind(parsed.animeSlug).all();
    const rawRows = rows.results || [];
    const mapped = rawRows.map(mapEpisode);
    const epIndex = mapped.findIndex(item => item.slug === requestedSlug);
    if (epIndex < 0) return json({ success: false, error: 'Episode tidak ditemukan.' }, 404);
    const episode = mapped[epIndex];
    const anggota = penggunaAnggota(await bacaPengguna(request, env)) || Boolean(await readMember(request, env));
    if (episode.download_member_only && !anggota) episode.download_url = '';
    if (episode.anime_post_member_only && !anggota) {
      return new Response(JSON.stringify({ success: true, episode: { ...episode, embed_url: '', download_url: '', stream_sources: [] }, navigation: [], locked: true }), {
        status: 200, headers: { ...JSON_HEADERS, 'cache-control': 'private, no-store, max-age=0' }
      });
    }
    episode.stream_sources = await buildSignedStreamSources(rawRows[epIndex], url.origin, env);
    const navigation = mapped.map(item => ({
      slug: item.slug,
      number: item.number,
      label: item.label,
      title: item.title,
      season_label: item.season_label,
      anime_slug: item.anime_slug
    }));
    if (episode.download_member_only || episode.anime_post_member_only) {
      return new Response(JSON.stringify({ success: true, episode, navigation }), {
        status: 200, headers: { ...JSON_HEADERS, 'cache-control': 'private, no-store, max-age=0' }
      });
    }
    return publicJson({ success: true, episode, navigation }, 200, 30);
  }

  if (path.startsWith('/api/stream/') && (method === 'GET' || method === 'HEAD')) {
    if (!env.MEDIA) return new Response('R2 storage belum dikonfigurasi.', { status: 503 });
    const id = decodeURIComponent(path.slice('/api/stream/'.length));
    if (!validId(id)) return new Response('ID video tidak valid.', { status: 400 });
    const q = String(url.searchParams.get('q') || '').trim();
    const exp = Number(url.searchParams.get('exp') || 0);
    const sig = String(url.searchParams.get('sig') || '').trim();
    if (!q || !Number.isFinite(exp) || exp <= Date.now() || !sig) {
      return new Response('Tautan stream tidak valid atau kedaluwarsa.', { status: 403 });
    }
    try {
      const expectedSig = await sessionSignature(`stream\n${id}\n${q}\n${exp}`, env);
      if (!constantTimeEqual(expectedSig, sig)) {
        return new Response('Tanda tangan stream tidak valid.', { status: 403 });
      }
    } catch {
      return new Response('Konfigurasi penandatangan stream belum siap.', { status: 503 });
    }
    const referer = request.headers.get('referer');
    if (referer) {
      try {
        const refHost = new URL(referer).hostname.toLowerCase();
        const curHost = url.hostname.toLowerCase();
        if (refHost !== curHost && refHost !== 'animekuid.com' && !refHost.endsWith('.animekuid.com') && !refHost.endsWith('.workers.dev')) {
          return new Response('Hotlink tidak diizinkan.', { status: 403 });
        }
      } catch {
        return new Response('Referer tidak valid.', { status: 403 });
      }
    }
    const row = await env.DB.prepare(`SELECT e.r2_id, e.stream_sources_json, a.post_member_only AS anime_post_member_only
      FROM episodes e JOIN anime a ON a.slug = e.anime_slug WHERE e.r2_id = ?`).bind(id).first();
    if (!row) return new Response('Video tidak ditemukan.', { status: 404 });
    if (Number(row.anime_post_member_only || 0) === 1) {
      const anggota = penggunaAnggota(await bacaPengguna(request, env)) || Boolean(await readMember(request, env));
      if (!anggota) return new Response('Khusus member.', { status: 403 });
    }
    let sources = [];
    try { sources = JSON.parse(row.stream_sources_json || '[]'); } catch { sources = []; }
    const matched = cleanStreamSources(sources).find(item => item.value === q);
    if (!matched) return new Response('Kualitas stream tidak tersedia.', { status: 404 });

    return serveR2RangeObject(request, env, matched.r2_key, {
      contentType: 'video/mp4',
      disposition: 'inline',
      cacheControl: 'private, max-age=3600'
    });
  }

  if (path.startsWith('/api/watch/') && method === 'GET') {
    const id = decodeURIComponent(path.slice('/api/watch/'.length));
    const row = await env.DB.prepare(`SELECT e.*, a.title AS anime_title, a.poster_url AS anime_poster_url, a.cover_url AS anime_cover_url, a.post_member_only AS anime_post_member_only FROM episodes e JOIN anime a ON a.slug = e.anime_slug WHERE e.r2_id = ?`).bind(id).first();
    if (!row) return json({ success: false, error: 'Episode tidak ditemukan.' }, 404);
    const siblings = await env.DB.prepare(`SELECT e.*, a.title AS anime_title, a.poster_url, a.cover_url AS anime_cover_url, a.post_member_only AS anime_post_member_only
      FROM episodes e JOIN anime a ON a.slug = e.anime_slug
      WHERE e.anime_slug = ? ORDER BY e.created_at ASC`).bind(row.anime_slug).all();
    const mapped = (siblings.results || []).map(mapEpisode);
    const anggota = penggunaAnggota(await bacaPengguna(request, env)) || Boolean(await readMember(request, env));
    const episode = mapEpisode(row);
    if (episode.download_member_only && !anggota) episode.download_url = '';
    if (episode.anime_post_member_only && !anggota) {
      return new Response(JSON.stringify({ success: true, episode: { ...episode, embed_url: '', download_url: '', stream_sources: [] }, navigation: [], locked: true }), {
        status: 200, headers: { ...JSON_HEADERS, 'cache-control': 'private, no-store, max-age=0' }
      });
    }
    episode.stream_sources = await buildSignedStreamSources(row, url.origin, env);
    const navigation = mapped.map(item => ({
      slug: item.slug,
      number: item.number,
      label: item.label,
      title: item.title,
      season_label: item.season_label,
      anime_slug: item.anime_slug
    }));
    if (episode.download_member_only || episode.anime_post_member_only) {
      return new Response(JSON.stringify({ success: true, episode, navigation }), {
        status: 200, headers: { ...JSON_HEADERS, 'cache-control': 'private, no-store, max-age=0' }
      });
    }
    return publicJson({ success: true, episode, navigation }, 200, 30);
  }

  if (path === '/api/batches' && method === 'GET') {
    const rows = await env.DB.prepare('SELECT * FROM batches ORDER BY created_at DESC LIMIT 7000').all();
    const anggota = penggunaAnggota(await bacaPengguna(request, env)) || Boolean(await readMember(request, env));
    const items = (rows.results ?? []).map(row => {
      const memberOnly = Number(row.download_member_only || 0) === 1;
      return {
        id: row.r2_id, title: row.title,
        download_url: memberOnly && !anggota ? '' : (row.download_url || ''),
        download_member_only: memberOnly,
        qualities: parseGenres(row.qualities_json)
      };
    });
    if (items.some(b => b.download_member_only)) {
      return new Response(JSON.stringify({ success: true, items }), {
        status: 200, headers: { ...JSON_HEADERS, 'cache-control': 'private, no-store, max-age=0' }
      });
    }
    return publicJson({ success: true, items }, 200, 60);
  }

  if (path.startsWith('/api/batch/') && method === 'GET') {
    const id = decodeURIComponent(path.slice('/api/batch/'.length));
    const row = await env.DB.prepare('SELECT * FROM batches WHERE r2_id = ?').bind(id).first();
    if (!row) return json({ success: false, error: 'Batch tidak ditemukan.' }, 404);
    const anggota = penggunaAnggota(await bacaPengguna(request, env)) || Boolean(await readMember(request, env));
    const memberOnly = Number(row.download_member_only || 0) === 1;
    const item = {
      id: row.r2_id, title: row.title,
      download_url: memberOnly && !anggota ? '' : (row.download_url || ''),
      download_member_only: memberOnly,
      qualities: parseGenres(row.qualities_json)
    };
    if (memberOnly) {
      return new Response(JSON.stringify({ success: true, item }), {
        status: 200, headers: { ...JSON_HEADERS, 'cache-control': 'private, no-store, max-age=0' }
      });
    }
    return publicJson({ success: true, item }, 200, 60);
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
    const saved = Object.fromEntries((rows.results ?? []).map(row => [row.setting_key, row.setting_value]));
    const providerSettings = await loadMetadataProviderSettings(env.DB, env);
    return json({ success: true, settings: {
      site_name: saved.site_name || 'AnimeStream',
      site_description: saved.site_description || 'Tempat menonton anime dengan pembaruan episode otomatis.',
      site_logo_text: saved.site_logo_text || saved.site_name || 'AnimeStream',
      site_logo_url: saved.site_logo_url || '',
      site_favicon_url: saved.site_favicon_url || '',
      site_canonical_url: normalizeCanonicalOrigin(saved.site_canonical_url),
      google_site_verification: normalizeGoogleVerification(saved.google_site_verification),
      seo_index_enabled: saved.seo_index_enabled !== '0',
      theme_layout: saved.theme_layout === '2' ? '2' : '1',
      default_theme: saved.theme_layout === '2' ? 'darkmode' : (saved.default_theme === 'lightmode' ? 'lightmode' : 'darkmode'),
      theme_color: safeHexColor(saved.theme_color),
      hot_series_count: Math.max(0, Math.min(20, Number(saved.hot_series_count ?? 10) || 0)),
      hot_series_color: saved.hot_series_color ? safeHexColor(saved.hot_series_color, '') : '',
      latest_release_count: Math.max(1, Math.min(60, Number(saved.latest_release_count || 20) || 20)),
      latest_card_style: String(Math.max(1, Math.min(9, Number(saved.latest_card_style || 1) || 1))),
      anime_sort_order: saved.anime_sort_order === 'za' ? 'za' : 'az',
      episode_sort_order: saved.episode_sort_order === 'desc' ? 'desc' : 'asc',
      latest_release_mode: saved.latest_release_mode === 'series' ? 'series' : 'episode',
      nav_menu: normalizePublicNavigation(saved.nav_menu_json ? parseSettingJson(saved.nav_menu_json, null) : null),
      home_slides: normalizeHomeSlides(parseSettingJson(saved.home_slides_json, [])),
      home_slider_enabled: saved.home_slider_enabled !== '0',
      home_slider_autoplay: saved.home_slider_autoplay !== '0',
      home_slider_interval: Math.min(20, Math.max(3, Number(saved.home_slider_interval || 6))),
      auto_sync_enabled: saved.auto_sync_enabled !== '0',
      translate_synopsis_enabled: saved.translate_synopsis_enabled !== '0',
      translation_primary_provider: saved.translation_primary_provider === 'google_translate' ? 'google_translate' : 'cloudflare_ai',
      translation_fallback_enabled: saved.translation_fallback_enabled !== '0',
      ai_translation_available: Boolean(env.AI && typeof env.AI.run === 'function'),
      google_translate_configured: Boolean(String(env.GOOGLE_TRANSLATE_API_KEY || '').trim()),
      metadata_priority: providerSettings.priority,
      metadata_per_sync: Math.min(20, Math.max(1, Number(saved.metadata_per_sync || env.METADATA_PER_SYNC || 10))),
      use_kitsu: providerSettings.enabled.kitsu,
      use_ann: providerSettings.enabled.ann,
      use_tenrai: providerSettings.enabled.tenrai,
      use_tmdb: providerSettings.enabled.tmdb,
      use_mal: providerSettings.enabled.mal,
      use_anilist: providerSettings.enabled.anilist,
      use_jikan: providerSettings.enabled.jikan,
      tmdb_token_configured: providerSettings.tmdbConfigured,
      mal_client_configured: providerSettings.malConfigured,
      jikan_base_configured: providerSettings.jikanConfigured,
      tenrai_key_configured: Boolean(String(env.TENRAI_SERVER_KEY || '').trim())
    }});
  }

  if (path === '/api/admin/navigation-menu' && method === 'POST') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    const body = await request.json().catch(() => ({}));
    if (!Array.isArray(body.items)) return json({ success: false, error: 'Format menu tidak valid.' }, 400);
    if (body.items.length > 15) return json({ success: false, error: 'Maksimal 15 item menu.' }, 400);
    const items = normalizePublicNavigation(body.items);
    const encoded = JSON.stringify(items);
    await env.DB.prepare(`INSERT INTO app_settings (setting_key, setting_value, updated_at) VALUES ('nav_menu_json', ?, CURRENT_TIMESTAMP)
      ON CONFLICT(setting_key) DO UPDATE SET setting_value = excluded.setting_value, updated_at = CURRENT_TIMESTAMP`).bind(encoded).run();
    return json({ success: true, message: 'Menu navigasi berhasil disimpan.', items });
  }

  if (path === '/api/admin/ads' && method === 'GET') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    const raw = await appSetting(env.DB, 'ads_settings_json', '{"enabled":true,"show_float_mobile":false,"slots":{}}');
    return json({ success: true, settings: normalizeAdsSettings(raw) });
  }

  if (path === '/api/admin/ads' && method === 'POST') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    const body = await request.json().catch(() => ({}));
    const settings = normalizeAdsSettings(body);
    const encoded = JSON.stringify(settings);
    await env.DB.prepare(`INSERT INTO app_settings (setting_key, setting_value, updated_at) VALUES ('ads_settings_json', ?, CURRENT_TIMESTAMP)
      ON CONFLICT(setting_key) DO UPDATE SET setting_value = excluded.setting_value, updated_at = CURRENT_TIMESTAMP`).bind(encoded).run();
    return json({ success: true, message: 'Pengaturan Ads Management berhasil disimpan.', settings });
  }

  if (path === '/api/admin/home-slider' && method === 'POST') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    const body = await request.json().catch(() => ({}));
    const slides = normalizeHomeSlides(body.home_slides);
    const enabled = body.home_slider_enabled === false ? '0' : '1';
    const autoplay = body.home_slider_autoplay === false ? '0' : '1';
    const interval = String(Math.min(20, Math.max(3, Number(body.home_slider_interval || 6))));
    const settings = {
      home_slides_json: JSON.stringify(slides),
      home_slider_enabled: enabled,
      home_slider_autoplay: autoplay,
      home_slider_interval: interval
    };
    const statements = Object.entries(settings).map(([key, value]) => env.DB.prepare(`INSERT INTO app_settings (setting_key, setting_value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP) ON CONFLICT(setting_key) DO UPDATE SET setting_value = excluded.setting_value, updated_at = CURRENT_TIMESTAMP`).bind(key, value));
    await env.DB.batch(statements);
    return json({ success: true, message: 'Pengaturan slider berhasil disimpan.', settings: { home_slides: slides, home_slider_enabled: enabled === '1', home_slider_autoplay: autoplay === '1', home_slider_interval: Number(interval) } });
  }

  if (path === '/api/admin/settings' && method === 'POST') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    const body = await request.json().catch(() => ({}));
    const priority = parseMetadataPriority(body.metadata_priority || 'kitsu,ann,tenrai,tmdb,mal,anilist,jikan').join(',');
    const perSync = Math.min(20, Math.max(1, Number(body.metadata_per_sync || 10)));
    const enabled = {
      use_kitsu: body.use_kitsu === false ? '0' : '1',
      use_ann: body.use_ann === false ? '0' : '1',
      use_tenrai: body.use_tenrai === false ? '0' : '1',
      use_tmdb: body.use_tmdb === false ? '0' : '1',
      use_mal: body.use_mal === false ? '0' : '1',
      use_anilist: body.use_anilist === false ? '0' : '1',
      use_jikan: body.use_jikan === false ? '0' : '1'
    };
    if (Object.values(enabled).every(value => value === '0')) return json({ success: false, error: 'Aktifkan minimal satu sumber metadata.' }, 400);
    const settings = {
      site_name: text(body.site_name || 'AnimeStream', 80) || 'AnimeStream',
      site_description: text(body.site_description || '', 320),
      site_logo_text: text(body.site_logo_text || body.site_name || 'AnimeStream', 80) || 'AnimeStream',
      site_logo_url: safeHttpsUrl(body.site_logo_url),
      site_favicon_url: safeHttpsUrl(body.site_favicon_url),
      site_canonical_url: normalizeCanonicalOrigin(body.site_canonical_url),
      google_site_verification: normalizeGoogleVerification(body.google_site_verification),
      seo_index_enabled: body.seo_index_enabled === false ? '0' : '1',
      theme_layout: body.theme_layout === '2' ? '2' : '1',
      default_theme: body.theme_layout === '2' ? 'darkmode' : (body.default_theme === 'lightmode' ? 'lightmode' : 'darkmode'),
      theme_color: safeHexColor(body.theme_color),
      hot_series_count: String(Math.max(0, Math.min(20, Number(body.hot_series_count ?? 10) || 0))),
      hot_series_color: body.hot_series_color ? safeHexColor(body.hot_series_color, '') : '',
      latest_release_count: String(Math.max(1, Math.min(60, Number(body.latest_release_count || 20) || 20))),
      latest_card_style: String(Math.max(1, Math.min(9, Number(body.latest_card_style || 1) || 1))),
      anime_sort_order: body.anime_sort_order === 'za' ? 'za' : 'az',
      episode_sort_order: body.episode_sort_order === 'desc' ? 'desc' : 'asc',
      latest_release_mode: body.latest_release_mode === 'series' ? 'series' : 'episode',
      auto_sync_enabled: body.auto_sync_enabled === false ? '0' : '1',
      translate_synopsis_enabled: body.translate_synopsis_enabled === false ? '0' : '1',
      translation_primary_provider: body.translation_primary_provider === 'google_translate' ? 'google_translate' : 'cloudflare_ai',
      translation_fallback_enabled: body.translation_fallback_enabled === false ? '0' : '1',
      metadata_priority: priority,
      metadata_per_sync: String(perSync),
      ...enabled
    };
    if (Array.isArray(body.nav_menu)) settings.nav_menu_json = JSON.stringify(normalizePublicNavigation(body.nav_menu));
    const statements = Object.entries(settings).map(([key, value]) => env.DB.prepare(`INSERT INTO app_settings (setting_key, setting_value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP) ON CONFLICT(setting_key) DO UPDATE SET setting_value = excluded.setting_value, updated_at = CURRENT_TIMESTAMP`).bind(key, value));
    await env.DB.batch(statements);
    return json({ success: true, message: 'Pengaturan berhasil disimpan.', settings, ai_translation_available: Boolean(env.AI && typeof env.AI.run === 'function'), google_translate_configured: Boolean(String(env.GOOGLE_TRANSLATE_API_KEY || '').trim()), tmdb_token_configured: Boolean(String(env.TMDB_ACCESS_TOKEN || '').trim()), mal_client_configured: Boolean(String(env.MAL_CLIENT_ID || '').trim()), jikan_base_configured: Boolean(String(env.JIKAN_API_BASE_URL || '').trim()), tenrai_key_configured: Boolean(String(env.TENRAI_SERVER_KEY || '').trim()) });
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
    const submittedSynopsis = cleanDescription(body.synopsis, 6000);
    const translationEnabled = (await appSetting(env.DB, 'translate_synopsis_enabled', '1')) !== '0';
    const synopsisTranslation = await translateSynopsisToEnglish(env, submittedSynopsis, translationEnabled);
    const synopsis = synopsisTranslation.text;
    const score = body.score === '' || body.score === null || body.score === undefined ? null : Math.min(10, Math.max(0, Number(body.score)));
    const year = body.year === '' || body.year === null || body.year === undefined ? null : Math.min(2100, Math.max(1900, Number(body.year)));
    const genres = String(body.genres || '').split(',').map(value => text(value, 40)).filter(Boolean).slice(0, 30);
    const exists = await env.DB.prepare('SELECT slug FROM anime WHERE slug = ?').bind(slug).first();
    if (!exists) return json({ success: false, error: 'Series tidak ditemukan.' }, 404);
    await env.DB.prepare(`UPDATE anime SET title = CASE WHEN ? != '' THEN ? ELSE title END,
      synopsis = ?, synopsis_original = ?, synopsis_translation_status = ?, synopsis_translation_language = ?, synopsis_translation_provider = ?,
      poster_url = ?, cover_url = ?, trailer_url = ?, score = ?, year = ?,
      status = ?, genres_json = ?, metadata_source = 'Manual', metadata_status = 'manual', manual_metadata = 1,
      updated_at = CURRENT_TIMESTAMP WHERE slug = ?`)
      .bind(title, title, synopsis, synopsisTranslation.original, synopsisTranslation.status, synopsisTranslation.sourceLanguage, synopsisTranslation.provider || '',
        posterUrl, coverUrl, trailerUrl, Number.isFinite(score) ? score : null,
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
    const priority = await appSetting(env.DB, 'metadata_priority', 'kitsu,ann,tenrai,tmdb,mal,anilist,jikan');
    const updated = await enrichPendingMetadata(env, 1, priority, slug);
    return json({ success: true, updated, message: updated ? 'Metadata berhasil diperbarui dari sumber yang tersedia.' : 'Series belum ditemukan pada sumber metadata. Coba periksa ejaan judul atau gunakan editor manual.' });
  }

  if (path === '/api/admin/sync' && method === 'POST') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    const queued = await enqueueSyncJob(env.DB, 'manual');
    if (!queued) return json({ success: false, error: 'Gagal membuat pekerjaan sinkronisasi.' }, 500);
    if (queued.reused) return json({ success: false, error: 'Masih ada pekerjaan sinkronisasi yang berjalan atau menunggu.', run_id: queued.run_id, status: queued.status }, 409);
    return json({ success: true, run_id: queued.run_id, status: 'queued', message: 'Pekerjaan masuk antrean background. Dashboard dapat ditutup; Worker akan melanjutkan melalui Cron Trigger.' }, 202);
  }

  if (path === '/api/admin/sync/jobs' && method === 'GET') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    const limit = Math.min(50, Math.max(5, Number(url.searchParams.get('limit') || 20)));
    const rows = await env.DB.prepare(`SELECT id, started_at, queued_at, finished_at, status, trigger_source, progress_percent, progress_stage,
      progress_message, progress_done, progress_total, videos_total, batches_total, anime_created, episodes_created, episodes_updated,
      batches_created, batches_updated, metadata_updated, error_message, cancel_requested
      FROM sync_runs ORDER BY id DESC LIMIT ?`).bind(limit).all();
    const items = rows.results || [];
    const activeJob = items.find(item => ['queued','running'].includes(item.status)) || null;
    const eventRun = activeJob || items[0] || null;
    let events = [];
    if (eventRun) {
      const eventRows = await env.DB.prepare(`SELECT id, event_type, stage, level, message, progress_percent, progress_done, progress_total, created_at
        FROM sync_job_events WHERE run_id = ? ORDER BY id DESC LIMIT 5`).bind(eventRun.id).all();
      events = (eventRows.results || []).reverse();
    }
    return json({ success: true, items, active_job: activeJob, events, next_poll_ms: activeJob ? 2500 : 10000 });
  }

  if (path.startsWith('/api/admin/sync/jobs/') && path.endsWith('/cancel') && method === 'POST') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    const runId = Number(path.slice('/api/admin/sync/jobs/'.length, -'/cancel'.length));
    if (!Number.isInteger(runId) || runId <= 0) return json({ success: false, error: 'ID pekerjaan tidak valid.' }, 400);
    const job = await env.DB.prepare('SELECT id, status FROM sync_runs WHERE id = ?').bind(runId).first();
    if (!job) return json({ success: false, error: 'Pekerjaan tidak ditemukan.' }, 404);
    if (job.status === 'queued') {
      await env.DB.prepare(`UPDATE sync_runs SET status = 'cancelled', cancel_requested = 1, finished_at = CURRENT_TIMESTAMP,
        progress_stage = 'cancelled', progress_message = 'Pekerjaan dibatalkan sebelum dimulai.' WHERE id = ? AND status = 'queued'`).bind(runId).run();
      await appendSyncJobEvent(env.DB, runId, 'cancelled', 'cancelled', 'Pekerjaan dibatalkan sebelum dimulai.', 0, 0, 0, 'warning');
      return json({ success: true, message: 'Pekerjaan antrean dibatalkan.' });
    }
    if (job.status === 'running') {
      await env.DB.prepare('UPDATE sync_runs SET cancel_requested = 1, progress_message = ?, heartbeat_at = CURRENT_TIMESTAMP WHERE id = ? AND status = ?')
        .bind('Permintaan pembatalan diterima. Menunggu tahap aman berikutnya…', runId, 'running').run();
      await appendSyncJobEvent(env.DB, runId, 'cancel_requested', 'cancelling', 'Permintaan pembatalan diterima.', 0, 0, 0, 'warning');
      return json({ success: true, message: 'Permintaan pembatalan diterima.' });
    }
    return json({ success: false, error: 'Pekerjaan sudah selesai atau tidak dapat dibatalkan.' }, 409);
  }

  if (path.startsWith('/api/admin/sync/jobs/') && path.endsWith('/retry') && method === 'POST') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    const runId = Number(path.slice('/api/admin/sync/jobs/'.length, -'/retry'.length));
    if (!Number.isInteger(runId) || runId <= 0) return json({ success: false, error: 'ID pekerjaan tidak valid.' }, 400);
    const job = await env.DB.prepare('SELECT id, status FROM sync_runs WHERE id = ?').bind(runId).first();
    if (!job) return json({ success: false, error: 'Pekerjaan tidak ditemukan.' }, 404);
    if (!['error','cancelled'].includes(job.status)) return json({ success: false, error: 'Hanya pekerjaan gagal atau dibatalkan yang dapat diulangi.' }, 409);
    const queued = await enqueueSyncJob(env.DB, 'retry');
    if (!queued || queued.reused) return json({ success: false, error: 'Ada pekerjaan lain yang masih aktif.' }, 409);
    return json({ success: true, run_id: queued.run_id, status: 'queued', message: 'Pekerjaan ulang masuk antrean background.' }, 202);
  }

  if (path === '/api/admin/metadata-test' && method === 'POST') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    const body = await request.json().catch(() => ({}));
    const title = text(body.title, 180);
    if (!title) return json({ success: false, error: 'Masukkan judul anime untuk diuji.' }, 400);
    // Hanya uji provider yang aktif di pengaturan. Provider yang dimatikan
    // (butuh API key / sedang bermasalah) tidak perlu memunculkan error di panel.
    const providerSettings = await loadMetadataProviderSettings(env.DB, env);
    const aktifPriority = providerSettings.priority.split(',').map(p => p.trim()).filter(Boolean);
    const names = aktifPriority.filter(provider => providerSettings.enabled[provider] !== false);
    const testNames = names.length ? names : ['kitsu', 'tenrai'];
    const rawResults = await Promise.all(testNames.map(provider => lookupSingleProvider(title, provider, env)));
    // Validate every provider's poster concurrently so the seven-source test does not
    // spend up to several timeouts probing images one by one.
    const imageChecks = await Promise.all(rawResults.map(result => {
      const posterUrl = result.metadata?.poster || '';
      return posterUrl ? probeArtworkUrl(posterUrl) : Promise.resolve(null);
    }));
    const providers = {};
    for (const [index, result] of rawResults.entries()) {
      const item = result.metadata;
      const posterUrl = item?.poster || '';
      const imageCheck = imageChecks[index];
      const status = !result.configured ? 'needs_config' : result.error ? 'error' : item ? 'ok' : 'not_found';
      providers[result.provider] = {
        provider: result.provider, label: result.label, status, configured: result.configured,
        found: Boolean(item), http_status: result.httpStatus, latency_ms: result.latencyMs,
        error: result.error || '', source: item?.source || '', id: item?.id || '', source_url: item?.sourceUrl || (item?.annId ? `https://www.animenewsnetwork.com/encyclopedia/anime.php?id=${encodeURIComponent(item.annId)}` : ''),
        poster: posterUrl, poster_proxy: posterUrl ? artworkProxyPath(posterUrl) : '',
        cover: item?.cover || '', synopsis: Boolean(item?.synopsis),
        score: item?.score ?? null, year: item?.year ?? null, image_check: imageCheck
      };
      providers[result.provider].checked_at = new Date().toISOString();
    }
    const healthStatements = rawResults.map(result => {
      const summary = providers[result.provider];
      return env.DB.prepare(`INSERT INTO metadata_provider_checks
        (provider, checked_at, status, http_status, latency_ms, poster_found, image_ok, error, sample_title)
        VALUES (?, CURRENT_TIMESTAMP, ?, ?, ?, ?, ?, ?, ?)`)
        .bind(result.provider, summary.status, result.httpStatus, result.latencyMs,
          summary.found ? 1 : 0, summary.image_check?.ok ? 1 : 0,
          text(summary.error || (summary.found ? '' : 'Judul tidak ditemukan.'), 300), title);
    });
    await env.DB.batch(healthStatements);
    await Promise.all(testNames.map(provider => env.DB.prepare(`DELETE FROM metadata_provider_checks WHERE provider = ? AND id NOT IN
      (SELECT id FROM metadata_provider_checks WHERE provider = ? ORDER BY id DESC LIMIT 20)`).bind(provider, provider).run()));
    const merged = combineMetadata(Object.fromEntries(rawResults.map(result => [result.provider, result])), testNames.join(','));
    const mergedPoster = merged?.poster || '';
    const mergedCheck = mergedPoster ? await probeArtworkUrl(mergedPoster) : null;
    return json({ success: true, title, providers, merged: merged ? {
      source: merged.source, poster: mergedPoster, poster_proxy: artworkProxyPath(mergedPoster),
      cover: merged.cover || '', image_check: mergedCheck
    } : null });
  }

  if (path === '/api/admin/provider-health' && method === 'GET') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    const rows = await env.DB.prepare(`SELECT provider,
      SUM(CASE WHEN status != 'needs_config' THEN 1 ELSE 0 END) AS tests,
      SUM(CASE WHEN status = 'ok' AND image_ok = 1 THEN 1 ELSE 0 END) AS stable_successes,
      SUM(CASE WHEN status = 'error' THEN 1 ELSE 0 END) AS errors,
      ROUND(AVG(CASE WHEN status != 'needs_config' THEN latency_ms END)) AS average_latency_ms,
      MAX(checked_at) AS last_checked, MAX(id) AS last_id
      FROM metadata_provider_checks GROUP BY provider ORDER BY provider`).all();
    const latest = await env.DB.prepare(`SELECT c.* FROM metadata_provider_checks c
      INNER JOIN (SELECT provider, MAX(id) AS id FROM metadata_provider_checks GROUP BY provider) m
      ON m.provider = c.provider AND m.id = c.id ORDER BY c.provider`).all();
    const latestByProvider = Object.fromEntries((latest.results || []).map(item => [item.provider, item]));
    const providerSettings = await loadMetadataProviderSettings(env.DB, env);
    const aktif = new Set(providerSettings.priority.split(',').map(p => p.trim()).filter(p => p && providerSettings.enabled[p] !== false));
    return json({ success: true, items: (rows.results || []).filter(item => aktif.has(item.provider)).map(item => ({
      ...item, latest: latestByProvider[item.provider] || null,
      reliability_percent: item.tests ? Math.round((Number(item.stable_successes || 0) / Number(item.tests)) * 100) : 0
    })) });
  }

  if (path === '/api/admin/metadata-diagnostics' && method === 'GET') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    const [totals, missing, samples, translationTotals, translationPending] = await Promise.all([
      env.DB.prepare(`SELECT metadata_status, COUNT(*) AS n FROM anime GROUP BY metadata_status`).all(),
      env.DB.prepare(`SELECT COUNT(*) AS n FROM anime WHERE poster_url = '' AND manual_metadata = 0`).first(),
      env.DB.prepare(`SELECT title, metadata_status, metadata_source, metadata_error FROM anime WHERE poster_url = '' AND manual_metadata = 0 ORDER BY updated_at DESC LIMIT 12`).all(),
      env.DB.prepare(`SELECT synopsis_translation_status AS status, COUNT(*) AS n FROM anime WHERE synopsis_original != '' GROUP BY synopsis_translation_status`).all(),
      env.DB.prepare(`SELECT COUNT(*) AS n FROM anime WHERE synopsis_original != '' AND synopsis_translation_status = 'pending'`).first(),
      env.DB.prepare(`SELECT synopsis_translation_provider AS provider, COUNT(*) AS n FROM anime WHERE synopsis_translation_status = 'translated' GROUP BY synopsis_translation_provider`).all()
    ]);
    return json({ success: true, by_status: totals.results || [], missing_posters: Number(missing?.n || 0), samples: samples.results || [], synopsis_translation: { by_status: translationTotals.results || [], by_provider: translationProviders.results || [], pending: Number(translationPending?.n || 0), ai_available: Boolean(env.AI && typeof env.AI.run === 'function'), google_available: Boolean(String(env.GOOGLE_TRANSLATE_API_KEY || '').trim()), primary_provider: await appSetting(env.DB, 'translation_primary_provider', 'cloudflare_ai'), fallback_enabled: (await appSetting(env.DB, 'translation_fallback_enabled', '1')) !== '0' } });
  }

  if (path === '/api/admin/test-translation' && method === 'POST') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    const body = await request.json().catch(() => ({}));
    const sample = cleanDescription(body.text || 'The story follows a young hero who discovers a mysterious power and sets out to protect the people he cares about.', 1200);
    const providers = ['cloudflare_ai', 'google_translate'];
    const results = await Promise.all(providers.map(async provider => {
      const started = Date.now();
      try {
        const result = await translateWithProvider(env, provider, sample);
        return { provider, success: true, latency_ms: Date.now() - started, translated_text: result.text, source_language: result.sourceLanguage || '', message: 'Provider berhasil menerjemahkan teks uji.' };
      } catch (error) {
        return { provider, success: false, latency_ms: Date.now() - started, translated_text: '', message: text(error?.message || 'Pengujian provider gagal.', 240) };
      }
    }));
    return json({ success: results.some(item => item.success), results, note: 'Pengujian mengirim satu teks pendek ke setiap provider yang diuji. Pemakaian dapat menggunakan kuota atau menimbulkan biaya provider.' });
  }

  if (path === '/api/admin/translate-synopses' && method === 'POST') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    const enabled = (await appSetting(env.DB, 'translate_synopsis_enabled', '1')) !== '0';
    if (!enabled) return json({ success: false, error: 'Terjemahan sinopsis sedang dinonaktifkan di Pengaturan Website.' }, 409);
    const body = await request.json().catch(() => ({}));
    if (body.retry_failed === true) {
      await env.DB.prepare(`UPDATE anime SET synopsis_translation_status = 'pending' WHERE synopsis_original != '' AND synopsis_translation_status IN ('failed','ai_unavailable','unchanged','disabled','provider_unavailable')`).run();
    }
    const isiIndonesia = await lengkapiSinopsisIndonesia(env, 3);
  const limit = Math.min(5, Math.max(1, Number(body.limit || 3)));
    const rows = await env.DB.prepare(`SELECT slug, synopsis, synopsis_original FROM anime
      WHERE synopsis_original != '' AND synopsis_translation_status = 'pending'
      ORDER BY updated_at ASC LIMIT ?`).bind(limit).all();
    let translated = 0, alreadyEnglish = 0, failed = 0, processed = 0;
    const errors = [];
    for (const row of rows.results || []) {
      const source = row.synopsis_original || row.synopsis || '';
      const result = await translateSynopsisToEnglish(env, source, true);
      await env.DB.prepare(`UPDATE anime SET synopsis = ?, synopsis_original = ?, synopsis_translation_status = ?, synopsis_translation_language = ?, synopsis_translation_provider = ?, updated_at = CURRENT_TIMESTAMP WHERE slug = ?`)
        .bind(result.text || source, source, result.status, result.sourceLanguage || '', result.provider || '', row.slug).run();
      processed++;
      if (result.status === 'translated') translated++;
      else if (result.status === 'already_en') alreadyEnglish++;
      else if (result.status === 'failed' || result.status === 'ai_unavailable') { failed++; if (result.error) errors.push(`${row.slug}: ${result.error}`); }
    }
    const remaining = await env.DB.prepare(`SELECT COUNT(*) AS n FROM anime WHERE synopsis_original != '' AND synopsis_translation_status = 'pending'`).first();
    return json({ success: true, versi_indonesia: isiIndonesia, processed, translated, already_english: alreadyEnglish, failed, remaining: Number(remaining?.n || 0), has_more: Number(remaining?.n || 0) > 0, errors, message: `${processed} sinopsis diproses: ${translated} diterjemahkan, ${alreadyEnglish} sudah berbahasa Inggris, ${failed} gagal. Sisa antrean: ${Number(remaining?.n || 0)}.` });
  }

  if (path === '/api/admin/retry-metadata' && method === 'POST') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    await env.DB.prepare(`UPDATE anime SET metadata_status = 'pending', manual_metadata = 0, metadata_error = '' WHERE manual_metadata = 0 AND (metadata_status IN ('not_found', 'partial') OR poster_url = '')`).run();
    const queued = await enqueueSyncJob(env.DB, 'metadata_retry');
    if (!queued) return json({ success: false, error: 'Gagal membuat antrean metadata.' }, 500);
    if (queued.reused) return json({ success: false, error: 'Masih ada pekerjaan yang berjalan atau menunggu.', run_id: queued.run_id, status: queued.status }, 409);
    return json({ success: true, run_id: queued.run_id, status: 'queued', message: 'Metadata gagal dimasukkan kembali ke antrean. Background Worker akan memprosesnya pada sinkronisasi berikutnya.' }, 202);
  }

  // ---- Media Library -------------------------------------------------------
  // Menyimpan gambar sendiri (poster series, ikon situs) di R2 agar tidak
  // hilang ketika sumber metadata menarik atau mengganti URL-nya.
  if (path === '/api/admin/media' && method === 'GET') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    const q = text(url.searchParams.get('q') || '', 80);
    const limit = Math.min(200, Math.max(1, Number(url.searchParams.get('limit') || 120)));
    const select = `SELECT id, r2_key, filename, title, mime, size, kind, anime_slug, created_at FROM media`;
    const rows = q
      ? await env.DB.prepare(`${select} WHERE title LIKE ? OR filename LIKE ? ORDER BY id DESC LIMIT ?`).bind(`%${q}%`, `%${q}%`, limit).all()
      : await env.DB.prepare(`${select} ORDER BY id DESC LIMIT ?`).bind(limit).all();
    const totals = await env.DB.prepare(`SELECT COUNT(*) AS n, COALESCE(SUM(size), 0) AS bytes FROM media`).first();
    const siteIcon = String(await appSetting(env.DB, 'site_favicon_url', ''));
    // Alamat dasar untuk URL poster dicatat dari permintaan pertama, supaya Cron
    // (yang tidak punya konteks permintaan) tetap bisa membentuk URL absolut.
    let baseUrl = String(await appSetting(env.DB, 'media_base_url', ''));
    if (!baseUrl) {
      baseUrl = String(env.MEDIA_BASE_URL || '') || new URL(request.url).origin;
      await env.DB.prepare(`INSERT INTO app_settings (setting_key, setting_value, updated_at) VALUES ('media_base_url', ?, CURRENT_TIMESTAMP)
        ON CONFLICT(setting_key) DO UPDATE SET setting_value = excluded.setting_value, updated_at = CURRENT_TIMESTAMP`).bind(baseUrl).run();
    }
    const posterTotal = await env.DB.prepare(`SELECT COUNT(*) AS n FROM anime WHERE poster_url != ''`).first();
    const posterPending = await env.DB.prepare(`SELECT COUNT(*) AS n FROM anime WHERE poster_url LIKE 'http%' AND poster_url NOT LIKE '%/media/%'`).first();
    const posterSaved = await env.DB.prepare(`SELECT COUNT(*) AS n FROM media WHERE kind = 'poster'`).first();
    // Ditulis dengan perulangan (bukan .map) karena tautan bertanda tangan perlu
    // ditunggu satu per satu.
    const items = [];
    for (const row of (rows.results || [])) {
      const mediaUrl = await mediaPublicUrl(request, row.r2_key, env);
      items.push({
        id: row.id, key: row.r2_key, url: mediaUrl, filename: row.filename || '', title: row.title || '',
        mime: row.mime || '', size: Number(row.size || 0), kind: row.kind || 'image',
        anime_slug: row.anime_slug || '', created_at: row.created_at || '',
        is_site_icon: siteIcon === mediaUrl
      });
    }
    return json({
      success: true,
      media_base_url: baseUrl,
      poster_total: Number(posterTotal?.n || 0),
      poster_saved: Number(posterSaved?.n || 0),
      poster_pending: Number(posterPending?.n || 0),
      items,
      total: Number(totals?.n || 0),
      total_bytes: Number(totals?.bytes || 0),
      site_icon: siteIcon,
      r2_ready: Boolean(env.MEDIA),
      max_bytes: MEDIA_MAX_BYTES,
      accepted: Object.keys(MEDIA_MIME_EXT)
    });
  }

  if (path === '/api/admin/media' && method === 'POST') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    if (!env.MEDIA) return json({ success: false, error: 'Binding R2 (MEDIA) belum tersedia pada Worker ini.' }, 503);
    const form = await request.formData().catch(() => null);
    if (!form) return json({ success: false, error: 'Unggahan tidak terbaca.' }, 400);
    const files = form.getAll('file').filter(item => item && typeof item === 'object' && typeof item.arrayBuffer === 'function');
    if (!files.length) return json({ success: false, error: 'Tidak ada berkas yang diunggah.' }, 400);
    const saved = [], skipped = [];
    for (const file of files.slice(0, 20)) {
      const mime = String(file.type || '').toLowerCase();
      const ext = MEDIA_MIME_EXT[mime];
      if (!ext) { skipped.push(`${file.name || 'berkas'}: jenis ${mime || 'tidak dikenal'} tidak didukung.`); continue; }
      const bytes = await file.arrayBuffer();
      if (!bytes.byteLength) { skipped.push(`${file.name || 'berkas'}: berkas kosong.`); continue; }
      if (bytes.byteLength > MEDIA_MAX_BYTES) { skipped.push(`${file.name || 'berkas'}: melebihi ${Math.round(MEDIA_MAX_BYTES / 1048576)} MB.`); continue; }
      // Nama berkas memuat sidik jari isinya, jadi berkas kembar otomatis
      // menjadi satu dan URL-nya bisa di-cache selamanya.
      const r2Key = `${MEDIA_PREFIX}${mediaFileTitle(mediaTitleFromFilename(file.name) || await mediaFingerprint(bytes), ext)}`;
      await env.MEDIA.put(r2Key, bytes, { httpMetadata: { contentType: mime } });
      await env.DB.prepare(`INSERT INTO media (r2_key, filename, title, mime, size, kind)
        VALUES (?, ?, ?, ?, ?, 'image')
        ON CONFLICT(r2_key) DO UPDATE SET filename = excluded.filename, title = excluded.title,
          size = excluded.size, updated_at = CURRENT_TIMESTAMP`)
        .bind(r2Key, text(file.name || '', 200), mediaTitleFromFilename(file.name), mime, bytes.byteLength).run();
      saved.push({ key: r2Key, url: await mediaPublicUrl(request, r2Key, env), title: mediaTitleFromFilename(file.name), size: bytes.byteLength });
    }
    return json({
      success: saved.length > 0, saved, skipped,
      message: saved.length ? `${saved.length} berkas masuk Media Library.` : 'Tidak ada berkas yang tersimpan.',
      error: saved.length ? '' : (skipped[0] || 'Berkas tidak dapat disimpan.')
    }, saved.length ? 200 : 400);
  }

  if (path.startsWith('/api/admin/media/') && path.endsWith('/delete') && method === 'POST') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    const id = Number(path.slice('/api/admin/media/'.length, -'/delete'.length));
    if (!Number.isInteger(id) || id <= 0) return json({ success: false, error: 'ID media tidak valid.' }, 400);
    const row = await env.DB.prepare('SELECT id, r2_key FROM media WHERE id = ?').bind(id).first();
    if (!row) return json({ success: false, error: 'Media tidak ditemukan.' }, 404);
    if (env.MEDIA) await env.MEDIA.delete(row.r2_key);
    await env.DB.prepare('DELETE FROM media WHERE id = ?').bind(id).run();
    // Jangan tinggalkan ikon situs menunjuk berkas yang sudah tidak ada.
    if (String(await appSetting(env.DB, 'site_favicon_url', '')) === await mediaPublicUrl(request, row.r2_key, env)) {
      await env.DB.prepare(`UPDATE app_settings SET setting_value = '', updated_at = CURRENT_TIMESTAMP WHERE setting_key = 'site_favicon_url'`).run();
    }
    return json({ success: true, message: 'Media dihapus dari library.' });
  }

  if (path.startsWith('/api/admin/media/') && path.endsWith('/rename') && method === 'POST') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    const id = Number(path.slice('/api/admin/media/'.length, -'/rename'.length));
    if (!Number.isInteger(id) || id <= 0) return json({ success: false, error: 'ID media tidak valid.' }, 400);
    const body = await request.json().catch(() => ({}));
    const title = text(body.title || '', 140);
    if (!title) return json({ success: false, error: 'Judul tidak boleh kosong.' }, 400);
    const changed = await env.DB.prepare('UPDATE media SET title = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').bind(title, id).run();
    if (Number(changed.meta?.changes || 0) !== 1) return json({ success: false, error: 'Media tidak ditemukan.' }, 404);
    return json({ success: true, title, message: 'Judul media diperbarui.' });
  }

  if (path.startsWith('/api/admin/media/') && path.endsWith('/site-icon') && method === 'POST') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    const id = Number(path.slice('/api/admin/media/'.length, -'/site-icon'.length));
    if (!Number.isInteger(id) || id <= 0) return json({ success: false, error: 'ID media tidak valid.' }, 400);
    const row = await env.DB.prepare('SELECT id, r2_key, title FROM media WHERE id = ?').bind(id).first();
    if (!row) return json({ success: false, error: 'Media tidak ditemukan.' }, 404);
    const body = await request.json().catch(() => ({}));
    const url_ = body.clear === true ? '' : await mediaPublicUrl(request, row.r2_key, env);
    await env.DB.prepare(`INSERT INTO app_settings (setting_key, setting_value, updated_at) VALUES ('site_favicon_url', ?, CURRENT_TIMESTAMP)
      ON CONFLICT(setting_key) DO UPDATE SET setting_value = excluded.setting_value, updated_at = CURRENT_TIMESTAMP`).bind(url_).run();
    return json({ success: true, site_icon: url_, message: url_ ? `Ikon situs diarahkan ke "${row.title || row.r2_key}".` : 'Ikon situs dikosongkan.' });
  }

  if (path.startsWith('/api/admin/media/') && path.endsWith('/series') && method === 'POST') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    const id = Number(path.slice('/api/admin/media/'.length, -'/series'.length));
    if (!Number.isInteger(id) || id <= 0) return json({ success: false, error: 'ID media tidak valid.' }, 400);
    const body = await request.json().catch(() => ({}));
    const slug = text(body.slug || '', 120);
    if (!slug) return json({ success: false, error: 'Slug series tidak boleh kosong.' }, 400);
    const row = await env.DB.prepare('SELECT id, r2_key FROM media WHERE id = ?').bind(id).first();
    if (!row) return json({ success: false, error: 'Media tidak ditemukan.' }, 404);
    const series = await env.DB.prepare('SELECT slug, title FROM anime WHERE slug = ?').bind(slug).first();
    if (!series) return json({ success: false, error: 'Series tidak ditemukan.' }, 404);
    const mediaUrl = await mediaPublicUrl(request, row.r2_key, env);
    // manual_metadata = 1 menandai gambar ini pilihan sendiri, supaya pengambilan
    // metadata berikutnya tidak menimpanya.
    await env.DB.prepare(`UPDATE anime SET poster_url = ?, manual_metadata = 1, metadata_status = 'ready', metadata_error = '', updated_at = CURRENT_TIMESTAMP WHERE slug = ?`)
      .bind(mediaUrl, slug).run();
    await env.DB.prepare('UPDATE media SET anime_slug = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').bind(slug, id).run();
    return json({ success: true, slug, poster_url: mediaUrl, message: `Poster "${series.title || slug}" diambil dari Media Library dan dikunci dari penimpaan metadata.` });
  }

  if (path === '/api/admin/media/capture' && method === 'POST') {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;
    const body = await request.json().catch(() => ({}));
    const hasil = await capturePendingPosters(env, Math.max(1, Math.min(15, Number(body.limit || 8))));
    return json({
      success: true, ...hasil,
      message: hasil.alasan ? hasil.alasan
        : `Poster disalin: ${hasil.saved} dari ${hasil.processed} diproses. Sisa antrean: ${hasil.pending}.`
    });
  }

  return json({ success: false, error: 'Endpoint API tidak ditemukan.' }, 404);
}

// ---------------------------------------------------------------------------
// Media Library — berkas gambar disimpan di R2 pada prefix "media/".
// Tujuannya agar gambar tidak bergantung pada sumber metadata yang bisa
// menghilangkan atau mengganti URL-nya kapan saja.
// ---------------------------------------------------------------------------

// Berkas gambar ditaruh di dalam "Anime/media library/" — yaitu folder "media library"
// di dalam akar yang ditampilkan aplikasi R2 Cloud Drive di VPS ("Anime/"). Dengan
// begitu gambar yang diunggah dari sini langsung muncul di My Drive, dan sebaliknya
// berkas yang diunggah lewat aplikasi itu terbaca di sini. Awalan lama tetap dibaca
// supaya gambar yang sudah ada tidak hilang.
const MEDIA_PREFIX_LAMA = 'Anime/media library/';
const MEDIA_PREFIX = 'media library/';
// Alamat aplikasi drive: tautan gambar memakai domain ini, bukan domain animestream.
const MEDIA_DRIVE_BASE = 'https://drive.animekuid.com/';
const MEDIA_MAX_BYTES = 8 * 1024 * 1024;
const MEDIA_MIME_EXT = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
  'image/svg+xml': 'svg',
  'image/x-icon': 'ico',
  'image/vnd.microsoft.icon': 'ico'
};

function mediaBase64Url(teks) {
  // base64url tanpa padding — sama dengan s3AutoB64Encode() di aplikasi VPS.
  return btoa(unescape(encodeURIComponent(String(teks)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

// Tautan berkas lewat aplikasi R2 Cloud Drive: bentuk URL dan tanda tangannya sama
// dengan yang dibuat aplikasi itu (s3AutoAssetUrl), sehingga gambar disajikan dari
// domain drive.animekuid.com. Rahasianya S3_PUBLIC_SECRET — nilai yang sama dengan
// s3_public_secret di aplikasi VPS. Bila belum diisi, tautan jatuh ke jalur /media/
// milik Worker ini supaya gambar tetap tampil.
async function mediaTandaTanganDrive(r2Key, mode, env) {
  const rahasia = String((env && env.S3_PUBLIC_SECRET) || '');
  if (!rahasia) return '';
  const pengode = new TextEncoder();
  const kunci = await crypto.subtle.importKey('raw', pengode.encode(rahasia), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const tanda = await crypto.subtle.sign('HMAC', kunci, pengode.encode(`animeku-s3-auto-v1\n${mode}\n${r2Key}`));
  const hex = [...new Uint8Array(tanda)].map(b => b.toString(16).padStart(2, '0')).join('');
  return `${MEDIA_DRIVE_BASE}?action=s3_asset&key=${encodeURIComponent(mediaBase64Url(r2Key))}&mode=${encodeURIComponent(mode)}&sig=${hex}`;
}

async function mediaPublicUrl(request, r2Key, env) {
  // Harus absolut: pengaturan favicon dan poster melewati safeHttpsUrl.
  const lewatDrive = await mediaTandaTanganDrive(r2Key, 'inline', env);
  if (lewatDrive) return lewatDrive;
  return `${new URL(request.url).origin}${mediaPublicPath(r2Key)}`;
}

// Jalur publik sebuah berkas: folder "media library/" dilepas dan tiap bagian
// namanya di-encode, supaya nama berkas boleh memuat spasi (enak dibaca di My Drive).
function mediaPublicPath(r2Key) {
  const kunci = String(r2Key || '');
  const awalan = [MEDIA_PREFIX, MEDIA_PREFIX_LAMA].find(prefix => kunci.startsWith(prefix));
  const sisa = awalan ? kunci.slice(awalan.length) : kunci;
  return '/media/' + sisa.split('/').map(bagian => encodeURIComponent(bagian)).join('/');
}

// Nama berkas yang enak dibaca di My Drive: mengikuti judul series.
function mediaFileTitle(judul, ext) {
  const bersih = String(judul || '')
    .replace(/[\\\\/:*?"<>|]+/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 90);
  return `${bersih || 'poster'}.${ext}`;
}

function mediaTitleFromFilename(name) {
  return String(name || '').replace(/\.[a-z0-9]+$/i, '').replace(/[-_]+/g, ' ').trim().slice(0, 120);
}

async function mediaFingerprint(bytes) {
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
}

// Pemindahan sekali jalan: gambar yang dulu disimpan di "Anime/media library/"
// disalin ke "media library/" di root bucket. Penandanya di app_settings membuatnya
// hanya berjalan sekali; kalau terhenti di tengah, penandanya belum ditulis sehingga
// percobaan berikutnya melanjutkan (berkas yang sudah ada dilewati).
async function pindahkanMediaLama(env) {
  if (!env.MEDIA) return;
  if (String(await appSetting(env.DB, 'media_prefix_dipindah', '')) === 'ya') return;
  const daftar = await env.MEDIA.list({ prefix: MEDIA_PREFIX_LAMA, limit: 1000 });
  let disalin = 0;
  for (const obj of (daftar.objects || [])) {
    if (String(obj.key).endsWith('/')) continue;
    const tujuan = MEDIA_PREFIX + String(obj.key).slice(MEDIA_PREFIX_LAMA.length);
    if (await env.MEDIA.head(tujuan)) continue;
    const isi = await env.MEDIA.get(obj.key);
    if (!isi) continue;
    await env.MEDIA.put(tujuan, isi.body, { httpMetadata: isi.httpMetadata });
    await env.DB.prepare('UPDATE media SET r2_key = ? WHERE r2_key = ?').bind(tujuan, obj.key).run();
    disalin++;
  }
  await env.DB.prepare(`INSERT INTO app_settings (setting_key, setting_value, updated_at)
    VALUES ('media_prefix_dipindah', 'ya', CURRENT_TIMESTAMP)
    ON CONFLICT(setting_key) DO UPDATE SET setting_value = 'ya', updated_at = CURRENT_TIMESTAMP`).run();
  console.log('[media] gambar lama dipindahkan:', disalin);
}

// Setelah rahasia penanda tangan (S3_PUBLIC_SECRET) tersedia, alamat gambar yang
// sudah tersimpan di basis data dialihkan ke domain aplikasi drive supaya seragam
// dengan yang baru. Berjalan sekali, ditandai di app_settings; selama rahasianya
// belum ada, fungsi ini tidak melakukan apa pun.
async function alihkanTautanMedia(env) {
  if (!String(env.S3_PUBLIC_SECRET || '')) return;
  if (String(await appSetting(env.DB, 'media_tautan_dialihkan', '')) === 'ya') return;
  const asal = String(await appSetting(env.DB, 'media_base_url', '')) || String(env.MEDIA_BASE_URL || '');
  if (!asal) return;
  const rows = await env.DB.prepare('SELECT id, r2_key FROM media').all();
  let diubah = 0;
  for (const row of (rows.results || [])) {
    const baru = await mediaPublicUrl({ url: asal }, row.r2_key, env);
    if (!baru || baru.indexOf('drive.animekuid.com') === -1) continue;
    // Jalur publik sebuah berkas sama saja sebelum maupun sesudah folder dipindah
    // (nama folder dilepas saat membentuk jalur), jadi alamat lama bisa dicocokkan.
    const lama = asal.replace(/\/$/, '') + mediaPublicPath(row.r2_key);
    const a = await env.DB.prepare('UPDATE anime SET poster_url = ? WHERE poster_url = ?').bind(baru, lama).run();
    const b = await env.DB.prepare(`UPDATE app_settings SET setting_value = ?, updated_at = CURRENT_TIMESTAMP
      WHERE setting_key = 'site_favicon_url' AND setting_value = ?`).bind(baru, lama).run();
    diubah += Number(a.meta?.changes || 0) + Number(b.meta?.changes || 0);
  }
  await env.DB.prepare(`INSERT INTO app_settings (setting_key, setting_value, updated_at)
    VALUES ('media_tautan_dialihkan', 'ya', CURRENT_TIMESTAMP)
    ON CONFLICT(setting_key) DO UPDATE SET setting_value = 'ya', updated_at = CURRENT_TIMESTAMP`).run();
  console.log('[media] tautan dialihkan ke domain drive:', diubah);
}

async function serveMedia(request, env, url) {
  if (!env.MEDIA) return new Response('Media library belum dikonfigurasi.', { status: 503 });
  const nama = decodeURIComponent(url.pathname.replace(/^\/media\/+/, ''));
  const r2Key = MEDIA_PREFIX + nama;
  if (!nama || r2Key.includes('..')) return new Response('Not found', { status: 404 });
  let object = await env.MEDIA.get(r2Key);
  // Gambar yang diunggah sebelum folder dipindah masih dilayani dari awalan lama.
  if (!object) object = await env.MEDIA.get(MEDIA_PREFIX_LAMA + nama);
  if (!object) return new Response('Not found', { status: 404 });
  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set('etag', object.httpEtag);
  headers.set('cache-control', 'public, max-age=31536000, immutable');
  headers.set('x-content-type-options', 'nosniff');
  // Berkas ini tidak pernah dipakai sebagai dokumen: batasi agar SVG tidak
  // bisa menjalankan skrip bila dibuka langsung.
  headers.set('content-security-policy', "default-src 'none'; sandbox");
  if (request.headers.get('if-none-match') === object.httpEtag) return new Response(null, { status: 304, headers });
  return new Response(object.body, { headers });
}

// ---------------------------------------------------------------------------
// Menyalin poster hasil deteksi metadata ke folder "media library" di R2.
// Sesudah ini poster series menunjuk berkas milik sendiri, jadi tidak bisa
// hilang walau sumber metadata menarik atau mengganti tautannya.
// ---------------------------------------------------------------------------

async function capturePosterToLibrary(env, baseUrl, series) {
  const sumber = String(series.poster_url || '').trim();
  if (!/^https?:\/\//i.test(sumber)) return { ok: false, alasan: 'poster bukan tautan http' };
  const response = await fetch(sumber, { headers: { accept: 'image/*' }, signal: AbortSignal.timeout(20000) });
  if (!response.ok) return { ok: false, alasan: `sumber membalas HTTP ${response.status}` };
  const mime = String(response.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
  const ext = MEDIA_MIME_EXT[mime];
  if (!ext) return { ok: false, alasan: `jenis ${mime || 'tidak dikenal'} tidak didukung` };
  const bytes = await response.arrayBuffer();
  if (!bytes.byteLength) return { ok: false, alasan: 'berkas kosong' };
  if (bytes.byteLength > MEDIA_MAX_BYTES) return { ok: false, alasan: 'berkas terlalu besar' };

  const nama = mediaFileTitle(series.title, ext);
  const r2Key = `${MEDIA_PREFIX}${nama}`;
  await env.MEDIA.put(r2Key, bytes, { httpMetadata: { contentType: mime } });

  await env.DB.prepare(`INSERT INTO media (r2_key, filename, title, mime, size, kind, source_url, anime_slug)
      VALUES (?, ?, ?, ?, ?, 'poster', ?, ?)
      ON CONFLICT(r2_key) DO UPDATE SET mime = excluded.mime, size = excluded.size,
        source_url = excluded.source_url, anime_slug = excluded.anime_slug, updated_at = CURRENT_TIMESTAMP`)
    .bind(r2Key, nama, series.title || '', mime, bytes.byteLength, sumber, series.slug).run();

  const url = `${baseUrl}${mediaPublicPath(r2Key)}`;
  await env.DB.prepare('UPDATE anime SET poster_url = ?, updated_at = CURRENT_TIMESTAMP WHERE slug = ?')
    .bind(url, series.slug).run();
  return { ok: true, url, nama, size: bytes.byteLength };
}

async function capturePendingPosters(env, limit = 5) {
  if (!env.MEDIA) return { processed: 0, saved: 0, pending: 0, alasan: 'R2 belum terhubung' };
  // Pengaturan lebih diutamakan; kalau belum ada, pakai alamat dari konfigurasi Worker.
  const baseUrl = (String(await appSetting(env.DB, 'media_base_url', '')) || String(env.MEDIA_BASE_URL || '')).replace(/\/+$/, '');
  const batas = Math.max(1, Math.min(20, Number(limit) || 5));
  const baris = await env.DB.prepare(`SELECT slug, title, poster_url FROM anime
    WHERE poster_url LIKE 'http%' AND poster_url NOT LIKE '%/media/%'
    ORDER BY updated_at ASC LIMIT ?`).bind(batas).all();
  let saved = 0;
  const gagal = [];
  if (baseUrl) {
    for (const row of baris.results || []) {
      try {
        const hasil = await capturePosterToLibrary(env, baseUrl, row);
        if (hasil.ok) saved++;
        else if (gagal.length < 3) gagal.push(`${row.slug}: ${hasil.alasan}`);
      } catch (error) {
        if (gagal.length < 3) gagal.push(`${row.slug}: ${error?.message ?? error}`);
      }
    }
  }
  const sisa = await env.DB.prepare(`SELECT COUNT(*) AS n FROM anime WHERE poster_url LIKE 'http%' AND poster_url NOT LIKE '%/media/%'`).first();
  return {
    processed: (baris.results || []).length, saved, gagal,
    pending: Number(sisa?.n || 0),
    alasan: baseUrl ? '' : 'Alamat dasar belum tercatat — buka halaman Media Library sekali di panel admin.'
  };
}

// ---------------------------------------------------------------------------
// Anggota (bebas iklan) lewat kode akses.
// Kode dibuat di panel admin; setelah dipakai, perangkat itu menyimpan cookie
// bertanda tangan. Halaman publik menanyakan status ini dan berhenti memasang
// iklan bila pengunjungnya anggota.
// ---------------------------------------------------------------------------

function memberSecret(env) {
  return `animeku-member:${String(env.ADMIN_SESSION_SECRET || env.ADMIN_PASSWORD || '')}`;
}

async function memberHmac(env, teks) {
  const kunci = await crypto.subtle.importKey('raw', new TextEncoder().encode(memberSecret(env)),
    { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const tanda = await crypto.subtle.sign('HMAC', kunci, new TextEncoder().encode(teks));
  return [...new Uint8Array(tanda)].map(b => b.toString(16).padStart(2, '0')).join('');
}

async function memberCodeHash(kode) {
  // Semua selain huruf/angka dibuang, jadi pemakaian kode tidak bergantung pada
  // tanda hubung atau spasi: "ABCD-EFGH" dan "abcdefgh" dianggap kode yang sama.
  const bersih = String(kode || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const cap = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(bersih));
  return [...new Uint8Array(cap)].map(b => b.toString(16).padStart(2, '0')).join('');
}

// Nilai cookie: <id>.<waktu-kedaluwarsa>.<tanda tangan>.
// Waktu dipakai sebagai angka milidetik — kalau memakai tanggal ISO, titik di
// dalamnya akan ikut terpecah saat dibaca kembali dan cookie tidak pernah sah.
async function memberCookieValue(env, id, expMs) {
  const dasar = `${Number(id)}.${Number(expMs)}`;
  return `${dasar}.${await memberHmac(env, dasar)}`;
}

async function readMember(request, env) {
  const cookie = request.headers.get('cookie') || '';
  const cocok = cookie.match(/(?:^|;\s*)animeku_member=([^;]+)/);
  if (!cocok) return null;
  const bagian = decodeURIComponent(cocok[1]).split('.');
  if (bagian.length !== 3) return null;
  const [id, expMs, tanda] = bagian;
  if (await memberHmac(env, `${id}.${expMs}`) !== tanda) return null;
  const waktu = Number(expMs);
  if (!Number.isFinite(waktu) || waktu < Date.now()) return null;
  const baris = await env.DB.prepare('SELECT id, label, active, expires_at FROM membership_codes WHERE id = ?')
    .bind(Number(id) || 0).first();
  if (!baris || !baris.active) return null;
  return baris;
}

function memberCookieHeader(nilai) {
  return `animeku_member=${encodeURIComponent(nilai)}; Path=/; Max-Age=31536000; HttpOnly; Secure; SameSite=Lax`;
}

// Kode dikelompokkan supaya mudah dibacakan: XXXX-XXXX-XXXX
function buatKodeAnggota() {
  const alfabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const acak = crypto.getRandomValues(new Uint8Array(12));
  const teks = [...acak].map(b => alfabet[b % alfabet.length]).join('');
  return teks.match(/.{1,4}/g).join('-');
}

// ---------------------------------------------------------------------------
// Akun pengguna: pendaftaran mandiri, masuk/keluar, dan status anggota yang
// menempel pada akun (kode akses menaikkan akun, bukan hanya perangkat).
// ---------------------------------------------------------------------------

function hexDari(bytes) {
  return [...bytes].map(b => b.toString(16).padStart(2, '0')).join('');
}

function byteDariHex(hex) {
  const keluar = new Uint8Array(Math.floor(hex.length / 2));
  for (let i = 0; i < keluar.length; i++) keluar[i] = parseInt(hex.substr(i * 2, 2), 16);
  return keluar;
}

// Kata sandi disimpan sebagai "garam$tiris" hasil PBKDF2-SHA256. Tidak ada
// kata sandi asli yang tersimpan di mana pun.
async function hashSandi(sandi, garamHex) {
  const garam = garamHex ? byteDariHex(garamHex) : crypto.getRandomValues(new Uint8Array(16));
  const kunci = await crypto.subtle.importKey('raw', new TextEncoder().encode(sandi), 'PBKDF2', false, ['deriveBits']);
  const tiris = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: garam, iterations: 60000, hash: 'SHA-256' }, kunci, 256);
  return `${hexDari(garam)}$${hexDari(new Uint8Array(tiris))}`;
}

async function cekSandi(sandi, tersimpan) {
  const garam = String(tersimpan || '').split('$')[0];
  if (!garam) return false;
  return constantTimeEqual(await hashSandi(sandi, garam), String(tersimpan || ''));
}

// Anggota bila akunnya permanen (member_permanent) ATAU masa aktifnya masih
// berjalan (member_until di masa depan). Akun permanen tidak pernah bergantung
// pada tanggal, jadi member_until-nya disimpan jauh di depan dan tetap dihitung
// oleh kueri SQL (member_until > sekarang) di panel.
function penggunaAnggota(user) {
  if (!user) return false;
  if (Number(user.member_permanent || 0) === 1) return true;
  return Boolean(user.member_until && new Date(user.member_until).getTime() > Date.now());
}

// Menambah masa keanggotaan sebuah akun. Dipakai penukaran kode akses DAN
// pembayaran PayPal, supaya aturannya sama di kedua jalur: masa aktif baru
// ditambahkan ke sisa yang masih berjalan, jadi waktu tersisa tidak hangus.
// Penanda pengingat dikosongkan agar masa aktif berikutnya mendapat pengingat
// 7 hari sendiri.
async function tambahMasaAnggota(env, pengguna, bulan, { hari = 0, plan = '', harga = 0, catatan = '' } = {}) {
  const sudahPermanen = Number(pengguna.member_permanent || 0) === 1;
  const hariAman = Math.max(0, Math.round(Number(hari || 0)));
  const bulanMasuk = Math.max(0, Math.round(Number(bulan || 0)));
  // Permanen hanya bila tidak ada durasi bulan/hari sama sekali.
  const beliPermanen = bulanMasuk === 0 && hariAman === 0 && !sudahPermanen;

  // Membeli paket Permanen: set member_permanent=1, member_until=MASA_PERMANEN
  if (beliPermanen) {
    const sampai = MASA_PERMANEN;
    await env.DB.prepare(`UPDATE users SET member_until = ?, member_note = ?,
        member_plan = ?, member_harga = ?, member_months = 0, member_days = 0,
        member_permanent = 1, member_reminder_at = NULL WHERE id = ?`)
      .bind(sampai, text(catatan || 'pembelian permanen', 80),
        plan || NAMA_PAKET_PERMANEN, Math.max(0, Math.round(Number(harga || 0))),
        pengguna.id).run();
    return sampai;
  }

  const bulanAman = Math.max(1, bulanMasuk || 1);
  const durasiHari = Math.max(1, (hariAman > 0 ? hariAman : bulanAman * 30) - 1);
  const mulai = !sudahPermanen && penggunaAnggota(pengguna) ? new Date(pengguna.member_until).getTime() : Date.now();
  const sampai = sudahPermanen
    ? String(pengguna.member_until || MASA_PERMANEN)
    : new Date(Math.max(mulai, Date.now()) + durasiHari * 86400000).toISOString();
  // Paket berbayar/harian menggantikan status gratis lama: member_days dan
  // member_permanent dikosongkan (kecuali akun yang memang permanen).
  await env.DB.prepare(`UPDATE users SET member_until = ?, member_note = ?,
      member_plan = ?, member_harga = ?, member_months = ?, member_days = ?,
      member_permanent = ?, member_reminder_at = NULL WHERE id = ?`)
    .bind(sampai, text(catatan || 'perpanjangan', 80),
      sudahPermanen ? NAMA_PAKET_PERMANEN : (plan || (hariAman > 0 ? `${hariAman} Hari` : `${bulanAman} Bulan`)),
      sudahPermanen ? 0 : Math.max(0, Math.round(Number(harga || 0))),
      sudahPermanen ? 0 : (hariAman > 0 ? 0 : bulanAman),
      sudahPermanen ? 0 : hariAman,
      sudahPermanen ? 1 : 0, pengguna.id).run();
  return sampai;
}

async function cookiePengguna(env, id, expMs) {
  const dasar = `${Number(id)}.${Number(expMs)}`;
  return `${dasar}.${await memberHmac(env, `user:${dasar}`)}`;
}

function normalisasiWhatsapp(value) {
  const bersih = String(value ?? '').replace(/[^\d+]/g, '');
  if (!bersih) return '';
  let angka = bersih.replace(/\+/g, '');
  if (angka.startsWith('0')) angka = '62' + angka.slice(1);
  if (angka.length < 8 || angka.length > 15) return null;
  return angka;
}

function buatKodeOtp6() {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return String(100000 + (arr[0] % 900000));
}

async function hashOtpEmail(email, code) {
  const bahan = `${String(email || '').trim().toLowerCase()}:${String(code || '').trim()}`;
  const cap = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(bahan));
  return [...new Uint8Array(cap)].map(b => b.toString(16).padStart(2, '0')).join('');
}

async function buatCookieGooglePending(env, data) {
  const jsonStr = JSON.stringify(data);
  const bytes = new TextEncoder().encode(jsonStr);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  const b64 = btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const sig = await memberHmac(env, `gpend:${b64}`);
  return `${b64}.${sig}`;
}

async function bacaCookieGooglePending(request, env) {
  const cookie = request.headers.get('cookie') || '';
  const cocok = cookie.match(/(?:^|;\s*)animeku_google_pending=([^;]+)/);
  if (!cocok) return null;
  const bagian = decodeURIComponent(cocok[1]).split('.');
  if (bagian.length !== 2) return null;
  const [b64, sig] = bagian;
  if (await memberHmac(env, `gpend:${b64}`) !== sig) return null;
  try {
    const pad = b64.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - b64.length % 4) % 4);
    const bin = atob(pad);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const data = JSON.parse(new TextDecoder().decode(bytes));
    if (!data || !data.sub || !data.email || Number(data.exp || 0) < Date.now()) return null;
    return data;
  } catch { return null; }
}

function setCookieGooglePending(nilai) {
  if (!nilai) return 'animeku_google_pending=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax';
  return `animeku_google_pending=${encodeURIComponent(nilai)}; Path=/; Max-Age=900; HttpOnly; Secure; SameSite=Lax`;
}

async function bacaPengguna(request, env) {
  const cookie = request.headers.get('cookie') || '';
  const cocok = cookie.match(/(?:^|;\s*)animeku_user=([^;]+)/);
  if (!cocok) return null;
  const bagian = decodeURIComponent(cocok[1]).split('.');
  if (bagian.length !== 3) return null;
  const [id, expMs, tanda] = bagian;
  if (await memberHmac(env, `user:${id}.${expMs}`) !== tanda) return null;
  const waktu = Number(expMs);
  if (!Number.isFinite(waktu) || waktu < Date.now()) return null;
  const user = await env.DB.prepare(`SELECT id, username, email, whatsapp, display_name, avatar_url, google_sub,
      member_until, member_note, member_plan, member_days, member_permanent, active FROM users WHERE id = ?`).bind(Number(id) || 0).first();
  if (!user || !user.active) return null;
  return user;
}

// ---------------------------------------------------------------------------
// Masuk lewat akun Google (OAuth 2.0 / OpenID Connect).
// Alamat balik (redirect URI) diambil dari permintaan itu sendiri, jadi tidak
// ada yang perlu ditulis ulang kalau domainnya berubah.
// ---------------------------------------------------------------------------

async function bacaPengaturanGoogle(env) {
  const baris = await env.DB.prepare('SELECT setting_value FROM app_settings WHERE setting_key = ?')
    .bind('google_login_json').first();
  let data = {};
  try { data = JSON.parse(baris?.setting_value || '{}') || {}; } catch { data = {}; }
  return {
    aktif: data.aktif === true,
    client_id: String(data.client_id || ''),
    client_secret: String(data.client_secret || ''),
    redirect_uri: String(data.redirect_uri || '')
  };
}

function alamatBalikGoogle(request) {
  return `${new URL(request.url).origin}/api/auth/google/callback`;
}

function setCookiePengguna(nilai) {
  const umur = nilai ? 'Max-Age=7776000' : 'Max-Age=0';
  return `animeku_user=${nilai ? encodeURIComponent(nilai) : ''}; Path=/; ${umur}; HttpOnly; Secure; SameSite=Lax`;
}

// ---------------------------------------------------------------------------
// Email: pengaturan di panel + pengiriman lewat API penyedia.
//
// Cloudflare Worker tidak punya koneksi TCP, jadi SMTP langsung tidak mungkin
// dari sini. Dua jalur yang tersedia:
//   1. hostinger -> lewat perantara di VPS (Cloudflare Worker -> HTTPS -> SMTP Hostinger)
//   2. resend/brevo/mailjet/smtp2go -> API HTTPS penyedia (paket gratis skala kecil)
// ---------------------------------------------------------------------------

const PROVIDER_EMAIL = {
  // Hostinger tidak punya API kirim, dan Worker tidak bisa SMTP langsung.
  // Jadi lewat perantara kecil di VPS (berkas kirim.php) yang bicara ke SMTP Hostinger.
  hostinger: { nama: 'Hostinger (perantara VPS)', endpoint: '' },
  resend:  { nama: 'Resend',  endpoint: 'https://api.resend.com/emails' },
  brevo:   { nama: 'Brevo',   endpoint: 'https://api.brevo.com/v3/smtp/email' },
  mailjet: { nama: 'Mailjet', endpoint: 'https://api.mailjet.com/v3.1/send' },
  smtp2go: { nama: 'SMTP2GO', endpoint: 'https://api.smtp2go.com/v3/email/send' }
};

// ---------------------------------------------------------------------------
// Info legal & harga keanggotaan.
// Disimpan di app_settings supaya bisa diubah dari panel tanpa deploy. Dipakai
// halaman Cara Jadi Member, FAQ, Syarat & Ketentuan, Refund, dan Privasi —
// sekaligus menjadi bahan yang diperiksa saat verifikasi pembayaran.
// ---------------------------------------------------------------------------

// Sisa hari dihitung dari tanggal berakhir (yang sudah dikurangi 1 hari karena
// hari pertama dihitung saat kode akses/paket mulai dipakai hari ini).
function hariTersisa(memberUntil) {
  if (!memberUntil) return 0;
  const sampai = new Date(memberUntil).getTime();
  if (!Number.isFinite(sampai)) return 0;
  const sisa = Math.ceil((sampai - Date.now()) / 86400000);
  return sisa > 0 ? sisa : 0;
}

function rupiah(nilai) {
  const angka = Math.max(0, Math.round(Number(nilai) || 0));
  return 'Rp' + String(angka).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

// Daftar harga dari panel, dipakai untuk menautkan kode (yang hanya menyimpan
// jumlah bulan) dengan nama paket dan harganya.
async function bacaDaftarPaket(env) {
  const baris = await env.DB.prepare('SELECT setting_value FROM app_settings WHERE setting_key = ?')
    .bind('membership_plans_json').first();
  let data = null;
  try { data = JSON.parse(baris?.setting_value || 'null'); } catch { data = null; }
  // Hanya paket berbayar: paket gratis tidak pernah ditukar dengan kode, dan
  // tidak boleh ikut dicocokkan ke nominal pembayaran PayPal/Trakteer. Paket
  // Permanen berbayar selalu disertakan.
  return paketBerbayarSaja(pastikanPaketPermanen(rapikanPaket(data)));
}

// Kunci anti-duplikat untuk Trakteer: pakai order_id bila ada, kalau tidak
// hash SHA-256 dari kombinasi data pendukung + tanggal.
async function trakteerOrderKey(data) {
  // Dokumentasi Trakteer memakai transaction_id; order_id dipertahankan untuk
  // payload lama/varian lain.
  const orderId = text(data?.transaction_id || data?.order_id || '', 80);
  if (orderId) return `trk_${orderId}`;
  const bahan = [
    text(data?.supporter_name || '', 80),
    String(data?.price || ''),
    String(data?.quantity || ''),
    text(data?.supporter_message || '', 200),
    new Date().toISOString().slice(0, 10)
  ].join('|');
  const cap = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(bahan));
  return 'trk_' + [...new Uint8Array(cap)].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
}

async function bacaPengaturanTrakteer(env) {
  const baris = await env.DB.prepare('SELECT setting_value FROM app_settings WHERE setting_key = ?')
    .bind('trakteer_settings_json').first();
  let data = {};
  try { data = JSON.parse(baris?.setting_value || '{}') || {}; } catch { data = {}; }
  return {
    aktif: data.aktif === true,
    username: text(data.username || '', 60),
    url: safeHttpsUrl(data.url) || (data.username ? `https://trakteer.id/${encodeURIComponent(data.username)}` : ''),
    unit_price: Math.max(0, Math.round(Number(data.unit_price || 0))),
    telegram_aktif: data.telegram_aktif === true,
    telegram_bot_token: String(data.telegram_bot_token || ''),
    telegram_chat_id: String(data.telegram_chat_id || '')
  };
}

// Kode yang dicabut mengurangi masa anggota sebanyak bulan kode itu — bukan
// menghapus semuanya, supaya pemakai yang menukar beberapa kode hanya kehilangan
// bagian milik kode yang dicabut. Bila sisanya sudah lewat, statusnya dihapus.
function potongMasaAnggota(memberUntil, bulan, hari = 0) {
  if (!memberUntil) return null;
  const sampai = new Date(memberUntil).getTime();
  if (!Number.isFinite(sampai)) return null;
  const durasiHari = Number(hari || 0) > 0 ? Number(hari) : Math.max(1, Number(bulan) || 1) * 30;
  const sisa = sampai - durasiHari * 86400000;
  return sisa > Date.now() ? new Date(sisa).toISOString() : null;
}

// harga = rupiah (pembayaran manual & tampilan); usd = harga PayPal, karena
// PayPal tidak menerima rupiah sehingga nominalnya harus dalam dolar.
const PAKET_BAWAAN = [
  { nama: 'Permanen', harga: 250000, bulan: 0, usd: 16, permanen: true },
  { nama: '1 Bulan',  harga: 15000,  bulan: 1,  usd: 1 },
  { nama: '3 Bulan',  harga: 40000,  bulan: 3,  usd: 3 },
  { nama: '6 Bulan',  harga: 75000,  bulan: 6,  usd: 5 },
  { nama: '12 Bulan', harga: 140000, bulan: 12, usd: 9 }
];

// ---- Paket gratis (harga 0, tanpa alur pembayaran) --------------------------
// Selalu ditampilkan di halaman harga, terlepas dari pengaturan paket di panel.
// 'Gratis 7 Hari' untuk SEMUA pendaftaran baru (biasa maupun Google), SEKALI
// saja dan tidak bisa diperpanjang.
const HARI_PAKET_GRATIS = 7;
const NAMA_PAKET_GRATIS_7 = 'Gratis 7 Hari';
const NAMA_PAKET_PERMANEN = 'Permanen';
// Tanggal jauh di depan sebagai penanda masa aktif akun permanen. Tetap lolos
// kueri SQL `member_until > sekarang` sehingga terhitung sebagai anggota.
const MASA_PERMANEN = '9999-12-31T00:00:00.000Z';
const PAKET_GRATIS = [
  { nama: NAMA_PAKET_GRATIS_7, harga: 0, bulan: 0, hari: HARI_PAKET_GRATIS, usd: 0, gratis: true, permanen: false }
];

// Paket berbayar saja — dipakai alur yang meminta uang (PayPal, Trakteer).
// Paket gratis tidak pernah ditawarkan lewat jalur pembayaran.
function paketBerbayarSaja(daftar) {
  return (Array.isArray(daftar) ? daftar : []).filter(p => p && !p.gratis && Number(p.harga) > 0);
}

// Paket Permanen berbayar wajib selalu tersedia, termasuk bila pengaturan paket
// lama di panel belum memuatnya. Harga bawaan bisa diubah pengelola lewat panel.
const PAKET_PERMANEN_BAWAAN = { nama: NAMA_PAKET_PERMANEN, harga: 250000, bulan: 0, usd: 16, gratis: false, permanen: true };
function pastikanPaketPermanen(daftar) {
  const arr = Array.isArray(daftar) ? daftar.slice() : [];
  if (!arr.some(p => p && p.permanen === true)) arr.push({ ...PAKET_PERMANEN_BAWAAN });
  return arr;
}

function rapikanPaket(data) {
  const daftar = Array.isArray(data) ? data : [];
  const bersih = daftar
    .filter(p => p && typeof p === 'object')
    .map(p => ({
      nama: text(p.nama || '', 40),
      harga: Math.max(0, Math.round(Number(p.harga || 0))),
      bulan: Math.max(0, Math.round(Number(p.bulan || 0))),
      hari: Math.max(0, Math.round(Number(p.hari || 0))),
      // Harga PayPal dalam dolar; 0 berarti paket ini belum dijual lewat PayPal.
      usd: Math.max(0, Math.round(Number(p.usd || 0) * 100) / 100),
      // Paket gratis dicatat dengan harga 0; flag ini mencegah entri kosong lolos.
      gratis: p.gratis === true,
      permanen: p.permanen === true
    }))
    // Paket gratis (harga 0) hanya boleh lolos bila benar-benar ditandai gratis,
    // dan paket permanen boleh memakai bulan 0.
    .filter(p => p.nama && (p.harga > 0 || p.gratis))
    .slice(0, 8);
  return bersih.length ? bersih : PAKET_BAWAAN;
}

function rapikanCaraBayar(data) {
  const daftar = Array.isArray(data) ? data : [];
  return daftar
    .filter(c => c && typeof c === 'object')
    .map(c => ({
      nama: text(c.nama || '', 40),
      tujuan: text(c.tujuan || '', 120),
      atas_nama: text(c.atas_nama || '', 80)
    }))
    .filter(c => c.nama && c.tujuan)
    .slice(0, 10);
}

async function bacaInfoLegal(env) {
  const rows = await env.DB.prepare(`SELECT setting_key, setting_value FROM app_settings
    WHERE setting_key IN ('legal_info_json', 'membership_plans_json', 'payment_methods_json')`).all();
  const peta = {};
  (rows.results || []).forEach(r => { peta[r.setting_key] = r.setting_value; });
  const baca = (nilai) => { try { return JSON.parse(nilai || 'null'); } catch { return null; } };

  const usahaMentah = baca(peta.legal_info_json) || {};
  const usaha = {
    nama: text(usahaMentah.nama || '', 80),
    bentuk: text(usahaMentah.bentuk || '', 40),
    alamat: text(usahaMentah.alamat || '', 160),
    email: text(usahaMentah.email || '', 120),
    telepon: text(usahaMentah.telepon || '', 40)
  };
  // Paket gratis (Gratis 7 Hari) selalu ditampilkan (harga 0, tanpa alur
  // pembayaran), diikuti paket berbayar yang diatur pengelola termasuk Permanen.
  // Entri gratis yang mungkin tersimpan di pengaturan disaring supaya tidak
  // tampil dua kali.
  const paket = PAKET_GRATIS.concat(paketBerbayarSaja(pastikanPaketPermanen(rapikanPaket(baca(peta.membership_plans_json)))));
  const cara_bayar = rapikanCaraBayar(baca(peta.payment_methods_json));
  const diperbarui = usahaMentah.diperbarui || '';
  return { usaha, paket, cara_bayar, diperbarui };
}

// Jalankan tugas di latar (kirim email) dengan aman: kalau ctx tidak tersedia
// atau waitUntil menolak, permintaan pengguna tetap harus berhasil.
function jalankanLatar(ctx, janji) {
  try {
    if (ctx && typeof ctx.waitUntil === 'function') { ctx.waitUntil(janji); return; }
    if (janji && typeof janji.catch === 'function') janji.catch(() => {});
  } catch (error) {
    console.warn('[notifikasi latar]', error && error.message);
  }
}

function escHtml(teks) {
  return String(teks ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// ---- PayPal: pembayaran keanggotaan otomatis ----
// PayPal tidak menerima rupiah, jadi nominal pesanan memakai mata uang lain
// (biasanya dolar) yang diambil dari kolom usd tiap paket.

async function bacaPengaturanPaypal(env) {
  const baris = await env.DB.prepare('SELECT setting_value FROM app_settings WHERE setting_key = ?')
    .bind('paypal_settings_json').first();
  let data = {};
  try { data = JSON.parse(baris?.setting_value || '{}') || {}; } catch { data = {}; }
  const mataUang = String(data.mata_uang || 'USD').toUpperCase();
  return {
    aktif: data.aktif === true,
    lingkungan: data.lingkungan === 'live' ? 'live' : 'sandbox',
    client_id: String(data.client_id || ''),
    client_secret: String(data.client_secret || ''),
    webhook_id: String(data.webhook_id || ''),
    mata_uang: /^[A-Z]{3}$/.test(mataUang) ? mataUang : 'USD'
  };
}

function alamatApiPaypal(cfg) {
  return cfg.lingkungan === 'live' ? 'https://api-m.paypal.com' : 'https://api-m.sandbox.paypal.com';
}

function kredensialPaypalAda(cfg) {
  return Boolean(cfg.client_id && cfg.client_secret);
}

// Siap menerima pembeli: diaktifkan pengelola DAN kredensialnya terisi.
function paypalSiap(cfg) {
  return cfg.aktif === true && kredensialPaypalAda(cfg);
}

async function tokenPaypal(cfg) {
  const resp = await fetch(`${alamatApiPaypal(cfg)}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      authorization: `Basic ${btoa(`${cfg.client_id}:${cfg.client_secret}`)}`,
      'content-type': 'application/x-www-form-urlencoded'
    },
    body: 'grant_type=client_credentials'
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok || !data.access_token) {
    throw new Error(data.error_description || data.error || `PayPal menolak kredensial (${resp.status}).`);
  }
  return data.access_token;
}

async function paypalFetch(cfg, jalur, opsi = {}) {
  const token = await tokenPaypal(cfg);
  const resp = await fetch(`${alamatApiPaypal(cfg)}${jalur}`, {
    ...opsi,
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json', ...(opsi.headers || {}) }
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    const rinci = (data && data.details && data.details[0]) || {};
    const pesan = rinci.description || data.message
      || `Permintaan PayPal gagal (${resp.status}).`;
    const galat = new Error(pesan);
    galat.status = resp.status;
    // Kode masalah dan debug_id dari PayPal ikut dibawa: itulah yang diminta
    // dukungan PayPal saat pemilik mengajukan keluhan soal akunnya.
    galat.paypal_issue = String(rinci.issue || '');
    galat.paypal_debug_id = String(data.debug_id || '');
    throw galat;
  }
  return data;
}

function tautanSetujuiPaypal(pesanan) {
  const tautan = Array.isArray(pesanan?.links) ? pesanan.links : [];
  const pilih = tautan.find(l => l.rel === 'approve') || tautan.find(l => l.rel === 'payer-action') || null;
  return pilih ? String(pilih.href || '') : '';
}

// Keterangan pembayaran dari jawaban PayPal (pesanan atau peristiwa webhook).
function ringkasPembayaranPaypal(sumber) {
  const unit = Array.isArray(sumber?.purchase_units) ? sumber.purchase_units[0] : null;
  const tangkap = unit?.payments?.captures?.[0] || (sumber?.id && sumber?.amount ? sumber : null);
  const statusPesanan = String(sumber?.status || tangkap?.status || '').toUpperCase();
  return {
    lunas: statusPesanan === 'COMPLETED',
    capture_id: String(tangkap?.id || ''),
    jumlah: Number(tangkap?.amount?.value || unit?.amount?.value || 0),
    mata_uang: String(tangkap?.amount?.currency_code || unit?.amount?.currency_code || 'USD'),
    email: String(sumber?.payer?.email_address || tangkap?.payer?.email_address || '')
  };
}

// Menandai pembayaran lunas dan menambah masa anggota. Dipanggil dari dua jalur
// (kembali dari PayPal dan webhook), jadi harus tahan dipanggil berulang:
// baris yang sudah berstatus 'dibayar' tidak diproses lagi.
async function lunasiPembayaranPaypal(env, orderId, ringkas) {
  const baris = await env.DB.prepare('SELECT * FROM paypal_payments WHERE order_id = ?').bind(orderId).first();
  if (!baris) return { ok: false, pesan: 'Pembayaran tidak dikenal.' };
  if (baris.status === 'dibayar') return { ok: true, sudah: true, sampai: baris.sampai, username: baris.username };
  const pengguna = await env.DB.prepare('SELECT id, username, email, member_until, member_permanent FROM users WHERE id = ?')
    .bind(baris.user_id).first();
  if (!pengguna) return { ok: false, pesan: 'Akun pembeli tidak ditemukan.' };
  const paket = (await bacaDaftarPaket(env)).find(p => Number(p.bulan || 0) === Number(baris.bulan || 0)) || null;
  const sampai = await tambahMasaAnggota(env, pengguna, baris.bulan, {
    plan: baris.plan_nama || (paket ? paket.nama : ''),
    harga: paket ? paket.harga : 0,
    catatan: 'paypal'
  });
  // Kode akses ikut dibuat untuk pembayaran ini, lalu dikirim ke email pembeli.
  // Berguna supaya keanggotaan bisa dipakai di perangkat lain tanpa masuk akun.
  const bulanKode = Math.max(0, Number(baris.bulan || 0));
  let kode = '';
  try {
    kode = buatKodeAnggota();
    await env.DB.prepare(`INSERT INTO membership_codes (code_hash, code_hint, label, months, active, expires_at)
      VALUES (?, ?, ?, ?, 1, ?)`)
      .bind(await memberCodeHash(kode), kode.slice(-4),
        text(`paypal ${baris.username}`, 80), bulanKode,
        new Date(Date.now() + 365 * 86400000).toISOString()).run();
  } catch (error) {
    console.error('[paypal kode]', error?.message || error);
    kode = '';
  }
  await env.DB.prepare(`UPDATE paypal_payments SET status = 'dibayar', capture_id = ?, pembeli_email = ?,
      sampai = ?, dibayar = CURRENT_TIMESTAMP WHERE id = ? AND status <> 'dibayar'`)
    .bind(ringkas.capture_id || null, ringkas.email || '', sampai, baris.id).run();
  return { ok: true, sudah: false, sampai, kode, bulan: bulanKode,
           durasi: bulanKode === 0 ? 'permanen' : `${bulanKode} bulan`,
           paket: baris.plan_nama || '', jumlah: `${baris.mata_uang || 'USD'} ${Number(baris.jumlah || 0).toFixed(2)}`,
           username: pengguna.username, email: pengguna.email || '', pengguna };
}

// ---- Kurs dolar AS → rupiah ----
// Harga di panel ditulis dalam rupiah, sedangkan PayPal tidak menerima rupiah.
// Kurs diambil dari layanan publik tanpa kunci API, lalu disimpan sementara di
// app_settings supaya tidak dipanggil ulang pada tiap permintaan halaman harga.
const KURS_SIMPAN_KEY = 'kurs_usd_idr_json';
const KURS_UMUR_MS = 6 * 60 * 60 * 1000; // 6 jam
const KURS_CADANGAN = 19000;             // hanya bila semua sumber gagal dan belum ada simpanan

// Padanan dolar untuk harga keanggotaan. Kegagalan mengambil kurs TIDAK boleh
// menggagalkan halaman profil — kalau gagal, halaman cukup menampilkan harga rupiah.
async function padananDolarHarga(env, rupiah) {
  try {
    const kurs = await kursUsdIdr(env);
    return hargaUsdPaket({ harga: rupiah }, kurs).usd;
  } catch {
    return 0;
  }
}

async function kursUsdIdr(env, { paksa = false } = {}) {
  const baris = await env.DB.prepare('SELECT setting_value FROM app_settings WHERE setting_key = ?')
    .bind(KURS_SIMPAN_KEY).first();
  let simpan = null;
  try { simpan = JSON.parse(baris?.setting_value || 'null'); } catch { simpan = null; }
  const umur = simpan && simpan.diperbarui ? Date.now() - new Date(simpan.diperbarui).getTime() : Infinity;
  if (!paksa && simpan && Number(simpan.kurs) > 0 && umur < KURS_UMUR_MS) {
    return { kurs: Number(simpan.kurs), sumber: String(simpan.sumber || 'simpanan'), diperbarui: String(simpan.diperbarui || ''), segar: false };
  }
  const sumber = [
    ['open.er-api.com', 'https://open.er-api.com/v6/latest/USD', d => Number(d?.rates?.IDR || 0)],
    ['coinbase.com', 'https://api.coinbase.com/v2/exchange-rates?currency=USD', d => Number(d?.data?.rates?.IDR || 0)]
  ];
  for (const [nama, alamat, ambil] of sumber) {
    try {
      const resp = await fetch(alamat, { headers: { accept: 'application/json' } });
      if (!resp.ok) continue;
      const nilai = ambil(await resp.json().catch(() => ({})));
      // Jaga-jaga terhadap jawaban aneh: kurs rupiah per dolar ada di kisaran ini.
      if (Number.isFinite(nilai) && nilai > 1000 && nilai < 100000) {
        const baru = { kurs: Math.round(nilai * 100) / 100, sumber: nama, diperbarui: new Date().toISOString() };
        await env.DB.prepare(`INSERT INTO app_settings (setting_key, setting_value, updated_at)
          VALUES (?, ?, CURRENT_TIMESTAMP)
          ON CONFLICT(setting_key) DO UPDATE SET setting_value = excluded.setting_value, updated_at = CURRENT_TIMESTAMP`)
          .bind(KURS_SIMPAN_KEY, JSON.stringify(baru)).run();
        return { ...baru, segar: true };
      }
    } catch { /* coba sumber berikutnya */ }
  }
  if (simpan && Number(simpan.kurs) > 0) {
    return { kurs: Number(simpan.kurs), sumber: `${simpan.sumber || ''} (nilai tersimpan)`, diperbarui: String(simpan.diperbarui || ''), segar: false };
  }
  return { kurs: KURS_CADANGAN, sumber: 'cadangan', diperbarui: '', segar: false };
}

// Harga paket dalam dolar. Isian manual di panel menang; bila dikosongkan,
// harganya dihitung dari harga rupiah dengan kurs terkini. Dibulatkan ke atas
// setengah dolar dengan nilai terkecil 1 dolar, supaya biaya tetap PayPal
// (sekitar $0,30) tidak memakan porsi besar dari transaksi kecil.
function hargaUsdPaket(paket, kurs) {
  const manual = Number(paket?.usd || 0);
  if (manual > 0) return { usd: Math.round(manual * 100) / 100, sumber: 'manual' };
  const rupiah = Number(paket?.harga || 0);
  if (!(rupiah > 0) || !(kurs > 0)) return { usd: 0, sumber: '' };
  const bulat = Math.max(1, Math.ceil((rupiah / kurs) * 2) / 2);
  return { usd: Math.round(bulat * 100) / 100, sumber: 'kurs' };
}

// Pengembalian dana: masa anggota yang berasal dari pembayaran itu dicabut,
// memakai pemotongan yang sama seperti penonaktifan kode akses — jadi masa
// aktif yang datang dari sumber lain tetap dihitung.
async function kembalikanPembayaranPaypal(env, captureId) {
  const baris = await env.DB.prepare('SELECT * FROM paypal_payments WHERE capture_id = ?').bind(captureId).first();
  if (!baris) return { ok: false, pesan: 'Pembayaran itu tidak tercatat.' };
  if (baris.status === 'dikembalikan') return { ok: true, sudah: true };
  const pengguna = await env.DB.prepare('SELECT id, username, email, member_until FROM users WHERE id = ?')
    .bind(baris.user_id).first();
  let sisa = null;
  if (pengguna) {
    sisa = potongMasaAnggota(pengguna.member_until, baris.bulan);
    await env.DB.prepare('UPDATE users SET member_until = ?, member_note = ? WHERE id = ?')
      .bind(sisa, text(`dana dikembalikan: ${baris.plan_nama || 'paypal'}`, 80), pengguna.id).run();
  }
  await env.DB.prepare(`UPDATE paypal_payments SET status = 'dikembalikan' WHERE id = ?`).bind(baris.id).run();
  return {
    ok: true, sudah: false, sisa, paket: baris.plan_nama || '',
    username: pengguna?.username || baris.username, email: pengguna?.email || '',
    jumlah: `${baris.mata_uang || 'USD'} ${Number(baris.jumlah || 0).toFixed(2)}`
  };
}

async function verifikasiWebhookPaypal(cfg, request, peristiwa) {
  const h = request.headers;
  if (!h.get('paypal-transmission-id') || !h.get('paypal-transmission-sig')) return false;
  const balasan = await paypalFetch(cfg, '/v1/notifications/verify-webhook-signature', {
    method: 'POST',
    body: JSON.stringify({
      auth_algo: h.get('paypal-auth-algo') || '',
      cert_url: h.get('paypal-cert-url') || '',
      transmission_id: h.get('paypal-transmission-id') || '',
      transmission_sig: h.get('paypal-transmission-sig') || '',
      transmission_time: h.get('paypal-transmission-time') || '',
      webhook_id: cfg.webhook_id,
      webhook_event: peristiwa
    })
  });
  return String(balasan?.verification_status || '').toUpperCase() === 'SUCCESS';
}

async function bacaPengaturanEmail(env) {
  const baris = await env.DB.prepare('SELECT setting_value FROM app_settings WHERE setting_key = ?')
    .bind('email_settings_json').first();
  let data = {};
  try { data = JSON.parse(baris?.setting_value || '{}') || {}; } catch { data = {}; }
  return {
    aktif: data.aktif === true,
    penyedia: PROVIDER_EMAIL[data.penyedia] ? data.penyedia : 'hostinger',
    kunci: String(data.kunci || ''),
    smtp_host: String(data.smtp_host || 'smtp.hostinger.com'),
    smtp_port: Math.max(1, Math.min(65535, Math.round(Number(data.smtp_port || 465)))),
    smtp_user: String(data.smtp_user || ''),
    smtp_pass: String(data.smtp_pass || ''),
    dari_nama: String(data.dari_nama || 'Animeku ID'),
    dari_email: String(data.dari_email || ''),
    balas_ke: String(data.balas_ke || ''),
    admin_email: String(data.admin_email || ''),
    notif_daftar: data.notif_daftar !== false,
    notif_anggota: data.notif_anggota !== false,
    notif_admin: data.notif_admin === true
  };
}

// Hostinger dikirim lewat perantara di VPS dan butuh email + sandi SMTP;
// penyedia lain dikirim langsung dan butuh kunci API. Dipakai bersama oleh
// kirimEmail dan kirimNotifikasi supaya syaratnya tidak berbeda.
function perlengkapanEmailAda(cfg) {
  return cfg.penyedia === 'hostinger'
    ? Boolean(cfg.smtp_user && cfg.smtp_pass)
    : Boolean(cfg.kunci);
}

// Kembalikan tepat satu hal yang masih kurang, atau '' bila sudah lengkap.
// Dulu pesannya menggabung semua kemungkinan, sehingga pengguna yang sudah
// mengisi kolom tetap disuruh mengisi kolom yang sama.
function kekuranganEmail(cfg) {
  if (!cfg.dari_email) return 'Alamat pengirim belum diisi.';
  if (cfg.penyedia === 'hostinger') {
    if (!cfg.smtp_user) return 'Email SMTP (kotak surat) belum diisi.';
    if (!cfg.smtp_pass) return 'Sandi SMTP belum diisi.';
  } else if (!cfg.kunci) {
    return 'Kunci API penyedia belum diisi.';
  }
  return '';
}

// `paksa` dipakai tombol "Kirim email uji" di panel: menguji harus bisa
// dilakukan SEBELUM mengaktifkan, karena justru itu cara memastikan
// pengaturannya benar.
async function kirimEmail(env, opsi, paksa = false) {
  const cfg = await bacaPengaturanEmail(env);
  const kurang = kekuranganEmail(cfg);
  if (kurang) return { ok: false, pesan: kurang };
  if (!cfg.aktif && !paksa) {
    return { ok: false, pesan: 'Pengiriman email belum diaktifkan. Nyalakan "Aktifkan pengiriman email" lalu simpan.' };
  }
  const p = PROVIDER_EMAIL[cfg.penyedia];
  const tujuan = (Array.isArray(opsi.to) ? opsi.to : [opsi.to]).filter(Boolean);
  if (!tujuan.length) return { ok: false, pesan: 'Tidak ada alamat tujuan.' };

  // ---- Hostinger: titip ke perantara di VPS ----
  if (cfg.penyedia === 'hostinger') {
    const relai = env.MAIL_RELAY_URL || 'https://drive.animekuid.com/_mail/kirim.php';
    const rahasia = env.MAIL_RELAY_SECRET || '';
    if (!rahasia) return { ok: false, pesan: 'Kunci perantara email belum dipasang di Worker.' };
    let terkirim = 0;
    for (const alamat of tujuan) {
      try {
        const r = await fetch(relai, {
          method: 'POST',
          headers: { 'content-type': 'application/json', 'x-relay-secret': rahasia },
          body: JSON.stringify({
            to: alamat, subject: opsi.subject, html: opsi.html || '', text: opsi.text || '',
            smtp: {
              host: cfg.smtp_host, port: cfg.smtp_port, user: cfg.smtp_user, pass: cfg.smtp_pass,
              from: cfg.dari_email, from_name: cfg.dari_nama
            }
          })
        });
        const jawab = await r.json().catch(() => ({}));
        if (!r.ok || jawab.success === false) {
          const rinci = Array.isArray(jawab.smtp) ? ' [' + jawab.smtp.join(' ') + ']' : '';
          return { ok: false, pesan: `Perantara menolak (${r.status}): ${String(jawab.error || '').slice(0, 180)}${rinci}` };
        }
        terkirim++;
      } catch (error) {
        return { ok: false, pesan: 'Gagal menghubungi perantara email: ' + (error && error.message) };
      }
    }
    return { ok: true, pesan: `Email dikirim lewat Hostinger (${terkirim} tujuan).` };
  }
  const pengirim = cfg.dari_nama ? `${cfg.dari_nama} <${cfg.dari_email}>` : cfg.dari_email;
  const init = { method: 'POST', headers: { 'content-type': 'application/json' }, body: '' };

  if (cfg.penyedia === 'resend') {
    init.headers.authorization = `Bearer ${cfg.kunci}`;
    init.body = JSON.stringify({ from: pengirim, to: tujuan, subject: opsi.subject, html: opsi.html,
      ...(cfg.balas_ke ? { reply_to: cfg.balas_ke } : {}) });
  } else if (cfg.penyedia === 'brevo') {
    init.headers['api-key'] = cfg.kunci;
    init.body = JSON.stringify({ sender: { name: cfg.dari_nama, email: cfg.dari_email },
      to: tujuan.map(e => ({ email: e })), subject: opsi.subject, htmlContent: opsi.html,
      ...(cfg.balas_ke ? { replyTo: { email: cfg.balas_ke } } : {}) });
  } else if (cfg.penyedia === 'mailjet') {
    const [kunci, rahasia] = cfg.kunci.split(':');
    init.headers.authorization = 'Basic ' + btoa(`${kunci}:${rahasia || ''}`);
    init.body = JSON.stringify({ Messages: [{ From: { Email: cfg.dari_email, Name: cfg.dari_nama },
      To: tujuan.map(e => ({ Email: e })), Subject: opsi.subject, HTMLPart: opsi.html }] });
  } else {
    init.body = JSON.stringify({ api_key: cfg.kunci, sender: pengirim, to: tujuan,
      subject: opsi.subject, html_body: opsi.html });
  }

  try {
    const r = await fetch(p.endpoint, init);
    const teks = await r.text();
    if (!r.ok) return { ok: false, pesan: `${p.nama} menolak (${r.status}): ${teks.slice(0, 220)}` };
    return { ok: true, pesan: `Email dikirim lewat ${p.nama}.` };
  } catch (error) {
    return { ok: false, pesan: `Gagal menghubungi ${p.nama}: ${error.message}` };
  }
}

// Pengingat masa anggota: dikirim sekali saat sisa masa aktif tinggal 7 hari
// atau kurang. Penanda member_reminder_at mencegahnya terkirim berulang tiap
// menit, dan dikosongkan lagi setiap kali masa aktif diperpanjang.
const BATAS_PENGINGAT_HARI = 7;

async function bacaPengaturanWhatsapp(env, hanyaPanel = false) {
  const baris = await env.DB.prepare('SELECT setting_value FROM app_settings WHERE setting_key = ?')
    .bind('whatsapp_settings_json').first();
  let data = {};
  try { data = JSON.parse(baris?.setting_value || '{}') || {}; } catch { data = {}; }
  const dariPanel = String(data.fonnte_key || '').trim();
  const dariSecret = hanyaPanel ? '' : String(env.FONNTE_API_KEY || '').trim();
  const fonnteKey = dariPanel || dariSecret;
  return {
    aktif: data.aktif === true,
    fonnte_key: fonnteKey,
    sumber_kunci: dariPanel ? 'panel' : (dariSecret ? 'secret' : ''),
    admin_nomor: normalisasiWhatsapp(data.admin_nomor || '') || '',
    notif_daftar: data.notif_daftar !== false,
    notif_anggota: data.notif_anggota !== false,
    notif_admin: data.notif_admin === true
  };
}

async function kirimWhatsapp(env, target, message, paksa = false) {
  const cfg = await bacaPengaturanWhatsapp(env);
  if (!cfg.fonnte_key) return { ok: false, pesan: 'Fonnte API Key belum diisi.' };
  if (!cfg.aktif && !paksa) return { ok: false, pesan: 'Pengiriman WhatsApp belum diaktifkan.' };
  const nomor = normalisasiWhatsapp(target);
  if (!nomor) return { ok: false, pesan: 'Nomor WhatsApp tujuan tidak sah.' };
  const teks = String(message || '').trim();
  if (!teks) return { ok: false, pesan: 'Pesan WhatsApp kosong.' };
  try {
    const resp = await fetch('https://api.fonnte.com/send', {
      method: 'POST',
      headers: {
        Authorization: cfg.fonnte_key,
        'content-type': 'application/x-www-form-urlencoded'
      },
      body: new URLSearchParams({ target: nomor, message: teks, countryCode: '62' })
    });
    const jawab = await resp.json().catch(() => ({}));
    if (!resp.ok || jawab.status === false) {
      return { ok: false, pesan: String(jawab.reason || jawab.detail || jawab.message || `Fonnte menolak (${resp.status})`) };
    }
    return { ok: true, pesan: 'Pesan WhatsApp terkirim via Fonnte.' };
  } catch (error) {
    return { ok: false, pesan: 'Gagal menghubungi Fonnte: ' + (error?.message || error) };
  }
}

async function kirimPengingatMasaAnggota(env) {
  const cfg = await bacaPengaturanEmail(env);
  const waCfg = await bacaPengaturanWhatsapp(env);
  const emailSiap = cfg.aktif && perlengkapanEmailAda(cfg) && cfg.notif_anggota;
  const waSiap = waCfg.aktif && Boolean(waCfg.fonnte_key) && waCfg.notif_anggota;
  if (!emailSiap && !waSiap) return;
  const sekarang = new Date().toISOString();
  const batas = new Date(Date.now() + BATAS_PENGINGAT_HARI * 86400000).toISOString();
  // Hanya paket berbayar yang diingatkan untuk memperpanjang. Paket 'Gratis 7
  // Hari' (member_days = 7) dan akun permanen sengaja dikecualikan: perpanjangan
  // 7 hari tidak boleh ditawarkan, dan akun permanen tak pernah berakhir.
  const baris = await env.DB.prepare(`SELECT id, username, email, whatsapp, member_until, member_plan, member_harga, member_months
      FROM users
      WHERE member_until IS NOT NULL AND member_until > ? AND member_until <= ?
        AND member_reminder_at IS NULL AND (email <> '' OR whatsapp <> '')
        AND member_days = 0 AND member_permanent = 0
      ORDER BY member_until ASC LIMIT 25`).bind(sekarang, batas).all();
  for (const u of (baris.results || [])) {
    const sisa = hariTersisa(u.member_until);
    const bulanPaket = Math.max(1, Number(u.member_months || 1));
    const paket = u.member_plan || (bulanPaket + ' Bulan');
    const harga = Number(u.member_harga || 0);
    if (emailSiap && u.email) {
      const hasil = await kirimEmail(env, {
        to: u.email,
        subject: `Masa aktif keanggotaanmu tinggal ${sisa} hari`,
        html: kerangkaEmail('Masa aktifmu hampir berakhir',
          `Halo <b>${escHtml(u.username)}</b>, masa aktif keanggotaanmu tinggal <b>${sisa} hari</b> lagi
           (berakhir ${escHtml(String(u.member_until).slice(0, 10))}).<br/><br/>
           Kamu bisa memperpanjang kapan saja dengan harga yang sama:
           <b>${escHtml(paket)}${harga > 0 ? ' — ' + escHtml(rupiah(harga)) : ''}</b>.
           Sisa masa aktifmu saat ini <b>tetap dihitung</b>, jadi perpanjangan tidak menghanguskan waktu yang tersisa.<br/><br/>
           <a href="https://animestream.animekuid.com/cara-jadi-member" style="color:#58a6ff">Lihat cara perpanjang</a>
           · <a href="https://animestream.animekuid.com/member" style="color:#58a6ff">Halaman akunmu</a>`,
          'Email pengingat otomatis dari situs Animeku ID. Tidak perlu dibalas.'),
      });
      // Ditandai sudah diingatkan walau pengirimannya gagal, supaya tidak dicoba
      // berulang setiap menit; kegagalannya tetap tercatat di log Worker.
      if (!hasil.ok) console.warn('[pengingat anggota email]', hasil.pesan);
    }
    if (waSiap && u.whatsapp) {
      const hasilWa = await kirimWhatsapp(env, u.whatsapp,
        `Halo *${u.username}*, masa aktif keanggotaan Animeku ID kamu tinggal *${sisa} hari* (berakhir ${String(u.member_until).slice(0, 10)}).\n\nPerpanjang kapan saja dengan harga yang sama: *${paket}${harga > 0 ? ' - ' + rupiah(harga) : ''}*.\nhttps://animestream.animekuid.com/cara-jadi-member`);
      if (!hasilWa.ok) console.warn('[pengingat anggota wa]', hasilWa.pesan);
    }
    await env.DB.prepare('UPDATE users SET member_reminder_at = CURRENT_TIMESTAMP WHERE id = ?').bind(u.id).run();
  }
}

function kerangkaEmail(judul, isi, kaki) {
  return `<div style="font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;background:#0b0e14;padding:24px">
  <div style="max-width:520px;margin:0 auto;background:#141922;border:1px solid #232a36;border-radius:14px;padding:24px;color:#e6e9ef">
    <div style="font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#58a6ff">ANIMEKU ID</div>
    <h2 style="margin:8px 0 12px;font-size:20px;color:#e6e9ef">${judul}</h2>
    <div style="font-size:14px;line-height:1.65;color:#c9d2e0">${isi}</div>
    <p style="margin-top:22px;font-size:12px;line-height:1.6;color:#7d889a">${kaki || 'Email otomatis dari situs Animeku ID. Tidak perlu dibalas.'}</p>
  </div></div>`;
}

// Kirim notifikasi yang relevan. Selalu dibungkus try/catch oleh pemanggil,
// supaya kegagalan email tidak pernah menggagalkan pendaftaran atau penukaran kode.
async function kirimTelegramAdmin(env, teks) {
  const t = await bacaPengaturanTrakteer(env);
  if (!t.telegram_aktif || !t.telegram_bot_token || !t.telegram_chat_id) return;
  try {
    const resp = await fetch(`https://api.telegram.org/bot${t.telegram_bot_token}/sendMessage`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ chat_id: t.telegram_chat_id, text: teks, parse_mode: 'HTML', disable_web_page_preview: true })
    });
    return resp.ok;
  } catch { return false; }
}

async function kirimNotifikasi(env, jenis, data) {
  const cfg = await bacaPengaturanEmail(env);
  const waCfg = await bacaPengaturanWhatsapp(env);
  const emailSiap = cfg.aktif && perlengkapanEmailAda(cfg);
  const waSiap = waCfg.aktif && Boolean(waCfg.fonnte_key);
  if (!emailSiap && !waSiap) return;
  const alamatSitus = 'https://animestream.animekuid.com';

  let waTarget = normalisasiWhatsapp(data.whatsapp || '') || '';
  if (!waTarget && waSiap && data.username) {
    const u = await env.DB.prepare('SELECT whatsapp FROM users WHERE username = ? COLLATE NOCASE').bind(data.username).first();
    waTarget = normalisasiWhatsapp(u?.whatsapp || '') || '';
  }

  if (jenis === 'daftar') {
    if (emailSiap && cfg.notif_daftar && data.email) {
      await kirimEmail(env, { to: data.email, subject: 'Akun Animeku ID kamu sudah dibuat',
        html: kerangkaEmail(`Selamat datang, ${escHtml(data.username)}!`,
          `Akunmu sudah aktif dengan nama pengguna <b>${escHtml(data.username)}</b>.<br/><br/>
           Pakai kode akses dari pembelian untuk membuka mode <b>bebas iklan</b>: masukkan kodenya di
           <a href="${alamatSitus}/member" style="color:#58a6ff">${alamatSitus}/member</a> saat kamu sudah masuk.`) });
    }
    if (waSiap && waCfg.notif_daftar && waTarget) {
      await kirimWhatsapp(env, waTarget,
        `Selamat datang, *${data.username}*! Akun Animeku ID kamu sudah aktif.\nMasukkan kode akses di ${alamatSitus}/member untuk mode bebas iklan.`);
    }
  }

  if (jenis === 'anggota') {
    if (emailSiap && data.email) {
      if (cfg.notif_anggota) {
        await kirimEmail(env, { to: data.email, subject: 'Kamu sekarang anggota — bebas iklan',
          html: kerangkaEmail('Status anggota aktif',
            `Terima kasih! Akun <b>${escHtml(data.username)}</b> kini anggota sampai
             <b>${escHtml(String(data.sampai || '').slice(0, 10))}</b>.<br/><br/>
             Selama kamu masuk, iklan tidak ditampilkan. Kalau status tidak berubah, muat ulang halaman.`) });
      }
      if (cfg.notif_admin && cfg.admin_email) {
        await kirimEmail(env, { to: cfg.admin_email, subject: 'Anggota baru di Animeku ID',
          html: kerangkaEmail('Ada anggota baru',
            `Akun <b>${escHtml(data.username)}</b> (${escHtml(data.email)}) baru saja menjadi anggota
             sampai ${escHtml(String(data.sampai || '').slice(0, 10))}. Kode yang dipakai: ${escHtml(data.label || 'tanpa keterangan')}.`,
            'Pemberitahuan untuk pengelola situs.') });
      }
    }
    if (waSiap) {
      if (waCfg.notif_anggota && waTarget) {
        await kirimWhatsapp(env, waTarget,
          `Status anggota aktif! Akun *${data.username}* kini bebas iklan sampai *${String(data.sampai || '').slice(0, 10)}*.`);
      }
      if (waCfg.notif_admin && waCfg.admin_nomor) {
        await kirimWhatsapp(env, waCfg.admin_nomor,
          `Anggota baru: *${data.username}* (${data.email || '-'}) aktif sampai ${String(data.sampai || '').slice(0, 10)}. Kode: ${data.label || 'tanpa keterangan'}.`);
      }
    }
  }

  // Kirim kode akses ke alamat pembeli. Dipakai saat pengelola membuat kode di
  // panel dan saat pembayaran PayPal berhasil — pada kasus kedua kode itu
  // berguna untuk memakai keanggotaan di perangkat lain tanpa masuk akun.
  if (jenis === 'kode' && Array.isArray(data.codes) && data.codes.length) {
    if (waSiap && waCfg.notif_anggota && waTarget) {
      await kirimWhatsapp(env, waTarget,
        `Kode akses Animeku ID (${data.durasi || ((data.bulan || 1) + ' bulan')}):\n${data.codes.join('\n')}\n\nMasukkan di ${alamatSitus}/member saat sudah masuk akun.`);
    }
    if (emailSiap && data.email) {
      const daftarKode = data.codes.map(k => `<b style="font-size:16px;letter-spacing:.06em">${escHtml(k)}</b>`).join('<br/>');
      return kirimEmail(env, {
        to: data.email,
        subject: data.codes.length > 1 ? `${data.codes.length} kode akses keanggotaan Animeku ID` : 'Kode akses keanggotaan Animeku ID',
        html: kerangkaEmail('Kode aksesmu',
          `${data.catatan ? escHtml(data.catatan) + '<br/><br/>' : ''}
           Kode akses (berlaku <b>${escHtml(String(data.durasi || ((data.bulan || 1) + ' bulan')))}</b> sejak ditukar, satu kali pakai):<br/><br/>
           ${daftarKode}<br/><br/>
           Cara pakai: masuk ke akunmu di
           <a href="${alamatSitus}/member" style="color:#58a6ff">${alamatSitus}/member</a>,
           lalu masukkan kodenya pada bagian kode akses. Status bebas iklan langsung aktif.<br/><br/>
           Simpan email ini — kode hanya bisa dipakai sekali.`)
      });
    }
  }

  // Keanggotaan dibatalkan atau dikembalikan oleh pengelola.
  if (jenis === 'anggota-batal' || jenis === 'anggota-refund') {
    const refund = jenis === 'anggota-refund';
    if (emailSiap && data.email && cfg.notif_anggota) {
      await kirimEmail(env, {
        to: data.email,
        subject: refund ? 'Pembayaranmu dikembalikan — keanggotaan dicabut' : 'Keanggotaanmu dibatalkan',
        html: kerangkaEmail(refund ? 'Pembayaran dikembalikan' : 'Keanggotaan dibatalkan',
          refund
            ? `Pembayaran sebesar <b>${escHtml(data.jumlah || '-')}</b> untuk paket <b>${escHtml(data.paket || '-')}</b> sudah dikembalikan.
               Masa keanggotaan yang berasal dari pembayaran itu ikut dicabut dari akun <b>${escHtml(data.username)}</b>.
               ${data.sisa ? 'Masa aktif yang masih tersisa dari sumber lain tetap berlaku.' : 'Akunmu kembali menjadi pengunjung biasa.'}`
            : `Paket pada akun <b>${escHtml(data.username)}</b> dibatalkan oleh pengelola.
               ${data.catatan ? 'Alasan: ' + escHtml(data.catatan) + '.' : ''}
               Iklan akan tampil lagi untuk akunmu.`,
          'Pemberitahuan dari Animeku ID.')
      });
    }
    if (waSiap && waCfg.notif_anggota && waTarget) {
      await kirimWhatsapp(env, waTarget, refund
        ? `Pembayaran ${data.jumlah || '-'} (${data.paket || '-'}) telah dikembalikan dan masa keanggotaan terkait pada akun *${data.username}* dicabut.`
        : `Paket keanggotaan akun *${data.username}* dibatalkan oleh pengelola.${data.catatan ? ' Alasan: ' + data.catatan + '.' : ''}`);
    }
  }

  if (jenis === 'trakteer-admin') {
    const sukses = data.status === 'dibayar';
    if (emailSiap && cfg.notif_admin && cfg.admin_email) {
      await kirimEmail(env, {
        to: cfg.admin_email,
        subject: sukses ? 'Trakteer BERHASIL: ' + (data.username || data.supporter || '') : 'Trakteer PERLU TINJAU',
        html: kerangkaEmail(sukses ? 'Transaksi Trakteer berhasil' : 'Transaksi Trakteer perlu ditinjau',
          `Status: <b>${escHtml(data.status || '-')}</b><br/>
           Supporter: <b>${escHtml(data.supporter || '-')}</b><br/>
           Akun: <b>${escHtml(data.username || '-')}</b><br/>
           Nominal: <b>Rp${Number(data.jumlah || 0).toLocaleString('id-ID')}</b> (${Number(data.quantity || 0)} unit)<br/>
           Paket: <b>${escHtml(data.paket || '-')}</b><br/>
           Order: ${escHtml(data.order || '-')}<br/>
           ${data.pesan ? 'Catatan: ' + escHtml(data.pesan) : ''}`,
          'Pemberitahuan transaksi Trakteer untuk pengelola situs.')
      });
    }
    if (waSiap && waCfg.notif_admin && waCfg.admin_nomor) {
      await kirimWhatsapp(env, waCfg.admin_nomor,
        `Trakteer ${sukses ? 'BERHASIL' : 'PERLU TINJAU'}: *${data.username || data.supporter || '-'}* · Rp${Number(data.jumlah || 0).toLocaleString('id-ID')} · ${data.paket || '-'}`);
    }
  }

  if (jenis === 'anggota-perangkat') {
    if (emailSiap && cfg.notif_admin && cfg.admin_email) {
      await kirimEmail(env, { to: cfg.admin_email, subject: 'Kode akses dipakai di perangkat',
        html: kerangkaEmail('Kode akses dipakai',
          `Sebuah kode akses dipakai tanpa akun (menempel di perangkat), berlaku sampai
           ${escHtml(String(data.sampai || '').slice(0, 10))}. Keterangan: ${escHtml(data.label || 'tanpa keterangan')}.`,
          'Pemberitahuan untuk pengelola situs.') });
    }
    if (waSiap && waCfg.notif_admin && waCfg.admin_nomor) {
      await kirimWhatsapp(env, waCfg.admin_nomor,
        `Kode akses dipakai di perangkat hingga ${String(data.sampai || '').slice(0, 10)}. Ket: ${data.label || 'tanpa keterangan'}.`);
    }
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.hostname.toLowerCase() === 'drive.animekuid.com') {
      return handleDriveEdge(request, env, ctx, url);
    }
    if (url.pathname.startsWith('/api/')) return handleApi(request, env, ctx);
    // Berkas Media Library. Satu berkas tidak pernah berubah isinya, jadi aman
    // di-cache lama sekali; nama berkasnya memuat sidik jari isinya.
    if (url.pathname.startsWith('/media/')) return serveMedia(request, env, url);
    // Permanent redirect from the old opaque /watch/{r2-id} URL to the
    // readable, canonical /episode/{series-season-episode} permalink.
    if (request.method === 'GET' && url.pathname.startsWith('/watch/')) {
      const legacyId = decodeURIComponent(url.pathname.slice('/watch/'.length));
      try {
        const row = await env.DB.prepare(`SELECT anime_slug, season_label, episode_number, episode_label, title
          FROM episodes WHERE r2_id = ?`).bind(legacyId).first();
        if (row) {
          const canonicalPath = `/episode/${encodeURIComponent(episodeSlugFromParts(row.anime_slug, row.season_label, row.episode_number, row.episode_label, row.title))}`;
          return Response.redirect(new URL(canonicalPath, url.origin).toString(), 301);
        }
      } catch (_) {
        // If the database is temporarily unavailable, let the SPA legacy
        // route try its API fallback instead of failing the page request.
      }
    }
    if ((request.method === 'GET' || request.method === 'HEAD')) {
      const sitemapRoutes = {
        '/sitemap.xml': 'index',
        '/sitemap_index.xml': 'index',
        '/page-sitemap.xml': 'pages',
        '/anime-sitemap.xml': 'anime',
        '/episode-sitemap.xml': 'episodes',
        '/batch-sitemap.xml': 'batches',
        '/sitemap.xsl': 'xsl'
      };
      const smKind = sitemapRoutes[url.pathname];
      if (smKind) return buildSitemap(request, env, smKind);
      if (url.pathname === '/robots.txt') return buildRobots(request, env);
    }
    // Halaman memilih bahasa: Bahasa Indonesia (bawaan) atau Inggris bila pengunjung
    // memilihnya di menu Translate. Berkas Inggris bernama sama dengan akhiran .en.html.
    // Bahasa bawaan situs: Inggris (.en.html). Berkas Indonesia dipakai hanya bila
    // pengunjung memilih "Bahasa Indonesia" di menu Translate.
    const pilihIndonesia = /(?:^|;\s*)animeku_bahasa=id\b/.test(request.headers.get('Cookie') || '');
    const sajikanHalaman = async (berkas) => {
      const kirim = async (jalur) => {
        const balasan = await env.ASSETS.fetch(new Request(new URL(jalur, url.origin), request));
        if (!balasan.ok) return balasan;
        const kepala = new Headers(balasan.headers);
        kepala.delete('content-encoding');
        kepala.delete('content-length');
        kepala.delete('etag');
        kepala.set('Vary', 'Cookie');
        kepala.set('Cache-Control', 'private, max-age=0, must-revalidate');
        return new Response(balasan.body, { status: balasan.status, statusText: balasan.statusText, headers: kepala });
      };
      if (pilihIndonesia) {
        const indonesia = await kirim(berkas);
        if (indonesia.ok) return indonesia;
      }
      const inggris = await kirim(berkas.replace(/\.html$/, '.en.html'));
      if (inggris.ok) return inggris;
      return kirim(berkas);
    };

    // Halaman informasi & dokumen legal (dipakai juga saat verifikasi pembayaran).
    const HALAMAN_INFO = {
      '/cara-jadi-member': '/cara-jadi-member.html',
      '/faq': '/faq.html',
      '/syarat-ketentuan': '/syarat-ketentuan.html',
      '/kebijakan-refund': '/kebijakan-refund.html',
      '/kebijakan-privasi': '/kebijakan-privasi.html'
    };
    const jalurBersih = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, '') : url.pathname;
    const berkasInfo = HALAMAN_INFO[jalurBersih];
    if (berkasInfo && request.method === 'GET') {
      return sajikanHalaman(berkasInfo);
    }
    // Halaman publik untuk memasukkan kode akses anggota.
    if ((url.pathname === '/member' || url.pathname === '/member/') && request.method === 'GET') {
      return sajikanHalaman('/member.html');
    }
    // Halaman profil publik per nama pengguna: /user/<username>
    if (url.pathname.startsWith('/user/') && request.method === 'GET') {
      return sajikanHalaman('/user.html');
    }

    const adminRoutes = {
      '/admin': '/admin/dashboard.html',
      '/admin/': '/admin/dashboard.html',
      '/admin.html': '/admin/dashboard.html',
      '/admin/login': '/admin/login.html',
      '/admin/dashboard': '/admin/dashboard.html',
      '/admin/sync': '/admin/sync.html',
      '/admin/background': '/admin/background.html',
      '/admin/series': '/admin/series.html',
      '/admin/metadata': '/admin/metadata.html',
      '/admin/media': '/admin/media.html',
      '/admin/slider': '/admin/slider.html',
      '/admin/ads': '/admin/ads.html',
      '/admin/postingan': '/admin/postingan.html',
      '/admin/users': '/admin/users.html',
      '/admin/settings': '/admin/settings.html',
      '/admin/logs': '/admin/logs.html'
    };
    const adminAsset = adminRoutes[url.pathname];
    if (adminAsset) {
      const assetUrl = new URL(adminAsset, url.origin);
      return env.ASSETS.fetch(new Request(assetUrl, request));
    }

    const publicResponse = await env.ASSETS.fetch(request);
    return injectPublicSeo(publicResponse, request, env);
  },

  async scheduled(controller, env) {
    // Cron runs every minute for the durable D1-backed job queue. Automatic library
    // synchronization is still created only once every ten minutes (UTC).
    // Poster yang masih menaut ke sumber luar disalin sedikit demi sedikit agar
    // tidak menyerobot batas eksekusi Worker.
    await capturePendingPosters(env, 5).catch(error => console.error('[poster]', error?.message ?? error));
    // Pengingat masa aktif anggota; aman dipanggil tiap menit karena yang sudah
    // diingatkan ditandai di database.
    await kirimPengingatMasaAnggota(env).catch(error => console.error('[pengingat]', error?.message ?? error));
    // Sekali jalan: gambar lama dipindah ke folder media library milik aplikasi drive.
    await pindahkanMediaLama(env).catch(error => console.error('[media pindah]', error?.message ?? error));
    // Setelah rahasianya ada: alamat gambar lama dialihkan ke domain drive.
    await alihkanTautanMedia(env).catch(error => console.error('[media tautan]', error?.message ?? error));
    // Riwayat pekerjaan background dibersihkan sekali per 24 jam.
    await cleanupBackgroundHistory(env).catch(error => console.error('[bersih latar]', error?.message ?? error));
    await processBackgroundSyncQueue(env, controller?.scheduledTime || Date.now());
  }
};
