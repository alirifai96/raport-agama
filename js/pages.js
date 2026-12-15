/* pages.js — halaman W-01 s.d. W-10 (desain Stitch) + modal tambah/ubah/hapus siswa & simpan PDF kelas */
(function () {
  'use strict';
  var R = window.R, esc = R.esc, ik = R.ik, Router = R.Router;

  /* ---------------- shell: topbar ---------------- */
  var tbLama = '';
  R.Shell = {
    topbar: function (hal, p, s) {
      var el = document.getElementById('topbar');
      if (hal.topbar === false) { el.hidden = true; tbLama = ''; return; }
      var k = s && p.kelas && s.kelasById[p.kelas];
      var html = '<div class="tb"><a class="tb-brand" href="' + (k ? '#/k/' + esc(k.id) : '#/') + '"><img src="./img/logo.png" alt=""><span><b>Raport Agama</b><small>' +
        (s ? esc(s.peng.NAMA_SEKOLAH || 'SMP An-Nur') + ' • ' + esc(s.peng.SEMESTER_AKTIF) + ' ' + esc(s.peng.TAHUN_PELAJARAN) : 'SMP An-Nur') + '</small></span></a>' +
        '<div class="tb-kanan">' + (k ? '<span class="pil kelas">Kelas ' + esc(R.labelKelas(k)) + '</span><span class="tb-wali">Wali Kelas: <strong>' + esc(R.Sesi.nama() || k.wali) + '</strong></span>' : '') +
        '<a class="btn tb-ganti" href="#/">' + ik('swap') + '<span>Ganti Kelas</span></a></div></div>';
      if (html !== tbLama) { el.innerHTML = html; tbLama = html; }
      el.hidden = false;
    }
  };
  function jagaKelas(p, s) {
    if (!s.kelasById[p.kelas]) return '#/';
    if (!R.Sesi.siap(p.kelas)) return '#/?kelas=' + encodeURIComponent(p.kelas);
    return null;
  }
  function siswaKelas(s, k) { return s.perKelas[k] || []; }
  function pilStatus(r) { return r.lengkap ? '<span class="pil ok">Lengkap</span>' : '<span class="pil warn">Belum lengkap</span>'; }
  function angkaKkm(v, kkm) { return v === '' ? '<span class="mut">—</span>' : (kkm && v < kkm ? '<span class="bawah-kkm" title="Di bawah KKM ' + kkm + '">' + v + '</span>' : v); }

  /* ================= W-01 PILIH KELAS ================= */
  Router.daftar('/', {
    perluData: 'dasar', topbar: false, segarkan: false,
    judul: function () { return 'Pilih Kelas'; },
    kerangka: function () { return '<div class="pk-wrap"><div class="pk kartu"><div class="sk" style="height:56px"></div><div class="sk" style="height:40px"></div><div class="sk" style="height:126px"></div><div class="sk" style="height:44px"></div><div class="sk" style="height:52px"></div></div></div>'; },
    render: function (ctx, s) {
      var q = (location.hash.split('?')[1] || '').match(/kelas=([^&]+)/), pilih = q ? decodeURIComponent(q[1]) : R.Sesi.kelas();
      if (!s.kelasById[pilih]) pilih = '';
      var namaAwal = function (id) { return R.Sesi.namaUntuk(id) || (s.kelasById[id] && s.kelasById[id].wali) || ''; };
      ctx.el.innerHTML = '<div class="pk-wrap"><form class="pk kartu" id="pk" novalidate>' +
        '<div class="pk-kepala"><img src="./img/logo.png" alt="Logo SMP An-Nur"><div><h1>Raport Agama</h1><p>' + esc(s.peng.NAMA_SEKOLAH || 'SMP An-Nur') + ' Tebing Suluh</p></div></div>' +
        '<div class="pk-info">' + ik('kalender') + '<span>Semester: ' + esc(s.peng.SEMESTER_AKTIF) + ' • Tahun Pelajaran: ' + esc(s.peng.TAHUN_PELAJARAN) + '</span></div>' +
        '<div class="fld"><span id="lbl-kelas">Pilih Kelas</span><div class="ubin" role="radiogroup" aria-labelledby="lbl-kelas">' +
        s.kelas.map(function (k) { var on = k.id === pilih; return '<button type="button" role="radio" aria-checked="' + on + '" data-kelas="' + esc(k.id) + '" class="' + (on ? 'pilih' : '') + '">' + esc(R.labelKelas(k)) + (on ? ik('centangBulat') : '') + '</button>'; }).join('') +
        '</div><small id="err-kelas" class="pesan-salah" hidden>' + ik('galat') + 'Pilih kelas terlebih dahulu.</small></div>' +
        '<label class="fld"><span>Nama Wali Kelas</span><input class="inp" id="wali" autocomplete="name" maxlength="120" placeholder="Contoh: SITI UMAMAH, S.Pd.I, M.H" value="' + esc(pilih ? namaAwal(pilih) : '') + '">' +
        '<small>Nama ini akan tercetak di kolom tanda tangan raport. Pastikan ejaan dan gelar benar.</small><small id="err-wali" class="pesan-salah" hidden>' + ik('galat') + 'Isi nama wali kelas (minimal 3 huruf).</small></label>' +
        '<div class="pk-tombol"><button class="btn utama penuh" type="submit" style="min-height:52px">Masuk ke Kelas ' + ik('panah') + '</button></div>' +
        '<div class="pk-kaki">Yayasan Pondok Pesantren An-Nur<br><a href="#/admin" class="tautan" style="min-height:36px;font-size:13px">' + ik('perisai') + 'Masuk Admin</a></div></form></div>';
      var inp = ctx.el.querySelector('#wali');
      ctx.on('click', '[data-kelas]', function (e, b) {
        pilih = b.getAttribute('data-kelas');
        ctx.el.querySelectorAll('[data-kelas]').forEach(function (x) {
          var on = x === b; x.classList.toggle('pilih', on); x.setAttribute('aria-checked', on);
          x.innerHTML = esc(R.labelKelas(s.kelasById[x.getAttribute('data-kelas')])) + (on ? ik('centangBulat') : '');
        });
        var n = namaAwal(pilih); if (n) inp.value = n;
        ctx.el.querySelector('#err-kelas').hidden = true;
        inp.focus();
      });
      ctx.on('submit', '#pk', function (e) {
        e.preventDefault();
        var nama = inp.value.replace(/\s+/g, ' ').trim(), ok = true;
        ctx.el.querySelector('#err-kelas').hidden = !!pilih; if (!pilih) ok = false;
        var salahNama = nama.length < 3; ctx.el.querySelector('#err-wali').hidden = !salahNama; inp.classList.toggle('salah', salahNama); if (salahNama) ok = false;
        if (!ok) return;
        R.Sesi.simpan(pilih, nama);
        var k = R.Store.s.kelasById[pilih];
        if (k.wali !== nama) R.Tulis.kirim('kelas.wali', { id_kelas: pilih, nama: nama }, function (st) { st.kelas.forEach(function (x) { if (x.id === pilih) x.wali = nama; }); }, { diam: true, gagal: 'Nama wali kelas belum tersimpan' }).catch(function () { });
        Router.ke('#/k/' + encodeURIComponent(pilih));
      });
    }
  });

  /* ================= W-02 DAFTAR SISWA & NILAI ================= */
  Router.daftar('/k/:kelas', {
    perluData: 'penuh', jaga: jagaKelas,
    judul: function (p, s) { return 'Daftar Siswa ' + R.labelKelas(s && s.kelasById[p.kelas]); },
    render: function (ctx, s) {
      var kid = ctx.p.kelas, k = s.kelasById[kid], st = R.HST[kid] = R.HST[kid] || { q: '', f: 'semua' };
      ctx.el.innerHTML = '<div class="hal">' +
        '<div class="kepala-hal"><div><h1 class="judul">Daftar Siswa &amp; Nilai</h1><p class="sub">Kelola nilai Pendidikan Agama Islam kelas ' + esc(R.labelKelas(k)) + '.</p></div></div>' +
        '<section class="stat" id="d-stat" aria-label="Ringkasan"></section>' +
        '<section class="kartu alat">' +
          '<label class="cari"><span class="sr">Cari siswa</span>' + ik('cari') + '<input class="inp" id="q" type="search" placeholder="Cari nama atau NISN…" value="' + esc(st.q) + '"></label>' +
          '<select class="sel" id="f" style="width:auto;min-width:128px" aria-label="Saring status"><option value="semua">Semua</option><option value="lengkap">Lengkap</option><option value="belum">Belum lengkap</option></select>' +
          '<span class="dorong"></span>' +
          '<button class="btn btn-desktop" data-aksi="tambah">' + ik('tambah') + 'Tambah Siswa</button>' +
          '<a class="btn btn-desktop" href="#/k/' + esc(kid) + '/impor">' + ik('unggah') + 'Impor Excel</a>' +
          '<button class="tautan btn-desktop" data-aksi="template">Unduh Template</button>' +
          '<span class="pemisah"></span>' +
          '<a class="btn utama btn-desktop" href="#/k/' + esc(kid) + '/cetak">' + ik('cetak') + 'Cetak Semua</a>' +
          '<button class="btn utama btn-desktop" data-aksi="pdfkelas">' + ik('unduh') + 'Simpan PDF Kelas</button>' +
        '</section>' +
        '<div class="baris" style="justify-content:flex-end;margin-bottom:10px"><label class="saklar btn-desktop"><span>Mode Isi Cepat</span><input type="checkbox" id="cepat"><i></i></label></div>' +
        '<div id="d-isi"></div><p class="catatan" id="d-catat"></p></div>' +
        '<nav class="bar-bawah" aria-label="Aksi cepat"><a class="btn" href="#/k/' + esc(kid) + '/impor">' + ik('unggah') + 'Impor</a><button class="btn utama" data-aksi="tambah">' + ik('tambah') + 'Tambah</button><a class="btn" href="#/k/' + esc(kid) + '/cetak">' + ik('cetak') + 'Cetak</a></nav>';
      ctx.el.querySelector('#f').value = st.f;
      this.segarkan(ctx, s);
      var self = this;
      ctx.on('input', '#q', R.debounce(function (e, t) { st.q = t.value; self.segarkan(ctx, R.Store.s); }, 80));
      ctx.on('change', '#f', function (e, t) { st.f = t.value; self.segarkan(ctx, R.Store.s); });
      ctx.on('change', '#cepat', function () { Router.ke('#/k/' + kid + '/cepat'); });
      ctx.on('click', '[data-aksi]', function (e, b) {
        var a = b.getAttribute('data-aksi'), id = b.getAttribute('data-id'), s2 = R.Store.s;
        if (a === 'tambah') R.modalSiswa(kid);
        else if (a === 'ubah') R.modalSiswa(kid, id);
        else if (a === 'isi') Router.ke('#/k/' + kid + '/isi/' + id);
        else if (a === 'lihat') Router.ke('#/k/' + kid + '/raport/' + id);
        else if (a === 'cetak') R.cetak(s2, [id]);
        else if (a === 'pdf') R.pdfSiswa(id, b);
        else if (a === 'hapus') R.hapusSiswa(id);
        else if (a === 'template') R.unduhTemplate(kid, b);
        else if (a === 'pdfkelas') R.modalPdfKelas(kid);
        else if (a === 'saring') { st.f = 'belum'; ctx.el.querySelector('#f').value = 'belum'; self.segarkan(ctx, s2); }
      });
    },
    segarkan: function (ctx, s) {
      var kid = ctx.p.kelas, st = R.HST[kid], semua = siswaKelas(s, kid);
      var rs = {}, nLengkap = 0;
      semua.forEach(function (x) { rs[x.id] = R.ringkas(s, x.id); if (rs[x.id].lengkap) nLengkap++; });
      ctx.el.querySelector('#d-stat').innerHTML =
        '<div class="kartu stat-k"><div><p>Jumlah Siswa</p><b class="angka">' + semua.length + '</b></div><span class="lbl-ik">' + ik('siswa') + '</span></div>' +
        '<div class="kartu stat-k ok"><div><p>Nilai Lengkap</p><b class="angka">' + nLengkap + '</b></div><span class="lbl-ik">' + ik('centangBulat') + '</span></div>' +
        '<button class="kartu stat-k warn" data-aksi="saring" title="Tampilkan yang belum lengkap"><div><p>Belum Lengkap</p><b class="angka">' + (semua.length - nLengkap) + '</b></div><span class="lbl-ik">' + ik('tunggu') + '</span></button>';
      var q = (st.q || '').trim().toLowerCase();
      var daftar = semua.filter(function (x) {
        if (q && x.nama.toLowerCase().indexOf(q) === -1 && x.nisn.indexOf(q) === -1) return false;
        if (st.f === 'lengkap' && !rs[x.id].lengkap) return false;
        if (st.f === 'belum' && rs[x.id].lengkap) return false;
        return true;
      });
      var isi = ctx.el.querySelector('#d-isi');
      if (!semua.length) {
        isi.innerHTML = '<div class="kartu kosong"><svg class="ikon ilus" viewBox="0 0 24 24">' + '<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M19 8v6M16 11h6"/>' + '</svg><h3>Belum ada siswa di kelas ini</h3><p style="margin:0">Impor dari Excel agar tidak perlu mengetik ulang, atau tambahkan satu per satu.</p>' +
          '<div class="baris" style="justify-content:center"><a class="btn utama" href="#/k/' + esc(kid) + '/impor">' + ik('unggah') + 'Impor Excel</a><button class="btn" data-aksi="tambah">' + ik('tambah') + 'Tambah Siswa</button></div></div>';
        ctx.el.querySelector('#d-catat').textContent = '';
        return;
      }
      var m = s.mapel, urut = {};
      semua.forEach(function (x, i) { urut[x.id] = i + 1; });
      var tabel = '<div class="kartu tabel-daftar"><div class="tabel-wrap"><table class="tbl"><thead><tr><th class="c">No</th><th>NISN</th><th>Nama Siswa</th>' +
        m.map(function (x) { return '<th class="c" title="' + esc(x.nama) + '">' + esc(x.singkatan) + '</th>'; }).join('') +
        '<th class="c">Jumlah</th><th class="c">Rata-rata</th><th class="c">Status</th><th class="r">Aksi</th></tr></thead><tbody>' +
        (daftar.length ? daftar.map(function (x) {
          var r = rs[x.id];
          return '<tr><td class="c mut">' + urut[x.id] + '</td><td class="mut">' + esc(x.nisn) + '</td><td class="nm"><button data-aksi="ubah" data-id="' + x.id + '" title="Ubah data siswa">' + esc(x.nama) + '</button></td>' +
            r.vals.map(function (v, i) { return '<td class="c">' + angkaKkm(v, m[i].kkm) + '</td>'; }).join('') +
            '<td class="c tebal">' + (r.jumlah === '' ? '—' : r.jumlah) + '</td><td class="c tebal">' + (r.rata === '' ? '—' : r.rata) + '</td><td class="c">' + pilStatus(r) + '</td>' +
            '<td class="r"><div class="aksi-baris"><button class="btn kecil" data-aksi="isi" data-id="' + x.id + '">Isi Nilai</button><button class="btn kecil hantu ik-saja" data-aksi="lihat" data-id="' + x.id + '" title="Pratinjau &amp; cetak raport" aria-label="Cetak raport ' + esc(x.nama) + '">' + ik('cetak') + '</button>' +
            '<button class="btn kecil hantu ik-saja" data-aksi="pdf" data-id="' + x.id + '" title="Unduh PDF raport" aria-label="PDF raport ' + esc(x.nama) + '">' + ik('pdf') + '</button><button class="btn kecil merah ik-saja" data-aksi="hapus" data-id="' + x.id + '" title="Hapus siswa" aria-label="Hapus ' + esc(x.nama) + '">' + ik('hapus') + '</button></div></td></tr>';
        }).join('') : '<tr><td colspan="' + (m.length + 7) + '" class="c mut" style="height:80px">Tidak ada siswa yang cocok dengan pencarian.</td></tr>') +
        '</tbody></table></div></div>';
      var kartu = '<div class="kartu-siswa">' + (daftar.length ? daftar.map(function (x) {
        var r = rs[x.id];
        return '<article class="kartu ks"><div class="atas"><div><h4>' + urut[x.id] + '. ' + esc(x.nama) + '</h4><p>NISN ' + esc(x.nisn) + '</p></div>' + pilStatus(r) + '</div>' +
          '<div class="bawah"><span class="angka" style="color:var(--text2);font-weight:500">Rata-rata ' + (r.rata === '' ? '—' : r.rata) + '</span><div class="baris">' +
          '<button class="btn kecil hantu" data-aksi="lihat" data-id="' + x.id + '" aria-label="Lihat raport">' + ik('cetak') + '</button>' +
          '<button class="btn ' + (r.lengkap ? '' : 'utama') + '" data-aksi="isi" data-id="' + x.id + '">Isi Nilai</button></div></div></article>';
      }).join('') : '<p class="catatan">Tidak ada siswa yang cocok.</p>') + '</div>';
      isi.innerHTML = tabel + kartu;
      ctx.el.querySelector('#d-catat').textContent = 'KKM: ' + m.map(function (x) { return x.singkatan + ' ' + x.kkm; }).join(' • ') + ' • Nilai di bawah KKM ditandai merah • Klik nama untuk mengubah data siswa';
    }
  });

  /* ================= W-03 ISI NILAI ================= */
  Router.daftar('/k/:kelas/isi/:siswa', {
    perluData: 'penuh', segarkan: false,
    jaga: function (p, s) { var j = jagaKelas(p, s); if (j) return j; var x = s.siswaById[p.siswa]; return x && x.kelas === p.kelas ? null : '#/k/' + p.kelas; },
    judul: function (p, s) { return 'Isi Nilai ' + ((s && s.siswaById[p.siswa]) || {}).nama; },
    render: function (ctx, s) {
      var kid = ctx.p.kelas, sw = s.siswaById[ctx.p.siswa], daftar = siswaKelas(s, kid), idx = daftar.indexOf(sw), r = R.ringkas(s, sw.id), m = s.mapel;
      ctx.el.innerHTML = '<div class="hal sempit"><form class="kartu form-nilai" id="fn" novalidate>' +
        '<div class="kepala-form"><div class="baris"><a class="btn" href="#/k/' + esc(kid) + '">' + ik('kembali') + 'Kembali ke Daftar</a><h1 class="judul-2">Isi Nilai</h1></div><span class="pil netral">Siswa ' + (idx + 1) + ' dari ' + daftar.length + '</span></div>' +
        '<div class="badan"><div class="identitas"><span>Nama: <b>' + esc(sw.nama) + '</b></span><span>NISN: <b>' + esc(sw.nisn) + '</b></span><span>Kelas: <b>' + esc(R.labelKelas(s.kelasById[kid])) + '</b></span></div>' +
        '<div class="kartu" style="box-shadow:none;overflow:hidden"><table class="tbl tbl-nilai"><thead><tr><th class="c no-kol">No</th><th>Mata Pelajaran</th><th class="c kkm-kol">KKM</th><th class="c">Nilai</th><th>Huruf</th></tr></thead><tbody>' +
        m.map(function (x, i) {
          var v = r.vals[i];
          return '<tr data-i="' + i + '"><td class="c mut no-kol">' + (i + 1) + '</td><td style="font-weight:500">' + esc(R.judulKata(x.nama)) + '</td><td class="c mut kkm-kol">' + x.kkm + '</td>' +
            '<td class="c"><input class="inp in-nilai" data-i="' + i + '" inputmode="numeric" autocomplete="off" maxlength="5" aria-label="Nilai ' + esc(x.nama) + '" value="' + (v === '' ? '' : v) + '"><div class="pesan-salah" hidden>' + ik('galat') + 'Nilai harus 0–100</div></td>' +
            '<td class="huruf">' + (v === '' ? '—' : R.terbilang(v)) + '</td></tr>';
        }).join('') + '</tbody></table></div>' +
        '<div class="total angka" id="tot"></div></div>' +
        '<div class="kaki"><a class="btn" href="#/k/' + esc(kid) + '">Batal</a><div class="baris"><button class="btn" type="button" data-simpan="tetap">Simpan</button>' +
        '<button class="btn utama" type="submit">' + (idx < daftar.length - 1 ? 'Simpan &amp; Siswa Berikutnya ' + ik('panah') : 'Simpan &amp; Selesai ' + ik('centang')) + '</button></div></div></form></div>';
      var inputs = Array.prototype.slice.call(ctx.el.querySelectorAll('.in-nilai')), awal = r.vals.slice();
      function baca() { return inputs.map(function (x) { return R.parseNilai(x.value); }); }
      function perbarui() {
        var v = baca(), isi = v.filter(function (x) { return x !== '' && !isNaN(x); }), j = isi.reduce(function (a, b) { return a + b; }, 0);
        v.forEach(function (x, i) {
          var tr = inputs[i].closest('tr'), salah = typeof x === 'number' && isNaN(x);
          tr.classList.toggle('salah', salah); inputs[i].classList.toggle('salah', salah); tr.querySelector('.pesan-salah').hidden = !salah;
          tr.querySelector('.huruf').textContent = salah || x === '' ? '—' : R.terbilang(x);
        });
        var rata = isi.length ? Math.round(j / m.length) : '';
        ctx.el.querySelector('#tot').innerHTML = '<span><b>Jumlah:</b> ' + (isi.length ? j + ' — ' + R.terbilang(j) : '—') + '</span><span><b>Rata-rata:</b> ' + (rata === '' ? '—' : rata + ' — ' + R.terbilang(rata)) + '</span>';
      }
      perbarui();
      setTimeout(function () { if (!ctx.basi() && inputs[0]) { inputs[0].focus(); inputs[0].select(); } }, 30);
      ctx.on('input', '.in-nilai', perbarui);
      ctx.on('focusin', '.in-nilai', function (e, t) { t.select(); });
      ctx.on('keydown', '.in-nilai', function (e, t) {
        if (e.key !== 'Enter') return;
        e.preventDefault(); var i = +t.getAttribute('data-i');
        if (i < inputs.length - 1) { inputs[i + 1].focus(); } else simpan(true);
      });
      function simpan(lanjut) {
        var v = baca(), salah = v.findIndex(function (x) { return typeof x === 'number' && isNaN(x); });
        if (salah > -1) { inputs[salah].focus(); R.toast('Periksa nilai yang ditandai merah (0–100).', 'err'); return; }
        var berubah = v.some(function (x, i) { return x !== awal[i]; });
        if (berubah) {
          var nilai = {}; m.forEach(function (x, i) { nilai[x.kol] = v[i]; });
          var nama = sw.nama;
          R.Tulis.kirim('nilai.simpan', { items: [{ id_siswa: sw.id, nilai: nilai }] }, function (st) {
            var o = st.nilai[sw.id] = st.nilai[sw.id] || {};
            Object.keys(nilai).forEach(function (c) { if (nilai[c] === '') delete o[c]; else o[c] = nilai[c]; });
          }, { diam: true, gagal: 'Nilai ' + nama + ' gagal disimpan' }).then(function () { R.toast('Nilai ' + nama + ' tersimpan.'); }, function () { });
        }
        var sesudah = R.Store.s ? siswaKelas(R.Store.s, kid) : daftar, i2 = sesudah.findIndex(function (x) { return x.id === sw.id; });
        if (lanjut && i2 > -1 && i2 < sesudah.length - 1) Router.ke('#/k/' + kid + '/isi/' + sesudah[i2 + 1].id);
        else { if (lanjut) R.toast('Selesai: siswa terakhir di kelas ini.', 'info'); Router.ke('#/k/' + kid); }
        if (!berubah && !lanjut) R.toast('Tidak ada perubahan.', 'info');
      }
      ctx.on('submit', '#fn', function (e) { e.preventDefault(); simpan(true); });
      ctx.on('click', '[data-simpan]', function () { simpan(false); });
    }
  });

  /* ================= W-04 ISI CEPAT ================= */
  Router.daftar('/k/:kelas/cepat', {
    perluData: 'penuh', segarkan: false, jaga: jagaKelas,
    judul: function () { return 'Isi Cepat'; },
    tinggalkan: function (ctx) { return !ctx.ubah || !Object.keys(ctx.ubah).length || window.confirm('Ada nilai yang belum disimpan. Tinggalkan halaman ini?'); },
    render: function (ctx, s) {
      var kid = ctx.p.kelas, k = s.kelasById[kid], daftar = siswaKelas(s, kid), m = s.mapel;
      ctx.ubah = {};
      var asal = {}; daftar.forEach(function (x) { asal[x.id] = R.ringkas(s, x.id).vals; });
      ctx.el.innerHTML = '<div class="hal"><div class="kepala-hal"><div><a class="tautan" style="padding:0" href="#/k/' + esc(kid) + '">' + ik('kembali') + 'Kembali ke Daftar</a>' +
        '<h1 class="judul-2" style="margin-top:6px">Isi Cepat — Kelas ' + esc(R.labelKelas(k)) + '</h1><p class="sub">' + ik('papan') + ' Enter = turun ke baris berikutnya • Tab = ke kanan • Bisa tempel (Ctrl+V) langsung dari Excel</p></div>' +
        '<label class="saklar kartu" style="padding:0 14px"><span>Mode Isi Cepat</span><input type="checkbox" id="cepat" checked><i></i></label></div>' +
        (daftar.length ? '<div class="kartu tabel-wrap"><table class="grid-cepat" id="grid"><thead><tr><th>No</th><th style="text-align:left">Nama Siswa</th>' + m.map(function (x) { return '<th title="' + esc(x.nama) + '">' + esc(x.singkatan) + '</th>'; }).join('') + '<th>Jumlah</th><th>Rata-rata</th></tr></thead><tbody>' +
        daftar.map(function (x, r) {
          return '<tr data-id="' + x.id + '"><td style="text-align:center;color:var(--text2)">' + (r + 1) + '</td><td class="nm">' + esc(x.nama) + '</td>' +
            asal[x.id].map(function (v, c) { return '<td class="sel-in"><input data-r="' + r + '" data-c="' + c + '" inputmode="numeric" autocomplete="off" maxlength="5" aria-label="' + esc(m[c].singkatan + ' ' + x.nama) + '" value="' + (v === '' ? '' : v) + '"></td>'; }).join('') +
            '<td class="auto j"></td><td class="auto rt"></td></tr>';
        }).join('') + '</tbody></table></div>' : '<div class="kartu kosong"><h3>Belum ada siswa</h3><a class="btn utama" href="#/k/' + esc(kid) + '/impor">Impor Excel</a></div>') +
        '</div><div class="kaki-lengket"><div class="dalam"><span class="baris" id="hit"></span><div class="baris"><button class="btn" id="batal">Batalkan</button><button class="btn utama" id="simpan">Simpan Semua</button></div></div></div>';
      var grid = ctx.el.querySelector('#grid'), nR = daftar.length, nC = m.length;
      function sel(r, c) { return grid && grid.querySelector('input[data-r="' + r + '"][data-c="' + c + '"]'); }
      function hitungBaris(r) {
        var tr = grid.tBodies[0].rows[r], vals = [];
        for (var c = 0; c < nC; c++) vals.push(R.parseNilai(sel(r, c).value));
        var isi = vals.filter(function (v) { return v !== '' && !isNaN(v); }), j = isi.reduce(function (a, b) { return a + b; }, 0);
        tr.querySelector('.j').textContent = isi.length ? j : '—';
        tr.querySelector('.rt').textContent = isi.length ? Math.round(j / nC) : '—';
        return vals;
      }
      function tandai(inp) {
        var r = +inp.getAttribute('data-r'), c = +inp.getAttribute('data-c'), id = daftar[r].id, v = R.parseNilai(inp.value), td = inp.parentNode;
        var salah = typeof v === 'number' && isNaN(v), beda = !salah && v !== asal[id][c];
        td.classList.toggle('salah', salah);
        td.classList.toggle('ubah', beda || salah);
        var kunci = id + ':' + c;
        if (beda || salah) ctx.ubah[kunci] = 1; else delete ctx.ubah[kunci];
        hitungBaris(r); hitung();
      }
      function hitung() {
        var n = Object.keys(ctx.ubah).length;
        ctx.el.querySelector('#hit').innerHTML = n ? '<span class="titik"></span><b>' + n + ' perubahan belum disimpan</b>' : '<span style="color:var(--text2)">' + ik('centangBulat') + ' Semua nilai tersimpan</span>';
        ctx.el.querySelector('#simpan').disabled = !n; ctx.el.querySelector('#batal').disabled = !n;
      }
      for (var r = 0; r < nR; r++) hitungBaris(r);
      hitung();
      ctx.on('input', '.sel-in input', function (e, t) { tandai(t); });
      ctx.on('focusin', '.sel-in input', function (e, t) { t.select(); });
      ctx.on('keydown', '.sel-in input', function (e, t) {
        var r = +t.getAttribute('data-r'), c = +t.getAttribute('data-c'), tujuan = null;
        if (e.key === 'Enter' || e.key === 'ArrowDown') tujuan = e.shiftKey ? sel(r - 1, c) : sel(r + 1, c) || (e.key === 'Enter' ? sel(0, c + 1) : null);
        else if (e.key === 'ArrowUp') tujuan = sel(r - 1, c);
        else if (e.key === 'ArrowRight' && t.selectionStart === t.value.length) tujuan = sel(r, c + 1);
        else if (e.key === 'ArrowLeft' && t.selectionStart === 0) tujuan = sel(r, c - 1);
        if (e.key === 'Enter' || tujuan) e.preventDefault();
        if (tujuan) tujuan.focus();
      });
      ctx.on('paste', '.sel-in input', function (e, t) {
        var teks = (e.clipboardData || window.clipboardData).getData('text');
        if (!/[\t\n]/.test(teks.trim())) return;
        e.preventDefault();
        var r0 = +t.getAttribute('data-r'), c0 = +t.getAttribute('data-c'), n = 0;
        teks.replace(/\r/g, '').replace(/\n$/, '').split('\n').forEach(function (baris, i) {
          baris.split('\t').forEach(function (v, j) { var x = sel(r0 + i, c0 + j); if (x) { x.value = v.trim(); tandai(x); n++; } });
        });
        R.toast(n + ' sel ditempel.', 'info');
      });
      ctx.on('change', '#cepat', function () { Router.ke('#/k/' + kid); });
      ctx.on('click', '#batal', function () {
        daftar.forEach(function (x, r) { asal[x.id].forEach(function (v, c) { var i = sel(r, c); i.value = v === '' ? '' : v; i.parentNode.classList.remove('ubah', 'salah'); }); hitungBaris(r); });
        ctx.ubah = {}; hitung();
      });
      ctx.on('click', '#simpan', function () {
        var adaSalah = grid.querySelector('.sel-in.salah input');
        if (adaSalah) { adaSalah.focus(); R.toast('Ada nilai di luar 0–100 (ditandai merah).', 'err'); return; }
        var baris = {}; Object.keys(ctx.ubah).forEach(function (kc) { baris[kc.split(':')[0]] = 1; });
        var items = Object.keys(baris).map(function (id) {
          var r = daftar.findIndex(function (x) { return x.id === id; }), nilai = {};
          m.forEach(function (x, c) { nilai[x.kol] = R.parseNilai(sel(r, c).value); });
          return { id_siswa: id, nilai: nilai };
        });
        items.forEach(function (it) { asal[it.id_siswa] = m.map(function (x) { return it.nilai[x.kol]; }); });
        grid.querySelectorAll('.sel-in.ubah').forEach(function (td) { td.classList.remove('ubah'); });
        ctx.ubah = {}; hitung();
        R.Tulis.kirim('nilai.simpan', { items: items }, function (st) {
          items.forEach(function (it) { var o = st.nilai[it.id_siswa] = st.nilai[it.id_siswa] || {}; Object.keys(it.nilai).forEach(function (c) { if (it.nilai[c] === '') delete o[c]; else o[c] = it.nilai[c]; }); });
        }, { gagal: 'Nilai ' + items.length + ' siswa gagal disimpan' }).then(function () { R.toast('Nilai ' + items.length + ' siswa tersimpan.'); }, function () { });
      });
    }
  });

  /* ================= W-07 PRATINJAU RAPORT ================= */
  Router.daftar('/k/:kelas/raport/:siswa', {
    perluData: 'penuh', topbar: false,
    jaga: function (p, s) { var j = jagaKelas(p, s); if (j) return j; var x = s.siswaById[p.siswa]; return x && x.kelas === p.kelas ? null : '#/k/' + p.kelas; },
    judul: function (p, s) { return 'Pratinjau ' + ((s && s.siswaById[p.siswa]) || {}).nama; },
    render: function (ctx, s) {
      var kid = ctx.p.kelas, sw = s.siswaById[ctx.p.siswa], daftar = siswaKelas(s, kid), i = daftar.indexOf(sw), d = R.dataRaport(s, sw.id);
      var seb = daftar[i - 1], ber = daftar[i + 1];
      ctx.el.innerHTML = '<div class="bilah-alat"><div class="dalam"><a class="btn" href="#/k/' + esc(kid) + '">' + ik('kembali') + '<span class="lbl-hp">Kembali</span></a><h1 style="flex:1">Pratinjau Raport — ' + esc(sw.nama) + '</h1>' +
        '<div class="baris"><div class="segmen"><a class="btn' + (seb ? '' : ' mati') + '" href="' + (seb ? '#/k/' + kid + '/raport/' + seb.id : '#') + '">' + ik('kiri') + '<span class="lbl-hp">Sebelumnya</span></a><a class="btn' + (ber ? '' : ' mati') + '" href="' + (ber ? '#/k/' + kid + '/raport/' + ber.id : '#') + '"><span class="lbl-hp">Berikutnya</span>' + ik('kanan') + '</a></div>' +
        '<a class="btn" href="#/k/' + esc(kid) + '/isi/' + sw.id + '">' + ik('ubah') + '<span class="lbl-hp">Isi Nilai</span></a>' +
        '<button class="btn" data-aksi="pdf">' + ik('pdf') + '<span class="lbl-hp">Simpan PDF</span></button><button class="btn utama" data-aksi="cetak">' + ik('cetak') + 'Cetak</button></div></div></div>' +
        '<div class="kanvas">' + (d.r.lengkap ? '' : '<div class="banner warn">' + ik('awas') + '<span class="dorong">Nilai siswa ini belum lengkap (' + esc(d.r.kosong.join(', ')) + ' kosong).</span><a class="btn kecil" href="#/k/' + esc(kid) + '/isi/' + sw.id + '">Isi sekarang</a></div>') +
        '<div class="skala-wrap"><div class="skala">' + R.lembarHTML(d) + '</div></div><p class="no-hal">Siswa ' + (i + 1) + ' dari ' + daftar.length + ' • Kertas F4 (21,5 × 33 cm)</p></div>';
      var skala = function () { R.skalakanLembar(ctx.el); }; skala();
      window.addEventListener('resize', skala); ctx.nanti(function () { window.removeEventListener('resize', skala); });
      ctx.on('click', '[data-aksi]', function (e, b) {
        var a = b.getAttribute('data-aksi');
        if (a === 'cetak') R.cetak(R.Store.s, [sw.id]);
        if (a === 'pdf') R.pdfSiswa(sw.id, b);
      });
    }
  });

  /* ================= W-08 CETAK SEMUA (pratinjau bertumpuk) ================= */
  Router.daftar('/k/:kelas/cetak', {
    perluData: 'penuh', topbar: false, jaga: jagaKelas,
    judul: function () { return 'Cetak Raport Kelas'; },
    render: function (ctx, s) {
      var kid = ctx.p.kelas, k = s.kelasById[kid], st = R.HST['cetak_' + kid] = R.HST['cetak_' + kid] || { semua: false };
      var semua = siswaKelas(s, kid), belum = semua.filter(function (x) { return !R.ringkas(s, x.id).lengkap; });
      var ids = semua.filter(function (x) { return st.semua || R.ringkas(s, x.id).lengkap; }).map(function (x) { return x.id; });
      ctx.el.innerHTML = '<div class="bilah-alat"><div class="dalam"><a class="btn" href="#/k/' + esc(kid) + '">' + ik('kembali') + '<span class="lbl-hp">Kembali</span></a><h1 style="flex:1">Cetak Raport Kelas ' + esc(R.labelKelas(k)) + ' <span style="color:var(--text2);font-weight:500">• ' + ids.length + ' halaman</span></h1>' +
        '<div class="baris">' + (belum.length ? '<label class="saklar"><span>Sertakan yang belum lengkap (' + belum.length + ')</span><input type="checkbox" id="semua"' + (st.semua ? ' checked' : '') + '><i></i></label>' : '') +
        '<button class="btn" data-aksi="pdfkelas">' + ik('unduh') + '<span class="lbl-hp">Simpan PDF Kelas</span></button><button class="btn utama" data-aksi="cetak"' + (ids.length ? '' : ' disabled') + '>' + ik('cetak') + 'Cetak ' + ids.length + ' Raport</button></div></div></div>' +
        '<div class="kanvas">' + (belum.length && !st.semua ? '<div class="banner info">' + ik('info') + '<span>' + belum.length + ' siswa dengan nilai belum lengkap tidak ikut dicetak: ' + esc(belum.map(function (x) { return x.nama; }).join(', ')) + '.</span></div>' : '') +
        (ids.length ? ids.map(function (id, i) { return '<div><div class="skala-wrap"><div class="skala">' + R.lembarHTML(R.dataRaport(s, id)) + '</div></div><p class="no-hal">Halaman ' + (i + 1) + ' / ' + ids.length + '</p></div>'; }).join('') :
          '<div class="kartu kosong" style="width:100%;max-width:600px"><h3>Belum ada raport yang siap dicetak</h3><p style="margin:0">Lengkapi nilai siswa terlebih dahulu, atau aktifkan "Sertakan yang belum lengkap".</p></div>') + '</div>';
      var skala = function () { R.skalakanLembar(ctx.el); }; skala();
      window.addEventListener('resize', skala); ctx.nanti(function () { window.removeEventListener('resize', skala); });
      ctx.on('change', '#semua', function (e, t) { st.semua = t.checked; Router.tampilkan(true); });
      ctx.on('click', '[data-aksi]', function (e, b) {
        var a = b.getAttribute('data-aksi');
        if (a === 'cetak') R.cetak(R.Store.s, ids);
        if (a === 'pdfkelas') R.modalPdfKelas(kid);
      });
    }
  });

  /* ================= MODAL: TAMBAH / UBAH SISWA (W-06) ================= */
  R.modalSiswa = function (kid, id) {
    var s = R.Store.s, lama = id ? s.siswaById[id] : null;
    var m = R.Modal.buka('<form id="fs" novalidate><div class="modal-kepala"><h3>' + (lama ? 'Ubah Data Siswa' : 'Tambah Siswa') + '</h3><button type="button" class="ikon-btn" data-tutup aria-label="Tutup">' + ik('tutup') + '</button></div>' +
      '<div class="modal-badan"><label class="fld"><span>NISN</span><input class="inp" name="nisn" inputmode="numeric" maxlength="20" placeholder="Masukkan 10 digit NISN" value="' + esc(lama ? lama.nisn : '') + '"><small class="pesan-salah" data-err="nisn" hidden></small></label>' +
      '<label class="fld"><span>NIS <small style="font-weight:400">(opsional)</small></span><input class="inp" name="nis" maxlength="30" placeholder="Masukkan NIS sekolah" value="' + esc(lama ? lama.nis : '') + '"></label>' +
      '<label class="fld"><span>Nama Siswa</span><input class="inp" name="nama" maxlength="100" autocomplete="off" placeholder="Masukkan nama lengkap siswa" style="text-transform:uppercase" value="' + esc(lama ? lama.nama : '') + '"><small class="pesan-salah" data-err="nama" hidden></small></label></div>' +
      '<div class="modal-kaki"><button type="button" class="btn" data-tutup>Batal</button><button class="btn utama" type="submit">Simpan</button></div></form>');
    m.querySelector('#fs').addEventListener('submit', function (e) {
      e.preventDefault();
      var f = e.target, nisn = R.normNisn(f.nisn.value), nama = f.nama.value.replace(/\s+/g, ' ').trim().toUpperCase(), nis = f.nis.value.trim();
      var err = { nisn: '', nama: '' }, st = R.Store.s;
      if (!nisn) err.nisn = 'NISN wajib diisi (angka).';
      else if (nisn.length < 5 || nisn.length > 20) err.nisn = 'NISN harus 5–20 digit angka.';
      else { var ganda = st.siswa.filter(function (x) { return x.nisn === nisn && x.id !== id; })[0]; if (ganda) err.nisn = 'NISN sudah dipakai ' + ganda.nama + ' (kelas ' + R.labelKelas(st.kelasById[ganda.kelas]) + ').'; }
      if (nama.length < 2) err.nama = 'Nama siswa wajib diisi.';
      ['nisn', 'nama'].forEach(function (k) { var el = f.querySelector('[data-err="' + k + '"]'); el.hidden = !err[k]; el.textContent = err[k]; f[k].classList.toggle('salah', !!err[k]); });
      if (err.nisn || err.nama) return;
      var sid = id || R.uid('S');
      R.Modal.tutup();
      R.Tulis.kirim('siswa.simpan', { id: sid, id_kelas: kid, nisn: nisn, nis: nis, nama: nama }, function (x) {
        var a = x.siswa.filter(function (y) { return y.id === sid; })[0];
        if (a) { a.nisn = nisn; a.nis = nis; a.nama = nama; } else x.siswa.push({ id: sid, nisn: nisn, nis: nis, nama: nama, kelas: kid });
      }, { diam: true, gagal: 'Data ' + nama + ' gagal disimpan', ulang: false }).then(function () { R.toast((id ? 'Data ' : 'Siswa ') + nama + (id ? ' diperbarui.' : ' ditambahkan.')); }, function () { });
    });
  };
  R.hapusSiswa = function (id) {
    var x = R.Store.s.siswaById[id]; if (!x) return;
    R.Modal.konfirmasi({ judul: 'Konfirmasi Hapus', pesan: 'Hapus siswa <b style="color:var(--text)">' + esc(x.nama) + '</b> beserta nilainya?', ya: 'Ya, Hapus', bahaya: true }).then(function (ya) {
      if (!ya) return;
      R.Tulis.kirim('siswa.hapus', { id: id }, function (st) { st.siswa = st.siswa.filter(function (y) { return y.id !== id; }); }, { diam: true, gagal: 'Gagal menghapus ' + x.nama, ulang: false })
        .then(function () { R.toast(x.nama + ' dihapus.'); }, function () { });
    });
  };

  /* ================= PDF per siswa: unduh langsung + arsip ke Drive di latar ================= */
  R.pdfSiswa = function (id, tombol) {
    var s = R.Store.s, d = R.dataRaport(s, id), nama = R.namaBerkas.siswa(d);
    if (tombol) tombol.disabled = true;
    R.Muat.mulai();
    R.Pdf.buat([d]).then(function (h) {
      R.Muat.selesai(); if (tombol) tombol.disabled = false;
      R.unduhBlob(h.blob, nama);
      R.toast('PDF diunduh. Menyimpan salinan ke Google Drive…', 'info');
      var kirim = function () {
        return R.API.panggil('pdf.simpan', { berkas: [{ jenis: 'siswa', id_kelas: d.kelas.id, id_siswa: id, nama_file: nama, data: h.base64 }], oleh: R.Sesi.nama() }, { diam: true })
          .then(function () { R.toast('Arsip PDF ' + d.siswa.nama + ' tersimpan di Drive.'); }, function (er) { R.toast('PDF belum tersimpan di Drive: ' + er.message, 'err', { label: 'Coba lagi', fn: kirim }); });
      };
      kirim();
    }, function (er) { R.Muat.selesai(); if (tombol) tombol.disabled = false; R.toast('Gagal membuat PDF: ' + er.message, 'err'); });
  };

  /* ================= MODAL SIMPAN PDF KELAS (W-08: A → B → C) ================= */
  R.modalPdfKelas = function (kid) {
    var s = R.Store.s, k = s.kelasById[kid], semua = siswaKelas(s, kid), belum = semua.filter(function (x) { return !R.ringkas(s, x.id).lengkap; });
    if (!semua.length) { R.toast('Belum ada siswa di kelas ini.', 'warn'); return; }
    var m = R.Modal.buka('<div class="modal-kepala"><h3>Simpan PDF Kelas ' + esc(R.labelKelas(k)) + '</h3><button class="ikon-btn" data-tutup aria-label="Tutup">' + ik('tutup') + '</button></div><div id="pdf-isi"></div>', { kelas: 'lebar' });
    var isi = m.querySelector('#pdf-isi'), hasilKelas = null;
    isi.innerHTML = '<div class="modal-badan"><p style="margin:0;font-size:15px">' + semua.length + ' siswa akan diproses.' + (belum.length ? ' <b style="color:var(--warn)">' + belum.length + ' siswa nilainya belum lengkap.</b>' : '') + '</p>' +
      (belum.length ? '<div class="kotak-warn"><div class="baris" style="gap:8px">' + ik('awas') + '<b>Nilai belum lengkap</b></div><details><summary style="cursor:pointer">Lihat ' + belum.length + ' siswa</summary><ul>' +
        belum.map(function (x) { return '<li>' + esc(x.nama) + ' — ' + esc(R.ringkas(s, x.id).kosong.join(', ')) + ' kosong</li>'; }).join('') + '</ul></details></div>' +
        '<label class="pilih-kartu"><input type="radio" name="opsi" value="lewati" checked><div><b>Lewati yang belum lengkap</b><span>Hanya ' + (semua.length - belum.length) + ' siswa dengan nilai lengkap yang diproses.</span></div></label>' +
        '<label class="pilih-kartu"><input type="radio" name="opsi" value="semua"><div><b>Tetap cetak semua</b><span>Seluruh ' + semua.length + ' siswa diproses; nilai kosong tampil tanda strip (-).</span></div></label>' : '') +
      '<label class="cek"><input type="checkbox" id="persiswa"> Buat juga PDF per siswa (satu berkas per siswa)</label>' +
      '<p style="margin:0;color:var(--text2);font-size:13px">PDF dibuat di perangkat ini, diunduh, lalu salinannya disimpan ke folder Arsip PDF di Google Drive sekolah.</p></div>' +
      '<div class="modal-kaki"><button class="btn" data-tutup>Batal</button><button class="btn utama" id="mulai">Mulai Proses</button></div>';
    isi.querySelector('#mulai').addEventListener('click', function () {
      var opsi = (isi.querySelector('[name="opsi"]:checked') || {}).value || 'semua', perSiswa = isi.querySelector('#persiswa').checked;
      var daftar = semua.filter(function (x) { return opsi === 'semua' || R.ringkas(s, x.id).lengkap; });
      if (!daftar.length) { R.toast('Tidak ada siswa dengan nilai lengkap.', 'warn'); return; }
      proses(daftar, perSiswa);
    });
    function langkahB(teks, pct) {
      isi.innerHTML = '<div class="modal-badan"><div class="baris isi-antara"><b id="pb-t">' + esc(teks) + '</b><span class="angka" id="pb-p" style="color:var(--primary);font-weight:600">' + Math.round(pct) + '%</span></div>' +
        '<div class="progres"><i id="pb-i" style="width:' + pct + '%"></i></div><p style="margin:0;color:var(--text2)" class="baris">' + ik('info') + 'Jangan tutup halaman ini.</p></div>';
    }
    function setB(teks, pct) { var t = isi.querySelector('#pb-t'); if (!t) return langkahB(teks, pct); t.textContent = teks; isi.querySelector('#pb-p').textContent = Math.round(pct) + '%'; isi.querySelector('#pb-i').style.width = pct + '%'; }
    function proses(daftar, perSiswa) {
      R.Modal.terkunci = true;
      var n = daftar.length, data = daftar.map(function (x) { return R.dataRaport(R.Store.s, x.id); }), nama = R.namaBerkas.kelas(R.Store.s, k), bobot = perSiswa ? 45 : 85, galat = [];
      langkahB('Menyiapkan…', 2);
      R.Pdf.buat(data, function (i) { setB('Memproses ' + i + ' dari ' + n + '…', 2 + i / n * bobot); }).then(function (h) {
        hasilKelas = h;
        setB('Menyimpan ke Google Drive…', 2 + bobot + 3);
        return R.API.panggil('pdf.simpan', { berkas: [{ jenis: 'kelas', id_kelas: kid, nama_file: nama, data: h.base64 }], oleh: R.Sesi.nama() }, { diam: true, batasMs: 120000 })
          .then(function (r) { hasilKelas.folder = r.folder; }, function (er) { galat.push('PDF kelas: ' + er.message); });
      }).then(function () {
        if (!perSiswa) return;
        var i = 0, paket = [];
        return (function lanjut() {
          if (i >= n) return Promise.resolve();
          var bag = data.slice(i, i + 5); i += bag.length;
          return Promise.all(bag.map(function (d) { return R.Pdf.buat([d]).then(function (h) { return { jenis: 'siswa', id_kelas: kid, id_siswa: d.siswa.id, nama_file: R.namaBerkas.siswa(d), data: h.base64 }; }); }))
            .then(function (b) { setB('PDF per siswa ' + i + ' dari ' + n + '…', 50 + i / n * 45); return R.API.panggil('pdf.simpan', { berkas: b, oleh: R.Sesi.nama() }, { diam: true, batasMs: 120000 }).catch(function (er) { galat.push('PDF siswa ' + (i - bag.length + 1) + '–' + i + ': ' + er.message); }); })
            .then(lanjut);
        })();
      }).then(function () { langkahC(nama, galat, daftar.length, perSiswa); }, function (er) {
        R.Modal.terkunci = false;
        isi.innerHTML = '<div class="modal-badan"><div class="banner err">' + ik('galat') + '<span>Gagal membuat PDF: ' + esc(er.message) + '</span></div></div><div class="modal-kaki"><button class="btn" data-tutup>Tutup</button></div>';
      });
    }
    function langkahC(nama, galat, n, perSiswa) {
      R.Modal.terkunci = false;
      var kb = Math.max(1, Math.round(hasilKelas.blob.size / 1024));
      isi.innerHTML = '<div class="modal-badan"><div class="baris" style="gap:14px;flex-wrap:nowrap"><div class="bulat-ok" style="width:48px;height:48px;flex:none">' + ik('centangBulat') + '</div><div><b style="font-size:17px">' + (galat.length ? 'PDF selesai dibuat' : 'PDF berhasil disimpan ke Google Drive') + '</b>' +
        '<p style="margin:2px 0 0;color:var(--text2)">' + (perSiswa ? 'Termasuk ' + n + ' PDF per siswa di folder kelas.' : 'Siap dibuka atau diunduh.') + '</p></div></div>' +
        (galat.length ? '<div class="banner warn">' + ik('awas') + '<span>Sebagian belum tersimpan ke Drive: ' + esc(galat.join(' • ')) + '. PDF tetap bisa diunduh dari sini.</span></div>' : '') +
        '<div class="berkas-baris"><div class="nmf"><span class="ik-pdf">' + ik('pdf') + '</span><div><b>' + esc(nama) + '</b><small>' + n + ' halaman • ' + (kb > 1024 ? (kb / 1024).toFixed(1) + ' MB' : kb + ' KB') + '</small></div></div>' +
        '<div class="baris"><button class="btn" id="buka">Buka PDF</button><button class="btn utama" id="unduh">' + ik('unduh') + 'Unduh</button></div></div>' +
        (hasilKelas.folder ? '<a class="tautan" style="padding:0" href="' + esc(hasilKelas.folder) + '" target="_blank" rel="noopener">' + ik('folder') + 'Buka folder di Google Drive (khusus akun pemilik)</a>' : '') + '</div>' +
        '<div class="modal-kaki"><button class="btn" data-tutup>Selesai</button></div>';
      var url = URL.createObjectURL(hasilKelas.blob);
      isi.querySelector('#buka').onclick = function () { window.open(url, '_blank'); };
      isi.querySelector('#unduh').onclick = function () { R.unduhBlob(hasilKelas.blob, nama); };
    }
  };

  /* ================= UNDUH TEMPLATE IMPOR (berisi siswa yang sudah ada) ================= */
  R.unduhTemplate = function (kid, tombol) {
    if (tombol) tombol.disabled = true;
    R.muatSkrip('./js/vendor/xlsx.min.js').then(function () {
      var s = R.Store.s, k = s.kelasById[kid], X = window.XLSX;
      var aoa = [['NISN', 'NAMA'].concat(s.mapel.map(function (m) { return m.nama; }))];
      siswaKelas(s, kid).forEach(function (x) { aoa.push([x.nisn, x.nama].concat(R.ringkas(s, x.id).vals)); });
      if (aoa.length === 1) aoa.push(['0112374122', 'CONTOH NAMA SISWA (hapus baris ini)'].concat(s.mapel.map(function () { return ''; })));
      var ws = X.utils.aoa_to_sheet(aoa);
      for (var r = 1; r < aoa.length; r++) { var c = ws[X.utils.encode_cell({ r: r, c: 0 })]; if (c) { c.t = 's'; c.z = '@'; } }
      ws['!cols'] = [{ wch: 14 }, { wch: 36 }].concat(s.mapel.map(function () { return { wch: 16 }; }));
      var wb = X.utils.book_new(); X.utils.book_append_sheet(wb, ws, ('Kelas ' + R.labelKelas(k)).slice(0, 31));
      X.writeFile(wb, 'Template_Impor_Raport_' + k.id + '.xlsx');
      if (tombol) tombol.disabled = false;
    }, function (er) { if (tombol) tombol.disabled = false; R.toast(er.message, 'err'); });
  };
})();
