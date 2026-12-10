(() => {
  const tokenInput = document.getElementById('admin-token');
  const dashboard = document.getElementById('dashboard');
  const authMessage = document.getElementById('auth-message');
  const syncMessage = document.getElementById('sync-message');
  let adminToken = '';

  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const call = async (path, options = {}) => {
    const response = await fetch(path, {
      cache: 'no-store',
      ...options,
      headers: { authorization: `Bearer ${adminToken}`, ...(options.headers || {}) }
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.success === false) throw new Error(data.error || `HTTP ${response.status}`);
    return data;
  };
  const message = (target, value, type = '') => { target.textContent = value; target.className = `message ${type}`; };
  const dateText = value => value ? new Date(value.replace(' ', 'T') + (value.endsWith('Z') ? '' : 'Z')).toLocaleString('id-ID') : '-';

  function renderStatus(data) {
    document.getElementById('count-anime').textContent = Number(data.counts?.anime || 0).toLocaleString('id-ID');
    document.getElementById('count-episodes').textContent = Number(data.counts?.episodes || 0).toLocaleString('id-ID');
    document.getElementById('count-batches').textContent = Number(data.counts?.batches || 0).toLocaleString('id-ID');
    const run = data.last_sync;
    const holder = document.getElementById('last-sync');
    if (!run) { holder.innerHTML = '<p>Belum ada riwayat sinkronisasi. Tekan Sinkronkan Sekarang untuk memulai.</p>'; return; }
    const statusClass = run.status === 'success' ? 'success' : run.status === 'error' ? 'error' : 'running';
    holder.innerHTML = `<span class="status-pill ${statusClass}">${esc(String(run.status).toUpperCase())}</span><dl>
      <dt>Mulai</dt><dd>${esc(dateText(run.started_at))}</dd>
      <dt>Selesai</dt><dd>${esc(dateText(run.finished_at))}</dd>
      <dt>Video R2</dt><dd>${Number(run.videos_total || 0).toLocaleString('id-ID')}</dd>
      <dt>Batch R2</dt><dd>${Number(run.batches_total || 0).toLocaleString('id-ID')}</dd>
      <dt>Anime baru</dt><dd>${Number(run.anime_created || 0).toLocaleString('id-ID')}</dd>
      <dt>Episode baru</dt><dd>${Number(run.episodes_created || 0).toLocaleString('id-ID')}</dd>
      <dt>Episode diperbarui</dt><dd>${Number(run.episodes_updated || 0).toLocaleString('id-ID')}</dd>
      <dt>Batch baru / diperbarui</dt><dd>${Number(run.batches_created || 0).toLocaleString('id-ID')} / ${Number(run.batches_updated || 0).toLocaleString('id-ID')}</dd>
      <dt>Metadata ditambahkan</dt><dd>${Number(run.metadata_updated || 0).toLocaleString('id-ID')}</dd>
      ${run.error_message ? `<dt>Pesan error</dt><dd>${esc(run.error_message)}</dd>` : ''}
    </dl>`;
  }

  async function connect() {
    adminToken = tokenInput.value.trim();
    if (!adminToken) { message(authMessage, 'Admin Token harus diisi.', 'error'); return; }
    const button = document.getElementById('connect-button');
    button.disabled = true;
    try {
      const data = await call('/api/admin/status');
      dashboard.classList.remove('hidden');
      renderStatus(data);
      message(authMessage, 'Terhubung ke AnimeStream Worker.', 'success');
    } catch (error) {
      adminToken = '';
      dashboard.classList.add('hidden');
      message(authMessage, error.message, 'error');
    } finally { button.disabled = false; }
  }

  async function refreshStatus() {
    const data = await call('/api/admin/status');
    renderStatus(data);
  }

  async function syncNow() {
    const button = document.getElementById('sync-button');
    button.disabled = true;
    message(syncMessage, 'Mengambil Library Embed dan Library Batch dari R2 Cloud Drive...');
    try {
      const result = await call('/api/admin/sync', { method: 'POST' });
      message(syncMessage, `Sinkronisasi berhasil. ${result.videos_total} video, ${result.batches_total} batch, ${result.episodes_created} episode baru.`, 'success');
      await refreshStatus();
    } catch (error) { message(syncMessage, error.message, 'error'); }
    finally { button.disabled = false; }
  }

  document.getElementById('connect-button').addEventListener('click', connect);
  tokenInput.addEventListener('keydown', event => { if (event.key === 'Enter') connect(); });
  document.getElementById('sync-button').addEventListener('click', syncNow);
  document.getElementById('retry-button').addEventListener('click', async () => {
    try {
      const result = await call('/api/admin/retry-metadata', { method: 'POST' });
      message(syncMessage, result.message, 'success');
    } catch (error) { message(syncMessage, error.message, 'error'); }
  });
})();
