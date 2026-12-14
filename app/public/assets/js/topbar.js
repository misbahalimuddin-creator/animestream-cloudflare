// Menu "Info" pada header halaman akun & profil, plus merek situs yang mengikuti
// pengaturan panel (sama seperti di beranda). Berdiri sendiri karena kedua halaman
// ini tidak memuat app.js.
(function () {
  function esc(nilai) {
    return String(nilai == null ? '' : nilai)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // --- merek situs ---
  var merek = document.querySelector('.topbar-brand');
  if (merek) {
    fetch('/api/site-config', { credentials: 'same-origin' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (!d) return;
        var nama = String(d.site_name || 'AnimeStream');
        var teks = String(d.site_logo_text || nama);
        var gambar = String(d.site_logo_url || '');
        if (gambar) {
          merek.innerHTML = '<img src="' + esc(gambar) + '" alt="' + esc(teks) + '" referrerpolicy="no-referrer">';
        } else {
          var kata = teks.trim().split(/\s+/).filter(Boolean);
          merek.innerHTML = kata.length > 1
            ? '<span>' + esc(kata.slice(0, -1).join(' ')) + '</span><b>' + esc(kata[kata.length - 1]) + '</b>'
            : '<span>' + esc(teks) + '</span>';
        }
        merek.setAttribute('aria-label', teks + ' Home');
        // Nama situs di judul tab ikut disesuaikan.
        document.title = document.title.replace(/·\s*AnimeStream\s*$/, '· ' + nama);
      })
      .catch(function () {});
  }

  // --- menu Info ---
  var kotak = document.querySelector('.info-menu');
  if (!kotak) return;
  var tombol = kotak.querySelector('.info-menu-toggle');
  var panel = kotak.querySelector('.info-menu-panel');
  if (!tombol || !panel) return;

  var atur = function (buka) {
    panel.hidden = !buka;
    tombol.setAttribute('aria-expanded', buka ? 'true' : 'false');
  };

  tombol.addEventListener('click', function (ev) { ev.stopPropagation(); atur(panel.hidden); });
  panel.addEventListener('click', function (ev) { ev.stopPropagation(); });
  document.addEventListener('click', function () { atur(false); });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') atur(false); });
  atur(false);
})();
