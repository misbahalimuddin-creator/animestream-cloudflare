(() => {

  // --- Perkakas bahasa situs (Indonesia / English). Diubah lewat menu Translate. ---
  var BAHASA = {"id": {"t_url_trailer_youtube_tidak_valid": "URL trailer YouTube tidak valid.", "t_esc_title_trailer": "<div class=\"trailer-preview-dialog\"><div class=\"trailer-preview-head\"><strong>${esc(title)} · Trailer</strong><button type=\"button\" class=\"trailer-preview-close\" data-trailer-close aria-label=\"Tutup trailer\" title=\"Tutup\">×</button></div><div class=\"trailer-preview-frame\"><iframe src=\"${esc(embedUrl)}\" title=\"Trailer ${esc(title)}\" allow=\"accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share\" referrerpolicy=\"strict-origin-when-cross-origin\" allowfullscreen></iframe></div></div>", "t_tempat_menonton_anime_dengan_pembaruan_epi": "Tempat menonton anime dengan pembaruan episode otomatis.", "t_halaman_tidak_ditemukan": "Halaman Tidak Ditemukan", "t_belum_ada_anime_untuk_dipilih": "Belum ada anime untuk dipilih.", "t_anime_belum_tersedia": "Anime belum tersedia.", "t_tutup": "Tutup", "t_trailer": "Trailer", "t_tutup_trailer": "Tutup trailer", "t_tutup_overlay_iklan": "Tutup overlay iklan", "t_putar_esc_title_video": "Putar ${esc(title || 'video')}", "t_cara_jadi_member": "Cara jadi member", "t_tanya_jawab": "Tanya jawab", "t_syarat_amp_ketentuan": "Syarat &amp; Ketentuan", "t_kebijakan_refund": "Kebijakan Refund", "t_kebijakan_privasi": "Kebijakan Privasi", "t_buka_halaman_profilmu": "Buka halaman profilmu", "t_memuat_data": "<div class=\"loading-panel\"><span class=\"spinner\"></span> Memuat data...</div>", "t_isbookmarked_slug_tersimpan_bookmark": "<button class=\"primary-button\" type=\"button\" data-bookmark=\"${esc(slug)}\">${isBookmarked(slug) ? '★ Tersimpan' : '☆ Bookmark'}</button>", "t_episode_lengkap": "Episode Lengkap", "t_belum_ada_data_anime_jalankan_sinkronisasi": "<div class=\"empty-state\"><strong>Belum ada data anime.</strong>Jalankan sinkronisasi R2 melalui halaman admin untuk mengisi database.</div>", "t_belum_ada_anime_di_database": "<div class=\"side-loading\">Belum ada anime di database.</div>", "t_slider_belum_memiliki_konten_tambahkan_sli": "<div class=\"empty-state\"><strong>Slider belum memiliki konten.</strong>Tambahkan slide dari menu Admin → Slider Beranda, atau sinkronkan anime agar Hot Series dapat menjadi konten otomatis.</div>", "t_": "<button type=\"button\" class=\"hero-slider-dot ${index === 0 ? 'active' : ''}\" data-hero-dot=\"${index}\" aria-label=\"Buka slide ${index + 1}\" aria-current=\"${index === 0 ? 'true' : 'false'}\"></button>", "t_dots_01_string_slides_length_padstart_2_0": "<button type=\"button\" class=\"hero-slider-arrow prev\" data-hero-prev aria-label=\"Slide sebelumnya\">‹</button><button type=\"button\" class=\"hero-slider-arrow next\" data-hero-next aria-label=\"Slide berikutnya\">›</button><div class=\"hero-slider-footer\"><div class=\"hero-slider-dots\">${dots}</div><span class=\"hero-slider-counter\"><b data-hero-current>01</b> / ${String(slides.length).padStart(2, '0')}</span></div>", "t_temukan_anime_dan_episode_terbaru": "Temukan anime dan episode terbaru.", "t_data_total_0_judul_ditemukan_subtitle": "${data.total || 0} judul ditemukan. ${subtitle}", "t_belum_diketahui": "Belum diketahui", "t_sinopsis_belum_ditemukan_kamu_dapat_mencob": "Sinopsis belum ditemukan. Kamu dapat mencoba pencarian ulang dari Admin Dashboard.", "t_pilih_season": "Pilih season", "t_episode_belum_tersedia": "<div class=\"empty-state\">Episode belum tersedia.</div>", "t_previouscontrol_semua_episode_nextcontrol": "<nav class=\"episode-navigation\" aria-label=\"Navigasi episode\">${previousControl}<a class=\"episode-nav-button episode-nav-all\" href=\"/anime/${encodeURIComponent(ep.anime_slug)}\" data-link><span aria-hidden=\"true\">▦</span> Semua Episode</a>${nextControl}</nav>", "t_belum_ada_batch_data_batch_akan_muncul_set": "<div class=\"empty-state\"><strong>Belum ada Batch.</strong>Data Batch akan muncul setelah sinkronisasi.</div>", "t_paket_batch_disinkronkan_dari_library_batc": "Paket batch disinkronkan dari Library Batch R2 Cloud Drive.", "t_daftar_paket_anime_batch_yang_tersedia_unt": "Daftar paket anime batch yang tersedia untuk diunduh.", "t_data_belum_dapat_dimuat_esc_error_message_": "<div class=\"empty-state\"><strong>Data belum dapat dimuat.</strong>${esc(error.message)}<p>Silakan coba lagi nanti atau hubungi administrator website.</p></div>", "t_anime_tidak_ditemukan_esc_error_message": "<div class=\"empty-state\"><strong>Anime tidak ditemukan.</strong>${esc(error.message)}</div>", "t_belum_ada_bookmark_buka_detail_anime_lalu_": "<div class=\"empty-state\"><strong>Belum ada bookmark.</strong>Buka detail anime lalu tekan tombol Bookmark.</div>", "t_halaman_yang_kamu_cari_tidak_tersedia_kemb": "<div class=\"empty-state\">Halaman yang kamu cari tidak tersedia. <a href=\"/\" data-link>Kembali ke Home</a></div>", "t_bookmark": "☆ Bookmark", "t_tersimpan": "★ Tersimpan", "t_anime_ditambahkan_ke_bookmark": "Anime ditambahkan ke bookmark.", "t_bookmark_dihapus": "Bookmark dihapus.", "t_episode_tidak_ditemukan": "Episode tidak ditemukan.", "t_tersedia_nonton": "Tersedia · Nonton ›", "t_judul_episode_kolom": "Judul Episode", "t_episode_kolom": "Episode", "t_status_kolom": "Status", "t_belum_episode_season": "Belum ada episode di season ini.", "t_bookmark_tinggal": "Daftar anime tersimpan pada browser ini.", "t_judul_anime": "judul anime", "t_member_area": "Member area", "t_translate": "Translate", "t_tutup_iklan": "Tutup iklan", "t_lihat_detail": "Lihat Detail", "t_cari_anime": "Cari anime..."}, "en": {"t_url_trailer_youtube_tidak_valid": "Invalid YouTube trailer URL.", "t_esc_title_trailer": "<div class=\"trailer-preview-dialog\"><div class=\"trailer-preview-head\"><strong>${esc(title)} · Trailer</strong><button type=\"button\" class=\"trailer-preview-close\" data-trailer-close aria-label=\"Close trailer\" title=\"Close\">×</button></div><div class=\"trailer-preview-frame\"><iframe src=\"${esc(embedUrl)}\" title=\"Trailer ${esc(title)}\" allow=\"accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share\" referrerpolicy=\"strict-origin-when-cross-origin\" allowfullscreen></iframe></div></div>", "t_tempat_menonton_anime_dengan_pembaruan_epi": "Watch anime with automatic episode updates.", "t_halaman_tidak_ditemukan": "Page not found", "t_belum_ada_anime_untuk_dipilih": "No anime to choose from yet.", "t_anime_belum_tersedia": "Anime is not available yet.", "t_tutup": "Close", "t_trailer": "Trailer", "t_tutup_trailer": "Close trailer", "t_tutup_overlay_iklan": "Close ad overlay", "t_putar_esc_title_video": "Play ${esc(title || 'video')}", "t_cara_jadi_member": "How to become a member", "t_tanya_jawab": "Questions & answers", "t_syarat_amp_ketentuan": "Terms &amp; Conditions", "t_kebijakan_refund": "Refund Policy", "t_kebijakan_privasi": "Privacy Policy", "t_buka_halaman_profilmu": "Open your profile page", "t_memuat_data": "<div class=\"loading-panel\"><span class=\"spinner\"></span> Loading data...</div>", "t_isbookmarked_slug_tersimpan_bookmark": "<button class=\"primary-button\" type=\"button\" data-bookmark=\"${esc(slug)}\">${isBookmarked(slug) ? '★ Saved' : '☆ Bookmark'}</button>", "t_episode_lengkap": "Full episodes", "t_belum_ada_data_anime_jalankan_sinkronisasi": "<div class=\"empty-state\"><strong>No anime data yet.</strong>Run the R2 sync from the admin page to fill the database.</div>", "t_belum_ada_anime_di_database": "<div class=\"side-loading\">No anime in the database yet.</div>", "t_slider_belum_memiliki_konten_tambahkan_sli": "<div class=\"empty-state\"><strong>Slider belum memiliki konten.</strong>Add slides from the Admin → Home Slider menu, or sync anime so Hot Series fills in automatically.</div>", "t_": "<button type=\"button\" class=\"hero-slider-dot ${index === 0 ? 'active' : ''}\" data-hero-dot=\"${index}\" aria-label=\"Open slide ${index + 1}\" aria-current=\"${index === 0 ? 'true' : 'false'}\"></button>", "t_dots_01_string_slides_length_padstart_2_0": "<button type=\"button\" class=\"hero-slider-arrow prev\" data-hero-prev aria-label=\"Previous slide\">‹</button><button type=\"button\" class=\"hero-slider-arrow next\" data-hero-next aria-label=\"Slide berikutnya\">›</button><div class=\"hero-slider-footer\"><div class=\"hero-slider-dots\">${dots}</div><span class=\"hero-slider-counter\"><b data-hero-current>01</b> / ${String(slides.length).padStart(2, '0')}</span></div>", "t_temukan_anime_dan_episode_terbaru": "Find the latest anime and episodes.", "t_data_total_0_judul_ditemukan_subtitle": "${data.total || 0} titles found. ${subtitle}", "t_belum_diketahui": "Unknown", "t_sinopsis_belum_ditemukan_kamu_dapat_mencob": "Synopsis not found yet. You can try re-fetching it from the Admin Dashboard.", "t_pilih_season": "Select season", "t_episode_belum_tersedia": "<div class=\"empty-state\">Episodes not available yet.</div>", "t_previouscontrol_semua_episode_nextcontrol": "<nav class=\"episode-navigation\" aria-label=\"Episode navigation\">${previousControl}<a class=\"episode-nav-button episode-nav-all\" href=\"/anime/${encodeURIComponent(ep.anime_slug)}\" data-link><span aria-hidden=\"true\">▦</span> Semua Episode</a>${nextControl}</nav>", "t_belum_ada_batch_data_batch_akan_muncul_set": "<div class=\"empty-state\"><strong>No batches yet.</strong>Batch data appears after syncing.</div>", "t_paket_batch_disinkronkan_dari_library_batc": "Batch packages synced from the R2 Cloud Drive batch library.", "t_daftar_paket_anime_batch_yang_tersedia_unt": "Anime batch packages available to download.", "t_data_belum_dapat_dimuat_esc_error_message_": "<div class=\"empty-state\"><strong>Data could not be loaded.</strong>${esc(error.message)}<p>Please try again later or contact the site administrator.</p></div>", "t_anime_tidak_ditemukan_esc_error_message": "<div class=\"empty-state\"><strong>Anime not found.</strong>${esc(error.message)}</div>", "t_belum_ada_bookmark_buka_detail_anime_lalu_": "<div class=\"empty-state\"><strong>No bookmarks yet.</strong>Open an anime detail page and press the Bookmark button.</div>", "t_halaman_yang_kamu_cari_tidak_tersedia_kemb": "<div class=\"empty-state\">The page you are looking for is not available. <a href=\"/\" data-link>Back to Home</a></div>", "t_bookmark": "☆ Bookmark", "t_tersimpan": "★ Saved", "t_anime_ditambahkan_ke_bookmark": "Anime added to bookmarks.", "t_bookmark_dihapus": "Bookmark removed.", "t_tutup_iklan": "Close ad", "t_episode_tidak_ditemukan": "Episode not found.", "t_tersedia_nonton": "Available · Watch ›", "t_judul_episode_kolom": "Episode title", "t_episode_kolom": "Episode", "t_status_kolom": "Status", "t_belum_episode_season": "No episodes in this season yet.", "t_bookmark_tinggal": "Anime saved in this browser.", "t_judul_anime": "anime titles", "t_member_area": "Member Area", "t_translate": "Translate", "t_lihat_detail": "View details", "t_cari_anime": "Search anime..."}};
  var _kamus = null;
  function bahasaAktif() {
    try {
      var v = localStorage.getItem('animestream-bahasa');
      if (v !== 'en' && v !== 'id') v = (String(document.cookie).match(/animeku_bahasa=(id|en)/) || [])[1];
      // Bahasa bawaan situs: Inggris. Indonesia hanya bila pengunjung memilihnya.
      return v === 'id' ? 'id' : 'en';
    } catch (e) { return 'en'; }
  }
  try { document.documentElement.lang = bahasaAktif(); } catch (e) {}
  function t(kunci, bawaan) {
    if (!_kamus) _kamus = BAHASA[bahasaAktif()] || BAHASA.id;
    var nilai = _kamus[kunci];
    if (nilai === undefined || nilai === null) return bawaan === undefined ? kunci : bawaan;
    return nilai;
  }
  // Sinopsis sesuai bahasa yang dipilih; kedua versi tersimpan di database.
  function sinopsisAnime(item) {
    const inggris = String((item && (item.synopsis_en || item.synopsis)) || '').trim();
    const indonesia = String((item && item.synopsis_id) || '').trim();
    return bahasaAktif() === 'id' ? (indonesia || inggris) : (inggris || indonesia);
  }
  function mergeTranslationsFromDb(translations) {
    if (!translations || typeof translations !== 'object') return;
    if (translations.en && typeof translations.en === 'object') Object.assign(BAHASA.en, translations.en);
    if (translations.id && typeof translations.id === 'object') Object.assign(BAHASA.id, translations.id);
    _kamus = null;
  }
  function applyLayoutTranslations() {
    const setText = (id, key, fallback) => {
      const el = document.getElementById(id);
      if (el) el.textContent = t(key, fallback);
    };
    setText('filter-heading', 'ui_filter_search', 'Filter Search');
    setText('popular-heading', 'ui_popular_series', 'Popular Series');
    setText('genres-heading', 'ui_genres', 'Genres');
    setText('footer-rights', 'setting_footer_rights', 'All Rights Reserved');
    const filterBtn = document.getElementById('filter-submit-btn');
    if (filterBtn) filterBtn.textContent = '⌕ ' + t('ui_search_btn', 'Search');
    const selGenre = document.getElementById('filter-genre');
    if (selGenre && selGenre.options[0]) selGenre.options[0].textContent = t('ui_genre_all', 'Genre: All');
    const selSeason = document.getElementById('filter-season');
    if (selSeason) {
      const map = { '': ['ui_season_all', 'Season: All'], Winter: ['ui_season_winter', 'Winter'], Spring: ['ui_season_spring', 'Spring'], Summer: ['ui_season_summer', 'Summer'], Fall: ['ui_season_fall', 'Fall'] };
      Array.from(selSeason.options).forEach(opt => { if (map[opt.value]) opt.textContent = t(map[opt.value][0], map[opt.value][1]); });
    }
    const selStatus = document.getElementById('filter-status');
    if (selStatus) {
      const map = { '': ['ui_status_all', 'Status: All'], 'Currently Airing': ['ui_status_ongoing', 'Ongoing'], 'Finished Airing': ['ui_status_completed', 'Completed'] };
      Array.from(selStatus.options).forEach(opt => { if (map[opt.value]) opt.textContent = t(map[opt.value][0], map[opt.value][1]); });
    }
    const selType = document.getElementById('filter-type');
    if (selType && selType.options[0]) selType.options[0].textContent = t('ui_type_all', 'Type: All');
    const themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) themeBtn.setAttribute('aria-label', t('ui_theme_toggle', 'Toggle theme'));
    const menuBtn = document.getElementById('mobile-menu');
    if (menuBtn) menuBtn.setAttribute('aria-label', t('ui_open_menu', 'Open menu'));
  }
  function translateNavLabel(rawLabel, url, action) {
    const norm = String(rawLabel || '').trim().toLowerCase();
    const path = String(url || '').trim().toLowerCase();
    if (action === 'surprise' || norm === 'surprise me!') return t('nav_surprise', rawLabel);
    if (path === '/' || norm === 'home' || norm === 'beranda') return t('nav_home', rawLabel);
    if (path === '/anime' || norm === 'anime lists' || norm === 'daftar anime') return t('nav_anime_lists', rawLabel);
    if (path === '/movies' || norm === 'movies' || norm === 'film') return t('nav_movies', rawLabel);
    if (path === '/batch' || norm === 'batch') return t('nav_batch', rawLabel);
    if (path === '/bookmark' || norm === 'bookmark') return t('nav_bookmark', rawLabel);
    return rawLabel;
  }
  function gantiBahasa(pilih) {
    try { localStorage.setItem('animestream-bahasa', pilih); } catch (e) {}
    document.cookie = 'animeku_bahasa=' + pilih + '; path=/; max-age=31536000; samesite=lax';
    location.reload();
  }



  const FALLBACK_POSTER = '/assets/images/no-poster.png';
  const main = document.getElementById('main-content');
  const toast = document.getElementById('toast');
  let homeCache = null;
  let sidebarLoaded = false;
  let toastTimer = null;
  let heroSliderTimer = null;
  let publicSiteConfig = {};
  let activeAdsSettings = { enabled: false, show_float_mobile: false, slots: {} };
  // Pengunjung yang memegang kode akses anggota: tidak dipasangi iklan sama sekali.
  const IKLAN_KOSONG = { enabled: false, show_float_mobile: false, slots: {} };
  let isMember = false;

  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));

  function upsertMeta(selector, attribute, value) {
    if (!value) return;
    let node = document.querySelector(selector);
    if (!node) { node = document.createElement('meta'); document.head.appendChild(node); }
    node.setAttribute(attribute, value);
  }

  function setPageSeo(title, description, image = '', schema = null) {
    const siteName = String(publicSiteConfig.site_name || 'AnimeStream');
    const safeTitle = String(title || `${siteName} - Anime Streaming`).slice(0, 180);
    const safeDescription = String(description || publicSiteConfig.site_description || '').replace(/\s+/g, ' ').trim().slice(0, 300);
    const canonicalBase = String(publicSiteConfig.site_canonical_url || location.origin).replace(/\/$/, '');
    const canonical = `${canonicalBase}${location.pathname === '/' ? '/' : location.pathname.replace(/\/$/, '')}`;
    document.title = safeTitle;
    upsertMeta('meta[name="description"]', 'content', safeDescription);
    upsertMeta('meta[property="og:title"]', 'content', safeTitle);
    upsertMeta('meta[property="og:description"]', 'content', safeDescription);
    upsertMeta('meta[property="og:type"]', 'content', schema?.['@type'] === 'TVSeries' ? 'video.tv_show' : 'website');
    upsertMeta('meta[property="og:url"]', 'content', canonical);
    if (image) upsertMeta('meta[property="og:image"]', 'content', image);
    upsertMeta('meta[name="twitter:card"]', 'content', image ? 'summary_large_image' : 'summary');
    upsertMeta('meta[name="twitter:title"]', 'content', safeTitle);
    upsertMeta('meta[name="twitter:description"]', 'content', safeDescription);
    let canonicalNode = document.querySelector('link[rel="canonical"]');
    if (!canonicalNode) { canonicalNode = document.createElement('link'); canonicalNode.rel = 'canonical'; document.head.appendChild(canonicalNode); }
    canonicalNode.href = canonical;
    let dataNode = document.getElementById('page-structured-data');
    if (schema) {
      if (!dataNode) { dataNode = document.createElement('script'); dataNode.id = 'page-structured-data'; dataNode.type = 'application/ld+json'; document.head.appendChild(dataNode); }
      dataNode.textContent = JSON.stringify({ '@context': 'https://schema.org', ...schema });
    } else if (dataNode) dataNode.remove();
  }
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
  // Poster tersimpan memakai domain utama, yang DNS-nya bisa belum aktif. Untuk berkas yang
  // dilayani situs ini (/media/), pakai alamat asal halaman supaya gambarnya termuat.
  const mediaUrl = value => {
    const s = String(value || '');
    if (!s) return s;
    try {
      const u = new URL(s, location.origin);
      if (u.pathname.startsWith('/media/') && u.hostname !== location.hostname) {
        return location.origin + u.pathname + u.search;
      }
    } catch (e) { /* biarkan apa adanya */ }
    return s;
  };
  const poster = value => {
    const safe = urlSafe(mediaUrl(value));
    return imageProxy(safe) || safe || FALLBACK_POSTER;
  };
  const imageTag = (value, alt, className = '') => {
    const safe = urlSafe(mediaUrl(value));
    const proxy = imageProxy(safe);
    const source = proxy || safe || FALLBACK_POSTER;
    const fallback = safe && proxy ? safe : FALLBACK_POSTER;
    return `<img class="${esc(className)}" src="${esc(source)}" data-fallback-src="${esc(fallback)}" alt="${esc(alt)}" loading="lazy" referrerpolicy="no-referrer" onerror="if(this.dataset.fallbackSrc&&this.src!==this.dataset.fallbackSrc){this.src=this.dataset.fallbackSrc;this.dataset.fallbackSrc='';}else{this.onerror=null;this.src='${FALLBACK_POSTER}'}">`;
  };

  const normalizeBatchText = value => String(value || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const R2_DRIVE_PAGE_BASE = 'https://drive.animekuid.com/?id=';
  const r2DrivePageUrl = id => `${R2_DRIVE_PAGE_BASE}${encodeURIComponent(String(id || ''))}`;
  function renderDownloadPanel(title, id, libraryDownloadUrl = '', memberOnly = false) {
    const safeTitle = String(title || 'File Download').trim();
    const dlPrefix = t('ui_download_prefix', 'Download');
    if (memberOnly && !isMember) {
      return `<section class="batch-download-screen"><div class="batch-download-page-title"><h1>${esc(dlPrefix)} ${esc(safeTitle)}</h1></div><div class="batch-download-card"><div class="batch-download-heading">${esc(safeTitle)}</div><p style="margin:10px 0 0;color:#a9b2c1">${esc(t('ui_member_only_download', 'This episode download button is for members only.'))} <a href="/cara-jadi-member" style="color:#58a6ff">${esc(t('ui_view_member_plans', 'View member plans'))}</a>.</p></div></section>`;
    }
    const driveUrl = urlSafe(libraryDownloadUrl) || r2DrivePageUrl(id);
    return `<section class="batch-download-screen"><div class="batch-download-page-title"><h1>${esc(dlPrefix)} ${esc(safeTitle)}</h1></div><div class="batch-download-card"><div class="batch-download-heading">${esc(safeTitle)}</div><div class="batch-download-tabs"><span class="active">${esc(t('ui_all_tab', 'All'))}</span><a href="${esc(driveUrl)}" target="_blank" rel="noopener noreferrer">Animeku Drive</a></div></div></section>`;
  }
  function getBatchSeasonLabel(value) {
    const text = String(value || '');
    let match = text.match(/\bseason[\s._-]*0*(\d+)(?:[\s._-]+(?:part|cour)[\s._-]*0*(\d+))?/i);
    if (match) return `Season ${Number(match[1])}${match[2] ? ` Part ${Number(match[2])}` : ''}`;
    match = text.match(/\b(1st|2nd|3rd|\d+th)[\s._-]+season\b/i);
    if (match) {
      const number = Number(match[1].replace(/(?:st|nd|rd|th)$/i, ''));
      if (Number.isFinite(number) && number > 0) return `Season ${number}`;
    }
    match = text.match(/\bs[\s._-]*0*(\d+)\b/i);
    return match ? `Season ${Number(match[1])}` : '';
  }
  function batchBelongsToSeries(batch, anime) {
    const batchTitle = normalizeBatchText(batch?.title);
    const animeTitle = normalizeBatchText(anime?.title);
    if (!batchTitle || !animeTitle) return false;
    if (batchTitle.includes(animeTitle)) return true;
    const tokens = animeTitle.split(' ').filter(token => token.length > 2 && !['the','and','with','from','into'].includes(token));
    if (!tokens.length) return false;
    const found = tokens.filter(token => batchTitle.includes(token)).length;
    return found >= Math.max(1, Math.ceil(tokens.length * 0.75));
  }
  function youtubeEmbedUrl(value) {
    try {
      const url = new URL(String(value || ''));
      const host = url.hostname.toLowerCase().replace(/^www\./, '');
      let id = '';
      if (host === 'youtu.be') id = url.pathname.split('/').filter(Boolean)[0] || '';
      else if (['youtube.com','m.youtube.com','youtube-nocookie.com'].includes(host)) {
        if (url.pathname === '/watch') id = url.searchParams.get('v') || '';
        else { const parts = url.pathname.split('/').filter(Boolean); if (['embed','shorts','live'].includes(parts[0])) id = parts[1] || ''; }
      }
      return /^[A-Za-z0-9_-]{11}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0` : '';
    } catch { return ''; }
  }
  let trailerEscapeHandler = null;
  function closeTrailerPreview() {
    const modal = document.getElementById('trailer-preview-modal');
    if (modal) modal.remove();
    if (trailerEscapeHandler) document.removeEventListener('keydown', trailerEscapeHandler);
    trailerEscapeHandler = null;
  }
  function openTrailerPreview(url, title) {
    const embedUrl = youtubeEmbedUrl(url);
    if (!embedUrl) { toastMessage(t('t_url_trailer_youtube_tidak_valid')); return; }
    closeTrailerPreview();
    const modal = document.createElement('div');
    modal.id = 'trailer-preview-modal';
    modal.className = 'trailer-preview-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', `Trailer ${title}`);
    // Markah dibangun di tempat: kunci kamusnya memuat ${...} (judul dan alamat
    // embed) yang tidak dievaluasi oleh t(), sehingga iframe memuat alamat
    // literal dan trailer gagal tampil.
    modal.innerHTML = '<div class="trailer-preview-dialog">'
      + '<div class="trailer-preview-head">'
      + '<strong>' + esc(title) + ' \u00b7 ' + esc(t('t_trailer')) + '</strong>'
      + '<button type="button" class="trailer-preview-close" data-trailer-close'
      + ' aria-label="' + esc(t('t_tutup_trailer')) + '" title="' + esc(t('t_tutup')) + '">\u00d7</button>'
      + '</div>'
      + '<div class="trailer-preview-frame">'
      + '<iframe src="' + esc(embedUrl) + '" title="' + esc(t('t_trailer') + ' ' + title) + '"'
      + ' allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"'
      + ' referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>'
      + '</div></div>';
    modal.addEventListener('click', event => { if (event.target === modal || event.target.closest('[data-trailer-close]')) closeTrailerPreview(); });
    trailerEscapeHandler = event => { if (event.key === 'Escape') closeTrailerPreview(); };
    document.addEventListener('keydown', trailerEscapeHandler);
    document.body.appendChild(modal);
    modal.querySelector('[data-trailer-close]')?.focus();
  }
  function applyBranding(data) {
    const name = String(data.site_name || 'AnimeStream');
    const logoText = String(data.site_logo_text || name || 'AnimeStream');
    const logoUrl = urlSafe(data.site_logo_url || '');
    const words = logoText.trim().split(/\s+/).filter(Boolean);
    const textLogo = logoText.toUpperCase() === 'ANIMESTREAM'
      ? '<span>ANIME</span><b>STREAM</b>'
      : (words.length > 1 ? `<span>${esc(words.slice(0, -1).join(' '))}</span><b>${esc(words[words.length - 1])}</b>` : `<span>${esc(logoText)}</span>`);
    // Logo bisa tersimpan memakai domain utama yang DNS-nya belum aktif; berkas /media/
    // dilayani situs ini, jadi alamatnya ditulis ulang. Kalau gambarnya tetap gagal
    // dimuat (mis. alamatnya mati), logo teks dipakai supaya logo tidak hilang.
    const logoFinal = mediaUrl(logoUrl);
    const html = logoFinal
      ? `<img src="${esc(logoFinal)}" alt="${esc(logoText)}" loading="eager" referrerpolicy="no-referrer">`
      : textLogo;
    const brand = document.querySelector('.brand');
    if (brand) brand.innerHTML = html;
    const brandImg = brand && brand.querySelector('img');
    if (brandImg) brandImg.addEventListener('error', () => { brand.innerHTML = textLogo; }, { once: true });
    if (brand) brand.setAttribute('aria-label', `${logoText} Home`);
    document.title = `${name} - Anime Streaming`;
    const faviconUrl = urlSafe(data.site_favicon_url || '');
    const favicon = document.querySelector('link[rel~="icon"][data-site-favicon]') || document.querySelector('link[rel~="icon"]');
    if (favicon) {
      favicon.href = faviconUrl || '/assets/images/favicon.svg';
      if (!faviconUrl || /\.svg(?:$|[?#])/i.test(faviconUrl)) favicon.type = 'image/svg+xml';
      else if (/\.png(?:$|[?#])/i.test(faviconUrl)) favicon.type = 'image/png';
      else if (/\.ico(?:$|[?#])/i.test(faviconUrl)) favicon.type = 'image/x-icon';
      else favicon.removeAttribute('type');
    }
    const dbDesc = t('setting_site_description', '');
    const description = String(dbDesc || data.site_description || t('t_tempat_menonton_anime_dengan_pembaruan_epi'));
    const descriptionMeta = document.getElementById('site-description-meta') || document.querySelector('meta[name="description"]');
    if (descriptionMeta) descriptionMeta.setAttribute('content', description);
    const footerLogo = document.querySelector('.footer-logo');
    const footerName = document.querySelector('.footer-site-name');
    const footerDescription = document.querySelector('.footer-description');
    const footerCopyrightName = document.querySelector('.footer-copyright-name');
    const footerYear = document.getElementById('footer-year');
    if (footerLogo) {
      footerLogo.src = mediaUrl(logoUrl) || '/assets/images/favicon.svg';
      footerLogo.alt = `${name} logo`;
    }
    if (footerName) footerName.textContent = name;
    if (footerCopyrightName) footerCopyrightName.textContent = name;
    if (footerDescription) footerDescription.textContent = description;
    if (footerYear) footerYear.textContent = String(new Date().getFullYear());
  }

  // Rute yang benar-benar ditangani aplikasi satu-halaman. Tautan menu ke
  // alamat lain (mis. /member, /faq, halaman kebijakan) harus dibuka sebagai
  // halaman penuh: kalau diberi data-link, aplikasi menanganinya sendiri dan
  // menampilkan t('t_halaman_tidak_ditemukan') karena bukan rute miliknya.
  const RUTE_APLIKASI = ['/', '/anime', '/movies', '/batch', '/bookmark'];
  function ruteAplikasi(path) {
    const bersih = String(path || '').split('?')[0].split('#')[0].replace(/\/+$/, '') || '/';
    if (RUTE_APLIKASI.includes(bersih)) return true;
    return ['/anime/', '/episode/', '/watch/', '/batch/'].some(awal => bersih.startsWith(awal));
  }

  function renderPublicNavigation(items) {
    const holder = document.querySelector('.nav-inner');
    if (!holder || !Array.isArray(items)) return;
    holder.innerHTML = items.filter(item => item && item.enabled !== false && String(item.label || '').trim()).map(item => {
      const action = item.action === 'surprise' ? 'surprise' : 'link';
      const href = action === 'surprise' ? '#surprise' : String(item.url || '/');
      const label = esc(translateNavLabel(item.label, href, action));
      const ikon = ikonMenu(item);
      const specialClass = action === 'surprise' ? ' class="surprise-link"' : '';
      if (action === 'surprise') return `<a${specialClass} href="#surprise" data-menu-action="surprise">${ikon}${label}</a>`;
      const isInternal = href.startsWith('/') && !href.startsWith('//');
      const newTab = item.open_new_tab === true;
      // Hanya rute aplikasi yang diberi data-link; sisanya dimuat sebagai halaman penuh.
      const linkAttrs = isInternal && !newTab && ruteAplikasi(href) ? ' data-link'
        : (newTab ? ' target="_blank" rel="noopener noreferrer"' : '');
      return `<a${specialClass} href="${esc(href)}"${linkAttrs}>${ikon}${label}</a>`;
    }).join('');
    markNav(location.pathname);
  }

  async function triggerSurpriseAnime() {
    try {
      const data = homeCache || await api('/api/home');
      const items = data.hot || [];
      if (!items.length) return toastMessage(t('t_belum_ada_anime_untuk_dipilih'));
      const choice = items[Math.floor(Math.random() * items.length)];
      navigate(`/anime/${encodeURIComponent(choice.slug)}`);
    } catch { toastMessage(t('t_anime_belum_tersedia')); }
  }

  function applySiteStyle(data = {}) {
    const root = document.documentElement;
    const color = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(String(data.theme_color || '')) ? data.theme_color : '#0c70de';
    const hotColor = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(String(data.hot_series_color || '')) ? data.hot_series_color : '';
    const hex = color.replace('#', '');
    const fullHex = hex.length === 3 ? hex.split('').map(ch => ch + ch).join('') : hex;
    const rgb = [0, 2, 4].map(index => parseInt(fullHex.slice(index, index + 2), 16));
    const darker = '#' + rgb.map(channel => Math.max(0, Math.round(channel * 0.78)).toString(16).padStart(2, '0')).join('');
    root.style.setProperty('--blue', color);
    root.style.setProperty('--blue-dark', darker);
    root.style.setProperty('--hot-series-color', hotColor || '#694ba1');
    const layoutTwo = String(data.theme_layout || '1') === '2';
    document.body.classList.toggle('theme-layout-two', layoutTwo);
    document.body.dataset.latestStyle = String(Math.max(1, Math.min(9, Number(data.latest_card_style || 1))));
    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    if (themeColorMeta) themeColorMeta.setAttribute('content', color);
    if (!localStorage.getItem('animestream-theme')) {
      const defaultMode = !layoutTwo && data.default_theme === 'lightmode' ? 'light' : 'dark';
      document.body.classList.toggle('dark', defaultMode === 'dark');
      const icon = document.getElementById('theme-icon');
      if (icon) icon.textContent = defaultMode === 'dark' ? '☼' : '☾';
    }
  }

  function activateAdScripts(root) {
    if (!root) return;
    root.querySelectorAll('script').forEach(oldScript => {
      const fresh = document.createElement('script');
      for (const attr of oldScript.attributes) fresh.setAttribute(attr.name, attr.value);
      fresh.textContent = oldScript.textContent;
      oldScript.replaceWith(fresh);
    });
  }

  function pasangPenjagaIklan(target) {
    if (!target) return;
    const periksa = () => {
      target.querySelectorAll('img').forEach(img => {
        if (img.dataset.penjagaIklan === '1') return;
        img.dataset.penjagaIklan = '1';
        const gagal = () => {
          const item = img.closest('.ad-item');
          if (item) item.hidden = true; else img.hidden = true;
          const masihAdaGambar = [...target.querySelectorAll('.ad-item:not([hidden])')]
            .some(el => el.querySelector('img'));
          const adaKontenLain = target.querySelector('iframe, script, video, ins, canvas');
          if (!masihAdaGambar && !adaKontenLain) {
            target.hidden = true;
            const floating = target.closest('.ad-floating');
            if (floating) floating.hidden = true;
          }
        };
        if (img.complete && img.naturalWidth === 0) gagal();
        else img.addEventListener('error', gagal, { once: true });
      });
    };
    periksa();
    setTimeout(periksa, 2500);
  }

  function injectAd(target, key, className = '') {
    if (!target) return false;
    // Anggota tidak dipasangi iklan, termasuk bila posisinya sudah terlanjur dipasang.
    if (isMember) { target.hidden = true; target.innerHTML = ''; return false; }
    const slot = activeAdsSettings?.slots?.[key];
    const enabled = activeAdsSettings?.enabled !== false && slot && slot.enabled !== false && String(slot.html || '').trim();
    if (!enabled) { target.hidden = true; target.innerHTML = ''; return false; }
    target.hidden = false;
    if (className) target.classList.add(...className.split(/\s+/).filter(Boolean));
    target.innerHTML = `<div class="ad-slot-inner">${slot.html}</div>`;
    activateAdScripts(target);
    pasangPenjagaIklan(target);
    return true;
  }

  function mountGlobalAds() {
    injectAd(document.getElementById('ad-header-slot'), 'toprec', 'ad-slot-header');
    const layer = document.getElementById('ads-floating-layer');
    if (!layer) return;
    layer.innerHTML = '';
    const floating = [
      ['floatcenter','ad-float-center'],['floattop','ad-float-top'],['floatleft','ad-float-left'],
      ['floatright','ad-float-right'],['floatbottom','ad-float-bottom']
    ];
    const anyFloat = floating.some(([key]) => activeAdsSettings?.slots?.[key]?.enabled && activeAdsSettings?.slots?.[key]?.html);
    if (!activeAdsSettings?.enabled || !anyFloat) return;
    if (window.matchMedia('(max-width: 760px)').matches && !activeAdsSettings.show_float_mobile) return;
    floating.forEach(([key, className]) => {
      const slot = activeAdsSettings.slots?.[key];
      if (!slot?.enabled || !String(slot.html || '').trim()) return;

      // Keep the close control outside the injected ad markup. Ad snippets often
      // replace their container content or create high-z-index elements, so the
      // control must live in a dedicated wrapper above the creative.
      const node = document.createElement('div');
      node.className = `ad-floating ${className}`;
      node.setAttribute('data-ad-floating-slot', key);

      const card = document.createElement('div');
      card.className = 'ad-floating-card';

      const content = document.createElement('div');
      content.className = 'ad-floating-content';

      const close = document.createElement('button');
      close.type = 'button';
      close.className = 'ad-close';
      close.setAttribute('aria-label', t('t_tutup_iklan'));
      close.setAttribute('title', t('t_tutup_iklan'));
      close.setAttribute('data-close-ad', 'true');
      close.textContent = '×';
      close.addEventListener('click', event => {
        event.preventDefault();
        event.stopPropagation();
        node.remove();
      });

      card.appendChild(content);
      card.appendChild(close);
      node.appendChild(card);
      layer.appendChild(node);
      injectAd(content, key, 'ad-slot-floating-content');
    });
  }

  function renderInlineAds() {
    if (isMember) {
      document.querySelectorAll('[data-ad-slot]').forEach(node => { node.hidden = true; node.innerHTML = ''; });
      return;
    }
    document.querySelectorAll('[data-ad-slot]').forEach(node => {
      const injected = injectAd(node, node.dataset.adSlot, 'ad-slot-inline');
      if (node.dataset.adSlot === 'overplay' && injected) {
        // Bungkus kreatif dengan wadah berposisi relatif, supaya tombol tutup duduk
        // di pojok kreatifnya sendiri, bukan di pojok layar. Wadah ini juga menjaga
        // tombol tetap hidup walau skrip iklan mengganti isi wadahnya.
        const wrap = document.createElement('div');
        wrap.className = 'ad-overlay-card';
        const inner = node.querySelector('.ad-slot-inner');
        if (inner) wrap.appendChild(inner);
        const close = document.createElement('button');
        close.type = 'button';
        close.className = 'ad-close-inline';
        close.setAttribute('aria-label', t('t_tutup_overlay_iklan'));
        close.textContent = '×';
        close.addEventListener('click', () => { node.hidden = true; });
        wrap.appendChild(close);
        node.appendChild(wrap);
      }
    });
  }

  // -------------------------------------------------------------------------
  // Pemutar poster-plus-klik (lite embed).
  //
  // Halaman TIDAK memuat pemutar pihak ketiga sebelum pengunjung menekan tombol
  // putar. Jadi sebelum diputar, yang terlihat hanya sampul dan tombol milik
  // situs ini — tidak ada UI pihak ketiga, dan halaman jauh lebih ringan.
  //
  // Dua jenis sumber yang didukung:
  //   - URL YouTube (dipakai lewat pemutar resmi youtube-nocookie)
  //   - berkas video langsung (.mp4/.webm/.m4v/.m3u8) lewat pemutar HTML5 sendiri
  // Sumber lain (mis. halaman pemutar eksternal) dimuat sebagai iframe apa adanya.
  // -------------------------------------------------------------------------
  function jenisPemutar(src) {
    const teks = String(src || '');
    if (youtubeEmbedUrl(teks)) return 'youtube';
    if (/\.(mp4|webm|ogv|m4v|m3u8|mpd)(\?|#|$)/i.test(teks)) return 'berkas';
    return 'semat';
  }

  // Pemutar dimuat sejak halaman dibuka, bukan lagi sesudah tombol ditekan.
  // Permintaan pemilik situs: klik play harus langsung memutar tanpa jeda memuat,
  // jadi tidak ada lagi sampul dan tombol perantara. Konsekuensinya halaman episode
  // kini memuat pemutar pihak ketiga sejak awal (lebih berat dari pola sebelumnya).
  function litePlayerHtml({ src, poster = '', title = '', label = '', rasio = '' }) {
    const sumber = String(src || '').trim();
    if (!sumber) return '';
    const yt = youtubeEmbedUrl(sumber);
    const jenis = jenisPemutar(sumber);
    const tujuan = jenis === 'youtube' ? yt : sumber;
    const sampul = urlSafe(poster) || '';
    const kelas = `lite-player${rasio ? ` is-${rasio}` : ''}`;
    if (jenis === 'berkas') {
      return `<div class="${kelas}">
        <video class="lite-player-video" controls playsinline preload="auto"${sampul ? ` poster="${esc(sampul)}"` : ''}><source src="${esc(tujuan)}"/></video>
      </div>`;
    }
    // Halaman preview aplikasi drive menerima parameter poster; sertakan poster seri
    // supaya pemutar yang di-iframe menampilkan gambar sesuai judul anime, bukan poster
    // global milik aplikasi drive. Hanya untuk host drive kami, dan hanya bila adresnya
    // memang adres pemutaran berkas (?id=...).
    let tujuanAkhir = tujuan;
    try {
      const u = new URL(tujuan, location.origin);
      if (/(^|\.)drive\.animekuid\.com$/i.test(u.hostname) && u.searchParams.has('id') && sampul) {
        // Poster disimpan dengan alamat domain utama, yang bisa belum aktif. Bila berkasnya
        // dilayani situs ini (jalur /media/), pakai alamat asal halaman supaya gambarnya termuat.
        let posterKirim = sampul;
        try {
          const pu = new URL(sampul, location.origin);
          if (pu.pathname.startsWith('/media/')) posterKirim = location.origin + pu.pathname + pu.search;
        } catch (e2) { /* biarkan apa adanya */ }
        u.searchParams.set('poster', posterKirim);
        tujuanAkhir = u.toString();
      }
    } catch (e) { /* biarkan apa adanya bila URL tidak dapat diurai */ }
    return `<div class="${kelas}">
      <iframe class="lite-player-iframe" src="${esc(tujuanAkhir)}" title="${esc(title || (bahasaAktif() === 'id' ? 'Putar video' : 'Play video'))}" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowfullscreen referrerpolicy="origin" loading="eager"></iframe>
    </div>`;
  }

  // Tautan halaman informasi & legal di footer. Ini halaman statis, jadi
  // Menu info (harga & kebijakan) tampil di HEADER sebagai dropdown, bukan di footer.
  // Sengaja tanpa data-link: tautan dibuka sebagai halaman penuh, bukan rute SPA
  // (halaman-halaman ini berkas statis, kalau lewat rute SPA akan jadi 404).
  function mountInfoMenu() {
    // Menu Info duduk SEBARIS dengan menu navigasi (Home, Anime Lists, Movies,
    // Bookmark, Member area), tepat setelah item terakhir. Dipanggil sesudah
    // renderPublicNavigation karena fungsi itu menulis ulang isi .nav-inner.
    const wadah = document.querySelector('.nav-inner');
    if (!wadah || wadah.querySelector('.info-menu')) return;
    const menuInfoItems = [
      ['/cara-jadi-member', t('t_cara_jadi_member')],
      ['/faq', t('t_tanya_jawab')],
      ['/syarat-ketentuan', t('t_syarat_amp_ketentuan')],
      ['/kebijakan-refund', t('t_kebijakan_refund')],
      ['/kebijakan-privasi', t('t_kebijakan_privasi')]
    ];
    const kotak = document.createElement('div');
    kotak.className = 'info-menu';
    kotak.innerHTML =
      '<button class="info-menu-toggle" id="info-menu-toggle" type="button" aria-expanded="false" aria-haspopup="true">' + ikonMenu({}, 'info') + esc(t('nav_info', 'Info')) + ' <span aria-hidden="true">▾</span></button>' +
      '<div class="info-menu-panel" id="info-menu-panel" role="menu" hidden>' +
      menuInfoItems.map(([href, label]) => `<a role="menuitem" href="${href}">${label}</a>`).join('') +
      '</div>';
    // "Member area" dijamin ada di baris ini, tepat sebelum menu Info — walau
    // item itu belum ditambahkan lewat panel. Bila sudah ada, tidak digandakan.
    if (!wadah.querySelector('a[href="/member"], a[href="/member/"]')) {
      const tautanMember = document.createElement('a');
      tautanMember.href = '/member';
      tautanMember.innerHTML = ikonMenu({}, 'user') + esc(t('t_member_area'));
      const jalurKini = location.pathname.replace(/\/$/, '') || '/';
      if (jalurKini === '/member' || jalurKini.startsWith('/user/')) {
        tautanMember.classList.add('active');
        tautanMember.setAttribute('aria-current', 'page');
      }
      wadah.appendChild(tautanMember);
    }

    // Bila pengguna sudah masuk, tautan "Member area" langsung menuju halaman
    // profilnya sendiri, bukan halaman masuk lagi. Tamu tetap ke halaman akun.
    fetch('/api/user/me', { credentials: 'same-origin', cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((me) => {
        if (!me || !me.masuk || !me.username) return;
        const tautan = wadah.querySelector('a[href="/member"], a[href="/member/"]');
        if (tautan) {
          tautan.href = '/user/' + encodeURIComponent(me.username);
          tautan.title = t('t_buka_halaman_profilmu');
        }
      })
      .catch(() => {});

    wadah.appendChild(kotak);

    const tombol = kotak.querySelector('.info-menu-toggle');
    const panel = kotak.querySelector('.info-menu-panel');
    const atur = (buka) => {
      panel.hidden = !buka;
      tombol.setAttribute('aria-expanded', buka ? 'true' : 'false');
      if (!buka) return;
      // Posisi dihitung dari tombol supaya aman di dalam header yang bisa menggulir.
      const kotakTombol = tombol.getBoundingClientRect();
      panel.style.top = Math.round(kotakTombol.bottom + 6) + 'px';
      panel.style.right = Math.round(Math.max(8, window.innerWidth - kotakTombol.right)) + 'px';
    };
    tombol.addEventListener('click', (ev) => { ev.stopPropagation(); atur(panel.hidden); });
    panel.addEventListener('click', (ev) => ev.stopPropagation());
    document.addEventListener('click', () => atur(false));
    document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') atur(false); });
    window.addEventListener('resize', () => atur(false));

    const jalur = location.pathname.replace(/\/$/, '') || '/';
    panel.querySelectorAll('a').forEach((a) => {
      if (a.getAttribute('href') === jalur) { a.classList.add('aktif'); a.setAttribute('aria-current', 'page'); }
    });
    // Tombol "Info" ikut ditandai ketika sedang berada di salah satu halamannya.
    if (panel.querySelector('a.aktif')) { tombol.classList.add('aktif'); tombol.setAttribute('aria-current', 'page'); }
  }


  // Ikon setiap menu: dari panel bila diisi, kalau tidak dari bawaan menurut alamat.
  const SVG_IKON = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11.2 12 4l9 7.2V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
    tv: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="6.5" width="19" height="12.5" rx="2"/><path d="M8 2.8 12 6.5l4-3.7"/></svg>',
    film: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M3 15h18M8 4v16M16 4v16"/></svg>',
    bookmark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3.5h10a1 1 0 0 1 1 1V21l-6-3.8L6 21V4.5a1 1 0 0 1 1-1z"/></svg>',
    dice: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1.1"/><circle cx="15" cy="15" r="1.1"/><circle cx="12" cy="12" r="1.1"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8.5" r="3.6"/><path d="M4.5 20.2a7.6 7.6 0 0 1 15 0"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.6"/><path d="M12 11v5.4"/><circle cx="12" cy="7.9" r="0.9"/></svg>',
    globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.6"/><path d="M3.6 12h16.8M12 3.4c2.4 2.5 2.4 14.7 0 17.2-2.4-2.5-2.4-14.7 0-17.2z"/></svg>'
  };
  const IKON_PER_ALAMAT = { '/': 'home', '/anime': 'tv', '/movies': 'film', '/bookmark': 'bookmark', '#surprise': 'dice', '/member': 'user' };
  function ikonMenu(item, paksa) {
    const kustom = String(item && item.icon || '').trim();
    if (kustom && /^[a-z_]+$/.test(kustom) && SVG_IKON[kustom]) return '<span class="nav-ico" aria-hidden="true">' + SVG_IKON[kustom] + '</span>';
    const nama = paksa || IKON_PER_ALAMAT[String(item && item.url || '')] || '';
    if (nama && SVG_IKON[nama]) return '<span class="nav-ico" aria-hidden="true">' + SVG_IKON[nama] + '</span>';
    if (kustom) return '<span class="nav-ico" aria-hidden="true">' + kustom.replace(/[<>&]/g, '') + '</span>';
    return '';
  }

  // Menu "Translate": pengalih bahasa seluruh tampilan situs (Indonesia / English).
  function mountTranslateMenu() {
    const wadah = document.querySelector('.nav-inner');
    if (!wadah || wadah.querySelector('.translate-menu')) return;
    const kini = bahasaAktif();
    const kotak = document.createElement('div');
    kotak.className = 'info-menu translate-menu';
    kotak.innerHTML =
      '<button class="info-menu-toggle" id="translate-menu-toggle" type="button" aria-expanded="false" aria-haspopup="true">' +
      ikonMenu({}, 'globe') + t('t_translate') + ' <span aria-hidden="true">▾</span></button>' +
      '<div class="info-menu-panel" id="translate-menu-panel" role="menu" hidden>' +
      '<a role="menuitem" href="#" data-bahasa="id"' + (kini === 'id' ? ' class="aktif"' : '') + '>🇮🇩 Bahasa Indonesia</a>' +
      '<a role="menuitem" href="#" data-bahasa="en"' + (kini === 'en' ? ' class="aktif"' : '') + '>🇬🇧 English</a>' +
      '</div>';
    wadah.appendChild(kotak);
    const tombol = kotak.querySelector('.info-menu-toggle');
    const panel = kotak.querySelector('.info-menu-panel');
    const atur = (buka) => {
      panel.hidden = !buka;
      tombol.setAttribute('aria-expanded', buka ? 'true' : 'false');
      if (!buka) return;
      const kotakTombol = tombol.getBoundingClientRect();
      panel.style.top = Math.round(kotakTombol.bottom + 6) + 'px';
      panel.style.right = Math.round(Math.max(8, window.innerWidth - kotakTombol.right)) + 'px';
    };
    tombol.addEventListener('click', (ev) => { ev.stopPropagation(); atur(panel.hidden); });
    panel.addEventListener('click', (ev) => ev.stopPropagation());
    panel.querySelectorAll('a[data-bahasa]').forEach((a) => {
      a.addEventListener('click', (ev) => { ev.preventDefault(); gantiBahasa(a.getAttribute('data-bahasa')); });
    });
    document.addEventListener('click', () => atur(false));
    document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') atur(false); });
    window.addEventListener('resize', () => atur(false));
  }

  async function loadPublicSiteConfig() {
    try {
      const data = await api('/api/site-config');
      publicSiteConfig = data;
      mergeTranslationsFromDb(data.translations);
      isMember = data.member === true;
      activeAdsSettings = isMember ? IKLAN_KOSONG : (data.ads_settings || IKLAN_KOSONG);
      applyBranding(data);
      applySiteStyle(data);
      applyLayoutTranslations();
      renderPublicNavigation(data.nav_menu || []);
      mountInfoMenu();
      mountTranslateMenu();
      // Kolom pencarian ada di index.html; teksnya mengikuti bahasa yang dipilih.
      const kolomCari = document.getElementById('search-input');
      if (kolomCari) {
        kolomCari.setAttribute('placeholder', t('t_cari_anime'));
        kolomCari.setAttribute('aria-label', t('t_cari_anime'));
      }
      mountGlobalAds();
    } catch (error) { console.warn('[AnimeStream site config]', error?.message || error); }
  }
  let batchListCache = null;
  let batchListCacheAt = 0;
  const api = async (path, options = {}) => {
    const response = await fetch(path, { cache: options.cache || 'default', ...options, headers: { ...(options.headers || {}), ...(options.body ? {'content-type':'application/json'} : {}) } });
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
  const showLoading = () => { main.innerHTML = t('t_memuat_data'); };
  const pageTitle = (title, subtitle = '') => `<div class="page-title"><h1>${esc(title)}</h1>${subtitle ? `<p>${esc(subtitle)}</p>` : ''}</div>`;
  const section = (title, content, color = 'blue', link = '') => `<section class="section-box"><div class="section-heading ${color}"><span>${esc(title)}</span>${link ? `<a href="${esc(link)}" data-link>${esc(t('ui_view_all', 'View All'))}</a>` : ''}</div><div class="section-body">${content}</div></section>`;
  const getBookmarks = () => {
    try { const value = JSON.parse(localStorage.getItem('animestream-bookmarks') || '[]'); return Array.isArray(value) ? value : []; }
    catch { return []; }
  };
  const saveBookmarks = items => localStorage.setItem('animestream-bookmarks', JSON.stringify([...new Set(items)]));
  const isBookmarked = slug => getBookmarks().includes(slug);
  // Markah tombol dibangun di tempat: isinya memuat ekspresi ${...} (slug dan
  // keadaan tersimpan), sedangkan t() mengembalikan teks apa adanya sehingga
  // penandanya tampil mentah di halaman.
  const bookmarkButton = slug => `<button class="primary-button" type="button" data-bookmark="${esc(slug)}">` + `${isBookmarked(slug) ? t('t_tersimpan') : t('t_bookmark')}</button>`;
  const formatScore = score => score && Number(score) > 0 ? Number(score).toFixed(1) : 'N/A';

  function episodePermalink(item) {
    if (item?.slug) return String(item.slug);
    const seasonMatch = String(item?.season_label || 'Season 1').match(/season\s*0*(\d+)(?:\s*part\s*0*(\d+))?/i);
    const seasonNumber = Number(seasonMatch?.[1] || 1);
    const seasonPart = Number(seasonMatch?.[2] || 0);
    let episodeNumber = Number(item?.number);
    if (!Number.isFinite(episodeNumber) || episodeNumber < 0 || (episodeNumber === 0 && !/\b(?:episode|ep|eps|e)\s*0*0\b/i.test(String(item?.label || item?.title || '')))) {
      const match = `${item?.label || ''} ${item?.title || ''}`.match(/(?:episode|episodes|ep|eps|e)\s*0*(\d+(?:\.\d+)?)/i);
      if (match) episodeNumber = Number(match[1]);
    }
    if (!Number.isFinite(episodeNumber) || episodeNumber < 0) episodeNumber = 0;
    return `${String(item?.anime_slug || 'anime').toLowerCase()}-season-${seasonNumber}${seasonPart ? `-part-${seasonPart}` : ''}-episode-${episodeNumber}`;
  }

  function card(item, mode = 'anime') {
    const isEpisode = mode === 'episode';
    const target = isEpisode ? `/episode/${encodeURIComponent(episodePermalink(item))}` : `/anime/${encodeURIComponent(item.slug)}`;
    const name = isEpisode ? item.anime_title : item.title;
    const tag = isEpisode ? 'EP' : (item.media_type === 'movie' ? 'MOVIE' : 'TV');
    const subtitle = isEpisode ? (item.label || item.title || 'Episode') : (item.score ? `★ ${formatScore(item.score)}` : (item.status || 'Anime'));
    const complete = !isEpisode && /finished|complete|completed/i.test(String(item.status || ''));
    const statusLabel = !isEpisode ? (complete ? t('ui_complete', 'Complete') : t('ui_ongoing', 'Ongoing')) : '';
    const episodeLabel = !isEpisode ? (complete ? t('t_episode_lengkap') : `${item.episode_count || 0} Episode`) : '';
    return `<article class="anime-card"><a href="${target}" data-link aria-label="${esc(name)}"><div class="poster-wrap">${imageTag(item.poster_url, name)}${!isEpisode ? `<span class="series-rating">${item.score ? `★ ${esc(formatScore(item.score))}` : '★ N/A'}</span><span class="series-status ${complete ? 'complete' : 'ongoing'}">${statusLabel}</span><span class="series-episode-count">${episodeLabel}</span>` : `<span class="poster-tag">${tag}</span><span class="poster-episode">${esc(subtitle)}</span>`}</div></a><div class="anime-card-title"><a href="${target}" data-link>${esc(name)}</a></div></article>`;
  }

  function cards(items, mode = 'anime') {
    if (!items?.length) return t('t_belum_ada_data_anime_jalankan_sinkronisasi');
    return `<div class="card-grid">${items.map(item => card(item, mode)).join('')}</div>`;
  }

  function renderPopular(items) {
    const box = document.getElementById('popular-list');
    if (!box) return;
    if (!items?.length) { box.innerHTML = t('t_belum_ada_anime_di_database'); return; }
    box.innerHTML = items.slice(0, 5).map((item, index) => `<a class="popular-item" href="/anime/${encodeURIComponent(item.slug)}" data-link><span class="popular-rank">${index + 1}</span>${imageTag(item.poster_url, item.title)}<span><strong>${esc(item.title)}</strong><small>${item.genres?.length ? esc(item.genres.slice(0, 3).join(', ')) : esc(item.status || 'Series')}<br>${item.episode_count || 0} episode</small></span></a>`).join('');
  }

  function renderGenres(genres) {
    const select = document.getElementById('filter-genre');
    const cloud = document.getElementById('genre-cloud');
    if (select) select.innerHTML = `<option value="">${esc(t('ui_genre_all', 'Genre: All'))}</option>` + (genres || []).map(g => `<option value="${esc(g)}">${esc(g)}</option>`).join('');
    if (cloud) cloud.innerHTML = genres?.length ? genres.slice(0, 24).map(g => `<a href="/?genre=${encodeURIComponent(g)}" data-genre="${esc(g)}">${esc(g)}</a>`).join('') : `<span class="muted">${esc(t('ui_genres_pending', 'Genre metadata will appear after syncing.'))}</span>`;
  }

  function heroSlidesFromHome(data) {
    const manual = Array.isArray(data.home_slides) ? data.home_slides.filter(item => item && item.enabled !== false && item.title && item.image_url) : [];
    if (manual.length) return manual;
    if (data.home_slider_enabled === false) return [];
    const movies = (data.movies || []).slice(0, 2);
    const hot = (data.hot || []).slice(0, 10 - movies.length);
    return [...hot, ...movies].map(item => ({
      eyebrow: item.media_type === 'movie' ? t('ui_featured_movie', 'FEATURED MOVIE') : t('ui_hot_series_eyebrow', 'HOT SERIES UPDATE'),
      title: item.title,
      description: sinopsisAnime(item) || `${item.year || 'Anime'} · ${item.status || 'Series'} · ${item.episode_count || 0} episode`,
      image_url: item.cover_url || item.poster_url || '',
      poster_url: item.poster_url || '',
      button_label: t('t_lihat_detail'),
      link_url: `/anime/${encodeURIComponent(item.slug)}`
    })).filter(item => item.title && item.image_url);
  }

  function renderHeroSlider(data) {
    if (data.home_slider_enabled === false) return '';
    const slides = heroSlidesFromHome(data);
    if (!slides.length) return t('t_slider_belum_memiliki_konten_tambahkan_sli');
    const slideHtml = slides.map((item, index) => {
      const image = poster(item.image_url || item.poster_url);
      const cardImage = poster(item.poster_url || item.image_url);
      const href = item.link_url || '#';
      const internal = href.startsWith('/') && !href.startsWith('//');
      const linkAttrs = internal ? 'data-link' : 'target="_blank" rel="noopener noreferrer"';
      const button = item.button_label && item.link_url ? `<a class="hero-slide-button" href="${esc(href)}" ${linkAttrs}>${esc(item.button_label)}</a>` : '';
      return `<article class="hero-slide ${index === 0 ? 'active' : ''}" data-hero-slide="${index}" aria-hidden="${index === 0 ? 'false' : 'true'}">
        <img class="hero-slide-backdrop" src="${esc(image)}" alt="" aria-hidden="true" loading="${index === 0 ? 'eager' : 'lazy'}" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src='/assets/images/pattern.png'">
        <div class="hero-slide-overlay"></div>
        <div class="hero-slide-content"><span class="hero-slide-eyebrow">${esc(item.eyebrow || 'ANIMESTREAM FEATURED')}</span><h1>${esc(item.title)}</h1><p>${esc(item.description || '')}</p>${button}</div>
        ${item.poster_url || item.image_url ? `<img class="hero-slide-poster" src="${esc(cardImage)}" alt="Poster ${esc(item.title)}" loading="${index === 0 ? 'eager' : 'lazy'}" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src='/assets/images/no-poster.png'">` : ''}
      </article>`;
    }).join('');
    const dots = slides.map((_, index) => `<button type="button" class="hero-slider-dot${index === 0 ? ' active' : ''}" data-hero-dot="${index}" aria-label="Buka slide ${index + 1}" aria-current="${index === 0 ? 'true' : 'false'}"></button>`).join('');
    return `<section class="hero-slider" data-hero-slider data-autoplay="${data.home_slider_autoplay !== false ? '1' : '0'}" data-interval="${Math.min(20, Math.max(3, Number(data.home_slider_interval) || 6))}" aria-roledescription="carousel" aria-label="Featured anime">
      <div class="hero-slider-stage">${slideHtml}</div>
      ${slides.length > 1 ? `<button type="button" class="hero-slider-arrow prev" data-hero-prev aria-label="Slide sebelumnya">‹</button><button type="button" class="hero-slider-arrow next" data-hero-next aria-label="Slide berikutnya">›</button><div class="hero-slider-footer"><div class="hero-slider-dots">${dots}</div><span class="hero-slider-counter"><b data-hero-current>01</b> / ${String(slides.length).padStart(2, '0')}</span></div>` : ''}
    </section>`;
  }

  function initHeroSlider() {
    if (heroSliderTimer) { clearInterval(heroSliderTimer); heroSliderTimer = null; }
    const root = document.querySelector('[data-hero-slider]');
    if (!root) return;
    const slides = [...root.querySelectorAll('[data-hero-slide]')];
    if (slides.length < 2) return;
    const dots = [...root.querySelectorAll('[data-hero-dot]')];
    const current = root.querySelector('[data-hero-current]');
    let active = 0;
    const show = index => {
      active = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => {
        slide.classList.toggle('active', i === active);
        slide.setAttribute('aria-hidden', i === active ? 'false' : 'true');
      });
      dots.forEach((dot, i) => {
        dot.classList.toggle('active', i === active);
        dot.setAttribute('aria-current', i === active ? 'true' : 'false');
      });
      if (current) current.textContent = String(active + 1).padStart(2, '0');
    };
    const stop = () => { if (heroSliderTimer) { clearInterval(heroSliderTimer); heroSliderTimer = null; } };
    const start = () => {
      stop();
      if (root.dataset.autoplay !== '1') return;
      const seconds = Math.min(20, Math.max(3, Number(root.dataset.interval) || 6));
      heroSliderTimer = setInterval(() => show(active + 1), seconds * 1000);
    };
    root.querySelector('[data-hero-prev]')?.addEventListener('click', () => { show(active - 1); start(); });
    root.querySelector('[data-hero-next]')?.addEventListener('click', () => { show(active + 1); start(); });
    dots.forEach(dot => dot.addEventListener('click', () => { show(Number(dot.dataset.heroDot) || 0); start(); }));
    root.addEventListener('mouseenter', stop);
    root.addEventListener('mouseleave', start);
    root.addEventListener('focusin', stop);
    root.addEventListener('focusout', event => { if (!root.contains(event.relatedTarget)) start(); });
    start();
  }

  function renderHome(data) {
    homeCache = data;
    sidebarLoaded = true;
    applyBranding(data);
    renderPopular(data.hot || []);
    renderGenres(data.genres || []);
    activeAdsSettings = isMember ? IKLAN_KOSONG : (data.ads_settings || activeAdsSettings);
    applySiteStyle(data);
    const featureHtml = renderHeroSlider(data);
    const hotHtml = cards((data.hot || []).slice(0, 5), 'anime');
    const latestHtml = cards(data.latest || [], data.latest_release_mode === 'series' ? 'anime' : 'episode');
    const movieHtml = cards((data.movies || []).slice(0, 5), 'anime');
    const latestStyle = Math.max(1, Math.min(9, Number(data.latest_card_style || 1)));
    const latestSection = section(t('ui_latest_release', 'Latest Release'), latestHtml, 'blue', '/anime').replace('class="section-box"', `class="section-box latest-style-${latestStyle}"`);
    const hotCount = Math.max(0, Number(data.hot_series_count ?? 10));
    const hotSection = hotCount > 0
      ? '<div class="ad-slot ad-home-hot" data-ad-slot="topf"></div>' + section(t('ui_hot_series', 'Hot Series Update'), hotHtml, 'purple', '/anime')
      : '';
    main.innerHTML = featureHtml + hotSection + '<div class="ad-slot ad-home-latest" data-ad-slot="tople"></div>' + latestSection + (data.movies?.length ? section(t('ui_latest_movies', 'Latest Movies'), movieHtml, 'blue', '/movies') : '');
    renderInlineAds();
    mountGlobalAds();
    initHeroSlider();
    setPageSeo(`${publicSiteConfig.site_name || 'AnimeStream'} - Anime Streaming`, t('setting_site_description', '') || data.site_description || publicSiteConfig.site_description || t('t_temukan_anime_dan_episode_terbaru'), '', { '@type': 'WebSite', name: publicSiteConfig.site_name || 'AnimeStream', url: `${publicSiteConfig.site_canonical_url || location.origin}/` });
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
    // Penanda ${...} diisi manual: t() mengembalikan teks apa adanya.
    const subjudulJumlah = t('t_data_total_0_judul_ditemukan_subtitle')
      .split('${data.total || 0}').join(String(data.total || 0))
      .split('${subtitle}').join(subtitle);
    main.innerHTML = pageTitle(title, subjudulJumlah) + `<div class="section-box"><div class="section-body">${cards(data.items || [], 'anime')}</div></div>`;
    setPageSeo(`${title} - ${publicSiteConfig.site_name || 'AnimeStream'}`, `${data.total || 0} ${t('t_judul_anime')} ${subtitle}`);
  }

  async function renderDetail(data) {
    const anime = data.anime;
    const lockedPost = anime.post_member_only === true && !isMember;
    const episodes = Array.isArray(data.episodes) ? data.episodes : [];
    const seasons = Array.isArray(data.seasons) && data.seasons.length ? [...data.seasons] : [...new Set(episodes.map(ep => ep.season_label || 'Season 1'))];
    const seasonSort = value => { const match = String(value).match(/Season\s*(\d+)(?:\s+Part\s*(\d+))?/i); return match ? Number(match[1]) * 100 + Number(match[2] || 0) : 0; };
    seasons.sort((a, b) => seasonSort(a) - seasonSort(b) || String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' }));
    const firstSeason = seasons[0] || 'Season 1';
    const trailer = urlSafe(anime.trailer_url);

    // Skip the batch query when the D1 relationship check finds no possible batch.
    // If a batch exists, reuse the D1 batch catalogue response for 60 seconds.
    let availableBatches = [];
    if (anime.has_batch) {
      try {
        let batchData = batchListCache;
        if (!batchData || Date.now() - batchListCacheAt > 60000) {
          batchData = await api('/api/batches');
          batchListCache = batchData;
          batchListCacheAt = Date.now();
        }
        availableBatches = (batchData.items || []).filter(batch => batchBelongsToSeries(batch, anime));
      } catch (_) { availableBatches = []; }
    }

    const batchForSeason = seasons.map((season, index) => {
      const explicit = availableBatches.filter(batch => getBatchSeasonLabel(batch.title) === season);
      if (explicit.length) return { season, batch: explicit[0] };
      const unnumbered = availableBatches.filter(batch => !getBatchSeasonLabel(batch.title));
      const firstSeasonLabel = seasons[0] || 'Season 1';
      const canUseUnnumbered = seasons.length === 1 || season === firstSeasonLabel || season === 'Movie';
      return { season, batch: canUseUnnumbered ? (unnumbered[0] || null) : null };
    }).filter(entry => entry.batch);

    const batchSection = !lockedPost && batchForSeason.length ? `
      <section class="section-box series-batch-box">
        <div class="section-heading blue"><span>${esc(t('ui_download_batch_prefix', 'Download Batch'))} ${esc(anime.title)}</span><span class="series-episode-total">${batchForSeason.length} Season</span></div>
        <div class="season-tabs batch-season-tabs" aria-label="${esc(t('ui_download_batch_prefix', 'Download Batch'))}">
          ${batchForSeason.map(entry => entry.batch.download_member_only && !isMember
            ? `<span class="season-tab batch-season-link" style="cursor:default;opacity:.7">${esc(entry.season)} · Member</span>`
            : `<a class="season-tab batch-season-link" href="${esc(urlSafe(entry.batch.download_url) || r2DrivePageUrl(entry.batch.id))}" target="_blank" rel="noopener noreferrer">${esc(entry.season)}</a>`).join('')}
        </div>
      </section>` : '';

    const seasonTabs = seasons.map(season => `<button class="season-tab ${season === firstSeason ? 'active' : ''}" type="button" data-season-tab="${esc(season)}">${esc(season)}</button>`).join('');
    const episodeOrder = publicSiteConfig.episode_sort_order === 'desc' ? 'desc' : 'asc';
    const episodeNumber = ep => {
      const value = Number(ep?.number);
      if (Number.isFinite(value) && value > 0) return value;
      const label = `${ep?.label || ''} ${ep?.title || ''}`;
      const match = label.match(/(?:episode|episodes|ep|eps|e)\s*0*(\d+(?:\.\d+)?)/i);
      return match ? Number(match[1]) : null;
    };
    const seasonPanels = lockedPost ? `<div class="empty-state"><strong>${esc(t('ui_member_only_post', 'This post is for members only.'))}</strong><p>${esc(t('ui_member_only_post_desc', 'Episode lists and download links are available for members only.'))} <a href="/cara-jadi-member" style="color:#58a6ff">${esc(t('ui_view_member_plans', 'View member plans'))}</a> ${esc(t('ui_to_unlock_access', 'to unlock access.'))}</p></div>` : seasons.map(season => {
      const items = episodes.filter(ep => (ep.season_label || 'Season 1') === season).sort((a, b) => {
        const na = episodeNumber(a), nb = episodeNumber(b);
        if (na !== null && nb !== null && na !== nb) return episodeOrder === 'asc' ? na - nb : nb - na;
        if (na !== null && nb === null) return -1;
        if (na === null && nb !== null) return 1;
        const left = String(a.label || a.title || '');
        const right = String(b.label || b.title || '');
        const natural = left.localeCompare(right, undefined, { numeric: true, sensitivity: 'base' });
        return episodeOrder === 'asc' ? natural : -natural;
      });
      const list = items.length ? `<div class="series-episode-table"><div class="series-episode-head"><span>${t('t_episode_kolom')}</span><span>${t('t_judul_episode_kolom')}</span><span>${t('t_status_kolom')}</span></div><ul class="episode-list">${items.map(ep => `<li><a href="/episode/${encodeURIComponent(episodePermalink(ep))}" data-link><span class="episode-num">${esc(ep.label || `Episode ${ep.number}`)}</span><span class="episode-name">${esc(anime.title)} ${esc(ep.label || '')}</span><span class="episode-date">${t('t_tersedia_nonton')}</span></a></li>`).join('')}</ul></div>` : '<div class="empty-state">' + t('t_belum_episode_season') + '</div>';
      return `<section class="season-panel ${season === firstSeason ? 'active' : ''}" data-season-panel="${esc(season)}"><div class="season-panel-heading"><strong>${esc(season)}</strong><span>${items.length} episode</span></div>${list}</section>`;
    }).join('');
    const backdrop = anime.cover_url || anime.poster_url || '';
    const imageSource = anime.metadata_source ? `<span class="meta-source">${esc(t('ui_metadata_source', 'Metadata source'))}: ${esc(anime.metadata_source)}</span>` : '';
    main.innerHTML = `<div class="anime-detail wp-series-detail">
      <section class="detail-banner" style="background-image:url('${poster(backdrop)}')">
        <div class="detail-info">
          ${imageTag(anime.poster_url, anime.title, "detail-poster")}
          <div class="detail-text">
            <div class="series-kicker">ANIME SERIES</div>
            <h1>${esc(anime.title)}</h1>
            <div class="alt-title">${anime.year ? esc(anime.year) : 'Anime'}${anime.season ? ` · ${esc(anime.season)}` : ''}</div>
            <div class="detail-score">★ ${esc(formatScore(anime.score))}</div>
            <div class="detail-meta"><span>Status: ${esc(anime.status || t('t_belum_diketahui'))}</span><span>${esc(t('ui_type_label', 'Type'))}: ${esc(anime.media_type === 'movie' ? 'Movie' : 'TV')}</span><span>${esc(t('ui_total_episode_meta', 'Total Episodes'))}: ${episodes.length}</span>${imageSource}</div>
            <div class="series-source-links">${anime.mal_id ? `<a href="https://myanimelist.net/anime/${encodeURIComponent(anime.mal_id)}" target="_blank" rel="noopener noreferrer">MAL</a>` : ''}${anime.anilist_id ? `<a href="https://anilist.co/anime/${encodeURIComponent(anime.anilist_id)}" target="_blank" rel="noopener noreferrer">AniList</a>` : ''}${anime.ann_id ? `<a href="https://www.animenewsnetwork.com/encyclopedia/anime.php?id=${encodeURIComponent(anime.ann_id)}" target="_blank" rel="noopener noreferrer">Full details at Anime News Network →</a>` : ''}</div>
            <p class="synopsis">${esc(sinopsisAnime(anime) || t('t_sinopsis_belum_ditemukan_kamu_dapat_mencob'))}</p>
            <div class="genre-pills">${(anime.genres || []).map(g => `<span>${esc(g)}</span>`).join('')}</div>
            <div class="series-action-row">${bookmarkButton(anime.slug)}${trailer ? `<button class="primary-button trailer-button" type="button" data-trailer-open="${esc(trailer)}" data-trailer-title="${esc(anime.title)}">▶ ${esc(t('ui_watch_trailer', 'Watch Trailer'))}</button>` : ''}</div>
          </div>
        </div>
      </section>
      <section class="series-info-strip"><span><b>Series</b> ${esc(anime.title)}</span><span><b>${esc(t('ui_total_seasons', 'Seasons'))}</b> ${seasons.length}</span><span><b>${esc(t('ui_total_episodes', 'Episodes'))}</b> ${episodes.length}</span><span><b>Metadata</b> ${esc(anime.metadata_status || 'pending')}</span></section>
    </div>
    <section class="section-box series-episodes-box"><div class="section-heading blue"><span>${esc(t('ui_episode_list_prefix', 'Episode List'))} ${esc(anime.title)}</span><span class="series-episode-total">${episodes.length} Episode</span></div>
      <div class="season-tabs" role="tablist" aria-label="${esc(t('t_pilih_season'))}">${seasonTabs}</div>
      <div class="season-panels">${seasonPanels || t('t_episode_belum_tersedia')}</div>
    </section>
    ${batchSection}`;
    setPageSeo(`${anime.title} - ${publicSiteConfig.site_name || 'AnimeStream'}`, sinopsisAnime(anime) || `${t('ui_anime_seo_desc', 'Information, seasons, and episode list for')} ${anime.title}.`, anime.poster_url || anime.cover_url || '', { '@type': 'TVSeries', name: anime.title, description: sinopsisAnime(anime) || '', image: anime.poster_url || '', url: `${location.origin}${location.pathname}` });
    markNav('/anime');
  }

  function navigationEpisodeNumber(item) {
    const value = Number(item?.number);
    if (Number.isFinite(value) && (value > 0 || /(?:episode|ep|eps|e)\s*0*0\b/i.test(String(item?.label || item?.title || '')))) return value;
    const match = `${item?.label || ''} ${item?.title || ''}`.match(/(?:episode|episodes|ep|eps|e)\s*0*(\d+(?:\.\d+)?)/i);
    return match ? Number(match[1]) : null;
  }

  function navigationSeasonParts(value) {
    const match = String(value || 'Season 1').match(/season\s*0*(\d+)(?:\s*part\s*0*(\d+))?/i);
    return [Number(match?.[1] || 1), Number(match?.[2] || 0)];
  }

  function renderEpisodeNavigation(ep, navigation) {
    const items = (Array.isArray(navigation) ? [...navigation] : []).filter(item => item?.anime_slug === ep.anime_slug);
    items.sort((a, b) => {
      const [seasonA, partA] = navigationSeasonParts(a.season_label);
      const [seasonB, partB] = navigationSeasonParts(b.season_label);
      if (seasonA !== seasonB) return seasonA - seasonB;
      if (partA !== partB) return partA - partB;
      const numberA = navigationEpisodeNumber(a);
      const numberB = navigationEpisodeNumber(b);
      if (numberA !== null && numberB !== null && numberA !== numberB) return numberA - numberB;
      if (numberA !== null && numberB === null) return -1;
      if (numberA === null && numberB !== null) return 1;
      return String(a.label || a.title || '').localeCompare(String(b.label || b.title || ''), undefined, { numeric: true, sensitivity: 'base' });
    });
    let index = items.findIndex(item => item.slug === ep.slug);
    if (index < 0) {
      const number = navigationEpisodeNumber(ep);
      index = items.findIndex(item => item.anime_slug === ep.anime_slug && item.season_label === ep.season_label && navigationEpisodeNumber(item) === number);
    }
    const previous = index > 0 ? items[index - 1] : null;
    const next = index >= 0 && index < items.length - 1 ? items[index + 1] : null;
    const prevLabel = esc(t('ui_prev_btn', '‹ Prev'));
    const nextLabel = esc(t('ui_next_btn', 'Next ›'));
    const previousControl = previous
      ? `<a class="episode-nav-button episode-nav-prev" href="/episode/${encodeURIComponent(previous.slug)}" data-link>${prevLabel}</a>`
      : `<span class="episode-nav-button episode-nav-prev is-disabled" aria-disabled="true">${prevLabel}</span>`;
    const nextControl = next
      ? `<a class="episode-nav-button episode-nav-next" href="/episode/${encodeURIComponent(next.slug)}" data-link>${nextLabel}</a>`
      : `<span class="episode-nav-button episode-nav-next is-disabled" aria-disabled="true">${nextLabel}</span>`;
    // Markup navigasi ada di kamus bahasa (agar ikut dua bahasa), tetapi penandanya
    // harus diisi di sini — tanpa ini, ${previousControl}/${nextControl} tampil mentah.
    return t('t_previouscontrol_semua_episode_nextcontrol')
      .split('${previousControl}').join(previousControl)
      .split('${nextControl}').join(nextControl)
      .split('${encodeURIComponent(ep.anime_slug)}').join(encodeURIComponent(ep.anime_slug));
  }

  let activeDirectPlayer = null;
  let activeDirectKeyHandler = null;
  let activeResumeTimer = null;
  const WATCH_HISTORY_KEY = 'animestream_watch_progress_v1';

  function formatPlayerTime(seconds) {
    const total = Math.max(0, Math.floor(Number(seconds) || 0));
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    const pad = n => String(n).padStart(2, '0');
    return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
  }

  function readWatchHistoryMap() {
    try {
      const raw = JSON.parse(localStorage.getItem(WATCH_HISTORY_KEY) || '{}');
      return raw && typeof raw === 'object' ? raw : {};
    } catch (e) { return {}; }
  }

  function getWatchProgress(epId) {
    if (!epId) return null;
    const map = readWatchHistoryMap();
    const item = map[String(epId)];
    if (!item || !Number.isFinite(Number(item.time))) return null;
    const t = Number(item.time);
    const dur = Number(item.duration || 0);
    if (t < 5) return null;
    if (dur > 30 && t >= dur - 12) return null;
    return { time: t, duration: dur, updatedAt: Number(item.updatedAt || 0) };
  }

  function saveWatchProgress(epId, currentTime, duration) {
    if (!epId) return;
    const t = Number(currentTime || 0);
    const dur = Number(duration || 0);
    if (!Number.isFinite(t) || t < 5) return;
    const map = readWatchHistoryMap();
    if (dur > 30 && t >= dur - 12) {
      delete map[String(epId)];
    } else {
      map[String(epId)] = { time: Math.floor(t), duration: Math.floor(dur || 0), updatedAt: Date.now() };
      const keys = Object.keys(map);
      if (keys.length > 200) {
        keys.sort((a, b) => (map[a]?.updatedAt || 0) - (map[b]?.updatedAt || 0));
        for (let k = 0; k < keys.length - 200; k++) delete map[keys[k]];
      }
    }
    try { localStorage.setItem(WATCH_HISTORY_KEY, JSON.stringify(map)); } catch (e) { /* abaikan */ }
  }

  function clearWatchProgress(epId) {
    if (!epId) return;
    const map = readWatchHistoryMap();
    if (!(String(epId) in map)) return;
    delete map[String(epId)];
    try { localStorage.setItem(WATCH_HISTORY_KEY, JSON.stringify(map)); } catch (e) { /* abaikan */ }
  }

  function destroyDirectStreamPlayer() {
    if (activeResumeTimer) {
      clearInterval(activeResumeTimer);
      activeResumeTimer = null;
    }
    if (activeDirectKeyHandler) {
      document.removeEventListener('keydown', activeDirectKeyHandler);
      activeDirectKeyHandler = null;
    }
    if (activeDirectPlayer && typeof activeDirectPlayer.destroy === 'function') {
      try { activeDirectPlayer.destroy(); } catch (e) { /* abaikan */ }
    }
    activeDirectPlayer = null;
  }

  function directStreamPlayerHtml(ep) {
    const sources = Array.isArray(ep?.stream_sources) ? ep.stream_sources.filter(s => s && s.url && s.value) : [];
    if (!sources.length) return '';
    const sorted = [...sources].sort((a, b) => Number(b.value || 0) - Number(a.value || 0));
    const autoPick = sorted[0];
    const posterUrl = urlSafe(mediaUrl(ep.anime_poster_url || ep.poster_url || '')) || '';
    const isId = bahasaAktif() === 'id';
    const btnText = isId ? `Kualitas (Auto · ${autoPick.label}) ▾` : `Quality (Auto · ${autoPick.label}) ▾`;
    const autoLabel = `Auto (${autoPick.label})`;
    const menuItems = [
      `<button type="button" class="as-quality-item active" data-q-value="auto">${esc(autoLabel)}</button>`,
      `<div class="as-quality-separator"></div>`,
      ...sorted.map(s => `<button type="button" class="as-quality-item" data-q-value="${esc(s.value)}">${esc(s.label)}</button>`)
    ].join('');
    return `<div class="direct-player-shell" id="as-direct-shell">
      <div class="as-quality-wrap" id="as-quality-wrap">
        <button type="button" class="as-quality-btn" id="as-quality-btn" aria-expanded="false">${esc(btnText)}</button>
        <div class="as-quality-menu" id="as-quality-menu" hidden>${menuItems}</div>
      </div>
      <video id="as-direct-player" class="direct-player-video" playsinline controls controlsList="nodownload" preload="metadata"${posterUrl ? ` poster="${esc(posterUrl)}"` : ''}></video>
      <div class="as-player-toast" id="as-player-toast" hidden></div>
      <div class="as-resume-overlay" id="as-resume-overlay" hidden>
        <div class="as-resume-card" role="dialog" aria-modal="true" aria-labelledby="as-resume-title">
          <h3 class="as-resume-title" id="as-resume-title"></h3>
          <p class="as-resume-desc" id="as-resume-desc"></p>
          <p class="as-resume-countdown" id="as-resume-countdown"></p>
          <div class="as-resume-actions">
            <button type="button" class="as-resume-btn as-resume-btn-primary" id="as-resume-continue"></button>
            <button type="button" class="as-resume-btn as-resume-btn-secondary" id="as-resume-restart"></button>
          </div>
        </div>
      </div>
    </div>`;
  }

  function mountDirectStreamPlayer(ep) {
    destroyDirectStreamPlayer();
    const shell = document.getElementById('as-direct-shell');
    const video = document.getElementById('as-direct-player');
    const sources = Array.isArray(ep?.stream_sources) ? ep.stream_sources.filter(s => s && s.url && s.value) : [];
    if (!shell || !video || !sources.length) return;

    const sorted = [...sources].sort((a, b) => Number(b.value || 0) - Number(a.value || 0));
    const autoPick = sorted[0];
    const isId = bahasaAktif() === 'id';
    const toastEl = document.getElementById('as-player-toast');
    let toastTimer = null;
    const showPlayerToast = (msg, durationMs = 1500) => {
      if (!toastEl) return;
      toastEl.textContent = msg;
      toastEl.hidden = false;
      clearTimeout(toastTimer);
      if (durationMs > 0) {
        toastTimer = setTimeout(() => { toastEl.hidden = true; }, durationMs);
      }
    };

    const VOL_KEY = 'animestream_player_volume';
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    let savedVol = 0.5;
    try {
      const v = Number(localStorage.getItem(VOL_KEY));
      if (Number.isFinite(v) && v >= 0 && v <= 1) savedVol = v;
    } catch (e) { /* abaikan */ }

    let currentSource = autoPick;
    let autoMode = true;
    let isSwitchingQuality = false;
    let autoLocked = false;
    let autoElapsedMs = 0;
    let autoLastTickAt = 0;
    let stallStartAt = 0;
    let lowBufferStartAt = 0;
    let ignoreBufferUntil = 0;
    let fallbackDone = false;

    const AUTO_WINDOW_MS = 60 * 1000;
    const BUFFER_CONFIRM_MS = 1800;
    const LOW_BUFFER_SECONDS = 3.5;
    const LOW_BUFFER_CONFIRM_MS = 5500;

    const resetAutoObservation = () => {
      autoLocked = false;
      autoElapsedMs = 0;
      autoLastTickAt = 0;
      stallStartAt = 0;
      lowBufferStartAt = 0;
    };

    const getBufferedAhead = () => {
      if (!video || !video.buffered || !Number.isFinite(video.currentTime)) return 0;
      for (let i = 0; i < video.buffered.length; i++) {
        const s = video.buffered.start(i);
        const e = video.buffered.end(i);
        if (video.currentTime >= s - 0.35 && video.currentTime <= e + 0.25) {
          return Math.max(0, e - video.currentTime);
        }
      }
      return 0;
    };

    const applyVideoSrc = (srcObj, seekTo = 0, autoPlay = false, announceText = '') => {
      currentSource = srcObj;
      isSwitchingQuality = Boolean(announceText);
      if (announceText) showPlayerToast(announceText, 12000);
      ignoreBufferUntil = Date.now() + 2800;
      stallStartAt = 0;
      lowBufferStartAt = 0;
      autoLastTickAt = 0;

      const finishSwitch = () => {
        if (!isSwitchingQuality) return;
        isSwitchingQuality = false;
        showPlayerToast(isId ? `Kualitas aktif: ${srcObj.label}` : `Quality active: ${srcObj.label}`, 1500);
      };

      video.src = srcObj.url;
      video.load();
      video.addEventListener('canplay', finishSwitch, { once: true });
      video.addEventListener('playing', finishSwitch, { once: true });
      if (seekTo > 0 || autoPlay) {
        const onMeta = () => {
          if (seekTo > 0 && Number.isFinite(video.duration)) {
            video.currentTime = Math.min(seekTo, Math.max(0, video.duration - 0.5));
          }
          if (autoPlay) video.play().catch(() => {});
        };
        video.addEventListener('loadedmetadata', onMeta, { once: true });
      }
    };

    video.addEventListener('error', () => {
      if (fallbackDone || !ep.embed_url) return;
      fallbackDone = true;
      destroyDirectStreamPlayer();
      const frame = shell.parentElement;
      if (frame) {
        const overlay = frame.querySelector('[data-ad-slot="overplay"]');
        frame.innerHTML = litePlayerHtml({ src: urlSafe(ep.embed_url), poster: ep.anime_poster_url || ep.poster_url, title: `${ep.anime_title} · ${ep.label || ep.title}`, label: ep.season_label || 'Season 1' });
        if (overlay) frame.appendChild(overlay);
      }
    });

    applyVideoSrc(autoPick, 0, false);

    if (typeof window.Plyr === 'function') {
      const plyr = new window.Plyr(video, {
        controls: ['play-large', 'play', 'progress', 'current-time', 'duration', 'mute', 'volume', 'pip', 'fullscreen'],
        storage: { enabled: false },
        keyboard: { focused: false, global: false },
        seekTime: 10,
        invertTime: false,
        clickToPlay: true,
        tooltips: { controls: true, seek: true }
      });
      activeDirectPlayer = plyr;
      const applyVol = () => {
        if (!isIOS) {
          plyr.volume = savedVol;
          const range = shell.querySelector('.plyr__volume input[type="range"]');
          if (range) {
            const pct = Math.round(savedVol * 100);
            range.style.background = `linear-gradient(to right,#0c70de 0%,#0c70de ${pct}%,rgba(255,255,255,.3) ${pct}%,rgba(255,255,255,.3) 100%)`;
          }
        } else {
          const range = shell.querySelector('.plyr__volume input[type="range"]');
          if (range) range.disabled = true;
        }
      };
      plyr.on('ready', () => {
        applyVol();
        const coverCandidate = urlSafe(mediaUrl(ep.anime_cover_url || ''));
        if (coverCandidate && coverCandidate !== urlSafe(mediaUrl(ep.anime_poster_url || ep.poster_url || ''))) {
          const probe = new Image();
          probe.onload = () => {
            if (probe.naturalWidth >= probe.naturalHeight * 1.25 && document.body.contains(shell)) {
              shell.classList.add('is-landscape-poster');
              const posterEl = shell.querySelector('.plyr__poster');
              if (posterEl) posterEl.style.backgroundImage = `url("${coverCandidate.replace(/"/g, '%22')}")`;
            }
          };
          probe.src = coverCandidate;
        }
      });
      video.addEventListener('loadedmetadata', applyVol);
      plyr.on('volumechange', () => {
        if (isIOS) return;
        savedVol = Math.max(0, Math.min(1, Number(plyr.volume) || 0));
        try { localStorage.setItem(VOL_KEY, String(savedVol)); } catch (e) { /* abaikan */ }
        const range = shell.querySelector('.plyr__volume input[type="range"]');
        if (range) {
          const pct = Math.round(savedVol * 100);
          range.style.background = `linear-gradient(to right,#0c70de 0%,#0c70de ${pct}%,rgba(255,255,255,.3) ${pct}%,rgba(255,255,255,.3) 100%)`;
        }
      });
    } else if (!isIOS) {
      video.volume = savedVol;
    }

    const qWrap = document.getElementById('as-quality-wrap');
    const qBtn = document.getElementById('as-quality-btn');
    const qMenu = document.getElementById('as-quality-menu');
    const syncQualityButtonLabel = () => {
      if (!qBtn) return;
      qBtn.textContent = autoMode
        ? (isId ? `Kualitas (Auto · ${currentSource.label}) ▾` : `Quality (Auto · ${currentSource.label}) ▾`)
        : (isId ? `Kualitas (${currentSource.label}) ▾` : `Quality (${currentSource.label}) ▾`);
    };

    const stepDownAutoQuality = () => {
      if (!autoMode || autoLocked || isSwitchingQuality) return false;
      const curIdx = sorted.findIndex(s => String(s.value) === String(currentSource.value));
      if (curIdx < 0 || curIdx >= sorted.length - 1) {
        autoLocked = true;
        stallStartAt = 0;
        lowBufferStartAt = 0;
        return false;
      }
      const nextSource = sorted[curIdx + 1];
      const wasPlaying = !video.paused && !video.ended;
      const tNow = video.currentTime || 0;
      resetAutoObservation();
      applyVideoSrc(
        nextSource,
        tNow,
        wasPlaying,
        isId
          ? `Buffering terdeteksi, menurunkan kualitas ke ${nextSource.label}...`
          : `Buffering detected, lowering quality to ${nextSource.label}...`
      );
      syncQualityButtonLabel();
      return true;
    };

    const markBuffer = () => {
      if (!autoMode || autoLocked || isSwitchingQuality || video.paused || video.ended || video.seeking) return;
      if (Date.now() < ignoreBufferUntil) return;
      if (!stallStartAt) stallStartAt = Date.now();
    };
    video.addEventListener('waiting', markBuffer);
    video.addEventListener('stalled', markBuffer);
    video.addEventListener('seeking', () => { stallStartAt = 0; lowBufferStartAt = 0; autoLastTickAt = 0; });
    video.addEventListener('pause', () => { if (!isSwitchingQuality) { stallStartAt = 0; lowBufferStartAt = 0; autoLastTickAt = 0; } });
    video.addEventListener('playing', () => {
      if (stallStartAt && !isSwitchingQuality && (Date.now() - stallStartAt) >= BUFFER_CONFIRM_MS) {
        stepDownAutoQuality();
      } else {
        stallStartAt = 0;
        lowBufferStartAt = 0;
      }
    });

    const autoWatchInterval = setInterval(() => {
      if (!document.body.contains(video)) { clearInterval(autoWatchInterval); return; }
      if (!autoMode || autoLocked || isSwitchingQuality || video.paused || video.ended || video.seeking) {
        autoLastTickAt = 0;
        return;
      }
      const now = Date.now();
      if (now < ignoreBufferUntil) {
        autoLastTickAt = now;
        return;
      }
      if (stallStartAt && (now - stallStartAt) >= BUFFER_CONFIRM_MS) {
        stepDownAutoQuality();
        return;
      }
      if (video.readyState < 3) {
        if (!stallStartAt) stallStartAt = now;
        if ((now - stallStartAt) >= BUFFER_CONFIRM_MS) stepDownAutoQuality();
        autoLastTickAt = 0;
        return;
      }
      if (video.currentTime > 6) {
        const ahead = getBufferedAhead();
        if (ahead < LOW_BUFFER_SECONDS) {
          if (!lowBufferStartAt) lowBufferStartAt = now;
          if ((now - lowBufferStartAt) >= LOW_BUFFER_CONFIRM_MS) {
            stepDownAutoQuality();
            return;
          }
          autoLastTickAt = 0;
          return;
        }
      }
      lowBufferStartAt = 0;
      if (autoLastTickAt > 0) {
        autoElapsedMs += Math.min(2000, Math.max(0, now - autoLastTickAt));
      }
      autoLastTickAt = now;
      if (autoElapsedMs >= AUTO_WINDOW_MS) {
        autoLocked = true;
        autoLastTickAt = 0;
      }
    }, 1000);

    if (qWrap && qBtn && qMenu) {
      qBtn.addEventListener('click', ev => {
        ev.stopPropagation();
        const open = !qMenu.hidden;
        qMenu.hidden = open;
        qBtn.setAttribute('aria-expanded', open ? 'false' : 'true');
      });
      qMenu.addEventListener('click', ev => {
        const item = ev.target.closest('.as-quality-item');
        if (!item) return;
        const val = item.getAttribute('data-q-value');
        qMenu.querySelectorAll('.as-quality-item').forEach(b => b.classList.remove('active'));
        item.classList.add('active');
        qMenu.hidden = true;
        qBtn.setAttribute('aria-expanded', 'false');
        autoMode = val === 'auto';
        const target = autoMode ? autoPick : (sorted.find(s => String(s.value) === String(val)) || autoPick);
        resetAutoObservation();
        if (target.url !== currentSource.url) {
          const wasPlaying = !video.paused;
          const tNow = video.currentTime || 0;
          const msg = autoMode
            ? (isId ? `Sedang mengganti kualitas ke Auto (${target.label})...` : `Switching quality to Auto (${target.label})...`)
            : (isId ? `Sedang mengganti kualitas ke ${target.label}...` : `Switching quality to ${target.label}...`);
          applyVideoSrc(target, tNow, wasPlaying, msg);
        } else {
          showPlayerToast(autoMode ? `Auto (${target.label})` : target.label, 1400);
        }
        syncQualityButtonLabel();
      });
      document.addEventListener('click', ev => {
        if (!qWrap.contains(ev.target)) {
          qMenu.hidden = true;
          qBtn.setAttribute('aria-expanded', 'false');
        }
      });
    }

    let lastTap = { time: 0, side: '', x: 0, y: 0 };
    shell.addEventListener('touchend', ev => {
      if (ev.target.closest('.plyr__controls,.plyr__menu,.as-quality-wrap,.as-player-toast')) return;
      const touch = ev.changedTouches && ev.changedTouches[0];
      if (!touch) return;
      const rect = shell.getBoundingClientRect();
      const relX = (touch.clientX - rect.left) / Math.max(1, rect.width);
      const side = relX < 0.35 ? 'left' : (relX > 0.65 ? 'right' : '');
      if (!side) return;
      const now = Date.now();
      const dist = Math.hypot(touch.clientX - lastTap.x, touch.clientY - lastTap.y);
      if (lastTap.side === side && (now - lastTap.time) <= 340 && dist <= 90) {
        const delta = side === 'left' ? -10 : 10;
        video.currentTime = Math.max(0, Math.min(video.duration || 1e9, (video.currentTime || 0) + delta));
        showPlayerToast(delta < 0 ? '-10 detik' : '+10 detik');
        lastTap.time = 0;
      } else {
        lastTap = { time: now, side, x: touch.clientX, y: touch.clientY };
      }
    }, { passive: true });

    // Simpan history waktu tonton secara berkala agar bisa dilanjutkan bila halaman tertutup/terhapus
    let lastSavedAt = 0;
    const persistNow = () => {
      if (!video || video.seeking) return;
      saveWatchProgress(ep.id, video.currentTime, video.duration);
    };
    video.addEventListener('timeupdate', () => {
      const now = Date.now();
      if (now - lastSavedAt >= 2000) {
        lastSavedAt = now;
        persistNow();
      }
    });
    video.addEventListener('pause', persistNow);
    video.addEventListener('seeked', persistNow);
    video.addEventListener('ended', () => clearWatchProgress(ep.id));
    window.addEventListener('pagehide', persistNow, { once: true });

    // Tampilkan popup lanjut / mulai dari awal dengan hitung mundur otomatis bila ada history
    const savedProgress = getWatchProgress(ep.id);
    const resumeOverlay = document.getElementById('as-resume-overlay');
    if (savedProgress && resumeOverlay) {
      const titleEl = document.getElementById('as-resume-title');
      const descEl = document.getElementById('as-resume-desc');
      const countEl = document.getElementById('as-resume-countdown');
      const btnContinue = document.getElementById('as-resume-continue');
      const btnRestart = document.getElementById('as-resume-restart');
      const timeLabel = formatPlayerTime(savedProgress.time);

      if (titleEl) titleEl.textContent = isId ? 'Riwayat tontonan ditemukan' : 'Watch history found';
      if (descEl) descEl.textContent = isId
        ? `Kamu terakhir menonton video ini pada menit ${timeLabel}.`
        : `You last watched this video at ${timeLabel}.`;
      if (btnContinue) btnContinue.textContent = isId ? `Lanjutkan (${timeLabel})` : `Resume (${timeLabel})`;
      if (btnRestart) btnRestart.textContent = isId ? 'Mulai dari Awal' : 'Start Over';

      let remaining = 8;
      const updateCountdownText = () => {
        if (!countEl) return;
        countEl.textContent = isId
          ? `Otomatis mulai dari awal dalam ${remaining} detik…`
          : `Auto-starting from beginning in ${remaining}s…`;
      };
      updateCountdownText();
      resumeOverlay.hidden = false;

      const closeResumePrompt = () => {
        if (activeResumeTimer) {
          clearInterval(activeResumeTimer);
          activeResumeTimer = null;
        }
        resumeOverlay.hidden = true;
      };

      const startAtTime = targetTime => {
        closeResumePrompt();
        const seekAndPlay = () => {
          const maxSeek = Number.isFinite(video.duration) && video.duration > 1 ? video.duration - 0.5 : targetTime;
          video.currentTime = Math.max(0, Math.min(targetTime, maxSeek));
          video.play().catch(() => {});
        };
        if (video.readyState >= 1) seekAndPlay();
        else video.addEventListener('loadedmetadata', seekAndPlay, { once: true });
      };

      if (btnContinue) {
        btnContinue.addEventListener('click', () => startAtTime(savedProgress.time));
      }
      if (btnRestart) {
        btnRestart.addEventListener('click', () => {
          clearWatchProgress(ep.id);
          startAtTime(0);
        });
      }
      video.addEventListener('play', () => {
        if (!resumeOverlay.hidden) closeResumePrompt();
      }, { once: true });

      activeResumeTimer = setInterval(() => {
        remaining -= 1;
        if (remaining <= 0) {
          clearWatchProgress(ep.id);
          startAtTime(0);
        } else {
          updateCountdownText();
        }
      }, 1000);
    }

    if (!window.matchMedia('(pointer: coarse)').matches) {
      activeDirectKeyHandler = ev => {
        if (!document.body.contains(video)) return;
        const tag = (ev.target && ev.target.tagName) ? ev.target.tagName.toLowerCase() : '';
        if (tag === 'input' || tag === 'textarea' || tag === 'select' || ev.target?.isContentEditable) return;
        if (ev.key === 'ArrowLeft') {
          ev.preventDefault();
          video.currentTime = Math.max(0, (video.currentTime || 0) - 10);
          showPlayerToast('-10s');
        } else if (ev.key === 'ArrowRight') {
          ev.preventDefault();
          video.currentTime = Math.min(video.duration || 1e9, (video.currentTime || 0) + 10);
          showPlayerToast('+10s');
        } else if (ev.key === 'ArrowUp' && !isIOS) {
          ev.preventDefault();
          const v = Math.min(1, (activeDirectPlayer ? activeDirectPlayer.volume : video.volume) + 0.05);
          if (activeDirectPlayer) activeDirectPlayer.volume = v; else video.volume = v;
          showPlayerToast(`Volume ${Math.round(v * 100)}%`);
        } else if (ev.key === 'ArrowDown' && !isIOS) {
          ev.preventDefault();
          const v = Math.max(0, (activeDirectPlayer ? activeDirectPlayer.volume : video.volume) - 0.05);
          if (activeDirectPlayer) activeDirectPlayer.volume = v; else video.volume = v;
          showPlayerToast(`Volume ${Math.round(v * 100)}%`);
        }
      };
      document.addEventListener('keydown', activeDirectKeyHandler);
    }
  }

  function renderWatch(data) {
    const ep = data.episode;
    if (ep.anime_post_member_only === true && !isMember) {
      main.innerHTML = pageTitle(ep.anime_title, t('ui_member_only_post', 'This post is for members only.')) + `<div class="empty-state"><strong>${esc(t('ui_member_only_ep_title', 'This episode is locked for members.'))}</strong><p>${esc(t('ui_member_only_ep_desc', 'This anime post is marked for members only.'))} <a href="/cara-jadi-member" style="color:#58a6ff">${esc(t('ui_view_member_plans', 'View member plans'))}</a> ${esc(t('ui_to_unlock_access', 'to unlock access.'))}</p></div>`;
      markNav('/anime');
      return;
    }
    const episodeTitle = `${ep.anime_title} ${ep.label || ep.title}`.trim();
    const navigation = renderEpisodeNavigation(ep, data.navigation || []);
    const directPlayer = directStreamPlayerHtml(ep);
    const playerMarkup = directPlayer || litePlayerHtml({ src: urlSafe(ep.embed_url), poster: ep.anime_poster_url || ep.poster_url, title: `${ep.anime_title} · ${ep.label || ep.title}`, label: ep.season_label || 'Season 1' });
    main.innerHTML = `<div class="page-title"><h1>${esc(ep.anime_title)}</h1><p>${esc(ep.season_label || 'Season 1')} · ${esc(ep.label || ep.title)}</p></div><div class="ad-slot ad-reader-top" data-ad-slot="reader1"></div><section class="watch-shell"><div class="watch-head"><h1>${esc(ep.anime_title)} · ${esc(ep.season_label || 'Season 1')} · ${esc(ep.label || ep.title)}</h1></div><div class="player-frame">${playerMarkup}<div class="ad-slot ad-player-overlay" data-ad-slot="overplay"></div></div></section><div class="ad-slot ad-reader-bottom" data-ad-slot="reader2"></div>${navigation}${renderDownloadPanel(episodeTitle, ep.id, ep.download_url, ep.download_member_only)}`;
    if (directPlayer) mountDirectStreamPlayer(ep);
    else destroyDirectStreamPlayer();
    renderInlineAds();
    setPageSeo(`${ep.anime_title} ${ep.label || ep.title} - ${publicSiteConfig.site_name || 'AnimeStream'}`, `${ep.anime_title} ${ep.season_label || 'Season 1'} ${ep.label || ep.title}.`, '', { '@type': 'TVEpisode', name: `${ep.anime_title} ${ep.label || ep.title}`, partOfSeries: { '@type': 'TVSeries', name: ep.anime_title }, episodeNumber: Number(ep.number || 0) || undefined });
    markNav('/anime');
  }

  function renderBatches(items) {
    const rows = items?.length ? `<div class="batch-list">${items.map(item => `<div class="batch-row"><div><strong>${esc(item.title)}</strong><div class="muted" style="font-size:11px;margin-top:3px">R2 ID: ${esc(item.id)}</div></div>${item.download_member_only && !isMember ? `<span class="muted">${esc(t('ui_batch_member_only', 'Members-only batch'))}</span>` : `<a href="/batch/${encodeURIComponent(item.id)}" data-link>${esc(t('ui_view_download_link', 'View Download Links'))}</a>`}</div>`).join('')}</div>` : t('t_belum_ada_batch_data_batch_akan_muncul_set');
    main.innerHTML = pageTitle('Anime Batch', t('t_paket_batch_disinkronkan_dari_library_batc')) + rows;
    setPageSeo(`Anime Batch - ${publicSiteConfig.site_name || 'AnimeStream'}`, t('t_daftar_paket_anime_batch_yang_tersedia_unt'));
    markNav('/batch');
  }

  function renderBatchDetail(data) {
    const item = data.item;
    main.innerHTML = renderDownloadPanel(item.title, item.id, item.download_url, item.download_member_only);
    setPageSeo(`${t('ui_download_prefix', 'Download')} ${item.title} - ${publicSiteConfig.site_name || 'AnimeStream'}`, `${t('ui_batch_seo_desc', 'Batch download info and links for')} ${item.title}.`);
    markNav('/batch');
  }

  async function loadHome() {
    showLoading();
    try { renderHome(await api('/api/home')); }
    catch (error) { main.innerHTML = t('t_data_belum_dapat_dimuat_esc_error_message_').split('${esc(error.message)}').join(esc(error.message)); }
  }

  async function loadAnime(type = 'tv', query = '') {
    showLoading();
    try {
      const params = new URLSearchParams();
      if (type) params.set('type', type);
      if (query) params.set('q', query);
      const data = await api(`/api/anime?${params.toString()}`);
      renderAnimeList(data, type === 'movie' ? t('nav_movies', 'Movies') : t('nav_anime_lists', 'Anime Lists'));
    } catch (error) { main.innerHTML = `<div class="empty-state">${esc(error.message)}</div>`; }
  }

  async function loadAnimeDetail(slug) {
    showLoading();
    try { renderDetail(await api(`/api/anime/${encodeURIComponent(slug)}`)); }
    catch (error) { main.innerHTML = t('t_anime_tidak_ditemukan_esc_error_message').split('${esc(error.message)}').join(esc(error.message)); }
  }

  async function loadWatch(id, legacyPath = false) {
    showLoading();
    try {
      const data = await api(`/api/watch/${encodeURIComponent(id)}`);
      if (legacyPath && data.episode?.slug) history.replaceState({}, '', `/episode/${encodeURIComponent(data.episode.slug)}`);
      renderWatch(data);
    } catch (error) { main.innerHTML = `<div class="empty-state"><strong>${t('t_episode_tidak_ditemukan')}</strong>${esc(error.message)}</div>`; }
  }

  async function loadEpisodeSlug(slug) {
    showLoading();
    try { renderWatch(await api(`/api/episode/${encodeURIComponent(slug)}`)); }
    catch (error) { main.innerHTML = `<div class="empty-state"><strong>${t('t_episode_tidak_ditemukan')}</strong>${esc(error.message)}</div>`; }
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
    if (!slugs.length) { main.innerHTML = pageTitle('Bookmark', t('t_bookmark_tinggal')) + t('t_belum_ada_bookmark_buka_detail_anime_lalu_'); markNav('/bookmark'); return; }
    showLoading();
    try {
      const result = await api('/api/anime?limit=60');
      const selected = result.items.filter(item => slugs.includes(item.slug));
      main.innerHTML = pageTitle('Bookmark', t('t_bookmark_tinggal')) + `<div class="section-box"><div class="section-body">${cards(selected)}</div></div>`;
      markNav('/bookmark');
    } catch (error) { main.innerHTML = `<div class="empty-state">${esc(error.message)}</div>`; }
  }

  let publicConfigReady = Promise.resolve();
  async function runRoute() {
    // Update the selected menu immediately; do not wait for settings/API requests.
    const initialPath = location.pathname.replace(/\/+$/, '') || '/';
    markNav(initialPath);
    await publicConfigReady;
    if (heroSliderTimer) { clearInterval(heroSliderTimer); heroSliderTimer = null; }
    const path = location.pathname.replace(/\/+$/, '') || '/';
    destroyDirectStreamPlayer();
    closeTrailerPreview();
    const params = new URLSearchParams(location.search);
    if (path === '/') {
      const filterKeys = ['genre', 'status', 'season', 'type'];
      const hasFilters = filterKeys.some(key => params.get(key));
      if (hasFilters) {
        showLoading();
        try {
          const data = await api(`/api/anime?${params.toString()}`);
          const label = params.get('genre') ? `Genre: ${params.get('genre')}` : t('ui_filter_search', 'Filter Search');
          renderAnimeList(data, label);
        } catch (error) { main.innerHTML = `<div class="empty-state">${esc(error.message)}</div>`; }
      } else if (params.get('q')) await loadAnime('', params.get('q'));
      else await loadHome();
    } else if (path === '/anime') await loadAnime('tv');
    else if (path === '/movies') await loadAnime('movie');
    else if (path === '/batch') await loadBatches();
    else if (path === '/bookmark') await loadBookmarks();
    else if (path.startsWith('/anime/')) await loadAnimeDetail(path.slice('/anime/'.length));
    else if (path.startsWith('/episode/')) await loadEpisodeSlug(path.slice('/episode/'.length));
    else if (path.startsWith('/watch/')) await loadWatch(path.slice('/watch/'.length), true);
    else if (path.startsWith('/batch/')) await loadBatch(path.slice('/batch/'.length));
    else { main.innerHTML = pageTitle(t('t_halaman_tidak_ditemukan')) + t('t_halaman_yang_kamu_cari_tidak_tersedia_kemb'); }
  }

  function markNav(path = location.pathname) {
    const currentPath = String(path || '/').split('?')[0].replace(/\/+$/, '') || '/';
    let activeHref = currentPath;
    if (currentPath.startsWith('/anime/') || currentPath.startsWith('/episode/') || currentPath.startsWith('/watch/')) activeHref = '/anime';
    else if (currentPath.startsWith('/batch/')) activeHref = '/batch';
    document.querySelectorAll('.nav-inner a[data-link]').forEach(link => {
      const href = link.getAttribute('href');
      const active = href === activeHref;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }

  function navigate(path) {
    history.pushState({}, '', path);
    // Keep the clicked menu highlighted while content is loading.
    markNav(new URL(path, location.origin).pathname);
    document.getElementById('main-nav').classList.remove('open');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    runRoute();
  }

  document.addEventListener('click', event => {
    const surpriseMenu = event.target.closest('[data-menu-action="surprise"]');
    if (surpriseMenu) {
      event.preventDefault();
      document.getElementById('main-nav')?.classList.remove('open');
      triggerSurpriseAnime();
      return;
    }
    const trailerButton = event.target.closest('[data-trailer-open]');
    if (trailerButton) {
      event.preventDefault();
      openTrailerPreview(trailerButton.getAttribute('data-trailer-open'), trailerButton.getAttribute('data-trailer-title') || 'Anime');
      return;
    }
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
      bookmark.textContent = isBookmarked(slug) ? t('t_tersimpan') : '☆ Bookmark';
      toastMessage(isBookmarked(slug) ? t('t_anime_ditambahkan_ke_bookmark') : t('t_bookmark_dihapus'));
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
      renderAnimeList(data, t('ui_filter_search', 'Filter Search'));
      history.pushState({}, '', `/?${params.toString()}`);
      markNav('/');
    } catch (error) { main.innerHTML = `<div class="empty-state">${esc(error.message)}</div>`; }
  });

  document.getElementById('theme-toggle').addEventListener('click', () => {
    const dark = !document.body.classList.contains('dark');
    document.body.classList.toggle('dark', dark);
    localStorage.setItem('animestream-theme', dark ? 'dark' : 'light');
    document.getElementById('theme-icon').textContent = dark ? '☼' : '☾';
  });
  document.getElementById('mobile-menu').addEventListener('click', () => document.getElementById('main-nav').classList.toggle('open'));

  window.addEventListener('popstate', runRoute);
  const theme = localStorage.getItem('animestream-theme');
  if (theme) {
    document.body.classList.toggle('dark', theme === 'dark');
    document.getElementById('theme-icon').textContent = theme === 'dark' ? '☼' : '☾';
  }
  publicConfigReady = loadPublicSiteConfig();
  runRoute();
  loadSidebarData();
})();
