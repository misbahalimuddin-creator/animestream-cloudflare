// Menu "Info" pada header halaman akun & profil. Isinya sama dengan dropdown
// di beranda (lihat MENU_INFO di app.js), tapi berdiri sendiri karena kedua
// halaman ini tidak memuat app.js.
(function () {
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
