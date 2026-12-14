// Merek, ikon situs, dan menu "Info" untuk halaman yang berdiri sendiri:
// halaman info/legal, halaman akun, dan halaman profil. Ketiganya tidak memuat
// app.js, jadi pengaturan panel diambil di sini (logo gambar, favicon, nama situs).
(function () {
  function esc(nilai) {
    return String(nilai == null ? '' : nilai)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // --- ikon situs (favicon di tab peramban) ---
  function pasangIkon(url) {
    if (!url) return;
    var ada = document.querySelector('link[rel~="icon"]');
    if (!ada) {
      ada = document.createElement('link');
      ada.rel = 'icon';
      document.head.appendChild(ada);
    }
    ada.href = url;
    var apel = document.querySelector('link[rel="apple-touch-icon"]');
    if (!apel) {
      apel = document.createElement('link');
      apel.rel = 'apple-touch-icon';
      document.head.appendChild(apel);
    }
    apel.href = url;
  }

  // --- merek situs: logo gambar bila diisi panel, kalau tidak tulisan ---
  function pasangMerek(elemen, teks, gambar) {
    if (!elemen) return;
    if (gambar) {
      elemen.innerHTML = '<img src="' + esc(gambar) + '" alt="' + esc(teks) + '" referrerpolicy="no-referrer">';
    } else {
      var kata = String(teks).trim().split(/\s+/).filter(Boolean);
      elemen.innerHTML = kata.length > 1
        ? '<span>' + esc(kata.slice(0, -1).join(' ')) + '</span><b>' + esc(kata[kata.length - 1]) + '</b>'
        : '<span>' + esc(teks) + '</span>';
    }
    elemen.setAttribute('aria-label', teks + ' Home');
  }

  var merek = document.querySelector('.topbar-brand, .topbar b');

  // Ikon dipasang walau halaman tidak punya elemen merek sekalipun.
  fetch('/api/site-config', { credentials: 'same-origin' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) {
      if (!d) return;
      var nama = String(d.site_name || 'Animeku ID');
      var teks = String(d.site_logo_text || nama);
      if (merek) pasangMerek(merek, teks, String(d.site_logo_url || ''));
      pasangIkon(String(d.site_favicon_url || '') || '/assets/images/favicon.svg');
      document.title = document.title.replace(/·\s*AnimeStream\s*$/, '· ' + nama);
    })
    .catch(function () {});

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
