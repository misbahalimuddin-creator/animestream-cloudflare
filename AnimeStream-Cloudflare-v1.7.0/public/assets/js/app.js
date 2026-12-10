(() => {
  const FALLBACK_POSTER = '/assets/images/no-poster.png';
  const main = document.getElementById('main-content');
  const sidebar = document.getElementById('sidebar');
  const toast = document.getElementById('toast');
  let homeCache = null;
  let sidebarLoaded = false;
  let toastTimer = null;

  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const urlSafe = value => {
    if (value === null || value === undefined || String(value).trim() === '') return '';
    try { const url = new URL(String(value), location.origin); return url.protocol === 'https:' || url.origin === location.origin ? url.href : ''; }
    catch { return ''; }
  };
  const imageProxy = value => {
    const safe = urlSafe(value);
    if (!safe) return '';
    try {
      const host = new URL(safe).hostname.toLowerCase();
      if (host === 'cdn.myanimelist.net' || /^s[1-4]\.anilist\.co$/.test(host) || host === 'media.kitsu.io' || host === 'image.tmdb.org' || host === 'cdn.animenewsnetwork.com') return `/api/image?url=${encodeURIComponent(safe)}`;
    } catch { /* use the direct URL if it is valid but not proxy-supported */ }
    return '';
  };
  const poster = value => {
    const safe = urlSafe(value);
    return imageProxy(safe) || safe || FALLBACK_POSTER;
  };
  const imageTag = (value, alt, className = '') => {
    const safe = urlSafe(value);
    const proxy = imageProxy(safe);
    const source = proxy || safe || FALLBACK_POSTER;
    const fallback = safe && proxy ? safe : FALLBACK_POSTER;
    return `<img class="${esc(className)}" src="${esc(source)}" data-fallback-src="${esc(fallback)}" alt="${esc(alt)}" loading="lazy" referrerpolicy="no-referrer" onerror="if(this.dataset.fallbackSrc&&this.src!==this.dataset.fallbackSrc){this.src=this.dataset.fallbackSrc;this.dataset.fallbackSrc='';}else{this.onerror=null;this.src='${FALLBACK_POSTER}'}">`;
  };
  function applyBranding(data) {
    const name = String(data.site_name || 'AnimeStream');
    const logoText = String(data.site_logo_text || name || 'AnimeStream');
    const logoUrl = urlSafe(data.site_logo_url || '');
    const words = logoText.trim().split(/\s+/).filter(Boolean);
    const textLogo = logoText.toUpperCase() === 'ANIMESTREAM'
      ? '<span>ANIME</span><b>STREAM</b>'
      : (words.length > 1 ? `<span>${esc(words.slice(0, -1).join(' '))}</span><b>${esc(words[words.length - 1])}</b>` : `<span>${esc(logoText)}</span>`);
    const html = logoUrl
      ? `<img src="${esc(logoUrl)}" alt="${esc(logoText)}" loading="eager" referrerpolicy="no-referrer">`
      : textLogo;
    const brand = document.querySelector('.brand');
    const footerBrand = document.querySelector('.footer-brand');
    if (brand) brand.innerHTML = html;
    if (footerBrand) footerBrand.innerHTML = html;
    if (brand) brand.setAttribute('aria-label', `${logoText} Home`);
    document.title = `${name} - Anime Streaming`;
  }
  const api = async (path, options = {}) => {
    const response = await fetch(path, { cache: 'no-store', ...options, headers: { ...(options.headers || {}), ...(options.body ? {'content-type':'application/json'} : {}) } });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.success === false) throw new Error(data.error || `Permintaan gagal (${response.status})`);
    return data;
  };
  const toastMessage = message => {
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
  };
  const showLoading = () => { main.innerHTML = '<div class="loading-panel"><span class="spinner"></span> Memuat data...</div>'; };
  const pageTitle = (title, subtitle = '') => `<div class="page-title"><h1>${esc(title)}</h1>${subtitle ? `<p>${esc(subtitle)}</p>` : ''}</div>`;
  const section = (title, content, color = 'blue', link = '') => `<section class="section-box"><div class="section-heading ${color}"><span>${esc(title)}</span>${link ? `<a href="${esc(link)}" data-link>Lihat Semua</a>` : ''}</div><div class="section-body">${content}</div></section>`;
  const getBookmarks = () => {
    try { const value = JSON.parse(localStorage.getItem('animestream-bookmarks') || '[]'); return Array.isArray(value) ? value : []; }
    catch { return []; }
  };
  const saveBookmarks = items => localStorage.setItem('animestream-bookmarks', JSON.stringify([...new Set(items)]));
  const isBookmarked = slug => getBookmarks().includes(slug);
  const bookmarkButton = slug => `<button class="primary-button" type="button" data-bookmark="${esc(slug)}">${isBookmarked(slug) ? '★ Tersimpan' : '☆ Bookmark'}</button>`;
  const formatScore = score => score && Number(score) > 0 ? Number(score).toFixed(1) : 'N/A';

  function card(item, mode = 'anime') {
    const isEpisode = mode === 'episode';
    const target = isEpisode ? `/watch/${encodeURIComponent(item.id)}` : `/anime/${encodeURIComponent(item.slug)}`;
    const name = isEpisode ? item.anime_title : item.title;
    const tag = isEpisode ? 'EP' : (item.media_type === 'movie' ? 'MOVIE' : 'TV');
    const subtitle = isEpisode ? (item.label || item.title || 'Episode') : (item.score ? `★ ${formatScore(item.score)}` : (item.status || 'Anime'));
    return `<article class="anime-card"><a href="${target}" data-link aria-label="${esc(name)}"><div class="poster-wrap">${imageTag(item.poster_url, name)}<span class="poster-tag">${tag}</span><span class="poster-episode">${esc(subtitle)}</span></div></a><div class="anime-card-title"><a href="${target}" data-link>${esc(name)}</a></div></article>`;
  }

  function cards(items, mode = 'anime') {
    if (!items?.length) return '<div class="empty-state"><strong>Belum ada data anime.</strong>Jalankan sinkronisasi R2 melalui halaman admin untuk mengisi database.</div>';
    return `<div class="card-grid">${items.map(item => card(item, mode)).join('')}</div>`;
  }

  function renderPopular(items) {
    const box = document.getElementById('popular-list');
    if (!box) return;
    if (!items?.length) { box.innerHTML = '<div class="side-loading">Belum ada anime di database.</div>'; return; }
    box.innerHTML = items.slice(0, 5).map((item, index) => `<a class="popular-item" href="/anime/${encodeURIComponent(item.slug)}" data-link><span class="popular-rank">${index + 1}</span>${imageTag(item.poster_url, item.title)}<span><strong>${esc(item.title)}</strong><small>${item.genres?.length ? esc(item.genres.slice(0, 3).join(', ')) : esc(item.status || 'Series')}<br>${item.episode_count || 0} episode</small></span></a>`).join('');
  }

  function renderGenres(genres) {
    const select = document.getElementById('filter-genre');
    const cloud = document.getElementById('genre-cloud');
    if (select) select.innerHTML = '<option value="">Genre: All</option>' + (genres || []).map(g => `<option value="${esc(g)}">${esc(g)}</option>`).join('');
    if (cloud) cloud.innerHTML = genres?.length ? genres.slice(0, 24).map(g => `<a href="/?genre=${encodeURIComponent(g)}" data-genre="${esc(g)}">${esc(g)}</a>`).join('') : '<span class="muted">Metadata genre akan muncul setelah sinkronisasi.</span>';
  }

  function renderHome(data) {
    homeCache = data;
    sidebarLoaded = true;
    applyBranding(data);
    renderPopular(data.hot || []);
    renderGenres(data.genres || []);
    const featured = (data.hot || [])[0] || (data.movies || [])[0];
    let featureHtml = '';
    if (featured) {
      const backdrop = featured.cover_url || featured.poster_url || '';
      featureHtml = `<section class="featured-wrap"><div class="featured-main" style="background-image:url('${poster(backdrop)}')"><div class="featured-inner"><div class="featured-copy"><span class="featured-score">${esc(formatScore(featured.score))}</span><h1>${esc(featured.title)}</h1><div class="featured-meta">${esc(featured.year || 'Anime')} · ${esc(featured.status || 'Series')}</div><p>${esc(featured.synopsis || 'Informasi anime akan dilengkapi otomatis dari sumber metadata.')}</p><a class="featured-link" href="/anime/${encodeURIComponent(featured.slug)}" data-link>Lihat Detail</a></div>${imageTag(featured.poster_url, featured.title, "featured-poster")}</div></div><a class="featured-side" href="/anime/${encodeURIComponent(featured.slug)}" data-link>${imageTag(featured.cover_url || featured.poster_url, featured.title)}<div>AnimeStream Trending This Week<br>${esc(featured.title)}</div></a></section>`;
    } else {
      featureHtml = `<div class="empty-state"><strong>Database AnimeStream masih kosong.</strong>Hubungkan API WordPress Sync R2 Cloud Drive dan jalankan sinkronisasi pertama melalui <a href="/admin" target="_blank" rel="noopener">Admin Dashboard</a>.</div>`;
    }
    const hotHtml = cards((data.hot || []).slice(0, 5), 'anime');
    const latestHtml = cards(data.latest || [], 'episode');
    const movieHtml = cards((data.movies || []).slice(0, 5), 'anime');
    main.innerHTML = featureHtml + section('Hot Series Update', hotHtml, 'purple', '/anime') + section('Latest Release', latestHtml, 'blue', '/anime') + (data.movies?.length ? section('Latest Movies', movieHtml, 'blue', '/movies') : '');
    markNav('/');
  }

  async function loadSidebarData() {
    if (sidebarLoaded) return;
    try {
      const data = await api('/api/home');
      homeCache = data;
      applyBranding(data);
      renderPopular(data.hot || []);
      renderGenres(data.genres || []);
      sidebarLoaded = true;
    } catch { /* the main page displays the API/database error */ }
  }

  function renderAnimeList(data, title, subtitle = '') {
    main.innerHTML = pageTitle(title, `${data.total || 0} judul ditemukan. ${subtitle}`) + `<div class="section-box"><div class="section-body">${cards(data.items || [], 'anime')}</div></div>`;
  }

  function renderDetail(data) {
    const anime = data.anime;
    const episodes = Array.isArray(data.episodes) ? data.episodes : [];
    const seasons = Array.isArray(data.seasons) && data.seasons.length ? [...data.seasons] : [...new Set(episodes.map(ep => ep.season_label || 'Season 1'))];
    const seasonSort = value => { const match = String(value).match(/Season\s*(\d+)(?:\s+Part\s*(\d+))?/i); return match ? Number(match[1]) * 100 + Number(match[2] || 0) : 100; };
    seasons.sort((a, b) => seasonSort(b) - seasonSort(a) || String(b).localeCompare(String(a)));
    const firstSeason = seasons[0] || 'Season 1';
    const trailer = urlSafe(anime.trailer_url);
    const seasonTabs = seasons.map((season, index) => `<button class="season-tab ${season === firstSeason ? 'active' : ''}" type="button" data-season-tab="${esc(season)}">${esc(season)}</button>`).join('');
    const seasonPanels = seasons.map(season => {
      const items = episodes.filter(ep => (ep.season_label || 'Season 1') === season).sort((x, y) => Number(y.number || 0) - Number(x.number || 0));
      const list = items.length ? `<div class="series-episode-table"><div class="series-episode-head"><span>Episode</span><span>Judul Episode</span><span>Status</span></div><ul class="episode-list">${items.map(ep => `<li><a href="/watch/${encodeURIComponent(ep.id)}" data-link><span class="episode-num">${esc(ep.label || `Episode ${ep.number}`)}</span><span class="episode-name">${esc(anime.title)} ${esc(ep.label || '')}</span><span class="episode-date">Tersedia · Nonton ›</span></a></li>`).join('')}</ul></div>` : '<div class="empty-state">Belum ada episode di season ini.</div>';
      return `<section class="season-panel ${season === firstSeason ? 'active' : ''}" data-season-panel="${esc(season)}"><div class="season-panel-heading"><strong>${esc(season)}</strong><span>${items.length} episode</span></div>${list}</section>`;
    }).join('');
    const backdrop = anime.cover_url || anime.poster_url || '';
    const imageSource = anime.metadata_source ? `<span class="meta-source">Sumber metadata: ${esc(anime.metadata_source)}</span>` : '';
    main.innerHTML = `<div class="anime-detail wp-series-detail">
      <section class="detail-banner" style="background-image:url('${poster(backdrop)}')">
        <div class="detail-info">
          ${imageTag(anime.poster_url, anime.title, "detail-poster")}
          <div class="detail-text">
            <div class="series-kicker">ANIME SERIES</div>
            <h1>${esc(anime.title)}</h1>
            <div class="alt-title">${anime.year ? esc(anime.year) : 'Anime'}${anime.season ? ` · ${esc(anime.season)}` : ''}</div>
            <div class="detail-score">★ ${esc(formatScore(anime.score))}</div>
            <div class="detail-meta"><span>Status: ${esc(anime.status || 'Belum diketahui')}</span><span>Type: ${esc(anime.media_type === 'movie' ? 'Movie' : 'TV')}</span><span>Total Episode: ${episodes.length}</span>${imageSource}</div>
            <div class="series-source-links">${anime.mal_id ? `<a href="https://myanimelist.net/anime/${encodeURIComponent(anime.mal_id)}" target="_blank" rel="noopener noreferrer">MAL</a>` : ''}${anime.anilist_id ? `<a href="https://anilist.co/anime/${encodeURIComponent(anime.anilist_id)}" target="_blank" rel="noopener noreferrer">AniList</a>` : ''}${anime.ann_id ? `<a href="https://www.animenewsnetwork.com/encyclopedia/anime.php?id=${encodeURIComponent(anime.ann_id)}" target="_blank" rel="noopener noreferrer">Full details at Anime News Network →</a>` : ''}</div>
            <p class="synopsis">${esc(anime.synopsis || 'Sinopsis belum ditemukan. Kamu dapat mencoba pencarian ulang dari Admin Dashboard.')}</p>
            <div class="genre-pills">${(anime.genres || []).map(g => `<span>${esc(g)}</span>`).join('')}</div>
            <div class="series-action-row">${bookmarkButton(anime.slug)}${trailer ? `<a class="primary-button trailer-button" href="${esc(trailer)}" target="_blank" rel="noopener noreferrer">▶ Lihat Trailer</a>` : ''}</div>
          </div>
        </div>
      </section>
      <section class="series-info-strip"><span><b>Series</b> ${esc(anime.title)}</span><span><b>Jumlah season</b> ${seasons.length}</span><span><b>Jumlah episode</b> ${episodes.length}</span><span><b>Metadata</b> ${esc(anime.metadata_status || 'pending')}</span></section>
    </div>
    <section class="section-box series-episodes-box"><div class="section-heading blue"><span>Daftar Episode ${esc(anime.title)}</span><span class="series-episode-total">${episodes.length} Episode</span></div>
      <div class="season-tabs" role="tablist" aria-label="Pilih season">${seasonTabs}</div>
      <div class="season-panels">${seasonPanels || '<div class="empty-state">Episode belum tersedia.</div>'}</div>
    </section>`;
    markNav('/anime');
  }

  function renderWatch(data) {
    const ep = data.episode;
    const qualityHtml = (ep.qualities || []).map(q => `<a href="${esc(urlSafe(q.url))}" target="_blank" rel="noopener noreferrer">${esc(q.label)} Download</a>`).join('');
    main.innerHTML = `<div class="page-title"><h1>${esc(ep.anime_title)}</h1><p>${esc(ep.season_label || 'Season 1')} · ${esc(ep.label || ep.title)}</p></div><section class="watch-shell"><div class="watch-head"><h1>${esc(ep.anime_title)} · ${esc(ep.season_label || 'Season 1')} · ${esc(ep.label || ep.title)}</h1><a href="/anime/${encodeURIComponent(ep.anime_slug)}" data-link style="color:#9fc9ff;font-size:12px">Daftar Episode</a></div><div class="player-frame"><iframe src="${esc(urlSafe(ep.embed_url))}" title="${esc(ep.anime_title)}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen loading="lazy" referrerpolicy="origin"></iframe></div><div class="watch-controls"><span class="quality-label">Download:</span>${ep.download_url ? `<a href="${esc(urlSafe(ep.download_url))}" target="_blank" rel="noopener noreferrer">Download Original</a>` : ''}${qualityHtml}</div></section><div class="watch-description"><strong>${esc(ep.anime_title)}</strong><p class="muted">Tautan video dan kualitas diambil langsung dari Library Embed R2 Cloud Drive.</p></div>`;
    markNav('/anime');
  }

  function renderBatches(items) {
    const rows = items?.length ? `<div class="batch-list">${items.map(item => `<div class="batch-row"><div><strong>${esc(item.title)}</strong><div class="muted" style="font-size:11px;margin-top:3px">R2 ID: ${esc(item.id)}</div></div><a href="/batch/${encodeURIComponent(item.id)}" data-link>Lihat Link Download</a></div>`).join('')}</div>` : '<div class="empty-state"><strong>Belum ada Batch.</strong>Data Batch akan muncul setelah sinkronisasi.</div>';
    main.innerHTML = pageTitle('Anime Batch', 'Paket batch disinkronkan dari Library Batch R2 Cloud Drive.') + rows;
    markNav('/batch');
  }

  function renderBatchDetail(data) {
    const item = data.item;
    const qualities = (item.qualities || []).map(q => `<a href="${esc(urlSafe(q.url))}" target="_blank" rel="noopener noreferrer">${esc(q.label)}</a>`).join('');
    main.innerHTML = pageTitle('Batch Download', item.title) + `<section class="section-box"><div class="section-body"><h2 style="font-size:17px;margin:0 0 8px">${esc(item.title)}</h2><p class="muted">Unduh paket dari Library Batch R2 Cloud Drive.</p><div class="watch-controls">${item.download_url ? `<a href="${esc(urlSafe(item.download_url))}" target="_blank" rel="noopener noreferrer">Download Batch</a>` : ''}${qualities}</div></div></section>`;
    markNav('/batch');
  }

  async function loadHome() {
    showLoading();
    try { renderHome(await api('/api/home')); }
    catch (error) { main.innerHTML = `<div class="empty-state"><strong>Data belum dapat dimuat.</strong>${esc(error.message)}<p>Periksa konfigurasi Cloudflare D1 dan jalankan sinkronisasi dari Admin Dashboard.</p><a class="featured-link" href="/admin" target="_blank" rel="noopener">Buka Admin</a></div>`; }
  }

  async function loadAnime(type = 'tv', query = '') {
    showLoading();
    try {
      const params = new URLSearchParams();
      if (type) params.set('type', type);
      if (query) params.set('q', query);
      const data = await api(`/api/anime?${params.toString()}`);
      renderAnimeList(data, type === 'movie' ? 'Movies' : 'Anime Lists');
    } catch (error) { main.innerHTML = `<div class="empty-state">${esc(error.message)}</div>`; }
  }

  async function loadAnimeDetail(slug) {
    showLoading();
    try { renderDetail(await api(`/api/anime/${encodeURIComponent(slug)}`)); }
    catch (error) { main.innerHTML = `<div class="empty-state"><strong>Anime tidak ditemukan.</strong>${esc(error.message)}</div>`; }
  }

  async function loadWatch(id) {
    showLoading();
    try { renderWatch(await api(`/api/watch/${encodeURIComponent(id)}`)); }
    catch (error) { main.innerHTML = `<div class="empty-state"><strong>Episode tidak ditemukan.</strong>${esc(error.message)}</div>`; }
  }

  async function loadBatches() {
    showLoading();
    try { const data = await api('/api/batches'); renderBatches(data.items); }
    catch (error) { main.innerHTML = `<div class="empty-state">${esc(error.message)}</div>`; }
  }

  async function loadBatch(id) {
    showLoading();
    try { renderBatchDetail(await api(`/api/batch/${encodeURIComponent(id)}`)); }
    catch (error) { main.innerHTML = `<div class="empty-state">${esc(error.message)}</div>`; }
  }

  async function loadBookmarks() {
    const slugs = getBookmarks();
    if (!slugs.length) { main.innerHTML = pageTitle('Bookmark', 'Daftar anime tersimpan pada browser ini.') + '<div class="empty-state"><strong>Belum ada bookmark.</strong>Buka detail anime lalu tekan tombol Bookmark.</div>'; markNav('/bookmark'); return; }
    showLoading();
    try {
      const result = await api('/api/anime?limit=60');
      const selected = result.items.filter(item => slugs.includes(item.slug));
      main.innerHTML = pageTitle('Bookmark', 'Daftar anime tersimpan pada browser ini.') + `<div class="section-box"><div class="section-body">${cards(selected)}</div></div>`;
      markNav('/bookmark');
    } catch (error) { main.innerHTML = `<div class="empty-state">${esc(error.message)}</div>`; }
  }

  async function loadSchedule() {
    showLoading();
    try {
      const data = await api('/api/anime?status=Currently%20Airing&type=tv');
      renderAnimeList(data, 'Anime Schedule', 'Series yang berstatus Currently Airing menurut metadata.');
      markNav('/schedule');
    } catch (error) { main.innerHTML = `<div class="empty-state">${esc(error.message)}</div>`; }
  }

  async function runRoute() {
    const path = location.pathname.replace(/\/+$/, '') || '/';
    const params = new URLSearchParams(location.search);
    if (path === '/') {
      const filterKeys = ['genre', 'status', 'season', 'type'];
      const hasFilters = filterKeys.some(key => params.get(key));
      if (hasFilters) {
        showLoading();
        try {
          const data = await api(`/api/anime?${params.toString()}`);
          const label = params.get('genre') ? `Genre: ${params.get('genre')}` : 'Filter Search';
          renderAnimeList(data, label);
        } catch (error) { main.innerHTML = `<div class="empty-state">${esc(error.message)}</div>`; }
      } else if (params.get('q')) await loadAnime('', params.get('q'));
      else await loadHome();
    } else if (path === '/anime') await loadAnime('tv');
    else if (path === '/movies') await loadAnime('movie');
    else if (path === '/batch') await loadBatches();
    else if (path === '/schedule') await loadSchedule();
    else if (path === '/bookmark') await loadBookmarks();
    else if (path.startsWith('/anime/')) await loadAnimeDetail(path.slice('/anime/'.length));
    else if (path.startsWith('/watch/')) await loadWatch(path.slice('/watch/'.length));
    else if (path.startsWith('/batch/')) await loadBatch(path.slice('/batch/'.length));
    else { main.innerHTML = pageTitle('Halaman Tidak Ditemukan') + '<div class="empty-state">Halaman yang kamu cari tidak tersedia. <a href="/" data-link>Kembali ke Home</a></div>'; }
  }

  function markNav(path) {
    document.querySelectorAll('.nav-inner a[data-link]').forEach(link => {
      const href = link.getAttribute('href');
      const active = href === path || (path.startsWith('/anime/') && href === '/anime') || (path.startsWith('/watch/') && href === '/anime');
      link.classList.toggle('active', Boolean(active));
    });
  }

  function navigate(path) {
    history.pushState({}, '', path);
    document.getElementById('main-nav').classList.remove('open');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    runRoute();
  }

  document.addEventListener('click', event => {
    const link = event.target.closest('a[data-link]');
    if (link) {
      const href = link.getAttribute('href');
      if (href && href.startsWith('/') && !event.metaKey && !event.ctrlKey && !event.shiftKey && event.button === 0) {
        event.preventDefault(); navigate(href);
      }
    }
    const bookmark = event.target.closest('[data-bookmark]');
    if (bookmark) {
      const slug = bookmark.getAttribute('data-bookmark');
      const current = getBookmarks();
      if (current.includes(slug)) saveBookmarks(current.filter(item => item !== slug));
      else saveBookmarks([...current, slug]);
      bookmark.textContent = isBookmarked(slug) ? '★ Tersimpan' : '☆ Bookmark';
      toastMessage(isBookmarked(slug) ? 'Anime ditambahkan ke bookmark.' : 'Bookmark dihapus.');
    }
    const seasonTab = event.target.closest('[data-season-tab]');
    if (seasonTab) {
      const season = seasonTab.getAttribute('data-season-tab');
      document.querySelectorAll('[data-season-tab]').forEach(node => node.classList.toggle('active', node === seasonTab));
      document.querySelectorAll('[data-season-panel]').forEach(node => node.classList.toggle('active', node.getAttribute('data-season-panel') === season));
    }
    const genre = event.target.closest('[data-genre]');
    if (genre) { event.preventDefault(); navigate(`/?genre=${encodeURIComponent(genre.getAttribute('data-genre'))}`); }
  });

  document.getElementById('search-form').addEventListener('submit', event => {
    event.preventDefault();
    const query = document.getElementById('search-input').value.trim();
    if (query) navigate(`/?q=${encodeURIComponent(query)}`);
  });

  document.getElementById('filter-form').addEventListener('submit', async event => {
    event.preventDefault();
    const genre = document.getElementById('filter-genre').value;
    const status = document.getElementById('filter-status').value;
    const type = document.getElementById('filter-type').value;
    const season = document.getElementById('filter-season').value;
    const params = new URLSearchParams();
    if (genre) params.set('genre', genre);
    if (status) params.set('status', status);
    if (type) params.set('type', type);
    if (season) params.set('season', season);
    showLoading();
    try {
      const data = await api(`/api/anime?${params.toString()}`);
      renderAnimeList(data, 'Filter Search');
      history.pushState({}, '', `/?${params.toString()}`);
    } catch (error) { main.innerHTML = `<div class="empty-state">${esc(error.message)}</div>`; }
  });

  document.getElementById('theme-toggle').addEventListener('click', () => {
    const dark = !document.body.classList.contains('dark');
    document.body.classList.toggle('dark', dark);
    localStorage.setItem('animestream-theme', dark ? 'dark' : 'light');
    document.getElementById('theme-icon').textContent = dark ? '☼' : '☾';
  });
  document.getElementById('mobile-menu').addEventListener('click', () => document.getElementById('main-nav').classList.toggle('open'));
  document.getElementById('surprise-link').addEventListener('click', async event => {
    event.preventDefault();
    try {
      const data = homeCache || await api('/api/home');
      const items = data.hot || [];
      if (!items.length) return toastMessage('Belum ada anime untuk dipilih.');
      const choice = items[Math.floor(Math.random() * items.length)];
      navigate(`/anime/${encodeURIComponent(choice.slug)}`);
    } catch { toastMessage('Anime belum tersedia.'); }
  });

  window.addEventListener('popstate', runRoute);
  const theme = localStorage.getItem('animestream-theme') || 'dark';
  document.body.classList.toggle('dark', theme === 'dark');
  document.getElementById('theme-icon').textContent = theme === 'dark' ? '☼' : '☾';
  runRoute();
  loadSidebarData();
})();
