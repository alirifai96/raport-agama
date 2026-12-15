/* raport.js — lembar raport resmi (HTML untuk layar & cetak) + PDF vektor (jsPDF), ukuran F4 21,5 × 33 cm */
(function () {
  'use strict';
  var R = window.R, esc = R.esc;
  var LOGO = './img/logo.png';

  /** Kumpulkan semua isian raport satu siswa (server authority: pengaturan & nama dari data server) */
  R.dataRaport = function (s, idSiswa) {
    var sw = s.siswaById[idSiswa], k = s.kelasById[sw.kelas], r = R.ringkas(s, idSiswa);
    return { peng: s.peng, kelas: k, siswa: sw, mapel: s.mapel, r: r };
  };
  function nisnTampil(sw) { return sw.nis ? sw.nisn + ' / ' + sw.nis : sw.nisn; }
  R.namaBerkas = {
    siswa: function (d) { return (d.siswa.nisn + '_' + d.siswa.nama).replace(/[^A-Za-z0-9 _.-]/g, '').replace(/\s+/g, ' ').trim() + '.pdf'; },
    kelas: function (s, k) { return ('Raport_' + k.id + '_' + s.peng.SEMESTER_AKTIF + '_' + String(s.peng.TAHUN_PELAJARAN).replace('/', '-')).replace(/[^A-Za-z0-9_.-]/g, '') + '.pdf'; }
  };

  /* ---------------- HTML ---------------- */
  R.lembarHTML = function (d) {
    var P = d.peng, k = d.kelas, r = d.r;
    var baris = d.mapel.map(function (m, i) {
      var v = r.vals[i];
      return '<tr><td class="no">' + (i + 1) + '</td><td class="mp">' + esc(m.nama) + '</td><td class="kkm">' + esc(m.kkm) + '</td><td class="ang">' + (v === '' ? '-' : v) + '</td><td class="hrf">' + (v === '' ? '' : R.terbilang(v)) + '</td></tr>';
    }).join('');
    return '<div class="lembar">' +
      '<div class="kop"><img src="' + LOGO + '" alt=""><div class="tk">' +
        '<div class="t1">' + esc(P.NAMA_YAYASAN) + '</div><div class="t2">' + esc(P.KOP_SEKOLAH) + '</div>' +
        '<div class="t3">' + esc(P.ALAMAT_YAYASAN) + '</div><div class="t3">NDS : ' + esc(P.NDS) + '&nbsp;&nbsp;&nbsp;NPSN : ' + esc(P.NPSN) + '</div>' +
        '<div class="t3">STATUS : ' + esc(P.STATUS_AKREDITASI) + '</div></div></div>' +
      '<div class="kop-garis"></div><div class="kop-alamat">' + esc(P.ALAMAT_LENGKAP) + '</div><div class="kop-garis2"></div>' +
      '<div class="jdl">LAPORAN<br>NILAI HASIL BELAJAR PESERTA DIDIK<br>' + esc(P.NAMA_SEKOLAH_LENGKAP) + '<br>' + esc(P.ALAMAT_JUDUL) + '</div>' +
      '<div class="idn"><table><tr><td class="l">NAMA SEKOLAH</td><td class="t">:</td><td>' + esc(P.NAMA_SEKOLAH) + '</td></tr>' +
        '<tr><td class="l">ALAMAT</td><td class="t">:</td><td>' + esc(P.ALAMAT_SEKOLAH) + '</td></tr>' +
        '<tr><td class="l">NISN / NIS</td><td class="t">:</td><td>' + esc(nisnTampil(d.siswa)) + '</td></tr>' +
        '<tr><td class="l">NAMA SISWA</td><td class="t">:</td><td>' + esc(d.siswa.nama) + '</td></tr></table>' +
        '<table class="k2"><tr><td class="l">KELAS</td><td class="t">:</td><td>' + esc(k.tingkat) + '<sup>' + esc(k.rombel) + '</sup>' + (k.namaTingkat ? ' (' + esc(k.namaTingkat) + ')' : '') + '</td></tr>' +
        '<tr><td class="l">SEMESTER</td><td class="t">:</td><td>' + esc(P.SEMESTER_AKTIF) + '</td></tr>' +
        '<tr><td class="l">TAHUN PEL</td><td class="t">:</td><td>' + esc(P.TAHUN_PELAJARAN) + '</td></tr></table></div>' +
      '<table class="tbl-raport"><thead><tr><th class="no" rowspan="2">NO</th><th rowspan="2">MATA PELAJARAN</th><th class="kkm" rowspan="2">KKM</th><th colspan="2">HASIL BELAJAR</th></tr>' +
        '<tr><th class="ang">ANGKA</th><th class="hrf">HURUF</th></tr></thead><tbody>' + baris +
        '<tr class="kos"><td></td><td></td><td></td><td></td><td></td></tr>' +
        '<tr><td class="jml" colspan="2">JUMLAH</td><td></td><td class="ang">' + (r.jumlah === '' ? '-' : r.jumlah) + '</td><td class="hrf">' + (r.jumlah === '' ? '' : R.terbilang(r.jumlah)) + '</td></tr>' +
        '<tr><td class="jml" colspan="2">RATA-RATA</td><td></td><td class="ang">' + (r.rata === '' ? '-' : r.rata) + '</td><td class="hrf">' + (r.rata === '' ? '' : R.terbilang(r.rata)) + '</td></tr></tbody></table>' +
      '<table class="ttd-tgl"><tr><td class="l">DIBERIKAN DI</td><td>: ' + esc(P.TEMPAT_RAPORT) + '</td></tr><tr><td class="l">PADA TANGGAL</td><td>: ' + esc(P.TANGGAL_RAPORT) + '</td></tr></table>' +
      '<div class="ttd"><div>Mengetahui<br>Kepala Sekolah<div class="rg"></div><span class="nm">' + esc(P.KEPALA_SEKOLAH) + '</span></div>' +
        '<div>&nbsp;<br>Wali Kelas<div class="rg"></div><span class="nm">' + esc(k.wali || '………………………………') + '</span></div></div>' +
      '</div>';
  };

  /** Cetak lewat dialog browser (kertas F4). ids = urutan siswa. */
  R.cetak = function (s, ids) {
    var area = document.getElementById('print-area');
    area.innerHTML = ids.map(function (id) { return R.lembarHTML(R.dataRaport(s, id)); }).join('');
    var img = area.querySelector('img'), jalan = function () { setTimeout(function () { window.print(); }, 50); };
    if (img && img.decode) img.decode().then(jalan, jalan); else jalan();
  };
  window.addEventListener('afterprint', function () { var a = document.getElementById('print-area'); if (a) a.innerHTML = ''; });

  /** Skala lembar agar muat di layar kecil (pratinjau) */
  R.skalakanLembar = function (root) {
    var wraps = (root || document).querySelectorAll('.skala-wrap');
    Array.prototype.forEach.call(wraps, function (w) {
      var sk = w.firstElementChild, lebarAsli = sk.offsetWidth || 813, tinggiAsli = sk.offsetHeight || 1247;
      var ruang = w.parentNode.clientWidth - 8, f = Math.min(1, ruang / lebarAsli);
      sk.style.transform = f < 1 ? 'scale(' + f + ')' : '';
      w.style.width = (lebarAsli * f) + 'px'; w.style.height = (tinggiAsli * f) + 'px';
    });
  };

  /* ---------------- PDF vektor (jsPDF) ---------------- */
  var logoJpg = null;
  function siapkanLogo() {
    if (logoJpg) return Promise.resolve(logoJpg);
    return new Promise(function (ok) {
      var img = new Image();
      img.onload = function () {
        var c = document.createElement('canvas'); c.width = c.height = 320;
        var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 320, 320); g.drawImage(img, 0, 0, 320, 320);
        logoJpg = c.toDataURL('image/jpeg', 0.9); ok(logoJpg);
      };
      img.onerror = function () { ok(null); };
      img.src = LOGO;
    });
  }
  R.Pdf = {
    siap: function () { return Promise.all([R.muatSkrip('./js/vendor/jspdf.umd.min.js'), siapkanLogo()]); },
    /** daftar = array data raport. onProgres(i, n). Menghasilkan { blob, base64, halaman } */
    buat: function (daftar, onProgres) {
      return R.Pdf.siap().then(function () {
        var doc = new window.jspdf.jsPDF({ unit: 'mm', format: [215, 330], orientation: 'portrait', compress: true });
        doc.setProperties({ title: 'Raport Agama', creator: 'Aplikasi Raport Agama SMP An-Nur' });
        var i = 0;
        return new Promise(function (ok, gagal) {
          (function satu() {
            try {
              if (i >= daftar.length) {
                var uri = doc.output('datauristring');
                return ok({ blob: doc.output('blob'), base64: uri.slice(uri.indexOf(',') + 1), halaman: daftar.length });
              }
              if (i > 0) doc.addPage([215, 330], 'portrait');
              gambar(doc, daftar[i]);
              i++; if (onProgres) onProgres(i, daftar.length);
              setTimeout(satu, 0);                                     // beri jeda agar layar tetap responsif
            } catch (e) { gagal(e); }
          })();
        });
      });
    }
  };

  function tengah(doc, t, x, y) { doc.text(String(t), x, y, { align: 'center' }); }
  function muatkan(doc, t, maks, ukuran) { var u = ukuran; doc.setFontSize(u); while (doc.getTextWidth(t) > maks && u > 6) { u -= 0.25; doc.setFontSize(u); } }
  function sel(doc, x, y, w, h) { doc.rect(x, y, w, h); }
  function gambar(doc, d) {
    var P = d.peng, k = d.kelas, r = d.r, L = 20, KN = 195, CX = 107.5;
    doc.setDrawColor(0); doc.setTextColor(0);
    // kop
    if (logoJpg) doc.addImage(logoJpg, 'JPEG', 21, 17.5, 26, 26, 'logo', 'FAST');
    var kx = 121;
    doc.setFont('helvetica', 'bold'); muatkan(doc, P.NAMA_YAYASAN, 140, 12.5); tengah(doc, P.NAMA_YAYASAN, kx, 21.6);
    doc.setFont('times', 'bold'); doc.setFontSize(32);
    var cs = 1.4, t2 = String(P.KOP_SEKOLAH), w2 = doc.getTextWidth(t2) + cs * (t2.length - 1);
    while (w2 > 140 && cs > 0) { cs -= 0.2; w2 = doc.getTextWidth(t2) + cs * (t2.length - 1); }
    doc.text(t2, kx - w2 / 2, 33, { charSpace: cs });
    doc.setFont('helvetica', 'bold'); doc.setFontSize(10.5);
    tengah(doc, P.ALAMAT_YAYASAN, kx, 38.6);
    tengah(doc, 'NDS : ' + P.NDS + '    NPSN : ' + P.NPSN, kx, 43.4);
    tengah(doc, 'STATUS : ' + P.STATUS_AKREDITASI, kx, 48.2);
    doc.setLineWidth(0.3); doc.line(L, 50.4, KN, 50.4);
    doc.setFont('helvetica', 'oblique'); muatkan(doc, P.ALAMAT_LENGKAP, 174, 9); tengah(doc, P.ALAMAT_LENGKAP, CX, 54.2);
    doc.setLineWidth(1.1); doc.line(L, 56.4, KN, 56.4);
    // judul
    doc.setFont('times', 'bold'); doc.setFontSize(12);
    tengah(doc, 'LAPORAN', CX, 65.5); tengah(doc, 'NILAI HASIL BELAJAR PESERTA DIDIK', CX, 70.6);
    tengah(doc, P.NAMA_SEKOLAH_LENGKAP, CX, 75.7); tengah(doc, P.ALAMAT_JUDUL, CX, 80.8);
    // identitas
    doc.setFontSize(11);
    var yI = 91, kiri = [['NAMA SEKOLAH', P.NAMA_SEKOLAH], ['ALAMAT', P.ALAMAT_SEKOLAH], ['NISN / NIS', nisnTampil(d.siswa)], ['NAMA SISWA', d.siswa.nama]];
    kiri.forEach(function (b, i) { var y = yI + i * 5; doc.text(b[0], L, y); doc.text(':', 54, y); muatkan(doc, String(b[1]), 66, 11); doc.text(String(b[1]), 56.5, y); doc.setFontSize(11); });
    var xk = 125, xv = 151.5;
    doc.text('KELAS', xk, yI); doc.text(':', 149, yI);
    doc.text(String(k.tingkat), xv, yI); var wt = doc.getTextWidth(String(k.tingkat));
    doc.setFontSize(7.5); doc.text(String(k.rombel), xv + wt + 0.3, yI - 2.1); var wr = doc.getTextWidth(String(k.rombel));
    doc.setFontSize(11); if (k.namaTingkat) doc.text(' (' + k.namaTingkat + ')', xv + wt + wr + 0.5, yI);
    doc.text('SEMESTER', xk, yI + 5); doc.text(':', 149, yI + 5); doc.text(String(P.SEMESTER_AKTIF), xv, yI + 5);
    doc.text('TAHUN PEL', xk, yI + 10); doc.text(':', 149, yI + 10); doc.text(String(P.TAHUN_PELAJARAN), xv, yI + 10);
    // tabel nilai
    var X = [20, 32, 104, 120, 142, 195], y = 113, hH = 6.5;
    doc.setLineWidth(0.3); doc.setFont('times', 'bold'); doc.setFontSize(11);
    sel(doc, X[0], y, 12, hH * 2); tengah(doc, 'NO', 26, y + 7.8);
    sel(doc, X[1], y, 72, hH * 2); tengah(doc, 'MATA PELAJARAN', 68, y + 7.8);
    sel(doc, X[2], y, 16, hH * 2); tengah(doc, 'KKM', 112, y + 7.8);
    sel(doc, X[3], y, 75, hH); tengah(doc, 'HASIL BELAJAR', 157.5, y + 4.6);
    sel(doc, X[3], y + hH, 22, hH); tengah(doc, 'ANGKA', 131, y + hH + 4.6);
    sel(doc, X[4], y + hH, 53, hH); tengah(doc, 'HURUF', 168.5, y + hH + 4.6);
    y += hH * 2;
    function baris(no, mp, kkm, ang, hrf, opsi) {
      opsi = opsi || {};
      doc.setFont('times', 'normal'); doc.setFontSize(11);
      var lines = hrf ? doc.splitTextToSize(String(hrf), 50) : [], h = Math.max(opsi.h || 7.5, lines.length * 4.7 + 2.8);
      if (opsi.gabung) { sel(doc, X[0], y, 84, h); doc.setFont('times', 'bold'); tengah(doc, mp, 62, y + h / 2 + 1.5); }
      else {
        sel(doc, X[0], y, 12, h); sel(doc, X[1], y, 72, h);
        doc.setFont('times', 'bold'); doc.setFontSize(10);
        if (no !== '') tengah(doc, no, 26, y + h / 2 + 1.3);
        if (mp) { muatkan(doc, mp, 68, 10); doc.text(mp, X[1] + 1.8, y + h / 2 + 1.3); }
      }
      doc.setFont('times', 'normal'); doc.setFontSize(11);
      sel(doc, X[2], y, 16, h); if (kkm !== '') tengah(doc, kkm, 112, y + h / 2 + 1.5);
      sel(doc, X[3], y, 22, h); if (ang !== '') tengah(doc, ang, 131, y + h / 2 + 1.5);
      sel(doc, X[4], y, 53, h); lines.forEach(function (ln, j) { doc.text(ln, X[4] + 1.6, y + 4.9 + j * 4.7); });
      y += h;
    }
    d.mapel.forEach(function (m, i) { var v = r.vals[i]; baris(i + 1, m.nama, m.kkm, v === '' ? '-' : v, v === '' ? '' : R.terbilang(v)); });
    baris('', '', '', '', '', { h: 7 });
    baris('', 'JUMLAH', '', r.jumlah === '' ? '-' : r.jumlah, r.jumlah === '' ? '' : R.terbilang(r.jumlah), { gabung: true, h: 9 });
    baris('', 'RATA-RATA', '', r.rata === '' ? '-' : r.rata, r.rata === '' ? '' : R.terbilang(r.rata), { gabung: true });
    // tempat & tanggal
    y += 13; doc.setFont('times', 'normal'); doc.setFontSize(11);
    doc.text('DIBERIKAN DI', 120, y); doc.text(': ' + P.TEMPAT_RAPORT, 153, y);
    doc.text('PADA TANGGAL', 120, y + 5.2); doc.text(': ' + P.TANGGAL_RAPORT, 153, y + 5.2);
    // tanda tangan (manual setelah dicetak)
    y += 17;
    tengah(doc, 'Mengetahui', 64, y); tengah(doc, 'Kepala Sekolah', 64, y + 5.2); tengah(doc, 'Wali Kelas', 152, y + 5.2);
    var yn = y + 30; doc.setFont('times', 'bold');
    [[P.KEPALA_SEKOLAH, 64], [k.wali || '………………………', 152]].forEach(function (n) {
      muatkan(doc, String(n[0]), 80, 11); var w = doc.getTextWidth(String(n[0]));
      tengah(doc, n[0], n[1], yn); doc.setLineWidth(0.25); doc.line(n[1] - w / 2, yn + 0.9, n[1] + w / 2, yn + 0.9); doc.setFontSize(11);
    });
  }
})();
