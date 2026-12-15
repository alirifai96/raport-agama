/* app.js — mulai aplikasi: pulihkan data (0 menunggu bila sudah pernah dibuka), router, boot 1 panggilan, service worker */
(function () {
  'use strict';
  var R = window.R, esc = R.esc, ik = R.ik;

  function layar(html) { document.getElementById('topbar').hidden = true; document.getElementById('isi').innerHTML = '<div class="kartu galat-layar">' + html + '</div>'; }
  function layarKonfig() {
    layar('<img src="./img/logo.png" alt="" width="56" height="56"><h1 class="judul-2">Konfigurasi belum lengkap</h1>' +
      '<p style="margin:0">Alamat server belum diisi. Buka berkas <code>js/config.js</code>, isi <code>GAS_API_URL</code> dengan URL Aplikasi Web Apps Script (berakhiran <code>/exec</code>), lalu unggah ulang ke GitHub.</p>' +
      '<p style="margin:0;color:var(--text2)">Nilai sekarang: <code>' + esc((window.CONFIG || {}).GAS_API_URL || '(kosong)') + '</code></p>');
  }
  function layarGalat(er) {
    var setup = er && er.code === 'BELUM_SETUP';
    layar('<div class="baris">' + ik('galat') + '<h1 class="judul-2">' + (setup ? 'Backend belum disiapkan' : 'Tidak dapat memuat data') + '</h1></div>' +
      '<p style="margin:0">' + esc(er ? er.message : 'Terjadi kesalahan.') + '</p>' +
      (setup ? '<p style="margin:0;color:var(--text2)">Admin: buka proyek Apps Script, pilih fungsi <code>setupAppEnvironment</code>, lalu klik Jalankan.</p>' : '<p style="margin:0;color:var(--text2)">Periksa koneksi internet, lalu coba lagi.</p>') +
      '<div><button class="btn utama" id="coba">' + ik('muat') + 'Coba lagi</button></div>');
    document.getElementById('coba').onclick = function () { location.reload(); };
  }

  function mulai() {
    if (!R.urlSiap()) { layarKonfig(); return; }
    var adaCache = R.Data.pulihkan();
    var h = location.hash;
    if ((!h || h === '#' || h === '#/') && R.Sesi.kelas() && R.Sesi.nama()) history.replaceState(null, '', '#/k/' + encodeURIComponent(R.Sesi.kelas()));
    R.Router.mulai();
    R.Data.muat({ diam: adaCache }).catch(function (er) {
      if (!R.Store.s || R.Store.s.sebagian) layarGalat(er);
      else R.toast('Mode luring: menampilkan data terakhir. ' + er.message, 'warn');
    });
    if ('serviceWorker' in navigator && location.protocol === 'https:') {
      window.addEventListener('load', function () { navigator.serviceWorker.register('./sw.js').catch(function () { }); });
    }
    // siapkan pustaka PDF saat perangkat menganggur (cetak/PDF pertama terasa instan)
    var siap = function () { R.muatSkrip('./js/vendor/jspdf.umd.min.js').catch(function () { }); };
    if (window.requestIdleCallback) requestIdleCallback(siap, { timeout: 8000 }); else setTimeout(siap, 4000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mulai); else mulai();
})();
