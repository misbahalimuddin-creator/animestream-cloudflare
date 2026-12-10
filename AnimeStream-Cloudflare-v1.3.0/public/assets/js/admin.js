(() => {
  const tokenInput = document.getElementById('admin-token');
  const dashboard = document.getElementById('dashboard');
  const authMessage = document.getElementById('auth-message');
  let adminToken = '';
  let currentSeries = null;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const call = async (path, options = {}) => {
    const response = await fetch(path, { cache: 'no-store', ...options, headers: { authorization: `Bearer ${adminToken}`, ...(options.headers || {}), ...(options.body ? {'content-type':'application/json'} : {}) } });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.success === false) throw new Error(data.error || `HTTP ${response.status}`);
    return data;
  };
  const message = (target, value, type = '') => { target.textContent = value; target.className = `message ${type}`; };
  const dateText = value => value ? new Date(String(value).replace(' ', 'T') + (String(value).endsWith('Z') ? '' : 'Z')).toLocaleString('id-ID') : '-';
  const num = value => Number(value || 0).toLocaleString('id-ID');

  function activatePanel(name) {
    document.querySelectorAll('.admin-nav').forEach(button => button.classList.toggle('active', button.dataset.panel === name));
    document.querySelectorAll('.admin-panel').forEach(panel => panel.classList.toggle('active', panel.id === `panel-${name}`));
    const title = document.querySelector(`.admin-nav[data-panel="${name}"]`);
    document.querySelector('.admin-intro h1').textContent = title ? title.textContent.trim() : 'Dashboard';
    if (name === 'series') loadSeries();
    if (name === 'logs') loadLogs();
  }

  function renderStatus(data) {
    document.getElementById('count-anime').textContent = num(data.counts?.anime);
    document.getElementById('count-episodes').textContent = num(data.counts?.episodes);
    document.getElementById('count-batches').textContent = num(data.counts?.batches);
    const run = data.last_sync;
    const holder = document.getElementById('last-sync');
    if (!run) { holder.innerHTML = '<p>Belum ada riwayat sinkronisasi. Buka menu Sinkronisasi untuk memulai.</p>'; }
    else {
      const statusClass = run.status === 'success' ? 'success' : run.status === 'error' ? 'error' : 'running';
      holder.innerHTML = `<span class="status-pill ${statusClass}">${esc(String(run.status).toUpperCase())}</span><dl>
        <dt>Mulai</dt><dd>${esc(dateText(run.started_at))}</dd><dt>Selesai</dt><dd>${esc(dateText(run.finished_at))}</dd>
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

  async function connect() {
    adminToken = tokenInput.value.trim();
    if (!adminToken) { message(authMessage, 'Admin Token harus diisi.', 'error'); return; }
    const button = document.getElementById('connect-button'); button.disabled = true;
    try {
      const data = await call('/api/admin/status');
      dashboard.classList.remove('hidden');
      renderStatus(data);
      await loadSettings();
      message(authMessage, 'Terhubung ke AnimeStream Worker.', 'success');
    } catch (error) { adminToken = ''; dashboard.classList.add('hidden'); message(authMessage, error.message, 'error'); }
    finally { button.disabled = false; }
  }

  async function refreshStatus() { renderStatus(await call('/api/admin/status')); }

  async function syncNow() {
    const button = document.getElementById('sync-button'); button.disabled = true;
    message(document.getElementById('sync-message'), 'Mengambil Library Embed dan Library Batch dari R2 Cloud Drive…');
    try {
      const result = await call('/api/admin/sync', { method: 'POST' });
      message(document.getElementById('sync-message'), `Sinkronisasi berhasil: ${num(result.videos_total)} video, ${num(result.batches_total)} batch, ${num(result.episodes_created)} episode baru, ${num(result.metadata_updated)} metadata diperbarui.`, 'success');
      await refreshStatus(); await loadLogs();
    } catch (error) { message(document.getElementById('sync-message'), error.message, 'error'); }
    finally { button.disabled = false; }
  }

  async function loadSettings() {
    const data = await call('/api/admin/settings'); const s = data.settings || {};
    document.getElementById('metadata-priority').value = s.metadata_priority || 'mal_first';
    document.getElementById('metadata-per-sync').value = s.metadata_per_sync || 10;
    document.getElementById('use-mal').checked = s.use_mal !== false;
    document.getElementById('use-anilist').checked = s.use_anilist !== false;
    document.getElementById('site-name').value = s.site_name || 'AnimeStream';
    document.getElementById('auto-sync-enabled').checked = s.auto_sync_enabled !== false;
  }

  async function saveSettings(event) {
    event.preventDefault();
    const button = event.submitter; if (button) button.disabled = true;
    const body = {
      site_name: document.getElementById('site-name').value.trim(),
      auto_sync_enabled: document.getElementById('auto-sync-enabled').checked,
      metadata_priority: document.getElementById('metadata-priority').value,
      metadata_per_sync: Number(document.getElementById('metadata-per-sync').value || 10),
      use_mal: document.getElementById('use-mal').checked,
      use_anilist: document.getElementById('use-anilist').checked
    };
    const target = event.target.id === 'metadata-settings-form' ? document.getElementById('metadata-message') : document.getElementById('settings-message');
    try { await call('/api/admin/settings', { method: 'POST', body: JSON.stringify(body) }); message(target, 'Pengaturan berhasil disimpan.', 'success'); }
    catch (error) { message(target, error.message, 'error'); }
    finally { if (button) button.disabled = false; }
  }

  async function loadSeries() {
    const holder = document.getElementById('series-list'); holder.innerHTML = '<p class="muted">Memuat daftar series…</p>';
    try {
      const q = document.getElementById('series-search').value.trim();
      const data = await call(`/api/admin/series?limit=100${q ? `&q=${encodeURIComponent(q)}` : ''}`);
      holder.innerHTML = data.items?.length ? `<div class="series-table-wrap"><table class="series-table"><thead><tr><th>Series</th><th>Episode</th><th>Poster</th><th>Metadata</th><th>Aksi</th></tr></thead><tbody>${data.items.map(item => `<tr><td><strong>${esc(item.title)}</strong><small>${esc(item.slug)}</small></td><td>${num(item.episode_count)}</td><td>${item.poster_url ? '<span class="state-ok">Tersedia</span>' : '<span class="state-warning">Kosong</span>'}</td><td><span class="status-pill ${item.metadata_status === 'done' || item.metadata_status === 'manual' ? 'success' : 'running'}">${esc(item.metadata_source || item.metadata_status || 'pending')}</span></td><td><button class="button small secondary" data-edit-series="${esc(item.slug)}">Kelola</button></td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">Belum ada series. Jalankan sinkronisasi Library R2.</p>';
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
    message(document.getElementById('series-edit-message'), 'Ubah URL poster, banner, trailer, atau informasi series.');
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
      await loadSeries(); await refreshStatus();
      if (data.updated) {
        const refreshed = await call(`/api/admin/series?limit=100&q=${encodeURIComponent(currentSeries.title)}`);
        const item = refreshed.items?.find(entry => entry.slug === currentSeries.slug); if (item) openEditor(item);
      }
    } catch (error) { message(document.getElementById('series-edit-message'), error.message, 'error'); }
    finally { button.disabled = false; }
  }

  async function loadLogs() {
    const holder = document.getElementById('logs-list'); holder.innerHTML = '<p class="muted">Memuat riwayat…</p>';
    try {
      const data = await call('/api/admin/logs');
      holder.innerHTML = data.items?.length ? `<div class="logs-table-wrap"><table class="logs-table"><thead><tr><th>Waktu</th><th>Status</th><th>Video</th><th>Batch</th><th>Metadata</th><th>Pesan</th></tr></thead><tbody>${data.items.map(item => `<tr><td>${esc(dateText(item.started_at))}</td><td><span class="status-pill ${item.status === 'success' ? 'success' : item.status === 'error' ? 'error' : 'running'}">${esc(item.status)}</span></td><td>${num(item.videos_total)}</td><td>${num(item.batches_total)}</td><td>${num(item.metadata_updated)}</td><td>${esc(item.error_message || '-')}</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">Belum ada riwayat sinkronisasi.</p>';
    } catch (error) { holder.innerHTML = `<p class="message error">${esc(error.message)}</p>`; }
  }

  document.getElementById('connect-button').addEventListener('click', connect);
  tokenInput.addEventListener('keydown', event => { if (event.key === 'Enter') connect(); });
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
  document.getElementById('general-settings-form').addEventListener('submit', saveSettings);
  document.getElementById('logs-refresh').addEventListener('click', loadLogs);
  document.getElementById('retry-button').addEventListener('click', async () => {
    const button = document.getElementById('retry-button'); button.disabled = true;
    try { const result = await call('/api/admin/retry-metadata', { method: 'POST' }); message(document.getElementById('sync-message'), result.message, 'success'); await refreshStatus(); }
    catch (error) { message(document.getElementById('sync-message'), error.message, 'error'); }
    finally { button.disabled = false; }
  });
})();
