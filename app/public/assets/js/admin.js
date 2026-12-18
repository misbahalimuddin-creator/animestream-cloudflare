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
  const SVG_IKON = { home:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11.2 12 4l9 7.2V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',tv:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="6.5" width="19" height="12.5" rx="2"/><path d="M8 2.8 12 6.5l4-3.7"/></svg>',film:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M3 15h18M8 4v16M16 4v16"/></svg>',bookmark:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3.5h10a1 1 0 0 1 1 1V21l-6-3.8L6 21V4.5a1 1 0 0 1 1-1z"/></svg>',dice:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1.1"/><circle cx="15" cy="15" r="1.1"/><circle cx="12" cy="12" r="1.1"/></svg>',user:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8.5" r="3.6"/><path d="M4.5 20.2a7.6 7.6 0 0 1 15 0"/></svg>',info:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.6"/><path d="M12 11v5.4"/><circle cx="12" cy="7.9" r="0.9"/></svg>',globe:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.6"/><path d="M3.6 12h16.8M12 3.4c2.4 2.5 2.4 14.7 0 17.2-2.4-2.5-2.4-14.7 0-17.2z"/></svg>'};
  const IKON_PER_ALAMAT = {'/':'home','/anime':'tv','/movies':'film','/bookmark':'bookmark','#surprise':'dice','/member':'user'};
  function ikonHtml(item) {
    const kustom = String(item && item.icon || '').trim();
    if (kustom && /^[a-z_]+$/.test(kustom) && SVG_IKON[kustom]) return '<span class="nav-ico" aria-hidden="true" style="display:inline-flex;align-items:center;vertical-align:-3px;width:16px;height:16px;flex-shrink:0">' + SVG_IKON[kustom] + '</span>';
    const nama = IKON_PER_ALAMAT[String(item && item.url || '')] || '';
    if (nama && SVG_IKON[nama]) return '<span class="nav-ico" aria-hidden="true" style="display:inline-flex;align-items:center;vertical-align:-3px;width:16px;height:16px;flex-shrink:0">' + SVG_IKON[nama] + '</span>';
    if (kustom) return '<span class="nav-ico" aria-hidden="true" style="display:inline-flex;align-items:center;vertical-align:-3px;width:16px;height:16px;flex-shrink:0">' + kustom.replace(/[<>&]/g, '') + '</span>';
    const fallback = IKON_PER_ALAMAT[String(item && item.url || '')] || '';
    if (fallback && SVG_IKON[fallback]) return '<span class="nav-ico" aria-hidden="true" style="display:inline-flex;align-items:center;vertical-align:-3px;width:16px;height:16px;flex-shrink:0">' + SVG_IKON[fallback] + '</span>';
    return '<span class="nav-ico" aria-hidden="true" style="display:inline-flex;align-items:center;vertical-align:-3px;width:16px;height:16px;flex-shrink:0"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.6"/></svg></span>';
  }

  function syncThemeLayoutControl() {
    const layout = $('theme-layout');
    const theme = $('default-theme');
    if (!layout || !theme) return;
    const layoutTwo = layout.value === '2';
    theme.disabled = layoutTwo;
    if (layoutTwo) theme.value = 'darkmode';
  }

  function updateBrandPreviews() {
    const logoUrl = String($('site-logo-url')?.value || '').trim();
    const faviconUrl = String($('site-favicon-url')?.value || '').trim();
    const logo = $('site-logo-preview');
    if (logo) {
      logo.hidden = !/^https:\/\//i.test(logoUrl);
      if (!logo.hidden) logo.src = logoUrl;
    }
    const favicon = $('site-favicon-preview');
    if (favicon) {
      favicon.hidden = !/^https:\/\//i.test(faviconUrl);
      if (!favicon.hidden) favicon.src = faviconUrl;
    }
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
      if (page === 'dashboard') { renderStatus(status); renderNavMenuDashboard(); }
      if (page === 'sync') { renderStatus(status); await loadSyncJobs(); }
      if (page === 'background') { await loadSyncJobs(); }
      if (page === 'series') loadSeries();
      if (page === 'metadata') { loadDiagnostics(); loadProviderHealth(); }
      if (page === 'logs') loadLogs();
      if (page === 'ads') { loadAdsSettings(); }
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
    const syncPageOnly = document.body && document.body.dataset && document.body.dataset.adminPage === 'sync';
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
      // Halaman Sinkronisasi hanya menampilkan proses yang sedang berjalan.
      // Riwayat pekerjaan selesai tetap ada di menu Pekerjaan Background.
      if (!syncPageOnly) {
        const latest = items[0];
        if (latest && ['success','error','cancelled'].includes(latest.status)) {
          showProgress({ run_id: latest.id, percent: latest.progress_percent, stage: latest.progress_stage, message: latest.progress_message, done: latest.progress_done, total: latest.progress_total });
        }
      } else {
        const box = document.getElementById('sync-progress-box');
        if (box) box.classList.add('hidden');
      }
    }
  }

  async function loadSyncJobs() {
    const holder = document.getElementById('sync-jobs-list');
    const eventHolder = document.getElementById('sync-job-events');
    if (!holder && !eventHolder) return null;
    const data = await call('/api/admin/sync/jobs?limit=5');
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
          <label>Ikon Menu<input type="text" maxlength="8" data-nav-field="icon" data-nav-index="${index}" value="${esc(item.icon || '')}" placeholder="home, tv, film..."><small class="form-note" style="display:block;font-size:10px;opacity:.7;margin-top:2px">Pilihan: home, tv, film, bookmark, dice, user, info, globe. Kosongkan = ikon bawaan.</small></label>
          <label class="nav-menu-check"><input type="checkbox" data-nav-field="enabled" data-nav-index="${index}" ${item.enabled !== false ? 'checked' : ''}> Tampilkan menu</label>
          <label class="nav-menu-check"><input type="checkbox" data-nav-field="open_new_tab" data-nav-index="${index}" ${item.open_new_tab === true ? 'checked' : ''} ${item.action === 'surprise' ? 'disabled' : ''}> Buka di tab baru</label>
        </div>
      </article>`).join('');
  }

  function renderNavMenuDashboard() {
    const holder = $('nav-menu-dashboard');
    if (!holder) return;
    const items = Array.isArray(navMenuDraft) ? navMenuDraft : [];
    let html = '';
    if (items.length) {
      html = '<div class="nav-menu-dash-list">' + items.map((item, i) => {
        const disabled = item.enabled === false;
        return '<div class="nav-menu-dash-item" style="display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid rgba(255,255,255,.06)">'
          + '<div class="nav-menu-dash-icon" style="display:flex;align-items:center;justify-content:center;width:20px;height:20px;flex-shrink:0">' + ikonHtml(item) + '</div>'
          + '<div class="nav-menu-dash-info" style="flex:1;min-width:0"><strong style="font-size:12px;display:block;' + (disabled ? 'opacity:.5;' : '') + '">' + esc(item.label || '') + '</strong>'
          + '<small style="font-size:10px;color:#7a8ba3;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:block">' + esc(item.action === 'surprise' ? '#surprise (Acak)' : (item.url || '')) + '</small></div>'
          + (disabled ? '<span class="status-pill running" style="font-size:9px;padding:1px 6px">Nonaktif</span>' : '')
          + '</div>';
      }).join('') + '</div>';
    } else {
      html = '<p class="muted" style="font-size:11px;color:#7a8ba3">Belum ada menu navigasi. Atur lewat menu Pengaturan.</p>';
    }
    html += '<div style="margin-top:10px;border-top:1px solid rgba(255,255,255,.08);padding-top:8px">'
      + '<p style="font-size:10px;color:#7a8ba3;margin:0 0 4px">Situs juga menambahkan menu otomatis:</p>'
      + '<div class="nav-menu-dash-item" style="display:flex;align-items:center;gap:8px;padding:4px 0"><div class="nav-menu-dash-icon" style="display:flex;align-items:center;justify-content:center;width:20px;height:20px;flex-shrink:0">' + ikonHtml({icon:'user'}) + '</div><div style="flex:1;min-width:0"><strong style="font-size:11px;display:block">Member area</strong><small style="font-size:9px;color:#7a8ba3;display:block">/member · otomatis</small></div></div>'
      + '<div class="nav-menu-dash-item" style="display:flex;align-items:center;gap:8px;padding:4px 0"><div class="nav-menu-dash-icon" style="display:flex;align-items:center;justify-content:center;width:20px;height:20px;flex-shrink:0">' + ikonHtml({icon:'info'}) + '</div><div style="flex:1;min-width:0"><strong style="font-size:11px;display:block">Info</strong><small style="font-size:9px;color:#7a8ba3;display:block">Dropdown info harga & kebijakan · otomatis</small></div></div>'
      + '<div class="nav-menu-dash-item" style="display:flex;align-items:center;gap:8px;padding:4px 0"><div class="nav-menu-dash-icon" style="display:flex;align-items:center;justify-content:center;width:20px;height:20px;flex-shrink:0">' + ikonHtml({icon:'globe'}) + '</div><div style="flex:1;min-width:0"><strong style="font-size:11px;display:block">Translate</strong><small style="font-size:9px;color:#7a8ba3;display:block">Pengalih bahasa Indonesia/English · otomatis</small></div></div>'
      + '</div>';
    holder.innerHTML = html;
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
    setChecked('home-slider-enabled', s.home_slider_enabled !== false);
    setChecked('home-slider-autoplay', s.home_slider_autoplay !== false);
    setValue('home-slider-interval', s.home_slider_interval || 6);
    homeSlidesDraft = Array.isArray(s.home_slides) ? s.home_slides : [];
    renderHomeSlides();
    applyAdminBranding(s);
    updateBrandPreviews();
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
      use_jikan: checked('use-jikan', settingsCache.use_jikan === true),
      nav_menu: navMenuDraft.map(item => ({ ...item }))
    };
    const target = event.target.id === 'metadata-settings-form' ? $('metadata-message') : $('settings-message');
    try {
      const result = await call('/api/admin/settings', { method: 'POST', body: JSON.stringify(body) });
      settingsCache = { ...settingsCache, ...body };
      applyAdminBranding(body);
      updateBrandPreviews();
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
  const AD_POSITION_HINTS = {
    toprec: 'Header: banner horizontal di bawah navigasi. Lebar mengikuti kreatif, maksimal selebar konten.',
    topf: 'Top Hot Series: banner selebar kolom, tinggi mengikuti kreatif.',
    tople: 'Top Latest: banner selebar kolom, tinggi mengikuti kreatif.',
    reader1: 'Single Post atas: banner selebar area baca.',
    reader2: 'Single Post bawah: banner selebar area baca.',
    overplay: 'Overlay player: kreatif diperkecil agar muat di dalam pemutar.',
    floatcenter: 'Floating tengah: kreatif di tengah layar, maksimal 92% lebar layar.',
    floattop: 'Floating atas: menempel di atas, lebar mengikuti kreatif.',
    floatleft: 'Floating kiri: kolom samping; otomatis disembunyikan di HP.',
    floatright: 'Floating kanan: kolom samping; otomatis disembunyikan di HP.',
    floatbottom: 'Floating bawah: menempel di bawah, lebar mengikuti kreatif.'
  };
  const adPositionLabel = key => (AD_POSITIONS.find(item => item[0] === key) || [key, key])[1];
  const adIsVideo = url => /\.(webm|mp4|ogv|ogg|mov)(\?|#|$)/i.test(String(url || ''));
  const adClampSize = value => Math.min(3000, Math.max(0, Number.parseInt(value, 10) || 0));

  function adStatus(text, ok) {
    const el = $('ad-url-status');
    if (!el) return;
    el.textContent = text;
    el.className = 'ads-url-status' + (ok === true ? ' ok' : ok === false ? ' bad' : '');
  }

  function adRenderPreview() {
    const wrap = $('ad-image-preview-wrap');
    if (!wrap) return;
    const alamat = $('ad-image-url')?.value.trim() || '';
    const jenis = $('ad-kind')?.value === 'script' ? 'script' : ($('ad-kind')?.value === 'video' ? 'video' : 'image');
    wrap.innerHTML = '';
    if (jenis === 'script') { wrap.innerHTML = '<span class="muted">Kode script tidak memiliki pratinjau gambar.</span>'; adStatus('', null); return; }
    if (!/^https:\/\//i.test(alamat)) {
      wrap.innerHTML = '<span class="muted">Pratinjau gambar/video muncul di sini.</span>';
      adStatus(alamat ? 'URL harus https://' : 'Belum dicek.', alamat ? false : null);
      return;
    }
    if (jenis === 'video' || adIsVideo(alamat)) {
      const video = document.createElement('video');
      video.muted = true; video.loop = true; video.playsInline = true; video.preload = 'metadata'; video.src = alamat;
      video.addEventListener('loadedmetadata', () => adStatus(`Video ${video.videoWidth}×${video.videoHeight}px — siap.`, true));
      video.addEventListener('error', () => adStatus('Gagal memuat video. Cek URL/format (webm, mp4, ogv).', false));
      wrap.appendChild(video);
      adStatus('Memuat video…', null);
      return;
    }
    const img = new Image();
    img.alt = 'Pratinjau iklan';
    img.onload = () => adStatus(`Gambar ${img.naturalWidth}×${img.naturalHeight}px — siap.`, true);
    img.onerror = () => adStatus('Gagal memuat gambar (404/CORS). Cek URL gambar.', false);
    img.src = alamat;
    wrap.appendChild(img);
    adStatus('Memuat gambar…', null);
  }

  function toggleAdSizeUI() {
    const manual = $('ad-size-mode')?.value === 'manual';
    const w = $('ad-max-width-wrap'); if (w) w.hidden = !manual;
    const h = $('ad-max-height-wrap'); if (h) h.hidden = !manual;
  }

  function updateAdPositionHint() {
    const hint = $('ad-position-hint');
    if (!hint) return;
    const posisi = $('ad-position')?.value || 'toprec';
    hint.textContent = AD_POSITION_HINTS[posisi] || 'Ukuran mengikuti kreatif dan layar secara otomatis.';
  }

  function adKindSwitch() {
    const jenis = $('ad-kind')?.value === 'script' ? 'script' : ($('ad-kind')?.value === 'video' ? 'video' : 'image');
    const media = jenis !== 'script';
    const gambar = $('ad-image-fields'); if (gambar) gambar.hidden = !media;
    const script = $('ad-script-fields'); if (script) script.hidden = media;
    document.querySelectorAll('[data-ad-kind-btn]').forEach(button => {
      button.classList.toggle('active', button.dataset.adKindBtn === jenis);
    });
    const tombol = $('ad-submit');
    if (tombol) tombol.textContent = $('ad-edit-id')?.value ? 'Simpan perubahan' : 'Tambah iklan';
    toggleAdSizeUI();
    adRenderPreview();
  }

  function renderAdsList() {
    const holder = $('ads-list');
    if (!holder) return;
    if (!adsItems.length) {
      holder.innerHTML = '<p class="muted">Belum ada iklan. Tambahkan lewat formulir di atas.</p>';
      return;
    }
    holder.innerHTML = adsItems.map((item, index) => {
      const media = item.jenis === 'image' || item.jenis === 'video';
      const isi = !media
        ? '<span class="muted">' + esc(item.jaringan || 'kode script') + '</span>'
        : (item.jenis === 'video'
          ? '<video src="' + esc(item.gambar) + '" muted loop playsinline preload="metadata" style="max-width:120px;max-height:70px;object-fit:contain"></video>'
          : '<img src="' + esc(item.gambar) + '" alt="" loading="lazy" style="max-width:120px;max-height:70px;object-fit:contain">');
      const keterangan = media
        ? [item.jenis === 'video' ? 'Video' : 'Gambar', item.layout || 'auto', item.lebar || item.tinggi ? `${item.lebar || 'auto'}×${item.tinggi || 'auto'}px` : 'otomatis', item.judul || item.tautan].filter(Boolean).join(' · ')
        : 'kode script';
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
    ['ad-edit-id', 'ad-image-url', 'ad-link-url', 'ad-title', 'ad-code', 'ad-network', 'ad-max-width', 'ad-max-height'].forEach(id => setValue(id, ''));
    setValue('ad-layout', 'auto');
    setValue('ad-size-mode', 'auto');
    const jenis = $('ad-kind'); if (jenis) jenis.value = 'image';
    adStatus('Belum dicek.', null);
    adKindSwitch();
  }

  function adItemFromForm() {
    const jenis = $('ad-kind')?.value === 'script' ? 'script' : ($('ad-kind')?.value === 'video' ? 'video' : 'image');
    const posisi = $('ad-position')?.value || '';
    if (!posisi) throw new Error('Pilih posisi iklan dulu.');
    const editId = $('ad-edit-id')?.value || '';
    const id = editId || ('ad-' + Date.now().toString(36));
    if (jenis !== 'script') {
      const gambar = $('ad-image-url')?.value.trim() || '';
      const tautan = $('ad-link-url')?.value.trim() || '';
      if (!/^https:\/\//i.test(gambar)) throw new Error('Alamat gambar/video harus dimulai dengan https://');
      if (!/^https:\/\//i.test(tautan)) throw new Error('Alamat tujuan harus dimulai dengan https://');
      const layout = ['auto', 'single', 'dual', 'grid'].includes($('ad-layout')?.value) ? $('ad-layout').value : 'auto';
      const manual = $('ad-size-mode')?.value === 'manual';
      const lebar = manual ? adClampSize($('ad-max-width')?.value) : 0;
      const tinggi = manual ? adClampSize($('ad-max-height')?.value) : 0;
      return { id, jenis, posisi, gambar, tautan, judul: $('ad-title')?.value.trim() || '', layout, lebar, tinggi };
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
      updateAdPositionHint();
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
        setValue('ad-kind', item.jenis === 'script' ? 'script' : (item.jenis === 'video' ? 'video' : 'image'));
        setValue('ad-position', item.posisi);
        setValue('ad-image-url', item.gambar || '');
        setValue('ad-link-url', item.tautan || '');
        setValue('ad-title', item.judul || '');
        setValue('ad-code', item.kode || '');
        setValue('ad-network', item.jaringan || '');
        setValue('ad-layout', item.layout || 'auto');
        setValue('ad-size-mode', item.lebar || item.tinggi ? 'manual' : 'auto');
        setValue('ad-max-width', item.lebar || '');
        setValue('ad-max-height', item.tinggi || '');
        adKindSwitch();
        updateAdPositionHint();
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
  on('site-logo-url', 'input', updateBrandPreviews);
  on('site-favicon-url', 'input', updateBrandPreviews);
  on('ad-form', 'submit', submitAdForm);
  on('ad-kind', 'change', adKindSwitch);
  on('ad-image-url', 'input', adKindSwitch);
  on('ad-size-mode', 'change', toggleAdSizeUI);
  on('ad-position', 'change', updateAdPositionHint);
  on('ad-check-url', 'click', adRenderPreview);
  on('ad-cancel-edit', 'click', () => { adFormReset(); message($('ads-message'), 'Formulir dikosongkan.', ''); });
  on('ads-reload', 'click', loadAdsSettings);
  document.querySelectorAll('[data-ad-kind-btn]').forEach(button => button.addEventListener('click', () => {
    const jenis = $('ad-kind');
    if (jenis) jenis.value = ['script', 'video'].includes(button.dataset.adKindBtn) ? button.dataset.adKindBtn : 'image';
    adKindSwitch();
  }));
  const adsList = $('ads-list');
  if (adsList) adsList.addEventListener('click', onAdsListClick);

  on('add-nav-menu-item', 'click', () => {
    if (navMenuDraft.length >= 15) { message($('nav-menu-message'), 'Maksimal 15 item menu.', 'error'); return; }
    navMenuDraft.push({ label: 'Menu Baru', url: '/', action: 'link', enabled: true, open_new_tab: false, icon: '' });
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
  on('logs-refresh', 'click', loadLogs);
  on('retry-button', 'click', async () => {
    const button = $('retry-button'); if (button) button.disabled = true;
    try { const result = await call('/api/admin/retry-metadata', { method: 'POST', body: JSON.stringify({}) }); if ($('sync-message')) message($('sync-message'), result.message, 'success'); await loadSyncJobs(); startSyncPolling(); await refreshStatus(); await loadDiagnostics(); }
    catch (error) { if ($('sync-message')) message($('sync-message'), error.message, 'error'); }
    finally { if (button) button.disabled = false; }
  });

  restoreSession();
})();
