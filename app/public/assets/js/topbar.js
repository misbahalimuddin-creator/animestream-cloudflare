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

  function mediaUrl(value) {
    var s = String(value || '');
    if (!s) return s;
    try {
      var u = new URL(s, location.origin);
      if (u.pathname.startsWith('/media/') && u.hostname !== location.hostname) {
        return location.origin + u.pathname + u.search;
      }
    } catch (e) {}
    return s;
  }

  // --- merek situs: logo gambar bila diisi panel, kalau tidak tulisan ---
  function pasangMerek(elemen, teks, gambar) {
    if (!elemen) return;
    var url = mediaUrl(gambar);
    var kata = String(teks).trim().split(/\s+/).filter(Boolean);
    var teksHtml = kata.length > 1
      ? '<span>' + esc(kata.slice(0, -1).join(' ')) + '</span><b>' + esc(kata[kata.length - 1]) + '</b>'
      : '<span>' + esc(teks) + '</span>';
    if (url) {
      elemen.innerHTML = '<img src="' + esc(url) + '" alt="' + esc(teks) + '" referrerpolicy="no-referrer">';
      var img = elemen.querySelector('img');
      if (img) img.addEventListener('error', function () { elemen.innerHTML = teksHtml; }, { once: true });
    } else {
      elemen.innerHTML = teksHtml;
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
      pasangIkon(mediaUrl(String(d.site_favicon_url || '')) || '/assets/images/favicon.svg');
      document.title = document.title.replace(/·\s*AnimeStream\s*$/, '· ' + nama);
      if (!temaTersimpan()) {
        var modeTerang = String(d.theme_layout || '1') !== '2' && d.default_theme === 'lightmode';
        pasangTema(modeTerang ? 'light' : 'dark');
      }
    })
    .catch(function () {});

  // --- pengalih bahasa (menu Translate), sejajar dengan menu Info ---
  function bacaBahasa() {
    try {
      var v = localStorage.getItem('animestream-bahasa');
      if (v !== 'en' && v !== 'id') v = (String(document.cookie).match(/animeku_bahasa=(id|en)/) || [])[1];
      // Bahasa bawaan situs: Inggris. Indonesia hanya bila pengunjung memilihnya.
      return v === 'id' ? 'id' : 'en';
    } catch (e) { return 'id'; }
  }
  function gantiBahasa(pilih) {
    try { localStorage.setItem('animestream-bahasa', pilih); } catch (e) {}
    document.cookie = 'animeku_bahasa=' + pilih + '; path=/; max-age=31536000; samesite=lax';
    location.reload();
  }
  function pasangMenuTranslate() {
    var info = document.querySelector('.info-menu');
    // Halaman profil memang tidak punya menu Info; menu Translate ditaruh di baris aksi.
    var wadah = info ? info.parentNode
      : (document.querySelector('.topbar-aksi') || document.querySelector('.topbar-inner') || document.querySelector('.topbar .wrap'));
    if (!wadah || wadah.querySelector('.translate-menu')) return;
    var kotak = document.createElement('div');
    kotak.className = 'info-menu translate-menu';
    var kini = bacaBahasa();
    kotak.innerHTML =
      '<button class="info-menu-toggle" id="translate-menu-toggle" type="button" aria-expanded="false" aria-haspopup="true">' +
      '<span class="nav-ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.6"/><path d="M3.6 12h16.8M12 3.4c2.4 2.5 2.4 14.7 0 17.2-2.4-2.5-2.4-14.7 0-17.2z"/></svg></span>Translate <span aria-hidden="true">▾</span></button>' +
      '<div class="info-menu-panel" role="menu" hidden>' +
      '<a role="menuitem" href="#" data-bahasa="id"' + (kini === 'id' ? ' class="aktif"' : '') + '>\u{1F1EE}\u{1F1E9} Bahasa Indonesia</a>' +
      '<a role="menuitem" href="#" data-bahasa="en"' + (kini === 'en' ? ' class="aktif"' : '') + '>\u{1F1EC}\u{1F1E7} English</a>' +
      '</div>';
    wadah.appendChild(kotak);
    var tombol = kotak.querySelector('.info-menu-toggle');
    var panel = kotak.querySelector('.info-menu-panel');
    var atur = function (buka) {
      panel.hidden = !buka;
      tombol.setAttribute('aria-expanded', buka ? 'true' : 'false');
      if (!buka) return;
      var kt = tombol.getBoundingClientRect();
      panel.style.top = Math.round(kt.bottom + 6) + 'px';
      panel.style.right = Math.round(Math.max(8, window.innerWidth - kt.right)) + 'px';
    };
    tombol.addEventListener('click', function (ev) { ev.stopPropagation(); atur(panel.hidden); });
    panel.addEventListener('click', function (ev) { ev.stopPropagation(); });
    panel.querySelectorAll('a[data-bahasa]').forEach(function (a) {
      a.addEventListener('click', function (ev) { ev.preventDefault(); gantiBahasa(a.getAttribute('data-bahasa')); });
    });
    document.addEventListener('click', function () { atur(false); });
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') atur(false); });
    window.addEventListener('resize', function () { atur(false); });
  }
  var minimalHeader = Boolean(document.querySelector('.topbar[data-topbar-minimal="1"]'));
  if (!minimalHeader) pasangMenuTranslate();

  // --- mode gelap/terang: memakai kunci yang SAMA dengan beranda (animestream-theme),
  // jadi pilihan di salah satu halaman langsung berlaku di halaman lain.
  function temaTersimpan() {
    try {
      var v = localStorage.getItem('animestream-theme');
      return v === 'light' || v === 'dark' ? v : '';
    } catch (e) { return ''; }
  }
  function pasangTema(tema) {
    document.body.classList.toggle('light', tema === 'light');
    var ikon = document.getElementById('topbar-theme-icon');
    if (ikon) ikon.textContent = tema === 'light' ? '\u263E' : '\u263C';
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', tema === 'light' ? '#ffffff' : '#111319');
  }
  function pasangTombolTema() {
    var wadah = document.querySelector('.topbar-aksi') || document.querySelector('.topbar-inner') || document.querySelector('.topbar .wrap');
    if (!wadah || document.querySelector('.topbar-theme')) return;
    var tombol = document.createElement('button');
    tombol.type = 'button';
    tombol.className = 'topbar-theme';
    tombol.id = 'topbar-theme';
    tombol.setAttribute('aria-label', 'Ganti mode gelap atau terang');
    tombol.innerHTML = '<span id="topbar-theme-icon" aria-hidden="true">\u263C</span><small>LIGHT / DARK</small>';
    tombol.addEventListener('click', function () {
      var baru = document.body.classList.contains('light') ? 'dark' : 'light';
      try { localStorage.setItem('animestream-theme', baru); } catch (e) {}
      pasangTema(baru);
    });
    wadah.appendChild(tombol);
    pasangTema(temaTersimpan() || 'dark');
  }
  if (!minimalHeader) pasangTombolTema();
  else pasangTema(temaTersimpan() || 'dark');

  // --- menu Info ---
  var kotak = document.querySelector('.info-menu');
  if (!kotak) return;
  var tombol = kotak.querySelector('.info-menu-toggle');
  var panel = kotak.querySelector('.info-menu-panel');
  if (!tombol || !panel) return;

  var atur = function (buka) {
    panel.hidden = !buka;
    tombol.setAttribute('aria-expanded', buka ? 'true' : 'false');
    if (!buka) return;
    var kt = tombol.getBoundingClientRect();
    panel.style.top = Math.round(kt.bottom + 6) + 'px';
    panel.style.right = Math.round(Math.max(8, window.innerWidth - kt.right)) + 'px';
  };

  tombol.addEventListener('click', function (ev) { ev.stopPropagation(); atur(panel.hidden); });
  panel.addEventListener('click', function (ev) { ev.stopPropagation(); });
  document.addEventListener('click', function () { atur(false); });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') atur(false); });
  atur(false);
})();
