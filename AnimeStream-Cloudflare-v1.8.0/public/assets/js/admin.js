(() => {
  const loginForm = document.getElementById('login-form');
  const loginCard = document.querySelector('.auth-card');
  const usernameInput = document.getElementById('admin-username');
  const passwordInput = document.getElementById('admin-password');
  const dashboard = document.getElementById('dashboard');
  const authMessage = document.getElementById('auth-message');
  const logoutButton = document.getElementById('logout-button');
  let currentSeries = null;
  let isSyncing = false;
  let homeSlidesDraft = [];

  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const call = async (path, options = {}) => {
    const response = await fetch(path, {
      cache: 'no-store',
      credentials: 'same-origin',
      ...options,
      headers: { ...(options.headers || {}), ...(options.body ? {'content-type':'application/json'} : {}) }
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.success === false) throw new Error(data.error || `HTTP ${response.status}`);
    return data;
  };
  const message = (target, value, type = '') => { target.textContent = value; target.className = `message ${type}`; };
  const dateText = value => value ? new Date(String(value).replace(' ', 'T') + (String(value).endsWith('Z') ? '' : 'Z')).toLocaleString('id-ID') : '-';
  const num = value => Number(value || 0).toLocaleString('id-ID');
  const showDashboard = () => {
    dashboard.classList.remove('hidden');
    loginCard.classList.add('hidden');
    logoutButton.classList.remove('hidden');
  };
  const showLogin = () => {
    dashboard.classList.add('hidden');
    loginCard.classList.remove('hidden');
    logoutButton.classList.add('hidden');
  };

  function applyAdminBranding(settings = {}) {
    const brand = document.querySelector('.admin-brand');
    if (!brand) return;
    const name = String(settings.site_name || 'AnimeStream');
    const logoText = String(settings.site_logo_text || name || 'AnimeStream');
    const logoUrl = String(settings.site_logo_url || '').trim();
    const words = logoText.trim().split(/\s+/).filter(Boolean);
    const textLogo = logoText.toUpperCase() === 'ANIMESTREAM'
      ? 'ANIME<b>STREAM</b>'
      : (words.length > 1 ? `${esc(words.slice(0, -1).join(' '))}<b>${esc(words[words.length - 1])}</b>` : esc(logoText));
    if (logoUrl.startsWith('https://')) {
      brand.innerHTML = `<img src=\"${esc(logoUrl)}\" alt=\"${esc(logoText)}\" loading=\"eager\" referrerpolicy=\"no-referrer\">`;
    } else {
      brand.innerHTML = textLogo;
    }
    brand.setAttribute('aria-label', `${logoText} Admin`);
    document.title = `${name} - Admin`;
    const faviconUrl = String(settings.site_favicon_url || '').trim();
    const favicon = document.querySelector('link[rel~="icon"][data-site-favicon]') || document.querySelector('link[rel~="icon"]');
    if (favicon) {
      const activeFavicon = faviconUrl.startsWith('https://') ? faviconUrl : '/assets/images/favicon.svg';
      favicon.href = activeFavicon;
      if (!faviconUrl || /\.svg(?:$|[?#])/i.test(faviconUrl)) favicon.type = 'image/svg+xml';
      else if (/\.png(?:$|[?#])/i.test(faviconUrl)) favicon.type = 'image/png';
      else if (/\.ico(?:$|[?#])/i.test(faviconUrl)) favicon.type = 'image/x-icon';
      else favicon.removeAttribute('type');
    }
    const preview = document.getElementById('favicon-preview');
    if (preview) preview.src = faviconUrl.startsWith('https://') ? faviconUrl : '/assets/images/favicon.svg';
  }

  function activatePanel(name) {
    document.querySelectorAll('.admin-nav').forEach(button => button.classList.toggle('active', button.dataset.panel === name));
    document.querySelectorAll('.admin-panel').forEach(panel => panel.classList.toggle('active', panel.id === `panel-${name}`));
    const title = document.querySelector(`.admin-nav[data-panel="${name}"]`);
    document.querySelector('.admin-intro h1').textContent = title ? title.textContent.trim() : 'Dashboard';
    if (name === 'series') loadSeries();
    if (name === 'logs') loadLogs();
    if (name === 'metadata') { loadDiagnostics(); loadProviderHealth(); }
  }

  function renderStatus(data) {
    document.getElementById('count-anime').textContent = num(data.counts?.anime);
    document.getElementById('count-episodes').textContent = num(data.counts?.episodes);
    document.getElementById('count-batches').textContent = num(data.counts?.batches);
    const run = data.last_sync;
    const holder = document.getElementById('last-sync');
    if (!run) {
      holder.innerHTML = '<p>Belum ada riwayat sinkronisasi. Buka menu Sinkronisasi untuk memulai.</p>';
    } else {
      const statusClass = run.status === 'success' ? 'success' : run.status === 'error' ? 'error' : 'running';
      holder.innerHTML = `<span class="status-pill ${statusClass}">${esc(String(run.status).toUpperCase())}</span><dl>
        <dt>Mulai</dt><dd>${esc(dateText(run.started_at))}</dd><dt>Selesai</dt><dd>${esc(dateText(run.finished_at))}</dd>
        <dt>Progres</dt><dd>${num(run.progress_percent)}% · ${esc(run.progress_message || run.progress_stage || '-')}</dd>
        <dt>Video R2</dt><dd>${num(run.videos_total)}</dd><dt>Batch R2</dt><dd>${num(run.batches_total)}</dd>
        <dt>Series baru</dt><dd>${num(run.anime_created)}</dd><dt>Episode baru</dt><dd>${num(run.episodes_created)}</dd>
        <dt>Episode diperbarui</dt><dd>${num(run.episodes_updated)}</dd><dt>Batch baru / diperbarui</dt><dd>${num(run.batches_created)} / ${num(run.batches_updated)}</dd>
        <dt>Metadata diperkaya</dt><dd>${num(run.metadata_updated)}</dd>${run.error_message ? `<dt>Pesan error</dt><dd>${esc(run.error_message)}</dd>` : ''}</dl>`;
    }
    call('/api/admin/series?limit=100').then(result => renderMetadataSummary(result.items || [])).catch(() => {});
  }

  function renderMetadataSummary(items) {
    const total = items.length;
    const withPoster = items.filter(item => item.poster_url).length;
    const withCover = items.filter(item => item.cover_url).length;
    const withTrailer = items.filter(item => item.trailer_url).length;
    const notFound = items.filter(item => ['not_found','partial'].includes(item.metadata_status)).length;
    const html = `<div class="meta-stat-grid"><div><strong>${num(withPoster)}</strong><small>Series dengan poster</small></div><div><strong>${num(withCover)}</strong><small>Series dengan banner</small></div><div><strong>${num(withTrailer)}</strong><small>Series dengan trailer</small></div><div><strong>${num(notFound)}</strong><small>Perlu pemeriksaan</small></div></div><p class="form-note">Total series diperiksa: ${num(total)}. Kelola URL gambar dan metadata melalui menu Kelola Series.</p>`;
    document.getElementById('metadata-summary').innerHTML = html;
    document.getElementById('metadata-summary-detail').innerHTML = html;
  }

  async function connect(event) {
    event?.preventDefault();
    const username = usernameInput.value.trim();
    const password = passwordInput.value;
    if (!username || !password) { message(authMessage, 'Username dan password harus diisi.', 'error'); return; }
    const button = document.getElementById('connect-button'); button.disabled = true;
    try {
      await call('/api/admin/login', { method: 'POST', body: JSON.stringify({ username, password }) });
      passwordInput.value = '';
      const data = await call('/api/admin/status');
      showDashboard();
      renderStatus(data);
      await loadSettings();
      message(authMessage, 'Login berhasil. Sesi admin aktif selama 12 jam.', 'success');
    } catch (error) {
      message(authMessage, error.message, 'error');
    } finally { button.disabled = false; }
  }

  async function restoreSession() {
    try {
      const data = await call('/api/admin/status');
      showDashboard();
      renderStatus(data);
      await loadSettings();
    } catch { showLogin(); }
  }

  async function logout() {
    try { await call('/api/admin/logout', { method: 'POST' }); } catch { /* clear the login form even if logout response fails */ }
    showLogin();
    usernameInput.value = '';
    passwordInput.value = '';
    dashboard.classList.add('hidden');
    message(authMessage, 'Kamu sudah keluar dari dashboard admin.', 'success');
  }

  async function refreshStatus() { renderStatus(await call('/api/admin/status')); }

  function showProgress(data) {
    const box = document.getElementById('sync-progress-box');
    box.classList.remove('hidden');
    const percent = Math.max(0, Math.min(100, Number(data.percent || 0)));
    document.getElementById('sync-progress-stage').textContent = stageLabel(data.stage);
    document.getElementById('sync-progress-percent').textContent = `${Math.round(percent)}%`;
    document.getElementById('sync-progress-bar').style.width = `${percent}%`;
    document.getElementById('sync-progress-message').textContent = data.message || 'Memproses…';
    document.getElementById('sync-progress-count').textContent = data.total ? `${num(data.done)} / ${num(data.total)}` : 'Memulai';
    document.getElementById('sync-progress-run').textContent = data.run_id ? `Run #${data.run_id}` : '';
  }

  function stageLabel(stage) {
    return ({prepare:'Persiapan',fetch:'Mengambil data R2',normalize:'Membaca data',series:'Menyimpan series',seasons:'Mengelompokkan season',episodes:'Menyimpan episode',batches:'Menyimpan batch',metadata:'Mengambil poster dan metadata',complete:'Selesai',error:'Gagal'})[stage] || 'Sinkronisasi';
  }

  function handleSyncEvent(eventName, payload) {
    if (eventName === 'progress') showProgress(payload);
    if (eventName === 'error') throw new Error(payload.error || 'Sinkronisasi gagal.');
    return payload;
  }

  async function syncNow() {
    if (isSyncing) return;
    isSyncing = true;
    const button = document.getElementById('sync-button');
    const retry = document.getElementById('retry-button');
    button.disabled = true; retry.disabled = true;
    document.getElementById('sync-progress-box').classList.remove('hidden');
    showProgress({ percent: 0, stage: 'prepare', message: 'Membuka koneksi sinkronisasi…' });
    message(document.getElementById('sync-message'), 'Menjaga koneksi tetap terbuka agar progres dapat diperbarui secara realtime.');
    try {
      const response = await fetch('/api/admin/sync', { method: 'POST', credentials: 'same-origin', cache: 'no-store', headers: { accept: 'text/event-stream' } });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || `Sinkronisasi gagal (${response.status}).`);
      }
      if (!response.body) throw new Error('Browser tidak mendukung pembacaan progres streaming.');
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let completed = null;
      const parseEvent = raw => {
        let eventName = 'message';
        const dataLines = [];
        for (const line of raw.split(/\r?\n/)) {
          if (line.startsWith('event:')) eventName = line.slice(6).trim();
          else if (line.startsWith('data:')) dataLines.push(line.slice(5).trim());
        }
        if (!dataLines.length) return;
        const payload = JSON.parse(dataLines.join('\n'));
        if (eventName === 'progress') handleSyncEvent(eventName, payload);
        else if (eventName === 'complete') { completed = payload; showProgress({ percent: 100, stage: 'complete', message: 'Sinkronisasi selesai.', done: payload.videos_total + payload.batches_total, total: payload.videos_total + payload.batches_total, run_id: payload.run_id }); }
        else if (eventName === 'error') handleSyncEvent(eventName, payload);
      };
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const blocks = buffer.split(/\r?\n\r?\n/);
        buffer = blocks.pop() || '';
        for (const block of blocks) parseEvent(block);
      }
      buffer += decoder.decode();
      if (buffer.trim()) parseEvent(buffer);
      if (!completed) throw new Error('Koneksi progres berakhir sebelum hasil akhir diterima. Muat ulang status untuk memeriksa hasilnya.');
      message(document.getElementById('sync-message'), `Selesai: ${num(completed.videos_total)} video R2, ${num(completed.batches_total)} batch, ${num(completed.episodes_created)} episode baru, ${num(completed.metadata_updated)} metadata diperkaya.`, 'success');
      await refreshStatus();
      await loadLogs();
      await loadDiagnostics();
    } catch (error) {
      message(document.getElementById('sync-message'), error.message, 'error');
      try { await refreshStatus(); } catch { /* status may be unavailable too */ }
    } finally {
      button.disabled = false; retry.disabled = false; isSyncing = false;
    }
  }

  function renderHomeSlides() {
    const holder = document.getElementById('home-slides-editor');
    if (!holder) return;
    if (!homeSlidesDraft.length) {
      holder.innerHTML = '<p class="muted">Belum ada slide manual. Slider dapat memakai Hot Series sebagai fallback.</p>';
      return;
    }
    holder.innerHTML = homeSlidesDraft.map((slide, index) => `<article class="home-slide-editor" data-slide-card="${index}">
      <div class="home-slide-editor-head"><strong>Slide ${index + 1}</strong><div class="home-slide-actions"><button type="button" class="button small secondary" data-slide-move="-1" data-slide-index="${index}" ${index === 0 ? 'disabled' : ''}>↑</button><button type="button" class="button small secondary" data-slide-move="1" data-slide-index="${index}" ${index === homeSlidesDraft.length - 1 ? 'disabled' : ''}>↓</button><button type="button" class="button small danger" data-slide-remove="${index}">Hapus</button></div></div>
      <div class="home-slide-fields">
        <label>Judul Slide<input type="text" maxlength="180" data-slide-field="title" data-slide-index="${index}" value="${esc(slide.title || '')}" required></label>
        <label>Label Kecil / Eyebrow<input type="text" maxlength="70" data-slide-field="eyebrow" data-slide-index="${index}" value="${esc(slide.eyebrow || '')}"></label>
        <label class="wide">URL Gambar Utama / Backdrop<input type="url" maxlength="1000" data-slide-field="image_url" data-slide-index="${index}" value="${esc(slide.image_url || '')}" placeholder="https://..." required></label>
        <label class="wide">URL Poster Kecil (opsional)<input type="url" maxlength="1000" data-slide-field="poster_url" data-slide-index="${index}" value="${esc(slide.poster_url || '')}" placeholder="https://..."></label>
        <label class="wide">Deskripsi<textarea rows="3" maxlength="600" data-slide-field="description" data-slide-index="${index}">${esc(slide.description || '')}</textarea></label>
        <label>Teks Tombol<input type="text" maxlength="40" data-slide-field="button_label" data-slide-index="${index}" value="${esc(slide.button_label || 'Lihat Detail')}"></label>
        <label>URL Tujuan<input type="text" maxlength="1000" data-slide-field="link_url" data-slide-index="${index}" value="${esc(slide.link_url || '')}" placeholder="/anime/slug atau https://..."></label>
      </div>
      <label class="home-slide-enabled"><input type="checkbox" data-slide-field="enabled" data-slide-index="${index}" ${slide.enabled !== false ? 'checked' : ''}> Aktifkan slide ini</label>
      ${slide.image_url ? `<img class="home-slide-preview" src="${esc(slide.image_url)}" alt="Pratinjau slide" loading="lazy" referrerpolicy="no-referrer" onerror="this.alt='Gambar tidak dapat dimuat';this.classList.add('broken')">` : ''}
    </article>`).join('');
  }

  async function saveHomeSlider(event) {
    event.preventDefault();
    const button = event.submitter;
    if (button) button.disabled = true;
    const body = {
      home_slides: homeSlidesDraft,
      home_slider_enabled: document.getElementById('home-slider-enabled').checked,
      home_slider_autoplay: document.getElementById('home-slider-autoplay').checked,
      home_slider_interval: Number(document.getElementById('home-slider-interval').value || 6)
    };
    const target = document.getElementById('home-slider-message');
    try {
      const result = await call('/api/admin/home-slider', { method: 'POST', body: JSON.stringify(body) });
      homeSlidesDraft = result.settings?.home_slides || homeSlidesDraft;
      renderHomeSlides();
      message(target, result.message || 'Pengaturan slider berhasil disimpan.', 'success');
    } catch (error) { message(target, error.message, 'error'); }
    finally { if (button) button.disabled = false; }
  }

  function updateSlideField(event) {
    const field = event.target?.dataset?.slideField;
    const index = Number(event.target?.dataset?.slideIndex);
    if (!field || !Number.isInteger(index) || !homeSlidesDraft[index]) return;
    homeSlidesDraft[index][field] = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
  }

  async function loadSettings() {
    const data = await call('/api/admin/settings'); const s = data.settings || {};
    document.getElementById('metadata-priority').value = s.metadata_priority || 'kitsu,ann,tenrai,tmdb,mal,anilist,jikan';
    document.getElementById('metadata-per-sync').value = s.metadata_per_sync || 10;
    document.getElementById('use-kitsu').checked = s.use_kitsu !== false;
    document.getElementById('use-ann').checked = s.use_ann !== false;
    document.getElementById('use-tenrai').checked = s.use_tenrai !== false;
    document.getElementById('use-tmdb').checked = s.use_tmdb === true;
    document.getElementById('use-mal').checked = s.use_mal === true;
    document.getElementById('use-anilist').checked = s.use_anilist !== false;
    document.getElementById('use-jikan').checked = s.use_jikan === true;
    const configStatus = document.getElementById('metadata-provider-config-status');
    if (configStatus) configStatus.textContent = [
      `TMDB: ${s.tmdb_token_configured ? 'Secret tersedia' : 'perlu Secret TMDB_ACCESS_TOKEN'}`,
      `MAL Official: ${s.mal_client_configured ? 'Client ID tersedia' : 'perlu Secret MAL_CLIENT_ID'}`,
      `Jikan: ${s.jikan_base_configured ? 'URL instance tersedia' : 'Jikan publik sudah dihentikan; perlu JIKAN_API_BASE_URL sendiri'}`,
      `Tenrai: ${s.tenrai_key_configured ? 'Server Key tersedia' : 'memakai kuota publik'}`
    ].join(' · ');
    document.getElementById('site-name').value = s.site_name || 'AnimeStream';
    document.getElementById('site-logo-text').value = s.site_logo_text || s.site_name || 'AnimeStream';
    document.getElementById('site-logo-url').value = s.site_logo_url || '';
    document.getElementById('site-favicon-url').value = s.site_favicon_url || '';
    document.getElementById('auto-sync-enabled').checked = s.auto_sync_enabled !== false;
    document.getElementById('home-slider-enabled').checked = s.home_slider_enabled !== false;
    document.getElementById('home-slider-autoplay').checked = s.home_slider_autoplay !== false;
    document.getElementById('home-slider-interval').value = s.home_slider_interval || 6;
    homeSlidesDraft = Array.isArray(s.home_slides) ? s.home_slides : [];
    renderHomeSlides();
    applyAdminBranding(s);
  }

  async function saveSettings(event) {
    event.preventDefault();
    const button = event.submitter; if (button) button.disabled = true;
    const body = {
      site_name: document.getElementById('site-name').value.trim(),
      site_logo_text: document.getElementById('site-logo-text').value.trim(),
      site_logo_url: document.getElementById('site-logo-url').value.trim(),
      site_favicon_url: document.getElementById('site-favicon-url').value.trim(),
      auto_sync_enabled: document.getElementById('auto-sync-enabled').checked,
      metadata_priority: document.getElementById('metadata-priority').value,
      metadata_per_sync: Number(document.getElementById('metadata-per-sync').value || 10),
      use_kitsu: document.getElementById('use-kitsu').checked,
      use_ann: document.getElementById('use-ann').checked,
      use_tenrai: document.getElementById('use-tenrai').checked,
      use_tmdb: document.getElementById('use-tmdb').checked,
      use_mal: document.getElementById('use-mal').checked,
      use_anilist: document.getElementById('use-anilist').checked,
      use_jikan: document.getElementById('use-jikan').checked
    };
    const target = event.target.id === 'metadata-settings-form' ? document.getElementById('metadata-message') : document.getElementById('settings-message');
    try {
      const result = await call('/api/admin/settings', { method: 'POST', body: JSON.stringify(body) });
      applyAdminBranding(body);
      if (target.id === 'metadata-message' && ((!result.tmdb_token_configured && body.use_tmdb) || (!result.mal_client_configured && body.use_mal) || (!result.jikan_base_configured && body.use_jikan))) {
        message(target, 'Pengaturan tersimpan. Provider yang dipilih tetapi belum memiliki kredensial/URL akan ditampilkan sebagai Belum dikonfigurasi saat pengujian.', '');
      } else {
        message(target, 'Pengaturan berhasil disimpan. Sumber aktif dan prioritas metadata sudah diperbarui.', 'success');
      }
      if (target.id === 'metadata-message') await loadSettings();
    } catch (error) { message(target, error.message, 'error'); }
    finally { if (button) button.disabled = false; }
  }

  async function loadSeries() {
    const holder = document.getElementById('series-list'); holder.innerHTML = '<p class="muted">Memuat daftar series…</p>';
    try {
      const q = document.getElementById('series-search').value.trim();
      const data = await call(`/api/admin/series?limit=100${q ? `&q=${encodeURIComponent(q)}` : ''}`);
      holder.innerHTML = data.items?.length ? `<div class="series-table-wrap"><table class="series-table"><thead><tr><th>Series</th><th>Episode</th><th>Poster</th><th>Metadata</th><th>Aksi</th></tr></thead><tbody>${data.items.map(item => `<tr><td><strong>${esc(item.title)}</strong><small>${esc(item.slug)}</small></td><td>${num(item.episode_count)}</td><td>${item.poster_url ? '<span class="state-ok">Tersedia</span>' : '<span class="state-warning">Kosong</span>'}</td><td><span class="status-pill ${item.metadata_status === 'done' || item.metadata_status === 'manual' ? 'success' : 'running'}">${esc(item.metadata_source || item.metadata_status || 'pending')}</span><small>${esc(item.metadata_error || '')}</small></td><td><button class="button small secondary" data-edit-series="${esc(item.slug)}">Kelola</button></td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">Belum ada series. Jalankan sinkronisasi Library R2.</p>';
      holder.querySelectorAll('[data-edit-series]').forEach(button => button.addEventListener('click', () => openEditor(data.items.find(item => item.slug === button.dataset.editSeries))));
    } catch (error) { holder.innerHTML = `<p class="message error">${esc(error.message)}</p>`; }
  }

  function openEditor(item) {
    if (!item) return;
    currentSeries = item;
    document.getElementById('series-editor').classList.remove('hidden');
    document.getElementById('editor-title').textContent = `Edit: ${item.title}`;
    document.getElementById('edit-slug').value = item.slug;
    document.getElementById('edit-title').value = item.title || '';
    document.getElementById('edit-status').value = item.status || '';
    document.getElementById('edit-score').value = item.score ?? '';
    document.getElementById('edit-year').value = item.year ?? '';
    document.getElementById('edit-poster').value = item.poster_url || '';
    document.getElementById('edit-cover').value = item.cover_url || '';
    document.getElementById('edit-trailer').value = item.trailer_url || '';
    document.getElementById('edit-genres').value = (item.genres || []).join(', ');
    document.getElementById('edit-synopsis').value = item.synopsis || '';
    message(document.getElementById('series-edit-message'), item.metadata_error || 'Ubah URL poster, banner, trailer, atau informasi series.');
    document.getElementById('series-editor').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  async function saveSeries(event) {
    event.preventDefault();
    const slug = document.getElementById('edit-slug').value;
    const button = event.submitter; if (button) button.disabled = true;
    const body = {
      title: document.getElementById('edit-title').value,
      status: document.getElementById('edit-status').value,
      score: document.getElementById('edit-score').value,
      year: document.getElementById('edit-year').value,
      poster_url: document.getElementById('edit-poster').value,
      cover_url: document.getElementById('edit-cover').value,
      trailer_url: document.getElementById('edit-trailer').value,
      genres: document.getElementById('edit-genres').value,
      synopsis: document.getElementById('edit-synopsis').value
    };
    try { await call(`/api/admin/series/${encodeURIComponent(slug)}`, { method: 'PATCH', body: JSON.stringify(body) }); message(document.getElementById('series-edit-message'), 'Data series berhasil disimpan.', 'success'); await loadSeries(); await refreshStatus(); }
    catch (error) { message(document.getElementById('series-edit-message'), error.message, 'error'); }
    finally { if (button) button.disabled = false; }
  }

  async function refreshSeriesMetadata() {
    if (!currentSeries) return;
    const button = document.getElementById('refresh-series-metadata'); button.disabled = true;
    try {
      const data = await call(`/api/admin/series/${encodeURIComponent(currentSeries.slug)}/refresh`, { method: 'POST' });
      message(document.getElementById('series-edit-message'), data.message || 'Pencarian metadata selesai.', data.updated ? 'success' : 'error');
      await loadSeries(); await refreshStatus(); await loadDiagnostics();
      if (data.updated) {
        const refreshed = await call(`/api/admin/series?limit=100&q=${encodeURIComponent(currentSeries.title)}`);
        const item = refreshed.items?.find(entry => entry.slug === currentSeries.slug); if (item) openEditor(item);
      }
    } catch (error) { message(document.getElementById('series-edit-message'), error.message, 'error'); }
    finally { button.disabled = false; }
  }

  async function loadDiagnostics() {
    const holder = document.getElementById('metadata-diagnostics');
    if (!holder) return;
    try {
      const data = await call('/api/admin/metadata-diagnostics');
      const counts = (data.by_status || []).map(item => `<span><b>${esc(item.metadata_status || 'unknown')}</b> ${num(item.n)}</span>`).join(' · ');
      const samples = (data.samples || []).map(item => `<li><strong>${esc(item.title)}</strong><small>${esc(item.metadata_status)} · ${esc(item.metadata_error || 'Belum ada detail error')}</small></li>`).join('');
      holder.innerHTML = `<p class="form-note">Poster belum tersedia: <strong>${num(data.missing_posters)}</strong>. Status metadata: ${counts || 'belum ada data'}.</p>${samples ? `<ul class="metadata-error-list">${samples}</ul>` : ''}`;
    } catch (error) { holder.innerHTML = `<p class="message error">${esc(error.message)}</p>`; }
  }

  async function loadProviderHealth() {
    const holder = document.getElementById('provider-health-table');
    if (!holder) return;
    try {
      const data = await call('/api/admin/provider-health');
      const labels = { kitsu: 'Kitsu', ann: 'Anime News Network', tenrai: 'Tenrai (MAL-compatible)', tmdb: 'TMDB', mal: 'MyAnimeList Official', anilist: 'AniList', jikan: 'Jikan self-hosted', jikan_legacy: 'Jikan Public (riwayat lama)' };
      const rows = data.items || [];
      holder.innerHTML = rows.length ? `<table><thead><tr><th>Provider</th><th>Jumlah tes</th><th>Berhasil + poster</th><th>Rasio stabil</th><th>Rata-rata</th><th>Tes terakhir</th><th>Hasil terakhir</th></tr></thead><tbody>${rows.map(item => {
        const latest = item.latest || {};
        const statusText = latest.status === 'ok' ? 'Berhasil' : latest.status === 'needs_config' ? 'Butuh token' : latest.status === 'not_found' ? 'Judul tidak ditemukan' : latest.status === 'error' ? 'Gagal' : '-';
        const cls = latest.status === 'ok' ? 'success' : latest.status === 'needs_config' || latest.status === 'not_found' ? 'running' : 'error';
        const stabilityText = Number(item.tests || 0) > 0 ? `${num(item.reliability_percent)}%` : (latest.status === 'needs_config' ? 'Perlu konfigurasi' : 'Belum ada tes valid');
        const latencyText = Number(item.tests || 0) > 0 ? `${num(item.average_latency_ms)} ms` : '-';
        return `<tr><td><strong>${esc(labels[item.provider] || item.provider)}</strong></td><td>${num(item.tests)}</td><td>${num(item.stable_successes)}</td><td><strong>${esc(stabilityText)}</strong></td><td>${latencyText}</td><td>${esc(dateText(item.last_checked))}</td><td><span class="status-pill ${cls}">${esc(statusText)}</span><small>${esc(latest.error || latest.sample_title || '')}</small></td></tr>`;
      }).join('')}</tbody></table><p class="form-note">Rasio stabil dihitung dari tes dalam riwayat terakhir masing-masing provider yang sukses mengambil poster dan memvalidasi CDN gambar. Jalankan beberapa judul untuk membandingkan hasil lebih adil.</p>` : '<p class="muted">Belum ada pengujian. Masukkan judul dan klik Uji Semua Sumber.</p>';
    } catch (error) { holder.innerHTML = `<p class="message error">${esc(error.message)}</p>`; }
  }

  async function testMetadata(event) {
    event.preventDefault();
    const title = document.getElementById('metadata-test-title').value.trim();
    const button = event.submitter;
    const holder = document.getElementById('metadata-test-result');
    if (button) button.disabled = true;
    holder.innerHTML = '<p class="form-note">Sedang menguji Kitsu, ANN, Tenrai, TMDB, MAL Official, AniList, dan Jikan self-hosted. Pemeriksaan poster dilakukan setelah pencarian API selesai…</p>'; 
    try {
      const data = await call('/api/admin/metadata-test', { method: 'POST', body: JSON.stringify({ title }) });
      const providerNames = [
        ['kitsu', 'Kitsu'], ['ann', 'Anime News Network'], ['tenrai', 'Tenrai'], ['tmdb', 'TMDB'], ['mal', 'MyAnimeList Official'], ['anilist', 'AniList'], ['jikan', 'Jikan self-hosted']
      ];
      const cards = providerNames.map(([key, label]) => {
        const item = data.providers?.[key] || {};
        const statusLabels = { ok: 'API berhasil', not_found: 'Judul tidak ditemukan', needs_config: 'Belum dikonfigurasi', error: 'API gagal' };
        const status = item.status || 'error';
        const cls = status === 'ok' ? 'success' : status === 'needs_config' || status === 'not_found' ? 'running' : 'error';
        const imageOk = item.image_check?.ok;
        const imageLabel = item.poster ? (imageOk ? `Gambar valid · HTTP ${item.image_check.status}` : `URL poster ada, CDN gagal · ${item.image_check?.error || 'cek URL'}`) : 'Tidak mengembalikan poster';
        const posterPreview = item.poster_proxy || item.poster || '';
        const errorLine = item.error ? `<p class="state-warning">${esc(item.error)}</p>` : '';
        return `<article class="provider-test-card"><div><h4>${label}</h4><div class="provider-test-meta"><span class="status-pill ${cls}">${esc(statusLabels[status] || status)}</span><span>HTTP ${num(item.http_status || 0)}</span><span>${num(item.latency_ms || 0)} ms</span></div><p>${esc(imageLabel)}</p><p>Sinopsis: ${item.synopsis ? 'Ada' : 'Tidak'} · Tahun: ${esc(item.year || '-')}</p>${item.poster ? `<p><a href="${esc(item.poster)}" target="_blank" rel="noopener">Buka URL poster asli</a></p>` : ''}${item.source_url ? `<p><a href="${esc(item.source_url)}" target="_blank" rel="noopener">Buka entri sumber metadata</a></p>` : ''}${errorLine}</div>${posterPreview ? `<img src="${esc(posterPreview)}" alt="Poster ${label}" loading="lazy" referrerpolicy="no-referrer" onerror="this.onerror=null;this.alt='Gambar gagal dimuat';this.src='/assets/images/no-poster.png'">` : ''}</article>`;
      }).join('');
      const merged = data.merged;
      holder.innerHTML = `<div class="provider-test-grid">${cards}</div>${merged?.poster ? `<p class="state-ok">Gabungan metadata tersedia dari: ${esc(merged.source)}. ${merged.image_check?.ok ? 'Poster gabungan dapat diakses.' : 'Poster gabungan ditemukan tetapi CDN belum valid.'}</p>` : '<p class="message error">Tidak ada poster gabungan yang berhasil ditemukan. Periksa hasil masing-masing provider.</p>'}`;
      await loadProviderHealth();
    } catch (error) { holder.innerHTML = `<p class="message error">${esc(error.message)}</p>`; }
    finally { if (button) button.disabled = false; }
  }

  async function loadLogs() {
    const holder = document.getElementById('logs-list'); holder.innerHTML = '<p class="muted">Memuat riwayat…</p>';
    try {
      const data = await call('/api/admin/logs');
      holder.innerHTML = data.items?.length ? `<div class="logs-table-wrap"><table class="logs-table"><thead><tr><th>Waktu</th><th>Status</th><th>Progres</th><th>Video</th><th>Batch</th><th>Metadata</th><th>Pesan</th></tr></thead><tbody>${data.items.map(item => `<tr><td>${esc(dateText(item.started_at))}</td><td><span class="status-pill ${item.status === 'success' ? 'success' : item.status === 'error' ? 'error' : 'running'}">${esc(item.status)}</span></td><td>${num(item.progress_percent)}% ${esc(item.progress_stage || '')}</td><td>${num(item.videos_total)}</td><td>${num(item.batches_total)}</td><td>${num(item.metadata_updated)}</td><td>${esc(item.error_message || item.progress_message || '-')}</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">Belum ada aktivitas.</p>';
    } catch (error) { holder.innerHTML = `<p class="message error">${esc(error.message)}</p>`; }
  }

  loginForm.addEventListener('submit', connect);
  logoutButton.addEventListener('click', logout);
  document.querySelectorAll('.admin-nav').forEach(button => button.addEventListener('click', () => activatePanel(button.dataset.panel)));
  document.getElementById('sync-button').addEventListener('click', syncNow);
  document.getElementById('refresh-status').addEventListener('click', refreshStatus);
  document.getElementById('series-search-button').addEventListener('click', loadSeries);
  document.getElementById('series-reload-button').addEventListener('click', loadSeries);
  document.getElementById('series-search').addEventListener('keydown', event => { if (event.key === 'Enter') { event.preventDefault(); loadSeries(); } });
  document.getElementById('series-form').addEventListener('submit', saveSeries);
  document.getElementById('refresh-series-metadata').addEventListener('click', refreshSeriesMetadata);
  document.getElementById('editor-close').addEventListener('click', () => document.getElementById('series-editor').classList.add('hidden'));
  document.getElementById('metadata-settings-form').addEventListener('submit', saveSettings);
  document.getElementById('home-slider-form').addEventListener('submit', saveHomeSlider);
  document.getElementById('add-home-slide').addEventListener('click', () => {
    if (homeSlidesDraft.length >= 8) { message(document.getElementById('home-slider-message'), 'Maksimal 8 slide.', 'error'); return; }
    homeSlidesDraft.push({ id: `slide-${Date.now()}`, enabled: true, eyebrow: 'ANIMESTREAM FEATURED', title: '', description: '', image_url: '', poster_url: '', button_label: 'Lihat Detail', link_url: '' });
    renderHomeSlides();
  });
  document.getElementById('home-slides-editor').addEventListener('input', updateSlideField);
  document.getElementById('home-slides-editor').addEventListener('change', updateSlideField);
  document.getElementById('home-slides-editor').addEventListener('click', event => {
    const remove = event.target.closest('[data-slide-remove]');
    const move = event.target.closest('[data-slide-move]');
    if (remove) {
      homeSlidesDraft.splice(Number(remove.dataset.slideRemove), 1);
      renderHomeSlides();
    } else if (move) {
      const from = Number(move.dataset.slideIndex);
      const to = from + Number(move.dataset.slideMove);
      if (to >= 0 && to < homeSlidesDraft.length) {
        const [item] = homeSlidesDraft.splice(from, 1);
        homeSlidesDraft.splice(to, 0, item);
        renderHomeSlides();
      }
    }
  });
  document.getElementById('site-favicon-url').addEventListener('input', event => {
    const preview = document.getElementById('favicon-preview');
    const value = event.target.value.trim();
    preview.src = value.startsWith('https://') ? value : '/assets/images/favicon.svg';
  });
  document.getElementById('general-settings-form').addEventListener('submit', saveSettings);
  document.getElementById('metadata-test-form').addEventListener('submit', testMetadata);
  document.getElementById('provider-health-refresh').addEventListener('click', loadProviderHealth);
  document.getElementById('logs-refresh').addEventListener('click', loadLogs);
  document.getElementById('retry-button').addEventListener('click', async () => {
    const button = document.getElementById('retry-button'); button.disabled = true;
    try { const result = await call('/api/admin/retry-metadata', { method: 'POST' }); message(document.getElementById('sync-message'), result.message, 'success'); await refreshStatus(); await loadDiagnostics(); }
    catch (error) { message(document.getElementById('sync-message'), error.message, 'error'); }
    finally { button.disabled = false; }
  });

  restoreSession();
})();
