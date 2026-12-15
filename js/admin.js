/* admin.js — Halaman admin (#/admin): masuk PIN, ringkasan kelas, pengaturan sekolah, kelas, mata pelajaran,
   riwayat perubahan, arsip PDF, keamanan. Token sesi admin hanya di sessionStorage (hilang saat tab ditutup). */
(function () {
  'use strict';
  var R = window.R, esc = R.esc, ik = R.ik, Router = R.Router;
  var KUNCI = 'raport_admin';
  var Adm = R.Admin = {
    token: function () { try { return sessionStorage.getItem(KUNCI) || ''; } catch (e) { return ''; } },
    simpan: function (t) { try { if (t) sessionStorage.setItem(KUNCI, t); else sessionStorage.removeItem(KUNCI); } catch (e) { } }
  };
  var TAB = [['ringkas', 'Ringkasan'], ['peng', 'Pengaturan Sekolah'], ['kelas', 'Kelas'], ['mapel', 'Mata Pelajaran'], ['log', 'Riwayat'], ['arsip', 'Arsip PDF'], ['aman', 'Keamanan']];
  var GRUP = [
    ['Kop raport', [['NAMA_YAYASAN', 'Nama yayasan (baris 1)'], ['KOP_SEKOLAH', 'Nama sekolah besar di kop'], ['ALAMAT_YAYASAN', 'Alamat singkat (baris 3)'], ['NDS', 'NDS'], ['NPSN', 'NPSN'], ['STATUS_AKREDITASI', 'Status akreditasi'], ['ALAMAT_LENGKAP', 'Alamat lengkap (baris miring)']]],
    ['Identitas raport', [['NAMA_SEKOLAH_LENGKAP', 'Nama sekolah di judul'], ['ALAMAT_JUDUL', 'Alamat di judul'], ['NAMA_SEKOLAH', 'NAMA SEKOLAH (identitas)'], ['ALAMAT_SEKOLAH', 'ALAMAT (identitas)'], ['KEPALA_SEKOLAH', 'Nama kepala sekolah (tanda tangan)']]],
    ['Periode & tanggal', [['SEMESTER_AKTIF', 'Semester aktif'], ['TAHUN_PELAJARAN', 'Tahun pelajaran'], ['TEMPAT_RAPORT', 'Diberikan di'], ['TANGGAL_RAPORT', 'Pada tanggal']]]
  ];

  function kirim(ctx, action, payload, pesan) {
    var token = Adm.token();
    return R.API.panggil(action, Object.assign({ token: token }, payload), { lengkap: true, sesudah: [['admin.data', { token: token }], ['app.boot', {}]] }).then(function (res) {
      var a = res.sesudah && res.sesudah[0], b = res.sesudah && res.sesudah[1];
      if (a && a.ok) ctx.data = a.data;
      if (b && b.ok) { R.Data.simpan(b.data); R.Store.terapkan(b.data); }
      if (pesan) R.toast(pesan);
      gambar(ctx);
      return res.data;
    }, function (er) { tanganiGalat(ctx, er); throw er; });
  }
  function tanganiGalat(ctx, er) {
    if (er.code === 'AUTH_REQUIRED') { Adm.simpan(''); ctx.data = null; ctx.pesanMasuk = er.message; gambar(ctx); }
    else R.toast(er.message, 'err');
  }
  function muat(ctx, diam) {
    if (!diam) ctx.el.innerHTML = '<div class="hal">' + '<div class="sk" style="height:56px"></div><div class="sk" style="height:44px;margin-top:16px"></div><div class="sk" style="height:320px;margin-top:16px"></div></div>';
    return R.API.panggil('admin.data', { token: Adm.token() }, { diam: diam }).then(function (d) { if (ctx.basi()) return; ctx.data = d; gambar(ctx); }, function (er) { if (!ctx.basi()) tanganiGalat(ctx, er); });
  }

  /* ---------------- layar masuk ---------------- */
  function layarMasuk(ctx) {
    ctx.el.innerHTML = '<div class="pk-wrap"><form class="pk kartu" id="fa" novalidate>' +
      '<div class="pk-kepala"><img src="./img/logo.png" alt=""><div><h1>Masuk Admin</h1><p>Raport Agama SMP An-Nur</p></div></div>' +
      '<label class="fld"><span>PIN admin</span><input class="inp" id="pin" type="password" inputmode="numeric" autocomplete="current-password" maxlength="12" placeholder="6–12 angka" style="font-size:20px;letter-spacing:.3em">' +
      '<small>PIN tampil sekali di Log eksekusi saat setupAppEnvironment dijalankan. Lupa PIN? Jalankan fungsi <b>resetPinAdmin</b> di Apps Script.</small>' +
      '<small class="pesan-salah" id="err" ' + (ctx.pesanMasuk ? '' : 'hidden') + '>' + ik('galat') + '<span>' + esc(ctx.pesanMasuk || '') + '</span></small></label>' +
      '<div class="pk-tombol"><button class="btn utama penuh" type="submit" style="min-height:52px">' + ik('kunci') + 'Masuk</button></div>' +
      '<div class="pk-kaki"><a href="#/">← Kembali ke pilih kelas</a></div></form></div>';
    var inp = ctx.el.querySelector('#pin'); setTimeout(function () { inp.focus(); }, 30);
    ctx.on('submit', '#fa', function (e) {
      e.preventDefault();
      var pin = inp.value.replace(/\D/g, ''), err = ctx.el.querySelector('#err'), b = ctx.el.querySelector('#fa button');
      if (pin.length < 6) { err.hidden = false; err.lastChild.textContent = 'PIN minimal 6 angka.'; return; }
      b.disabled = true; b.textContent = 'Memeriksa…';
      R.API.panggil('admin.masuk', { pin: pin }).then(function (h) {
        Adm.simpan(h.token); ctx.pesanMasuk = ''; muat(ctx);
      }, function (er) { b.disabled = false; b.innerHTML = ik('kunci') + 'Masuk'; err.hidden = false; err.lastChild.textContent = er.message; inp.value = ''; inp.focus(); });
    });
  }

  /* ---------------- kerangka admin ---------------- */
  function gambar(ctx) {
    ctx._lepas();
    if (!Adm.token() || !ctx.data) { if (!Adm.token()) return layarMasuk(ctx); return muat(ctx); }
    var d = ctx.data, tab = (R.HST.admin = R.HST.admin || { tab: 'ringkas' }).tab;
    ctx.el.innerHTML = '<div class="bilah-alat"><div class="dalam"><div class="baris" style="flex:1;min-width:0;gap:12px"><img src="./img/logo.png" alt="" width="36" height="36" style="border-radius:8px;border:1px solid var(--border)"><h1>Admin Raport Agama</h1><span class="pil kelas">' + esc(R.judulKata(d.semester)) + ' ' + esc(d.tahun) + '</span></div>' +
      '<div class="baris"><a class="btn" href="#/">' + ik('swap') + '<span class="lbl-hp">Ke Aplikasi</span></a><button class="btn" data-a="keluar">' + ik('keluar') + '<span class="lbl-hp">Keluar</span></button></div></div>' +
      '<nav class="tab-admin" role="tablist">' + TAB.map(function (t) { return '<button role="tab" aria-selected="' + (t[0] === tab) + '" data-tab="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</nav></div>' +
      '<div class="hal sedang" id="adm">' + ({ ringkas: tRingkas, peng: tPeng, kelas: tKelas, mapel: tMapel, log: tLog, arsip: tArsip, aman: tAman })[tab](d) + '</div>';
    ctx.on('click', '[data-tab]', function (e, b) { R.HST.admin.tab = b.getAttribute('data-tab'); gambar(ctx); window.scrollTo(0, 0); });
    ctx.on('click', '[data-a="keluar"]', function () { Adm.simpan(''); ctx.data = null; R.toast('Keluar dari admin.', 'info'); gambar(ctx); });
    ctx.on('click', '[data-a="segarkan"]', function () { muat(ctx, true).then(function () { R.toast('Data diperbarui.', 'info'); }); });
    ({ ringkas: iRingkas, peng: iPeng, kelas: iKelas, mapel: iBaris, log: iLog, arsip: function () { }, aman: iAman })[tab](ctx);
  }

  /* ---------------- tab: ringkasan ---------------- */
  function tRingkas(d) {
    var aktif = d.kelas.filter(function (k) { return k.aktif; }), tot = 0, lk = 0;
    aktif.forEach(function (k) { var r = d.ringkasan[k.id] || {}; tot += r.siswa || 0; lk += r.lengkap || 0; });
    return '<div class="kepala-hal"><div><h2 class="judul">Ringkasan</h2><p class="sub">Kemajuan pengisian nilai semester ' + esc(R.judulKata(d.semester)) + ' ' + esc(d.tahun) + '.</p></div><button class="btn" data-a="segarkan">' + ik('muat') + 'Segarkan</button></div>' +
      '<section class="stat"><div class="kartu stat-k"><div><p>Kelas aktif</p><b>' + aktif.length + '</b></div><span class="lbl-ik">' + ik('buku') + '</span></div>' +
      '<div class="kartu stat-k ok"><div><p>Siswa · nilai lengkap</p><b>' + lk + ' / ' + tot + '</b></div><span class="lbl-ik">' + ik('centangBulat') + '</span></div>' +
      '<div class="kartu stat-k warn"><div><p>Belum lengkap</p><b>' + (tot - lk) + '</b></div><span class="lbl-ik">' + ik('tunggu') + '</span></div></section>' +
      '<div class="kartu tabel-wrap"><table class="tbl"><thead><tr><th>Kelas</th><th>Wali kelas</th><th class="c">Siswa</th><th style="min-width:180px">Nilai lengkap</th><th class="r">Aksi</th></tr></thead><tbody>' +
      (aktif.length ? aktif.map(function (k) {
        var r = d.ringkasan[k.id] || { siswa: 0, lengkap: 0 }, pct = r.siswa ? Math.round(r.lengkap / r.siswa * 100) : 0;
        return '<tr><td class="tebal">' + esc(k.tingkat + ' ' + k.rombel) + '</td><td>' + (k.nama_wali_kelas ? esc(k.nama_wali_kelas) : '<span class="mut">Belum diisi</span>') + '</td><td class="c">' + r.siswa + '</td>' +
          '<td><div class="baris" style="flex-wrap:nowrap"><div class="progres" style="flex:1"><i style="width:' + pct + '%"></i></div><span class="angka" style="min-width:64px">' + r.lengkap + '/' + r.siswa + '</span></div></td>' +
          '<td class="r"><button class="btn kecil" data-buka="' + esc(k.id) + '">Buka kelas ' + ik('panah') + '</button></td></tr>';
      }).join('') : '<tr><td colspan="5" class="c mut" style="height:70px">Belum ada kelas aktif. Tambahkan di tab Kelas.</td></tr>') + '</tbody></table></div>' +
      '<div class="baris" style="margin-top:18px">' + (d.spreadsheet ? '<a class="btn" href="' + esc(d.spreadsheet) + '" target="_blank" rel="noopener">' + ik('papan') + 'Buka spreadsheet database</a>' : '') +
      (d.arsip ? '<a class="btn" href="' + esc(d.arsip) + '" target="_blank" rel="noopener">' + ik('folder') + 'Buka folder Arsip PDF</a>' : '') + '</div>' +
      '<p class="catatan">"Buka kelas" membuka kelas itu seperti wali kelas (isi nilai, impor, cetak). Tautan spreadsheet & folder hanya bisa dibuka akun Google pemilik.</p>';
  }
  function iRingkas(ctx) {
    ctx.on('click', '[data-buka]', function (e, b) {
      var id = b.getAttribute('data-buka'), k = ctx.data.kelas.filter(function (x) { return x.id === id; })[0];
      R.Sesi.simpan(id, (k && k.nama_wali_kelas) || 'Admin');
      Router.ke('#/k/' + encodeURIComponent(id));
    });
  }

  /* ---------------- tab: pengaturan ---------------- */
  function tPeng(d) {
    var v = {}; d.pengaturan.forEach(function (p) { v[p.kunci] = p.nilai; });
    return '<div class="kepala-hal"><div><h2 class="judul">Pengaturan Sekolah</h2><p class="sub">Isian ini tercetak di setiap raport.</p></div></div><form id="fp" class="grid-peng" novalidate>' +
      GRUP.map(function (g) {
        return '<section class="kartu" style="padding:20px"><h3 class="judul-2" style="font-size:17px;margin-bottom:14px">' + g[0] + '</h3><div class="grid-2">' + g[1].map(function (f) {
          var k = f[0], val = v[k] == null ? '' : v[k];
          var inp = k === 'SEMESTER_AKTIF' ? '<select class="sel" name="' + k + '"><option' + (val === 'GANJIL' ? ' selected' : '') + '>GANJIL</option><option' + (val === 'GENAP' ? ' selected' : '') + '>GENAP</option></select>'
            : '<input class="inp" name="' + k + '" value="' + esc(val) + '"' + (k === 'TAHUN_PELAJARAN' ? ' placeholder="2025/2026" inputmode="numeric"' : '') + '>';
          return '<label class="fld' + (k === 'ALAMAT_LENGKAP' || k === 'NAMA_SEKOLAH_LENGKAP' || k === 'ALAMAT_JUDUL' ? ' lebar' : '') + '"><span>' + esc(f[1]) + '</span>' + inp + '</label>';
        }).join('') + '</div></section>';
      }).join('') +
      '<div class="banner info">' + ik('info') + '<span>Mengganti <b>semester</b> atau <b>tahun pelajaran</b> memindahkan semua kelas ke periode baru: nilai periode baru mulai kosong, nilai lama tetap tersimpan. Tahun pelajaran baru juga memulai daftar siswa yang kosong.</span></div>' +
      '</form><div class="kaki-lengket" style="margin-top:18px"><div class="dalam"><span id="pp-hit" style="color:var(--text2)">Tidak ada perubahan</span><button class="btn utama" id="pp-simpan" disabled>' + ik('centang') + 'Simpan Pengaturan</button></div></div>';
  }
  function iPeng(ctx) {
    var f = ctx.el.querySelector('#fp'), awal = {};
    ctx.data.pengaturan.forEach(function (p) { awal[p.kunci] = p.nilai; });
    function ubah() {
      var o = {}; Array.prototype.forEach.call(f.elements, function (x) { if (x.name && x.value.trim() !== String(awal[x.name] == null ? '' : awal[x.name])) o[x.name] = x.value.trim(); });
      return o;
    }
    ctx.on('input', '#fp', function () { var n = Object.keys(ubah()).length; ctx.el.querySelector('#pp-hit').textContent = n ? n + ' isian diubah' : 'Tidak ada perubahan'; ctx.el.querySelector('#pp-simpan').disabled = !n; });
    ctx.on('change', '#fp select', function () { f.dispatchEvent(new Event('input', { bubbles: true })); });
    ctx.on('click', '#pp-simpan', function (e, b) {
      var o = ubah(), periode = 'SEMESTER_AKTIF' in o || 'TAHUN_PELAJARAN' in o;
      var jalan = function () {
        b.disabled = true; b.textContent = 'Menyimpan…';
        kirim(ctx, 'admin.pengaturan', { nilai: o }, 'Pengaturan tersimpan.').catch(function () { b.disabled = false; b.innerHTML = ik('centang') + 'Simpan Pengaturan'; });
      };
      if (!periode) return jalan();
      R.Modal.konfirmasi({ judul: 'Pindah periode?', pesan: 'Semua kelas akan beralih ke <b>' + esc(o.SEMESTER_AKTIF || awal.SEMESTER_AKTIF) + ' ' + esc(o.TAHUN_PELAJARAN || awal.TAHUN_PELAJARAN) + '</b>. Nilai periode lama tetap tersimpan dan bisa dicetak lagi dengan mengembalikan pengaturan ini.', ya: 'Ya, pindah periode' }).then(function (ya) { if (ya) jalan(); });
    });
  }

  /* ---------------- tab: kelas & mapel (baris yang bisa diedit) ---------------- */
  function cekbox(on) { return '<label class="cek" style="min-height:36px;justify-content:center"><input type="checkbox" data-f="aktif"' + (on ? ' checked' : '') + '><span class="sr">Aktif</span></label>'; }
  function tKelas(d) {
    var baris = d.kelas.concat(R.HST.admin.kelasBaru ? [{ id: '', tingkat: '', rombel: '', nama_tingkat: '', nama_wali_kelas: '', urutan: d.kelas.length + 1, aktif: true, baru: true }] : []);
    return '<div class="kepala-hal"><div><h2 class="judul">Kelas</h2><p class="sub">Kelas nonaktif tidak tampil di aplikasi (data siswanya tetap ada).</p></div><button class="btn utama" data-a="tambah"' + (R.HST.admin.kelasBaru ? ' disabled' : '') + '>' + ik('tambah') + 'Tambah Kelas</button></div>' +
      '<div class="kartu tabel-wrap"><table class="tbl tbl-edit" data-jenis="kelas"><thead><tr><th>Kode</th><th>Tingkat</th><th>Rombel</th><th>Tingkat (huruf)</th><th>Wali kelas</th><th>Urutan</th><th class="c">Aktif</th><th></th></tr></thead><tbody>' +
      baris.map(function (k) {
        return '<tr data-id="' + esc(k.id) + '"' + (k.baru ? ' data-baru="1"' : '') + '><td><input class="inp" data-f="id" value="' + esc(k.id) + '" placeholder="IXD" maxlength="12" style="width:90px;font-weight:700;text-transform:uppercase" aria-label="Kode kelas"></td>' +
          '<td><input class="inp" data-f="tingkat" value="' + esc(k.tingkat) + '" placeholder="IX" style="width:70px"></td><td><input class="inp" data-f="rombel" value="' + esc(k.rombel) + '" placeholder="A" style="width:60px"></td>' +
          '<td><input class="inp" data-f="nama_tingkat" value="' + esc(k.nama_tingkat) + '" placeholder="SEMBILAN" style="width:130px"></td><td><input class="inp" data-f="nama_wali_kelas" value="' + esc(k.nama_wali_kelas) + '" placeholder="Nama & gelar" style="min-width:220px"></td>' +
          '<td><input class="inp" data-f="urutan" value="' + esc(k.urutan) + '" inputmode="numeric" style="width:64px"></td><td class="c">' + cekbox(k.aktif) + '</td>' +
          '<td class="r" style="white-space:nowrap"><button class="btn kecil utama" data-simpan' + (k.baru ? '' : ' disabled') + '>Simpan</button>' + (k.baru ? '<button class="btn kecil hantu" data-a="batal">Batal</button>' : '<button class="btn kecil merah ik-saja" data-hapus title="Hapus kelas" aria-label="Hapus kelas ' + esc(k.tingkat + ' ' + k.rombel) + '">' + ik('hapus') + '</button>') + '</td></tr>';
      }).join('') + '</tbody></table></div><p class="catatan">Ubah isian lalu klik Simpan pada baris itu. Mengganti kode kelas ikut memindahkan seluruh data siswanya. Kelas yang dihapus hilang dari aplikasi; datanya tetap tersimpan di spreadsheet (kolom aktif = DIHAPUS) sehingga bisa dipulihkan. Nama wali kelas juga diperbarui otomatis saat wali kelas masuk ke aplikasi.</p>';
  }
  function tMapel(d) {
    var baris = d.mapel.concat(R.HST.admin.mapelBaru ? [{ id: '', urutan: '', nama_mapel: '', singkatan: '', alias: '', kkm: 75, aktif: true, baru: true }] : []);
    return '<div class="kepala-hal"><div><h2 class="judul">Mata Pelajaran</h2><p class="sub">Maksimal 8 mapel. KKM tercetak di raport; nilai di bawah KKM ditandai merah di aplikasi.</p></div><button class="btn utama" data-a="tambah"' + (R.HST.admin.mapelBaru || d.mapel.length >= 8 ? ' disabled' : '') + '>' + ik('tambah') + 'Tambah Mapel</button></div>' +
      '<div class="kartu tabel-wrap"><table class="tbl tbl-edit" data-jenis="mapel"><thead><tr><th>Kode</th><th>No.</th><th>Nama di raport</th><th>Nama singkat (aplikasi)</th><th>Alias kolom Excel</th><th>KKM</th><th class="c">Aktif</th><th></th></tr></thead><tbody>' +
      baris.map(function (m) {
        return '<tr data-id="' + esc(m.id) + '"' + (m.baru ? ' data-baru="1"' : '') + '><td>' + (m.baru ? '<input class="inp" data-f="id" placeholder="BA" maxlength="10" style="width:70px">' : '<b>' + esc(m.id) + '</b>') + '</td><td class="mut">' + (m.urutan || 'baru') + '</td>' +
          '<td><input class="inp" data-f="nama_mapel" value="' + esc(m.nama_mapel) + '" placeholder="BAHASA ARAB" style="min-width:210px"></td><td><input class="inp" data-f="singkatan" value="' + esc(m.singkatan) + '" placeholder="Bahasa Arab" style="width:150px"></td>' +
          '<td><input class="inp" data-f="alias" value="' + esc(m.alias) + '" placeholder="ARAB;BA" style="width:170px"></td><td><input class="inp" data-f="kkm" value="' + esc(m.kkm) + '" inputmode="numeric" style="width:64px"></td><td class="c">' + cekbox(m.aktif) + '</td>' +
          '<td class="r"><button class="btn kecil utama" data-simpan' + (m.baru ? '' : ' disabled') + '>Simpan</button>' + (m.baru ? '<button class="btn kecil hantu" data-a="batal">Batal</button>' : '') + '</td></tr>';
      }).join('') + '</tbody></table></div><p class="catatan">Urutan (No.) menentukan kolom penyimpanan nilai sehingga tidak bisa diubah. Mapel yang tidak dipakai cukup dinonaktifkan; nilainya tidak terhapus.</p>';
  }
  function iBaris(ctx) {
    var t = ctx.el.querySelector('.tbl-edit'), jenis = t.getAttribute('data-jenis'), kunciBaru = jenis === 'kelas' ? 'kelasBaru' : 'mapelBaru';
    ctx.on('input', '.tbl-edit', function (e) { var tr = e.target.closest('tr'); if (tr) tr.querySelector('[data-simpan]').disabled = false; });
    ctx.on('change', '.tbl-edit input[type=checkbox]', function (e, c) { c.closest('tr').querySelector('[data-simpan]').disabled = false; });
    ctx.on('click', '[data-a="tambah"]', function () { R.HST.admin[kunciBaru] = true; gambar(ctx); var x = ctx.el.querySelector('tr[data-baru] input'); if (x) x.focus(); });
    ctx.on('click', '[data-a="batal"]', function () { R.HST.admin[kunciBaru] = false; gambar(ctx); });
    ctx.on('click', '[data-simpan]', function (e, b) {
      var tr = b.closest('tr'), o = {}, baru = tr.hasAttribute('data-baru');
      tr.querySelectorAll('[data-f]').forEach(function (x) { o[x.getAttribute('data-f')] = x.type === 'checkbox' ? x.checked : x.value.trim(); });
      var idLama = tr.getAttribute('data-id');
      if (jenis === 'kelas') o.id = String(o.id || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
      else if (!baru) o.id = idLama;
      if (jenis === 'kelas' && !o.id) { R.toast('Kode kelas wajib diisi (mis. IXD).', 'err'); return; }
      if (jenis === 'kelas' && !baru && o.id !== idLama && !window.confirm('Ganti kode kelas ' + idLama + ' menjadi ' + o.id + '? Semua siswa dan nilainya ikut pindah ke kode baru. Wali kelas cukup memilih kelasnya lagi.')) return;
      if (o.aktif === false && !baru && !window.confirm('Nonaktifkan ' + (jenis === 'kelas' ? 'kelas' : 'mata pelajaran') + ' ini? ' + (jenis === 'kelas' ? 'Kelas tidak tampil di aplikasi.' : 'Mapel tidak tampil di raport.') + ' Data tidak dihapus.')) return;
      b.disabled = true; b.textContent = 'Menyimpan…';
      var payload = jenis === 'kelas' ? { kelas: o, idLama: baru ? '' : idLama, baru: baru } : { mapel: o, baru: baru };
      kirim(ctx, jenis === 'kelas' ? 'admin.kelas' : 'admin.mapel', payload, (jenis === 'kelas' ? 'Kelas ' : 'Mata pelajaran ') + 'tersimpan.').then(function () { R.HST.admin[kunciBaru] = false; gambar(ctx); }, function () { b.disabled = false; b.textContent = 'Simpan'; });
    });
  }

  function iKelas(ctx) {
    iBaris(ctx);
    ctx.on('click', '[data-hapus]', function (e, b) {
      var id = b.closest('tr').getAttribute('data-id'), k = ctx.data.kelas.filter(function (x) { return x.id === id; })[0] || {}, n = (ctx.data.ringkasan[id] || {}).siswa || 0, nama = (k.tingkat || '') + ' ' + (k.rombel || '');
      R.Modal.konfirmasi({
        judul: 'Hapus kelas ' + nama + '?', bahaya: true, ya: n ? 'Hapus kelas & ' + n + ' siswa' : 'Ya, Hapus',
        pesan: n ? 'Kelas ini masih memiliki <b style="color:var(--danger)">' + n + ' siswa</b> beserta nilainya. Semuanya ikut hilang dari aplikasi (tetap tersimpan di spreadsheet dan bisa dipulihkan admin).' : 'Kelas hilang dari aplikasi. Data lama tetap tersimpan di spreadsheet.'
      }).then(function (ya) {
        if (!ya) return;
        b.disabled = true;
        kirim(ctx, 'admin.kelasHapus', { id: id, hapusSiswa: n > 0 }, 'Kelas ' + nama + ' dihapus.').catch(function () { b.disabled = false; });
      });
    });
  }

  /* ---------------- tab: riwayat ---------------- */
  var LABEL_AKSI = { NILAI_SIMPAN: 'Simpan nilai', SISWA_TAMBAH: 'Tambah siswa', SISWA_UBAH: 'Ubah siswa', SISWA_HAPUS: 'Hapus siswa', IMPOR: 'Impor Excel', PDF_SIMPAN: 'Simpan PDF', WALI_KELAS: 'Nama wali kelas', ADMIN_MASUK: 'Admin masuk', ADMIN_GAGAL: 'PIN admin salah', ADMIN_PENGATURAN: 'Ubah pengaturan', ADMIN_KELAS_TAMBAH: 'Tambah kelas', ADMIN_KELAS_UBAH: 'Ubah kelas', ADMIN_KELAS_KODE: 'Ganti kode kelas', ADMIN_KELAS_HAPUS: 'Hapus kelas', ADMIN_MAPEL_TAMBAH: 'Tambah mapel', ADMIN_MAPEL_UBAH: 'Ubah mapel', ADMIN_PIN: 'Ganti PIN', ADMIN_KELUAR_SEMUA: 'Akhiri sesi admin' };
  function tLog(d) {
    var f = R.HST.admin.logF || '', q = (R.HST.admin.logQ || '').toLowerCase();
    var daftar = d.log.filter(function (l) { return (!f || String(l.id_kelas) === f) && (!q || (l.nama_pengguna + ' ' + l.detail + ' ' + l.aksi).toLowerCase().indexOf(q) > -1); });
    return '<div class="kepala-hal"><div><h2 class="judul">Riwayat Perubahan</h2><p class="sub">200 catatan terakhir. Riwayat lengkap ada di tab LOG spreadsheet.</p></div><button class="btn" data-a="segarkan">' + ik('muat') + 'Segarkan</button></div>' +
      '<div class="kartu alat"><label class="cari"><span class="sr">Cari</span>' + ik('cari') + '<input class="inp" id="lq" type="search" placeholder="Cari nama atau keterangan…" value="' + esc(R.HST.admin.logQ || '') + '"></label>' +
      '<select class="sel" id="lf" style="width:auto"><option value="">Semua kelas</option>' + d.kelas.map(function (k) { return '<option value="' + esc(k.id) + '"' + (k.id === f ? ' selected' : '') + '>' + esc(k.tingkat + ' ' + k.rombel) + '</option>'; }).join('') + '</select></div>' +
      '<div class="kartu tabel-wrap"><table class="tbl"><thead><tr><th>Waktu</th><th>Kelas</th><th>Oleh</th><th>Aksi</th><th>Keterangan</th></tr></thead><tbody>' +
      (daftar.length ? daftar.map(function (l) {
        var bahaya = /HAPUS|GAGAL/.test(l.aksi);
        return '<tr><td class="mut" style="white-space:nowrap">' + esc(l.waktu) + '</td><td>' + esc(l.id_kelas || '—') + '</td><td>' + esc(l.nama_pengguna) + '</td><td><span class="pil ' + (bahaya ? 'err' : /ADMIN/.test(l.aksi) ? 'info' : 'netral') + '">' + esc(LABEL_AKSI[l.aksi] || l.aksi) + '</span></td><td style="min-width:240px">' + esc(l.detail) + '</td></tr>';
      }).join('') : '<tr><td colspan="5" class="c mut" style="height:70px">Tidak ada catatan.</td></tr>') + '</tbody></table></div>';
  }
  function iLog(ctx) {
    ctx.on('input', '#lq', R.debounce(function (e, t) { R.HST.admin.logQ = t.value; gambar(ctx); var x = ctx.el.querySelector('#lq'); x.focus(); x.setSelectionRange(x.value.length, x.value.length); }, 250));
    ctx.on('change', '#lf', function (e, t) { R.HST.admin.logF = t.value; gambar(ctx); });
  }

  /* ---------------- tab: arsip ---------------- */
  function tArsip(d) {
    return '<div class="kepala-hal"><div><h2 class="judul">Arsip PDF</h2><p class="sub">100 PDF terakhir yang disimpan ke Google Drive. Sidik (SHA-256) membuktikan berkas tidak diubah sejak terbit.</p></div>' + (d.arsip ? '<a class="btn" href="' + esc(d.arsip) + '" target="_blank" rel="noopener">' + ik('folder') + 'Buka folder</a>' : '') + '</div>' +
      '<div class="kartu tabel-wrap"><table class="tbl"><thead><tr><th>Dibuat</th><th>Jenis</th><th>Kelas</th><th>Berkas</th><th>Ukuran</th><th>Sidik</th><th>Oleh</th></tr></thead><tbody>' +
      (d.dokumen.length ? d.dokumen.map(function (x) {
        return '<tr><td class="mut" style="white-space:nowrap">' + esc(x.dibuat) + '</td><td><span class="pil ' + (x.jenis === 'KELAS' ? 'ok' : 'netral') + '">' + (x.jenis === 'KELAS' ? 'Satu kelas' : 'Per siswa') + '</span></td><td>' + esc(x.id_kelas) + '</td>' +
          '<td><a href="' + esc(x.url) + '" target="_blank" rel="noopener">' + esc(x.nama_file) + '</a></td><td class="mut">' + Math.max(1, Math.round(Number(x.ukuran) / 1024)) + ' KB</td><td class="mut" title="' + esc(x.hash_sha256) + '"><code>' + esc(String(x.hash_sha256).slice(0, 10)) + '…</code></td><td>' + esc(x.oleh) + '</td></tr>';
      }).join('') : '<tr><td colspan="7" class="c mut" style="height:70px">Belum ada PDF yang disimpan.</td></tr>') + '</tbody></table></div>';
  }

  /* ---------------- tab: keamanan ---------------- */
  function tAman() {
    return '<div class="kepala-hal"><div><h2 class="judul">Keamanan</h2><p class="sub">Sesi admin berlaku 8 jam di tab ini saja.</p></div></div>' +
      '<div class="grid-2" style="align-items:start"><form class="kartu" id="fpin" style="padding:20px;display:grid;gap:14px" novalidate><h3 class="judul-2" style="font-size:17px">Ganti PIN admin</h3>' +
      '<label class="fld"><span>PIN lama</span><input class="inp" name="lama" type="password" inputmode="numeric" maxlength="12" autocomplete="current-password"></label>' +
      '<label class="fld"><span>PIN baru (6–12 angka)</span><input class="inp" name="baru" type="password" inputmode="numeric" maxlength="12" autocomplete="new-password"></label>' +
      '<label class="fld"><span>Ulangi PIN baru</span><input class="inp" name="ulang" type="password" inputmode="numeric" maxlength="12" autocomplete="new-password"><small class="pesan-salah" id="perr" hidden></small></label>' +
      '<div><button class="btn utama" type="submit">' + ik('kunci') + 'Ganti PIN</button></div></form>' +
      '<section class="kartu" style="padding:20px;display:grid;gap:12px"><h3 class="judul-2" style="font-size:17px">Sesi & pemulihan</h3>' +
      '<p style="margin:0;color:var(--text2)">PIN bocor atau perangkat hilang? Akhiri semua sesi admin di perangkat lain, lalu ganti PIN.</p><div><button class="btn bahaya" data-a="keluarsemua">Akhiri semua sesi admin</button></div>' +
      '<p style="margin:0;color:var(--text2)">Lupa PIN: buka proyek Apps Script, pilih fungsi <code>resetPinAdmin</code>, klik Jalankan. PIN baru tampil di Log eksekusi.</p></section></div>';
  }
  function iAman(ctx) {
    ctx.on('submit', '#fpin', function (e) {
      e.preventDefault();
      var f = e.target, err = ctx.el.querySelector('#perr'), baru = f.baru.value.replace(/\D/g, '');
      var salah = !/^\d{6,12}$/.test(baru) ? 'PIN baru harus 6–12 angka.' : baru !== f.ulang.value.replace(/\D/g, '') ? 'Ulangan PIN tidak sama.' : '';
      err.hidden = !salah; err.textContent = salah; if (salah) return;
      R.API.panggil('admin.pin', { token: Adm.token(), pinLama: f.lama.value, pinBaru: baru }).then(function (h) {
        Adm.simpan(h.token); f.reset(); R.toast('PIN admin diganti. Sesi admin di perangkat lain berakhir.');
      }, function (er) { if (er.code === 'AUTH_REQUIRED') tanganiGalat(ctx, er); else { err.hidden = false; err.textContent = er.message; } });
    });
    ctx.on('click', '[data-a="keluarsemua"]', function () {
      R.Modal.konfirmasi({ judul: 'Akhiri semua sesi admin?', pesan: 'Semua perangkat (termasuk ini) harus memasukkan PIN lagi.', ya: 'Akhiri semua', bahaya: true }).then(function (ya) {
        if (!ya) return;
        R.API.panggil('admin.keluarSemua', { token: Adm.token() }).then(function () { Adm.simpan(''); ctx.data = null; gambar(ctx); R.toast('Semua sesi admin diakhiri.', 'info'); }, function (er) { tanganiGalat(ctx, er); });
      });
    });
  }

  Router.daftar('/admin', {
    topbar: false, segarkan: false,
    judul: function () { return 'Admin'; },
    render: function (ctx) { ctx.data = null; if (Adm.token()) muat(ctx); else layarMasuk(ctx); }
  });
})();
