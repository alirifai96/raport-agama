/* impor.js — W-05 Impor Excel: baca .xlsx/.xls/.csv di browser (SheetJS, dimuat saat dibutuhkan),
   cocokkan kolom berdasarkan NAMA header, periksa (dry-run di perangkat), lalu kirim 1× ke server (upsert idempoten per NISN). */
(function () {
  'use strict';
  var R = window.R, esc = R.esc, ik = R.ik, Router = R.Router;
  function norm(t) { return String(t == null ? '' : t).toUpperCase().replace(/[^A-Z0-9]/g, ''); }

  function petakanKolom(header, mapel) {
    var h = header.map(norm), peta = { nisn: -1, nis: -1, nama: -1, mapel: {} }, dipakai = {};
    h.forEach(function (x, i) {
      if (peta.nisn < 0 && x.indexOf('NISN') > -1) { peta.nisn = i; dipakai[i] = 1; }
      else if (peta.nis < 0 && /^NIS($|LOKAL|SEKOLAH)/.test(x)) { peta.nis = i; dipakai[i] = 1; }
      else if (peta.nama < 0 && x.indexOf('NAMA') > -1) { peta.nama = i; dipakai[i] = 1; }
    });
    mapel.forEach(function (m) {
      var kand = [norm(m.nama), norm(m.singkatan)].concat(String(m.alias || '').split(/[;,]/).map(norm)).filter(function (k) { return k.length >= 2; });
      for (var pass = 0; pass < 2; pass++) {
        for (var i = 0; i < h.length; i++) {
          if (dipakai[i] || !h[i]) continue;
          var cocok = kand.some(function (k) { return pass === 0 ? h[i] === k : (k.length >= 3 && h[i].indexOf(k) > -1); });
          if (cocok) { peta.mapel[m.kol] = i; dipakai[i] = 1; return; }
        }
      }
    });
    return peta;
  }

  function bacaLembar(ws, s, kid) {
    var X = window.XLSX, rows = X.utils.sheet_to_json(ws, { header: 1, raw: true, defval: '' });
    var hi = -1;
    for (var i = 0; i < Math.min(rows.length, 20); i++) {
      var n = rows[i].map(norm);
      if (n.some(function (x) { return x.indexOf('NISN') > -1; }) && n.some(function (x) { return x.indexOf('NAMA') > -1; })) { hi = i; break; }
    }
    if (hi < 0) return { galat: 'Baris judul kolom tidak ditemukan. Pastikan ada kolom berjudul NISN dan NAMA (gunakan Unduh Template).' };
    var peta = petakanKolom(rows[hi], s.mapel), dilihat = {}, hasil = [];
    for (var r = hi + 1; r < rows.length; r++) {
      var row = rows[r], no = r + 1;
      var nisnMentah = row[peta.nisn], namaMentah = peta.nama > -1 ? row[peta.nama] : '';
      var adaIsi = [nisnMentah, namaMentah].concat(Object.keys(peta.mapel).map(function (k) { return row[peta.mapel[k]]; })).some(function (v) { return String(v).trim() !== ''; });
      if (!adaIsi) continue;
      var b = { baris: no, nisn: R.normNisn(nisnMentah), nis: peta.nis > -1 ? String(row[peta.nis]).trim() : '', nama: String(namaMentah).replace(/\s+/g, ' ').trim().toUpperCase(), nilai: {}, salahKol: {}, ket: [] };
      s.mapel.forEach(function (m) {
        if (!(m.kol in peta.mapel)) return;
        var v = row[peta.mapel[m.kol]], p = R.parseNilai(typeof v === 'number' ? String(v) : v);
        if (typeof p === 'number' && isNaN(p)) { b.salahKol[m.kol] = 1; b.ket.push('Nilai ' + m.singkatan.toUpperCase() + ' bukan angka 0–100'); b.nilai[m.kol] = String(v); }
        else b.nilai[m.kol] = p;
      });
      if (!b.nisn) b.ket.unshift('NISN kosong');
      else if (b.nisn.length < 5 || b.nisn.length > 20) b.ket.unshift('NISN harus 5–20 digit');
      else if (dilihat[b.nisn]) b.ket.unshift('NISN ganda (baris ' + dilihat[b.nisn] + ')');
      if (b.nisn) dilihat[b.nisn] = dilihat[b.nisn] || no;
      var ada = s.siswa.filter(function (x) { return x.nisn === b.nisn; })[0];
      if (!b.ket.length && ada && ada.kelas !== kid) b.ket.push('Terdaftar di kelas ' + R.labelKelas(s.kelasById[ada.kelas]));
      if (!b.ket.length && !ada && b.nama.length < 2) b.ket.push('Nama kosong');
      b.status = b.ket.length ? 'err' : ada ? 'ada' : 'ok';
      if (b.status === 'ada' && !b.nama) b.nama = ada.nama;
      hasil.push(b);
    }
    return { baris: hasil, peta: peta, header: rows[hi] };
  }

  Router.daftar('/k/:kelas/impor', {
    perluData: 'penuh', segarkan: false,
    jaga: function (p, s) { if (!s.kelasById[p.kelas]) return '#/'; if (!R.Sesi.siap(p.kelas)) return '#/?kelas=' + p.kelas; return null; },
    judul: function () { return 'Impor Excel'; },
    tinggalkan: function (ctx) { return !(ctx.st && ctx.st.langkah === 2 && ctx.st.baca && ctx.st.baca.baris && ctx.st.baca.baris.length && !ctx.st.kirim) || window.confirm('Data impor belum disimpan. Tinggalkan halaman ini?'); },
    render: function (ctx, s) {
      var kid = ctx.p.kelas, k = s.kelasById[kid], st = ctx.st = { langkah: 1, mode: 'perbarui' };
      function langkah(n, teks) { var c = st.langkah === n ? 'kini' : st.langkah > n ? 'selesai' : ''; return '<div class="langkah ' + c + '"><i>' + (st.langkah > n ? ik('centang') : n) + '</i><span>' + teks + '</span></div>'; }
      function gambar() {
        var html = '<div class="hal sedang"><div class="kepala-hal"><div><a class="tautan" style="padding:0" href="#/k/' + esc(kid) + '">' + ik('kembali') + 'Kembali ke Daftar</a><h1 class="judul" style="margin-top:6px">Impor Excel</h1></div><span class="sub">Kelas ' + esc(R.labelKelas(k)) + ' • Semester ' + esc(R.judulKata(s.peng.SEMESTER_AKTIF)) + ' ' + esc(s.peng.TAHUN_PELAJARAN) + '</span></div>' +
          '<nav class="kartu stepper" aria-label="Tahapan impor">' + langkah(1, 'Unggah File') + '<span class="lk' + (st.langkah > 1 ? ' aktif' : '') + '"></span>' + langkah(2, 'Periksa Data') + '<span class="lk' + (st.langkah > 2 ? ' aktif' : '') + '"></span>' + langkah(3, 'Selesai') + '</nav>';
        if (st.langkah === 1) html += kartuUnggah();
        if (st.langkah === 2) html += kartuUnggah(true) + kartuPeriksa();
        if (st.langkah === 3) html += kartuSelesai();
        ctx.el.innerHTML = html + '</div>';
      }
      function kartuUnggah(ringkas) {
        return '<section class="kartu" style="padding:20px;margin-bottom:18px"><div class="dropzone" id="dz"' + (ringkas ? ' style="padding:18px"' : '') + '>' +
          (ringkas ? '' : '<div class="bulat">' + ik('awan') + '</div>') +
          '<p style="margin:0;font-size:15px">' + (st.namaFile ? 'Berkas: <b>' + esc(st.namaFile) + '</b> — seret berkas lain ke sini atau' : 'Seret file Excel (.xlsx/.xls/.csv) ke sini atau') + '</p>' +
          '<div class="baris" style="justify-content:center"><label class="btn"><input type="file" id="berkas" accept=".xlsx,.xls,.csv,.ods" hidden>' + ik('unggah') + 'Pilih File</label><button class="tautan" data-aksi="template">' + ik('unduh') + 'Unduh Template Impor</button></div>' +
          (ringkas ? '' : '<span class="kode-kolom">Kolom: NISN | NAMA | ' + s.mapel.map(function (m) { return esc(m.nama); }).join(' | ') + '</span><p style="margin:0;color:var(--text2);font-size:13px">Template sudah berisi siswa kelas ini. Nilai yang kosong di Excel tidak menghapus nilai yang sudah ada.</p>') +
          '<p id="baca-status" style="margin:0;color:var(--text2)"></p></div></section>';
      }
      function kartuPeriksa() {
        var b = st.baca, n = { ok: 0, ada: 0, err: 0 };
        b.baris.forEach(function (x) { n[x.status]++; });
        var akanDisimpan = n.ok + (st.mode === 'perbarui' ? n.ada : 0);
        var kolomTak = s.mapel.filter(function (m) { return !(m.kol in b.peta.mapel); });
        var lembar = st.wb && st.wb.SheetNames.length > 1 ? '<label class="baris" style="gap:8px"><span style="font-weight:600">Lembar:</span><select class="sel" id="lembar" style="width:auto">' + st.wb.SheetNames.map(function (nm) { return '<option' + (nm === st.lembar ? ' selected' : '') + '>' + esc(nm) + '</option>'; }).join('') + '</select></label>' : '';
        return '<section class="kartu" style="overflow:hidden"><div style="padding:18px 20px;border-bottom:1px solid var(--border);display:grid;gap:12px">' +
          '<div class="baris isi-antara"><div class="baris"><span class="pil ok">' + n.ok + ' valid</span><span class="pil info">' + n.ada + ' sudah ada</span><span class="pil err">' + n.err + ' error</span></div>' + lembar + '</div>' +
          '<div class="peta-kolom"><span style="color:var(--text2);font-size:12px;align-self:center">Kolom terbaca:</span><span class="pil netral">NISN ✓</span>' + (b.peta.nama > -1 ? '<span class="pil netral">NAMA ✓</span>' : '<span class="pil warn">NAMA tidak ada</span>') +
          s.mapel.map(function (m) { return m.kol in b.peta.mapel ? '<span class="pil netral">' + esc(m.singkatan) + ' ✓</span>' : '<span class="pil warn">' + esc(m.singkatan) + ' tidak ditemukan</span>'; }).join('') + '</div>' +
          (kolomTak.length ? '<div class="banner warn">' + ik('awas') + '<span>Kolom ' + esc(kolomTak.map(function (m) { return m.nama; }).join(', ')) + ' tidak ditemukan. Nilai mapel itu tidak ikut diimpor. Ganti judul kolom di Excel sesuai template bila perlu.</span></div>' : '') +
          (n.ada ? '<div class="baris" role="radiogroup" aria-label="Jika NISN sudah ada"><b>Jika NISN sudah ada di kelas ini:</b><label class="cek"><input type="radio" name="mode" value="perbarui"' + (st.mode === 'perbarui' ? ' checked' : '') + '> Perbarui nilai</label><label class="cek"><input type="radio" name="mode" value="lewati"' + (st.mode === 'lewati' ? ' checked' : '') + '> Lewati</label></div>' : '') +
          '</div><div class="tabel-wrap" style="max-height:60vh"><table class="tbl"><thead><tr><th>Baris</th><th>Status</th><th>NISN</th><th>Nama</th>' + s.mapel.map(function (m) { return '<th class="c">' + esc(m.singkatan) + '</th>'; }).join('') + '<th>Keterangan</th></tr></thead><tbody>' +
          (b.baris.length ? b.baris.map(function (x) {
            var pil = x.status === 'ok' ? '<span class="pil ok">Valid</span>' : x.status === 'ada' ? '<span class="pil info">Sudah ada</span>' : '<span class="pil err">Error</span>';
            return '<tr class="' + (x.status === 'err' ? 'baris-err' : '') + '"><td class="mut">' + x.baris + '</td><td>' + pil + '</td><td class="mut">' + esc(x.nisn || '—') + '</td><td style="font-weight:500">' + esc(x.nama || '—') + '</td>' +
              s.mapel.map(function (m) { var v = x.nilai[m.kol]; return '<td class="c' + (x.salahKol[m.kol] ? ' sel-err' : '') + '">' + (v === undefined || v === '' ? '<span class="mut">—</span>' : esc(v)) + '</td>'; }).join('') +
              '<td class="' + (x.status === 'err' ? 'sel-err' : 'mut') + '" style="font-weight:' + (x.status === 'err' ? 600 : 400) + '">' + esc(x.ket.join('; ') || (x.status === 'ada' ? 'NISN sudah terdaftar' : '—')) + '</td></tr>';
          }).join('') : '<tr><td colspan="' + (s.mapel.length + 5) + '" class="c mut" style="height:70px">Tidak ada baris data di lembar ini.</td></tr>') +
          '</tbody></table></div><div class="modal-kaki" style="justify-content:space-between"><button class="btn" data-aksi="ulang">Kembali</button>' +
          '<button class="btn utama" data-aksi="simpan"' + (akanDisimpan ? '' : ' disabled') + '>' + ik('centang') + 'Simpan ' + akanDisimpan + ' Data</button></div></section>';
      }
      function kartuSelesai() {
        var h = st.hasil;
        return '<section class="kartu selesai-kartu"><div class="bulat-ok">' + ik('centang') + '</div><h2 class="judul-2">Impor selesai</h2><p style="margin:0;color:var(--text2)">' + h.ditambah + ' ditambahkan • ' + h.diperbarui + ' diperbarui • ' + h.dilewati + ' dilewati</p>' +
          (h.galat.length || h.peringatan.length ? '<div class="kotak-warn" style="text-align:left;width:100%;max-width:640px"><b>Catatan</b><ul>' + h.galat.map(function (g) { return '<li>Baris ' + esc(g.baris) + ': ' + esc(g.pesan) + '</li>'; }).join('') + h.peringatan.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul></div>' : '') +
          '<div class="baris" style="justify-content:center"><button class="btn" data-aksi="baru">Impor berkas lain</button><a class="btn utama" href="#/k/' + esc(kid) + '">Lihat Daftar Siswa</a></div></section>';
      }
      function pilihLembar(nama) {
        st.lembar = nama;
        st.baca = bacaLembar(st.wb.Sheets[nama], R.Store.s, kid);
        if (st.baca.galat) { st.langkah = 1; gambar(); var e = ctx.el.querySelector('#baca-status'); e.innerHTML = '<span class="pesan-salah">' + ik('galat') + esc(st.baca.galat) + '</span>'; return; }
        st.langkah = 2; gambar();
      }
      function bacaBerkas(f) {
        if (!f) return;
        if (f.size > 8 * 1024 * 1024) { R.toast('Berkas terlalu besar (maks. 8 MB).', 'err'); return; }
        st.namaFile = f.name;
        var info = ctx.el.querySelector('#baca-status'); if (info) info.textContent = 'Membaca berkas…';
        Promise.all([R.muatSkrip('./js/vendor/xlsx.min.js'), f.arrayBuffer()]).then(function (h) {
          if (ctx.basi()) return;
          st.wb = window.XLSX.read(h[1], { type: 'array', cellDates: false });
          var target = norm(R.labelKelas(k)), cocok = st.wb.SheetNames.filter(function (nm) { var x = norm(nm); return x === target || x.indexOf(target) > -1 || x.replace('KELAS', '') === target; })[0];
          pilihLembar(cocok || st.wb.SheetNames[0]);
        }).catch(function (er) { if (info) info.innerHTML = '<span class="pesan-salah">' + ik('galat') + 'Berkas tidak bisa dibaca: ' + esc(er.message) + '</span>'; });
      }
      gambar();
      ctx.on('change', '#berkas', function (e, t) { bacaBerkas(t.files[0]); t.value = ''; });
      ctx.on('change', '#lembar', function (e, t) { pilihLembar(t.value); });
      ctx.on('change', '[name="mode"]', function (e, t) { st.mode = t.value; gambar(); });
      ctx.on('dragover', '#dz', function (e, t) { e.preventDefault(); t.classList.add('seret'); });
      ctx.on('dragleave', '#dz', function (e, t) { t.classList.remove('seret'); });
      ctx.on('drop', '#dz', function (e, t) { e.preventDefault(); t.classList.remove('seret'); bacaBerkas(e.dataTransfer.files[0]); });
      ctx.on('click', '[data-aksi]', function (e, b) {
        var a = b.getAttribute('data-aksi');
        if (a === 'template') R.unduhTemplate(kid, b);
        if (a === 'ulang' || a === 'baru') { st.langkah = 1; st.baca = null; st.wb = null; st.namaFile = ''; st.kirim = false; gambar(); }
        if (a === 'simpan') {
          var kirim = st.baca.baris.filter(function (x) { return x.status === 'ok' || (x.status === 'ada' && st.mode === 'perbarui'); })
            .map(function (x) { return { baris: x.baris, nisn: x.nisn, nis: x.nis, nama: x.nama, nilai: x.nilai }; });
          b.disabled = true; b.innerHTML = 'Menyimpan ' + kirim.length + ' data…';
          st.kirim = true;
          R.Tulis.kirim('impor.jalankan', { id_kelas: kid, baris: kirim, timpa: st.mode === 'perbarui' }, null, { gagal: 'Impor gagal', ulang: false }).then(function (h) {
            st.hasil = h; st.langkah = 3; if (!ctx.basi()) { gambar(); window.scrollTo(0, 0); }
            R.toast('Impor selesai: ' + h.ditambah + ' ditambahkan, ' + h.diperbarui + ' diperbarui.');
          }, function () { st.kirim = false; if (!ctx.basi()) { b.disabled = false; b.innerHTML = ik('centang') + 'Simpan ' + kirim.length + ' Data'; } });
        }
      });
    }
  });
})();
