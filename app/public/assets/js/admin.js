(() => {
  const usernameInput = document.getElementById('admin-username');
  const passwordInput = document.getElementById('admin-password');
  const page = document.body.dataset.adminPage || 'dashboard';
  // Mark the current admin page synchronously, before session/settings requests.
  function setActiveAdminNav(activePage) {
    document.querySelectorAll('.admin-nav[data-page]').forEach(link => {
      const active = link.dataset.page === activePage;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }
  setActiveAdminNav(page);
  document.addEventListener('click', event => {
    const link = event.target.closest('.admin-nav[data-page]');
    if (link) setActiveAdminNav(link.dataset.page);
  }, true);
  let settingsCache = {};
  const $ = id => document.getElementById(id);
  const setValue = (id, value) => { const el = $(id); if (el) el.value = value ?? ''; };
  const setChecked = (id, value) => { const el = $(id); if (el) el.checked = Boolean(value); };
  const on = (id, event, handler) => { const el = $(id); if (el) el.addEventListener(event, handler); };
  const authMessage = document.getElementById('auth-message');
  let currentSeries = null;
  let isSyncing = false;
  let syncPollTimer = null;
  let homeSlidesDraft = [];
  let navMenuDraft = [];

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
  const setPageReady = () => document.body.classList.remove('admin-pending');

  function syncThemeLayoutControl() {
    const layout = $('theme-layout');
    const theme = $('default-theme');
    if (!layout || !theme) return;
    const layoutTwo = layout.value === '2';
    theme.disabled = layoutTwo;
    if (layoutTwo) theme.value = 'darkmode';
  }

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


  function renderStatus(data) {
    if ($('count-anime')) $('count-anime').textContent = num(data.counts?.anime);
    if ($('count-episodes')) $('count-episodes').textContent = num(data.counts?.episodes);
    if ($('count-batches')) $('count-batches').textContent = num(data.counts?.batches);
    const run = data.last_sync;
    const holder = $('last-sync');
    if (holder) {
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
    }
    if ($('metadata-summary') || $('metadata-summary-detail')) {
      call('/api/admin/series?limit=100').then(result => renderMetadataSummary(result.items || [])).catch(() => {});
    }
  }

  function renderMetadataSummary(items) {
    const total = items.length;
    const withPoster = items.filter(item => item.poster_url).length;
    const withCover = items.filter(item => item.cover_url).length;
    const withTrailer = items.filter(item => item.trailer_url).length;
    const notFound = items.filter(item => ['not_found','partial'].includes(item.metadata_status)).length;
    const html = `<div class="meta-stat-grid"><div><strong>${num(withPoster)}</strong><small>Series dengan poster</small></div><div><strong>${num(withCover)}</strong><small>Series dengan banner</small></div><div><strong>${num(withTrailer)}</strong><small>Series dengan trailer</small></div><div><strong>${num(notFound)}</strong><small>Perlu pemeriksaan</small></div></div><p class="form-note">Total series diperiksa: ${num(total)}. Kelola URL gambar dan metadata melalui menu Kelola Series.</p>`;
    if ($('metadata-summary')) $('metadata-summary').innerHTML = html;
    if ($('metadata-summary-detail')) $('metadata-summary-detail').innerHTML = html;
  }

  async function connect(event) {
    event?.preventDefault();
    const username = usernameInput?.value.trim() || '';
    const password = passwordInput?.value || '';
    if (!username || !password) { if (authMessage) message(authMessage, 'Username dan password harus diisi.', 'error'); return; }
    const button = $('connect-button'); if (button) button.disabled = true;
    try {
      await call('/api/admin/login', { method: 'POST', body: JSON.stringify({ username, password }) });
      if (passwordInput) passwordInput.value = '';
      window.location.replace('/admin/dashboard');
    } catch (error) {
      if (authMessage) message(authMessage, error.message, 'error');
    } finally { if (button) button.disabled = false; }
  }

  async function restoreSession() {
    try {
      const status = await call('/api/admin/status');
      if (page === 'login') { window.location.replace('/admin/dashboard'); return; }
      setPageReady();
      await loadSettings().catch(error => console.warn('[AnimeStream admin settings]', error));
      if (page === 'dashboard') renderStatus(status);
      if (page === 'sync') { renderStatus(status); await loadSyncJobs(); }
      if (page === 'background') { await loadSyncJobs(); }
      if (page === 'series') loadSeries();
      if (page === 'metadata') { loadDiagnostics(); loadProviderHealth(); }
      if (page === 'logs') loadLogs();
      if (page === 'ads') { loadAdsSettings(); loadMembership(); }
    } catch {
      if (page !== 'login') { window.location.replace('/admin/login'); return; }
      setPageReady();
    }
  }

  async function logout() {
    try { await call('/api/admin/logout', { method: 'POST' }); } catch { /* clear local navigation even if logout response fails */ }
    window.location.replace('/admin/login');
  }

  async function refreshStatus() { renderStatus(await call('/api/admin/status')); }

  function showProgress(data) {
    const box = $('sync-progress-box');
    if (!box) return;
    box.classList.remove('hidden');
    const percent = Math.max(0, Math.min(100, Number(data.percent || 0)));
    if ($('sync-progress-stage')) $('sync-progress-stage').textContent = stageLabel(data.stage);
    if ($('sync-progress-percent')) $('sync-progress-percent').textContent = `${Math.round(percent)}%`;
    if ($('sync-progress-bar')) $('sync-progress-bar').style.width = `${percent}%`;
    if ($('sync-progress-message')) $('sync-progress-message').textContent = data.message || 'Memproses…';
    if ($('sync-progress-count')) $('sync-progress-count').textContent = data.total ? `${num(data.done)} / ${num(data.total)}` : 'Memulai';
    if ($('sync-progress-run')) $('sync-progress-run').textContent = data.run_id ? `Run #${data.run_id}` : '';
  }

  function stageLabel(stage) {
    return ({queued:'Menunggu antrean',prepare:'Persiapan',fetch:'Mengambil data R2',normalize:'Membaca data',series:'Menyimpan series',seasons:'Mengelompokkan season',episodes:'Menyimpan episode',batches:'Menyimpan batch',metadata:'Mengambil poster dan metadata',complete:'Selesai',cancelled:'Dibatalkan',error:'Gagal'})[stage] || 'Sinkronisasi';
  }

  function syncStatusLabel(status) {
    return ({queued:'Menunggu',running:'Diproses',success:'Selesai',error:'Gagal',cancelled:'Dibatalkan'})[status] || status || 'Tidak diketahui';
  }

  function syncStatusClass(status) {
    return status === 'success' ? 'success' : status === 'error' ? 'error' : status === 'cancelled' ? 'running' : 'running';
  }

  function renderSyncJobs(data) {
    const holders = [document.getElementById('sync-jobs-list')].filter(Boolean);
    const items = Array.isArray(data.items) ? data.items : [];
    const active = data.active_job || items.find(item => ['queued','running'].includes(item.status)) || null;
    const html = items.length ? items.map(job => {
      const percent = Math.max(0, Math.min(100, Number(job.progress_percent || 0)));
      const queued = job.status === 'queued';
      const running = job.status === 'running';
      const stateClass = syncStatusClass(job.status);
      const trigger = job.trigger_source === 'automatic' ? 'Otomatis' : job.trigger_source === 'metadata_retry' ? 'Ulangi metadata' : job.trigger_source === 'retry' ? 'Ulangi pekerjaan' : 'Manual';
      const actions = queued || running
        ? `<button type="button" class="button small danger" data-sync-cancel="${Number(job.id)}" ${Number(job.cancel_requested || 0) === 1 ? 'disabled' : ''}>${Number(job.cancel_requested || 0) === 1 ? 'Pembatalan diminta…' : running ? 'Batalkan proses' : 'Hapus dari antrean'}</button>`
        : job.status === 'error' || job.status === 'cancelled'
          ? `<button type="button" class="button small secondary" data-sync-retry="${Number(job.id)}">Ulangi pekerjaan</button>` : '';
      return `<article class="sync-job-card"><div class="sync-job-head"><div><div class="sync-job-title">Sinkronisasi R2 · Run #${num(job.id)}</div><div class="sync-job-meta"><span class="status-pill ${stateClass}">${esc(syncStatusLabel(job.status))}</span><span>${esc(trigger)}</span><span>${esc(dateText(job.queued_at || job.started_at))}</span></div></div><div class="sync-job-actions">${actions}</div></div><div class="sync-job-progress"><span style="width:${percent}%"></span></div><div class="sync-job-head"><div class="sync-job-message">${esc(job.progress_message || 'Menunggu proses background…')}</div><strong>${percent}%</strong></div><div class="sync-job-meta"><span>Tahap: ${esc(stageLabel(job.progress_stage))}</span><span>Item: ${num(job.progress_done)} / ${num(job.progress_total)}</span><span>Video: ${num(job.videos_total)} · Batch: ${num(job.batches_total)}</span></div>${job.error_message ? `<div class="message error">${esc(job.error_message)}</div>` : ''}</article>`;
    }).join('') : '<div class="sync-job-empty">Belum ada pekerjaan background.</div>';
    for (const holder of holders) holder.innerHTML = html;
    const eventHolder = document.getElementById('sync-job-events');
    if (eventHolder) {
      const events = Array.isArray(data.events) ? data.events : [];
      eventHolder.innerHTML = events.length ? events.map(event => `<div class="sync-job-event"><time>${esc(dateText(event.created_at))}</time><div><p>${esc(event.message || '-')}</p><small>${esc(stageLabel(event.stage))} · ${num(event.progress_percent)}% · ${esc(event.level || 'info')}</small></div></div>`).join('') : '<div class="sync-job-empty">Belum ada log proses.</div>';
    }
    if (active) {
      showProgress({ run_id: active.id, percent: active.progress_percent, stage: active.progress_stage, message: active.progress_message, done: active.progress_done, total: active.progress_total });
      const messageHolder = document.getElementById('sync-message');
      if (messageHolder) message(messageHolder, active.status === 'queued' ? 'Pekerjaan masuk antrean. Background Worker akan mengambilnya pada pemicu Cron berikutnya.' : 'Pekerjaan berjalan di background Cloudflare. Kamu dapat menutup halaman ini.', 'success');
      const btn = document.getElementById('sync-button'); if (btn) btn.disabled = true;
      const retry = document.getElementById('retry-button'); if (retry) retry.disabled = true;
      startSyncPolling();
    } else {
      const btn = document.getElementById('sync-button'); if (btn) btn.disabled = false;
      const retry = document.getElementById('retry-button'); if (retry) retry.disabled = false;
      stopSyncPolling();
      const latest = items[0];
      if (latest && ['success','error','cancelled'].includes(latest.status)) {
        showProgress({ run_id: latest.id, percent: latest.progress_percent, stage: latest.progress_stage, message: latest.progress_message, done: latest.progress_done, total: latest.progress_total });
      }
    }
  }

  async function loadSyncJobs() {
    const holder = document.getElementById('sync-jobs-list');
    const eventHolder = document.getElementById('sync-job-events');
    if (!holder && !eventHolder) return null;
    const data = await call('/api/admin/sync/jobs?limit=20');
    renderSyncJobs(data);
    return data;
  }

  function startSyncPolling() {
    if (syncPollTimer) return;
    syncPollTimer = setInterval(() => loadSyncJobs().catch(error => console.warn('[AnimeStream background jobs]', error)), 2500);
  }

  function stopSyncPolling() {
    if (syncPollTimer) clearInterval(syncPollTimer);
    syncPollTimer = null;
  }

  async function syncNow() {
    if (isSyncing) return;
    isSyncing = true;
    const button = document.getElementById('sync-button');
    if (button) button.disabled = true;
    try {
      const result = await call('/api/admin/sync', { method: 'POST', body: JSON.stringify({}) });
      showProgress({ run_id: result.run_id, percent: 0, stage: 'queued', message: result.message || 'Masuk antrean background.' });
      message(document.getElementById('sync-message'), result.message || 'Pekerjaan ditambahkan ke antrean background.', 'success');
      await loadSyncJobs();
      startSyncPolling();
    } catch (error) {
      message(document.getElementById('sync-message'), error.message, 'error');
      await loadSyncJobs().catch(() => {});
    } finally { isSyncing = false; }
  }

  async function cancelSyncJob(id) {
    try {
      const result = await call(`/api/admin/sync/jobs/${Number(id)}/cancel`, { method: 'POST', body: JSON.stringify({}) });
      const holder = document.getElementById('sync-message');
      if (holder) message(holder, result.message || 'Permintaan pembatalan dikirim.', 'success');
      await loadSyncJobs();
    } catch (error) { alert(error.message); }
  }

  async function retrySyncJob(id) {
    try {
      const result = await call(`/api/admin/sync/jobs/${Number(id)}/retry`, { method: 'POST', body: JSON.stringify({}) });
      const holder = document.getElementById('sync-message');
      if (holder) message(holder, result.message || 'Pekerjaan masuk antrean ulang.', 'success');
      await loadSyncJobs();
      startSyncPolling();
    } catch (error) { alert(error.message); }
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

  function renderNavMenuEditor() {
    const holder = $('nav-menu-editor');
    if (!holder) return;
    if (!navMenuDraft.length) {
      holder.innerHTML = '<div class="nav-menu-empty">Belum ada menu. Tambahkan item untuk menampilkan navigasi di header.</div>';
      return;
    }
    holder.innerHTML = navMenuDraft.map((item, index) => `
      <article class="nav-menu-editor-row">
        <div class="nav-menu-editor-head"><strong>Menu ${index + 1}</strong><div class="nav-menu-editor-actions">
          <button class="button secondary small" type="button" data-nav-move="-1" data-nav-index="${index}" ${index === 0 ? 'disabled' : ''} aria-label="Pindah ke atas">↑</button>
          <button class="button secondary small" type="button" data-nav-move="1" data-nav-index="${index}" ${index === navMenuDraft.length - 1 ? 'disabled' : ''} aria-label="Pindah ke bawah">↓</button>
          <button class="button danger small" type="button" data-nav-remove="${index}">Hapus</button>
        </div></div>
        <div class="nav-menu-fields">
          <label>Nama Menu<input type="text" maxlength="40" data-nav-field="label" data-nav-index="${index}" value="${esc(item.label || '')}" placeholder="Contoh: Home"></label>
          <label>Jenis Menu<select data-nav-field="action" data-nav-index="${index}"><option value="link" ${item.action !== 'surprise' ? 'selected' : ''}>Tautan halaman</option><option value="surprise" ${item.action === 'surprise' ? 'selected' : ''}>Surprise Me! (Acak anime)</option></select></label>
          <label class="wide">URL Tujuan<input type="text" maxlength="300" data-nav-field="url" data-nav-index="${index}" value="${esc(item.action === 'surprise' ? '' : (item.url || ''))}" placeholder="/anime atau https://domain.com" ${item.action === 'surprise' ? 'disabled' : ''}></label>
          <label class="nav-menu-check"><input type="checkbox" data-nav-field="enabled" data-nav-index="${index}" ${item.enabled !== false ? 'checked' : ''}> Tampilkan menu</label>
          <label class="nav-menu-check"><input type="checkbox" data-nav-field="open_new_tab" data-nav-index="${index}" ${item.open_new_tab === true ? 'checked' : ''} ${item.action === 'surprise' ? 'disabled' : ''}> Buka di tab baru</label>
        </div>
      </article>`).join('');
  }

  function updateNavMenuField(event) {
    const field = event.target?.dataset?.navField;
    const index = Number(event.target?.dataset?.navIndex);
    if (!field || !Number.isInteger(index) || !navMenuDraft[index]) return;
    const item = navMenuDraft[index];
    item[field] = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    if (field === 'action') {
      if (item.action === 'surprise') item.url = '#surprise';
      else if (!item.url || item.url === '#surprise') item.url = '/';
      renderNavMenuEditor();
    }
  }

  async function saveNavigationMenu() {
    const button = $('save-nav-menu');
    const holder = $('nav-menu-message');
    if (button) button.disabled = true;
    try {
      const result = await call('/api/admin/navigation-menu', { method: 'POST', body: JSON.stringify({ items: navMenuDraft }) });
      navMenuDraft = Array.isArray(result.items) ? result.items : navMenuDraft;
      settingsCache.nav_menu = navMenuDraft;
      renderNavMenuEditor();
      message(holder, result.message || 'Menu navigasi berhasil disimpan.', 'success');
    } catch (error) { message(holder, error.message, 'error'); }
    finally { if (button) button.disabled = false; }
  }

  async function loadSettings() {
    const data = await call('/api/admin/settings'); const s = data.settings || {};
    settingsCache = { ...s };
    setValue('metadata-priority', s.metadata_priority || 'kitsu,ann,tenrai,tmdb,mal,anilist,jikan');
    setValue('metadata-per-sync', s.metadata_per_sync || 10);
    setChecked('use-kitsu', s.use_kitsu !== false);
    setChecked('use-ann', s.use_ann !== false);
    setChecked('use-tenrai', s.use_tenrai !== false);
    setChecked('use-tmdb', s.use_tmdb === true);
    setChecked('use-mal', s.use_mal === true);
    setChecked('use-anilist', s.use_anilist !== false);
    setChecked('use-jikan', s.use_jikan === true);
    const configStatus = $('metadata-provider-config-status');
    if (configStatus) configStatus.textContent = [
      `TMDB: ${s.tmdb_token_configured ? 'Secret tersedia' : 'perlu Secret TMDB_ACCESS_TOKEN'}`,
      `MAL Official: ${s.mal_client_configured ? 'Client ID tersedia' : 'perlu Secret MAL_CLIENT_ID'}`,
      `Jikan: ${s.jikan_base_configured ? 'URL instance tersedia' : 'Jikan publik sudah dihentikan; perlu JIKAN_API_BASE_URL sendiri'}`,
      `Tenrai: ${s.tenrai_key_configured ? 'Server Key tersedia' : 'memakai kuota publik'}`
    ].join(' · ');
    setValue('site-name', s.site_name || 'AnimeStream');
    setValue('site-description', s.site_description || 'Tempat menonton anime dengan pembaruan episode otomatis.');
    setValue('theme-layout', s.theme_layout || '1');
    setValue('default-theme', s.default_theme || 'darkmode');
    syncThemeLayoutControl();
    setValue('theme-color', s.theme_color || '#0c70de');
    setValue('hot-series-color', s.hot_series_color || '#694ba1');
    setValue('hot-series-count', s.hot_series_count ?? 10);
    setValue('latest-release-count', s.latest_release_count ?? 20);
    setValue('latest-card-style', s.latest_card_style || '1');
    setValue('anime-sort-order', s.anime_sort_order || 'az');
    setValue('episode-sort-order', s.episode_sort_order || 'asc');
    setValue('latest-release-mode', s.latest_release_mode || 'episode');
    navMenuDraft = Array.isArray(s.nav_menu) ? s.nav_menu.map(item => ({ ...item })) : [];
    renderNavMenuEditor();
    setValue('site-logo-text', s.site_logo_text || s.site_name || 'AnimeStream');
    setValue('site-logo-url', s.site_logo_url || '');
    setValue('site-favicon-url', s.site_favicon_url || '');
    setValue('site-canonical-url', s.site_canonical_url || '');
    setValue('google-site-verification', s.google_site_verification || '');
    setChecked('seo-index-enabled', s.seo_index_enabled !== false);
    setChecked('auto-sync-enabled', s.auto_sync_enabled !== false);
    setChecked('translate-synopsis-enabled', s.translate_synopsis_enabled !== false);
    setValue('translation-primary-provider', s.translation_primary_provider || 'cloudflare_ai');
    setChecked('translation-fallback-enabled', s.translation_fallback_enabled !== false);
    const translationProviderStatus = $('translation-provider-status');
    if (translationProviderStatus) {
      const aiStatus = s.ai_translation_available ? 'Cloudflare Workers AI: siap' : 'Cloudflare Workers AI: belum terhubung';
      const googleStatus = s.google_translate_configured ? 'Google Cloud Translation: Secret tersedia' : 'Google Cloud Translation: perlu Secret GOOGLE_TRANSLATE_API_KEY';
      const primaryLabel = s.translation_primary_provider === 'google_translate' ? 'Google Cloud Translation' : 'Cloudflare Workers AI';
      translationProviderStatus.textContent = `${aiStatus} · ${googleStatus} · Utama: ${primaryLabel} · Cadangan: ${s.translation_fallback_enabled ? 'aktif' : 'nonaktif'}`;
    }
    setChecked('home-slider-enabled', s.home_slider_enabled !== false);
    setChecked('home-slider-autoplay', s.home_slider_autoplay !== false);
    setValue('home-slider-interval', s.home_slider_interval || 6);
    homeSlidesDraft = Array.isArray(s.home_slides) ? s.home_slides : [];
    renderHomeSlides();
    applyAdminBranding(s);
  }

  async function saveSettings(event) {
    event.preventDefault();
    const button = event.submitter; if (button) button.disabled = true;
    const value = (id, fallback = '') => $(id) ? $(id).value : fallback;
    const checked = (id, fallback = false) => $(id) ? $(id).checked : fallback;
    const body = {
      site_name: value('site-name', settingsCache.site_name || 'AnimeStream').trim(),
      site_description: value('site-description', settingsCache.site_description || '').trim(),
      theme_layout: value('theme-layout', settingsCache.theme_layout || '1'),
      default_theme: value('default-theme', settingsCache.default_theme || 'darkmode'),
      theme_color: value('theme-color', settingsCache.theme_color || '#0c70de'),
      hot_series_color: value('hot-series-color', settingsCache.hot_series_color || ''),
      hot_series_count: Number(value('hot-series-count', settingsCache.hot_series_count ?? 10)),
      latest_release_count: Number(value('latest-release-count', settingsCache.latest_release_count ?? 20)),
      latest_card_style: value('latest-card-style', settingsCache.latest_card_style || '1'),
      anime_sort_order: value('anime-sort-order', settingsCache.anime_sort_order || 'az'),
      episode_sort_order: value('episode-sort-order', settingsCache.episode_sort_order || 'asc'),
      latest_release_mode: value('latest-release-mode', settingsCache.latest_release_mode || 'episode'),
      site_logo_text: value('site-logo-text', settingsCache.site_logo_text || settingsCache.site_name || 'AnimeStream').trim(),
      site_logo_url: value('site-logo-url', settingsCache.site_logo_url || '').trim(),
      site_favicon_url: value('site-favicon-url', settingsCache.site_favicon_url || '').trim(),
      site_canonical_url: value('site-canonical-url', settingsCache.site_canonical_url || '').trim(),
      google_site_verification: value('google-site-verification', settingsCache.google_site_verification || '').trim(),
      seo_index_enabled: checked('seo-index-enabled', settingsCache.seo_index_enabled !== false),
      auto_sync_enabled: checked('auto-sync-enabled', settingsCache.auto_sync_enabled !== false),
      translate_synopsis_enabled: checked('translate-synopsis-enabled', settingsCache.translate_synopsis_enabled !== false),
      translation_primary_provider: value('translation-primary-provider', settingsCache.translation_primary_provider || 'cloudflare_ai'),
      translation_fallback_enabled: checked('translation-fallback-enabled', settingsCache.translation_fallback_enabled !== false),
      metadata_priority: value('metadata-priority', settingsCache.metadata_priority || 'kitsu,ann,tenrai,tmdb,mal,anilist,jikan'),
      metadata_per_sync: Number(value('metadata-per-sync', settingsCache.metadata_per_sync || 10)),
      use_kitsu: checked('use-kitsu', settingsCache.use_kitsu !== false),
      use_ann: checked('use-ann', settingsCache.use_ann !== false),
      use_tenrai: checked('use-tenrai', settingsCache.use_tenrai !== false),
      use_tmdb: checked('use-tmdb', settingsCache.use_tmdb === true),
      use_mal: checked('use-mal', settingsCache.use_mal === true),
      use_anilist: checked('use-anilist', settingsCache.use_anilist !== false),
      use_jikan: checked('use-jikan', settingsCache.use_jikan === true)
    };
    const target = event.target.id === 'metadata-settings-form' ? $('metadata-message') : $('settings-message');
    try {
      const result = await call('/api/admin/settings', { method: 'POST', body: JSON.stringify(body) });
      settingsCache = { ...settingsCache, ...body };
      applyAdminBranding(body);
      if (target && target.id === 'metadata-message' && ((!result.tmdb_token_configured && body.use_tmdb) || (!result.mal_client_configured && body.use_mal) || (!result.jikan_base_configured && body.use_jikan))) {
        message(target, 'Pengaturan tersimpan. Provider yang dipilih tetapi belum memiliki kredensial/URL akan ditampilkan sebagai Belum dikonfigurasi saat pengujian.', '');
      } else if (target) {
        message(target, 'Pengaturan berhasil disimpan.', 'success');
      }
      if (target && target.id === 'metadata-message') await loadSettings();
    } catch (error) { if (target) message(target, error.message, 'error'); }
    finally { if (button) button.disabled = false; }
  }

  // ---- Iklan: dikelola sebagai daftar butir (bentuk + posisi) --------------
  // Setiap butir disusun server menjadi isi posisinya; beberapa iklan pada
  // posisi yang sama akan tampil berurutan, bukan saling menimpa.
  let adsItems = [];

  const AD_POSITIONS = [
    ['toprec', 'Header'], ['topf', 'Top Hot Series'], ['tople', 'Top Latest'],
    ['reader1', 'Single Post Atas'], ['reader2', 'Single Post Bawah'], ['overplay', 'Overlay Player'],
    ['floatcenter', 'Floating Tengah'], ['floattop', 'Floating Atas'], ['floatleft', 'Floating Kiri'],
    ['floatright', 'Floating Kanan'], ['floatbottom', 'Floating Bawah']
  ];
  const adPositionLabel = key => (AD_POSITIONS.find(item => item[0] === key) || [key, key])[1];

  function adKindSwitch() {
    const jenis = $('ad-kind')?.value === 'script' ? 'script' : 'image';
    const gambar = $('ad-image-fields'); if (gambar) gambar.hidden = jenis !== 'image';
    const script = $('ad-script-fields'); if (script) script.hidden = jenis !== 'script';
    document.querySelectorAll('[data-ad-kind-btn]').forEach(button => {
      button.classList.toggle('active', button.dataset.adKindBtn === jenis);
    });
    const tombol = $('ad-submit');
    if (tombol) tombol.textContent = $('ad-edit-id')?.value ? 'Simpan perubahan' : 'Tambah iklan';
    const pratinjau = $('ad-image-preview');
    if (pratinjau) {
      const alamat = $('ad-image-url')?.value.trim() || '';
      pratinjau.hidden = !/^https:\/\//i.test(alamat);
      if (!pratinjau.hidden) pratinjau.src = alamat;
    }
  }

  function renderAdsList() {
    const holder = $('ads-list');
    if (!holder) return;
    if (!adsItems.length) {
      holder.innerHTML = '<p class="muted">Belum ada iklan. Tambahkan lewat formulir di atas.</p>';
      return;
    }
    holder.innerHTML = adsItems.map((item, index) => {
      const isi = item.jenis === 'image'
        ? '<img src="' + esc(item.gambar) + '" alt="" loading="lazy" style="max-width:120px;max-height:70px;object-fit:contain">'
        : '<span class="muted">' + esc(item.jaringan || 'kode script') + '</span>';
      const keterangan = item.jenis === 'image' ? (item.judul || item.tautan) : 'kode script';
      return '<div class="ads-item-card' + (item.aktif === false ? ' is-off' : '') + '">'
        + '<div class="ads-item-preview">' + isi + '</div>'
        + '<div class="ads-item-meta"><strong>' + esc(adPositionLabel(item.posisi)) + '</strong><small>' + esc(keterangan) + '</small></div>'
        + '<div class="ads-item-actions">'
        + '<button class="button secondary" type="button" data-ad-act="toggle" data-index="' + index + '">' + (item.aktif === false ? 'Aktifkan' : 'Matikan') + '</button>'
        + '<button class="button secondary" type="button" data-ad-act="edit" data-index="' + index + '">Ubah</button>'
        + '<button class="button secondary" type="button" data-ad-act="delete" data-index="' + index + '">Hapus</button>'
        + '</div></div>';
    }).join('');
  }

  function adFormReset() {
    ['ad-edit-id', 'ad-image-url', 'ad-link-url', 'ad-title', 'ad-code', 'ad-network'].forEach(id => setValue(id, ''));
    const jenis = $('ad-kind'); if (jenis) jenis.value = 'image';
    adKindSwitch();
  }

  function adItemFromForm() {
    const jenis = $('ad-kind')?.value === 'script' ? 'script' : 'image';
    const posisi = $('ad-position')?.value || '';
    if (!posisi) throw new Error('Pilih posisi iklan dulu.');
    const editId = $('ad-edit-id')?.value || '';
    const id = editId || ('ad-' + Date.now().toString(36));
    if (jenis === 'image') {
      const gambar = $('ad-image-url')?.value.trim() || '';
      const tautan = $('ad-link-url')?.value.trim() || '';
      if (!/^https:\/\//i.test(gambar)) throw new Error('Alamat gambar harus dimulai dengan https://');
      if (!/^https:\/\//i.test(tautan)) throw new Error('Alamat tujuan harus dimulai dengan https://');
      return { id, jenis: 'image', posisi, gambar, tautan, judul: $('ad-title')?.value.trim() || '' };
    }
    const kode = $('ad-code')?.value.trim() || '';
    if (!kode) throw new Error('Tempelkan kode iklan dulu.');
    return { id, jenis: 'script', posisi, kode, jaringan: $('ad-network')?.value.trim() || '' };
  }

  async function loadAdsSettings() {
    const holder = $('ads-message');
    if (!$('ad-form')) return;
    try {
      const data = await call('/api/admin/ads');
      const settings = data.settings || {};
      setChecked('ads-enabled', settings.enabled !== false);
      setChecked('ads-float-mobile', settings.show_float_mobile === true);
      adsItems = Array.isArray(settings.items) ? settings.items : [];
      renderAdsList();
      adKindSwitch();
      if (holder) message(holder, 'Pengaturan iklan berhasil dimuat.', 'success');
    } catch (error) { if (holder) message(holder, error.message, 'error'); }
  }

  async function saveAdsSettings() {
    const result = await call('/api/admin/ads', { method: 'POST', body: JSON.stringify({
      enabled: Boolean($('ads-enabled')?.checked),
      show_float_mobile: Boolean($('ads-float-mobile')?.checked),
      items: adsItems
    }) });
    const settings = result.settings || {};
    adsItems = Array.isArray(settings.items) ? settings.items : adsItems;
    renderAdsList();
    return result;
  }

  async function submitAdForm(event) {
    event.preventDefault();
    const target = $('ads-message');
    const button = $('ad-submit');
    if (button) button.disabled = true;
    try {
      const item = adItemFromForm();
      const editId = $('ad-edit-id')?.value || '';
      if (editId) {
        adsItems = adsItems.map(lama => lama.id === editId ? { ...lama, ...item, aktif: lama.aktif } : lama);
      } else {
        adsItems = adsItems.concat([{ ...item, aktif: true }]);
      }
      await saveAdsSettings();
      adFormReset();
      message(target, editId ? 'Iklan diperbarui.' : 'Iklan ditambahkan.', 'success');
    } catch (error) {
      message(target, error.message, 'error');
    } finally { if (button) button.disabled = false; }
  }

  async function onAdsListClick(event) {
    const tombol = event.target.closest('button[data-ad-act]');
    if (!tombol) return;
    const index = Number(tombol.getAttribute('data-index'));
    const item = adsItems[index];
    if (!item) return;
    const target = $('ads-message');
    const aksi = tombol.getAttribute('data-ad-act');
    try {
      if (aksi === 'delete') {
        if (!window.confirm('Hapus iklan ini?')) return;
        adsItems = adsItems.filter((_, i) => i !== index);
        await saveAdsSettings();
        message(target, 'Iklan dihapus.', 'success');
        return;
      }
      if (aksi === 'toggle') {
        adsItems = adsItems.map((lama, i) => i === index ? { ...lama, aktif: lama.aktif === false } : lama);
        await saveAdsSettings();
        message(target, item.aktif === false ? 'Iklan diaktifkan.' : 'Iklan dimatikan.', 'success');
        return;
      }
      if (aksi === 'edit') {
        setValue('ad-edit-id', item.id);
        setValue('ad-kind', item.jenis === 'script' ? 'script' : 'image');
        setValue('ad-position', item.posisi);
        setValue('ad-image-url', item.gambar || '');
        setValue('ad-link-url', item.tautan || '');
        setValue('ad-title', item.judul || '');
        setValue('ad-code', item.kode || '');
        setValue('ad-network', item.jaringan || '');
        adKindSwitch();
        message(target, 'Sedang mengubah iklan. Tekan "Simpan perubahan" bila sudah selesai.', '');
      }
    } catch (error) { message(target, error.message, 'error'); }
  }

  async function loadSeries() {
    const holder = $('series-list'); if (!holder) return; holder.innerHTML = '<p class="muted">Memuat daftar series…</p>';
    try {
      const q = $('series-search')?.value.trim() || '';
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
      const translationCounts = (data.synopsis_translation?.by_status || []).map(item => `${esc(item.status)}: ${num(item.n)}`).join(' · ');
      const translationStatus = document.getElementById('synopsis-translation-status');
      if (translationStatus) {
        const ai = data.synopsis_translation?.ai_available ? 'Workers AI siap' : 'Workers AI belum aktif';
        const google = data.synopsis_translation?.google_available ? 'Google siap' : 'Google belum dikonfigurasi';
        const providerCounts = (data.synopsis_translation?.by_provider || []).map(item => `${esc(item.provider || 'provider tidak tercatat')}: ${num(item.n)}`).join(' · ');
        translationStatus.textContent = `${ai} · ${google} · Provider utama: ${data.synopsis_translation?.primary_provider || 'cloudflare_ai'} · Cadangan: ${data.synopsis_translation?.fallback_enabled ? 'aktif' : 'nonaktif'} · Antrean sinopsis: ${num(data.synopsis_translation?.pending)} · ${translationCounts || 'Belum ada data terjemahan'}${providerCounts ? ` · Hasil per provider: ${providerCounts}` : ''}`;
      }
      holder.innerHTML = `<p class="form-note">Poster belum tersedia: <strong>${num(data.missing_posters)}</strong>. Status metadata: ${counts || 'belum ada data'}.</p>${samples ? `<ul class="metadata-error-list">${samples}</ul>` : ''}`;
    } catch (error) { holder.innerHTML = `<p class="message error">${esc(error.message)}</p>`; }
  }

  async function translateExistingSynopses(retryFailed = false) {
    const button = retryFailed ? $('retry-synopsis-translation-button') : $('translate-synopsis-button');
    const holder = $('synopsis-translation-message');
    if (button) button.disabled = true;
    const retryButton = $('retry-synopsis-translation-button');
    const translateButton = $('translate-synopsis-button');
    if (retryButton) retryButton.disabled = true;
    if (translateButton) translateButton.disabled = true;
    let processedTotal = 0;
    let translatedTotal = 0;
    let failedTotal = 0;
    let retryFirst = retryFailed;
    try {
      for (let requestIndex = 0; requestIndex < 100; requestIndex++) {
        const result = await call('/api/admin/translate-synopses', {
          method: 'POST',
          body: JSON.stringify({ limit: 3, retry_failed: retryFirst })
        });
        retryFirst = false;
        processedTotal += Number(result.processed || 0);
        translatedTotal += Number(result.translated || 0);
        failedTotal += Number(result.failed || 0);
        if (holder) message(holder, `Progres terjemahan: ${num(processedTotal)} sinopsis diproses · ${num(translatedTotal)} diterjemahkan · ${num(failedTotal)} gagal · sisa ${num(result.remaining)}.`, '');
        if (!result.has_more || Number(result.processed || 0) === 0) break;
      }
      if (holder) message(holder, `Selesai. ${num(translatedTotal)} sinopsis diterjemahkan, ${num(failedTotal)} gagal.`, failedTotal ? 'error' : 'success');
      await loadDiagnostics();
    } catch (error) {
      if (holder) message(holder, error.message, 'error');
    } finally {
      if (retryButton) retryButton.disabled = false;
      if (translateButton) translateButton.disabled = false;
    }
  }

  async function testTranslationProviders() {
    const button = $('test-translation-providers');
    const holder = $('translation-test-message');
    if (button) button.disabled = true;
    if (holder) message(holder, 'Sedang menguji Cloudflare Workers AI dan Google Cloud Translation…', '');
    try {
      const result = await call('/api/admin/test-translation', { method: 'POST', body: JSON.stringify({}) });
      const lines = (result.results || []).map(item => {
        const label = item.provider === 'google_translate' ? 'Google Cloud Translation' : 'Cloudflare Workers AI';
        const state = item.success ? `Berhasil · ${num(item.latency_ms)} ms` : `Gagal · ${item.message || 'Tidak ada detail error'}`;
        return `${label}: ${state}`;
      });
      if (holder) message(holder, `${lines.join(' | ')}. ${result.note || ''}`, result.results?.every(item => item.success) ? 'success' : (result.results?.some(item => item.success) ? '' : 'error'));
      await loadSettings();
    } catch (error) { if (holder) message(holder, error.message, 'error'); }
    finally { if (button) button.disabled = false; }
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
    const holder = $('logs-list'); if (!holder) return; holder.innerHTML = '<p class="muted">Memuat riwayat…</p>';
    try {
      const data = await call('/api/admin/logs');
      holder.innerHTML = data.items?.length ? `<div class="logs-table-wrap"><table class="logs-table"><thead><tr><th>Waktu</th><th>Status</th><th>Progres</th><th>Video</th><th>Batch</th><th>Metadata</th><th>Pesan</th></tr></thead><tbody>${data.items.map(item => `<tr><td>${esc(dateText(item.started_at))}</td><td><span class="status-pill ${item.status === 'success' ? 'success' : item.status === 'error' ? 'error' : 'running'}">${esc(item.status)}</span></td><td>${num(item.progress_percent)}% ${esc(item.progress_stage || '')}</td><td>${num(item.videos_total)}</td><td>${num(item.batches_total)}</td><td>${num(item.metadata_updated)}</td><td>${esc(item.error_message || item.progress_message || '-')}</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">Belum ada aktivitas.</p>';
    } catch (error) { holder.innerHTML = `<p class="message error">${esc(error.message)}</p>`; }
  }

  on('login-form', 'submit', connect);
  on('logout-button', 'click', logout);
  on('sync-button', 'click', syncNow);
  on('sync-jobs-refresh', 'click', () => loadSyncJobs().catch(error => alert(error.message)));
  on('sync-jobs-list', 'click', event => { const cancel = event.target.closest('[data-sync-cancel]'); const retry = event.target.closest('[data-sync-retry]'); if (cancel) cancelSyncJob(cancel.dataset.syncCancel); if (retry) retrySyncJob(retry.dataset.syncRetry); });
  on('refresh-status', 'click', refreshStatus);
  on('series-search-button', 'click', loadSeries);
  on('series-reload-button', 'click', loadSeries);
  on('series-search', 'keydown', event => { if (event.key === 'Enter') { event.preventDefault(); loadSeries(); } });
  on('series-form', 'submit', saveSeries);
  on('refresh-series-metadata', 'click', refreshSeriesMetadata);
  on('editor-close', 'click', () => $('series-editor')?.classList.add('hidden'));
  on('metadata-settings-form', 'submit', saveSettings);
  on('home-slider-form', 'submit', saveHomeSlider);
  on('ads-settings-form', 'submit', async event => {
    event.preventDefault();
    const target = $('ads-message');
    try { await saveAdsSettings(); message(target, 'Pengaturan umum iklan disimpan.', 'success'); }
    catch (error) { message(target, error.message, 'error'); }
  });
  on('ad-form', 'submit', submitAdForm);
  on('ad-kind', 'change', adKindSwitch);
  on('ad-image-url', 'input', adKindSwitch);
  on('ad-cancel-edit', 'click', () => { adFormReset(); message($('ads-message'), 'Formulir dikosongkan.', ''); });
  on('ads-reload', 'click', loadAdsSettings);
  document.querySelectorAll('[data-ad-kind-btn]').forEach(button => button.addEventListener('click', () => {
    const jenis = $('ad-kind'); if (jenis) jenis.value = button.dataset.adKindBtn === 'script' ? 'script' : 'image';
    adKindSwitch();
  }));
  const adsList = $('ads-list');
  if (adsList) adsList.addEventListener('click', onAdsListClick);

  // ---- Kode akses member (bebas iklan) ------------------------------------
  function renderMemberCodes(data) {
    const ringkas = $('member-ringkas');
    if (ringkas) {
      ringkas.innerHTML = ''
        + '<span>✓ ' + Number(data.total || 0).toLocaleString('id-ID') + ' kode dibuat</span>'
        + '<span>✓ Tersedia: ' + Number(data.tersedia || 0).toLocaleString('id-ID') + '</span>'
        + '<span>✓ Sudah dipakai: ' + Number(data.terpakai || 0).toLocaleString('id-ID') + '</span>'
        + '<span>✓ Akun terdaftar: ' + Number(data.pengguna_total || 0).toLocaleString('id-ID') + '</span>'
        + '<span>✓ Akun anggota aktif: ' + Number(data.pengguna_anggota || 0).toLocaleString('id-ID') + '</span>';
    }
    const daftar = $('member-daftar');
    if (!daftar) return;
    const items = data.items || [];
    if (!items.length) {
      daftar.innerHTML = '<p class="muted">Belum ada kode. Buat kode pertama di atas.</p>';
      return;
    }
    daftar.innerHTML = items.slice(0, 40).map(item => {
      const warna = item.status === 'tersedia' ? '#4ade80' : (item.status === 'dipakai' ? '#fbbf24' : '#94a3b8');
      const sampai = item.expires_at ? new Date(item.expires_at).toLocaleDateString('id-ID') : '-';
      const dipakai = item.used_at ? new Date(String(item.used_at).replace(' ', 'T') + 'Z').toLocaleDateString('id-ID') : '-';
      return '<div class="ads-item-card" style="padding:8px 12px">'
        + '<div class="ads-item-meta"><strong>•••• ' + esc(item.code_hint || '') + '</strong>'
        + '<small>' + esc(item.label || 'tanpa keterangan') + ' · berlaku ' + Number(item.months || 1) + ' bulan, sampai ' + sampai + '</small></div>'
        + '<div style="font-size:12px;color:' + warna + '">' + esc(item.status) + (item.used_at ? ' (' + dipakai + ')' : '') + '</div>'
        + (item.active ? '<button class="button secondary" type="button" data-member-revoke="' + item.id + '" style="padding:5px 9px;font-size:11px">Nonaktifkan</button>' : '')
        + '</div>';
    }).join('');
  }

  async function loadMembership() {
    const ringkas = $('member-ringkas');
    if (!ringkas) return;
    try {
      renderMemberCodes(await call('/api/admin/membership'));
    } catch (error) {
      ringkas.innerHTML = '<span class="muted">' + esc(error.message) + '</span>';
    }
  }

  async function buatKodeMember() {
    const tombol = $('member-buat');
    const target = $('member-hasil');
    if (tombol) tombol.disabled = true;
    try {
      const hasil = await call('/api/admin/membership', { method: 'POST', body: JSON.stringify({
        jumlah: Number($('member-jumlah')?.value || 1),
        bulan: Number($('member-bulan')?.value || 1),
        label: $('member-label')?.value.trim() || ''
      }) });
      message(target, hasil.message || 'Kode dibuat.', 'success');
      const kotak = $('member-kode-baru');
      if (kotak) {
        kotak.innerHTML = '<div class="form-note">Salin sekarang — kode hanya ditampilkan sekali:</div>'
          + (hasil.codes || []).map(k => '<div style="font-family:ui-monospace,Menlo,monospace;font-size:16px;letter-spacing:.1em;padding:8px 10px;background:#0d1017;border-radius:8px;margin:6px 0">' + esc(k) + '</div>').join('');
      }
      setValue('member-label', '');
      await loadMembership();
    } catch (error) { message(target, error.message, 'error'); }
    finally { if (tombol) tombol.disabled = false; }
  }

  async function onMemberClick(event) {
    const tombol = event.target.closest('button[data-member-revoke]');
    if (!tombol) return;
    if (!window.confirm('Nonaktifkan kode ini? Anggota yang memakainya langsung kehilangan status bebas iklan.')) return;
    const target = $('member-hasil');
    try {
      const hasil = await call('/api/admin/membership/' + tombol.getAttribute('data-member-revoke') + '/revoke', { method: 'POST', body: JSON.stringify({}) });
      message(target, hasil.message || 'Kode dinonaktifkan.', 'success');
      await loadMembership();
    } catch (error) { message(target, error.message, 'error'); }
  }

  on('member-buat', 'click', buatKodeMember);
  on('member-muat', 'click', loadMembership);
  const memberDaftar = $('member-daftar');
  if (memberDaftar) memberDaftar.addEventListener('click', onMemberClick);
  on('add-nav-menu-item', 'click', () => {
    if (navMenuDraft.length >= 15) { message($('nav-menu-message'), 'Maksimal 15 item menu.', 'error'); return; }
    navMenuDraft.push({ label: 'Menu Baru', url: '/', action: 'link', enabled: true, open_new_tab: false });
    renderNavMenuEditor();
    message($('nav-menu-message'), 'Menu baru ditambahkan. Isi nama dan URL, lalu simpan.', '');
  });
  on('save-nav-menu', 'click', saveNavigationMenu);
  on('nav-menu-editor', 'input', updateNavMenuField);
  on('nav-menu-editor', 'change', updateNavMenuField);
  on('nav-menu-editor', 'click', event => {
    const remove = event.target.closest('[data-nav-remove]');
    const move = event.target.closest('[data-nav-move]');
    if (remove) {
      navMenuDraft.splice(Number(remove.dataset.navRemove), 1);
      renderNavMenuEditor();
    } else if (move) {
      const from = Number(move.dataset.navIndex);
      const to = from + Number(move.dataset.navMove);
      if (to >= 0 && to < navMenuDraft.length) {
        const [item] = navMenuDraft.splice(from, 1);
        navMenuDraft.splice(to, 0, item);
        renderNavMenuEditor();
      }
    }
  });

  on('add-home-slide', 'click', () => {
    if (homeSlidesDraft.length >= 8) { message($('home-slider-message'), 'Maksimal 8 slide.', 'error'); return; }
    homeSlidesDraft.push({ id: `slide-${Date.now()}`, enabled: true, eyebrow: 'ANIMESTREAM FEATURED', title: '', description: '', image_url: '', poster_url: '', button_label: 'Lihat Detail', link_url: '' });
    renderHomeSlides();
  });
  on('home-slides-editor', 'input', updateSlideField);
  on('home-slides-editor', 'change', updateSlideField);
  on('home-slides-editor', 'click', event => {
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
  on('theme-layout', 'change', syncThemeLayoutControl);
  on('site-favicon-url', 'input', event => {
    const preview = $('favicon-preview');
    const value = event.target.value.trim();
    if (preview) preview.src = value.startsWith('https://') ? value : '/assets/images/favicon.svg';
  });
  on('general-settings-form', 'submit', saveSettings);
  on('metadata-test-form', 'submit', testMetadata);
  on('provider-health-refresh', 'click', loadProviderHealth);
  on('translate-synopsis-button', 'click', () => translateExistingSynopses(false));
  on('retry-synopsis-translation-button', 'click', () => translateExistingSynopses(true));
  on('test-translation-providers', 'click', testTranslationProviders);
  on('logs-refresh', 'click', loadLogs);
  on('retry-button', 'click', async () => {
    const button = $('retry-button'); if (button) button.disabled = true;
    try { const result = await call('/api/admin/retry-metadata', { method: 'POST', body: JSON.stringify({}) }); if ($('sync-message')) message($('sync-message'), result.message, 'success'); await loadSyncJobs(); startSyncPolling(); await refreshStatus(); await loadDiagnostics(); }
    catch (error) { if ($('sync-message')) message($('sync-message'), error.message, 'error'); }
    finally { if (button) button.disabled = false; }
  });

  restoreSession();
})();
