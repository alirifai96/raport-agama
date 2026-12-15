/* core.js — utilitas, klien API, data SWR, Store optimistik, antrean tulis, router (pola gas-scale-turbo2) */
(function () {
  'use strict';
  var R = window.R = {};
  var CFG = window.CONFIG || {};
  R.VERSI = '1.1.0';

  /* ---------------- utilitas ---------------- */
  var IKON = {
    swap: '<path d="M7 7h13l-4-4M17 17H4l4 4"/>', cari: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    tambah: '<path d="M12 5v14M5 12h14"/>', unggah: '<path d="M12 15V3M7 8l5-5 5 5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
    unduh: '<path d="M12 3v12M7 10l5 5 5-5M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>', cetak: '<path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 14h12v7H6z"/>',
    pdf: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M9 15h6M9 18h4"/>', centang: '<path d="M20 6 9 17l-5-5"/>',
    centangBulat: '<circle cx="12" cy="12" r="9"/><path d="m8.5 12 2.5 2.5 4.5-5"/>', awas: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
    hapus: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/>', tutup: '<path d="M18 6 6 18M6 6l12 12"/>', kembali: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
    kiri: '<path d="m15 18-6-6 6-6"/>', kanan: '<path d="m9 18 6-6-6-6"/>', siswa: '<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M16 4a4 4 0 0 1 0 8M22 21a7 7 0 0 0-5-6.7"/>',
    tunggu: '<path d="M9 3h6M12 3v3M5 21h14M7 21v-3a5 5 0 0 1 10 0v3"/><rect x="5" y="6" width="14" height="5" rx="2"/>', ubah: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    awan: '<path d="M16 16l-4-4-4 4M12 12v9"/><path d="M20.4 18.4A5 5 0 0 0 18 9h-1.3A8 8 0 1 0 3 16.3"/>', papan: '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M8 14h8"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>', kalender: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    galat: '<circle cx="12" cy="12" r="9"/><path d="M12 8v4M12 16h.01"/>', panah: '<path d="M5 12h14M12 5l7 7-7 7"/>', folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    kunci: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', keluar: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>', perisai: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    muat: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>', buku: '<path d="M2 4h7a3 3 0 0 1 3 3v14a2 2 0 0 0-2-2H2zM22 4h-7a3 3 0 0 0-3 3v14a2 2 0 0 1 2-2h8z"/>'
  };
  R.ik = function (n, cls) { return '<svg class="ikon' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (IKON[n] || '') + '</svg>'; };
  R.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  R.debounce = function (fn, ms) { var t; return function () { var a = arguments, s = this; clearTimeout(t); t = setTimeout(function () { fn.apply(s, a); }, ms); }; };
  R.jeda = function (ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); };
  R.hash = function (d) { var s = JSON.stringify(d), h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return h; };
  R.uid = function (p) { var a = new Uint8Array(6); (window.crypto || window.msCrypto).getRandomValues(a); return (p || '') + Array.prototype.map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); };
  var SATUAN = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas'];
  R.terbilang = function (n) {
    n = Math.floor(Math.abs(Number(n)));
    if (!isFinite(n)) return '';
    if (n === 0) return 'nol';
    if (n < 12) return SATUAN[n];
    if (n < 20) return SATUAN[n - 10] + ' belas';
    if (n < 100) return SATUAN[Math.floor(n / 10)] + ' puluh' + (n % 10 ? ' ' + SATUAN[n % 10] : '');
    if (n < 200) return 'seratus' + (n > 100 ? ' ' + R.terbilang(n - 100) : '');
    if (n < 1000) return SATUAN[Math.floor(n / 100)] + ' ratus' + (n % 100 ? ' ' + R.terbilang(n % 100) : '');
    if (n < 2000) return 'seribu' + (n > 1000 ? ' ' + R.terbilang(n - 1000) : '');
    if (n < 1000000) return R.terbilang(Math.floor(n / 1000)) + ' ribu' + (n % 1000 ? ' ' + R.terbilang(n % 1000) : '');
    return String(n);
  };
  /** '82' → 82 | '' → '' | tidak valid → NaN */
  R.parseNilai = function (v) {
    var s = String(v == null ? '' : v).trim().replace(',', '.');
    if (s === '') return '';
    if (!/^\d{1,3}(\.\d+)?$/.test(s)) return NaN;
    var n = Math.round(Number(s));
    return n >= 0 && n <= 100 ? n : NaN;
  };
  R.normNisn = function (v) { var s = String(v == null ? '' : v).replace(/\.0+$/, '').replace(/\D/g, ''); if (s.length === 9) s = '0' + s; return s; };

  /* ---------------- progres, toast, modal ---------------- */
  var nMuat = 0, elMuat;
  R.Muat = {
    mulai: function () { nMuat++; (elMuat = elMuat || document.getElementById('muat')).classList.add('aktif'); },
    selesai: function () { nMuat = Math.max(0, nMuat - 1); if (!nMuat && elMuat) elMuat.classList.remove('aktif'); }
  };
  R.toast = function (pesan, jenis, aksi) {
    var root = document.getElementById('toast-root'), t = document.createElement('div');
    jenis = jenis || 'ok';
    t.className = 'toast ' + jenis; t.setAttribute('role', jenis === 'err' ? 'alert' : 'status');
    t.innerHTML = R.ik(jenis === 'ok' ? 'centangBulat' : jenis === 'err' ? 'galat' : jenis === 'warn' ? 'awas' : 'info') + '<div class="dorong"></div>';
    t.querySelector('.dorong').textContent = pesan;
    if (aksi) { var b = document.createElement('button'); b.className = 'tautan'; b.style.minHeight = '0'; b.textContent = aksi.label; b.onclick = function () { t.remove(); aksi.fn(); }; t.appendChild(b); }
    root.appendChild(t);
    setTimeout(function () { t.remove(); }, aksi ? 9000 : jenis === 'err' ? 6000 : 3200);
  };
  R.Modal = {
    buka: function (html, opsi) {
      opsi = opsi || {};
      R.Modal.tutup();
      var lat = document.createElement('div'); lat.className = 'modal-latar';
      lat.innerHTML = '<div class="modal ' + (opsi.kelas || '') + '" role="dialog" aria-modal="true">' + html + '</div>';
      document.getElementById('modal-root').appendChild(lat);
      var m = lat.firstChild;
      lat.addEventListener('mousedown', function (e) { if (e.target === lat && !R.Modal.terkunci) R.Modal.tutup(); });
      m.addEventListener('click', function (e) { if (e.target.closest('[data-tutup]') && !R.Modal.terkunci) R.Modal.tutup(); });
      R.Modal.esc = function (e) { if (e.key === 'Escape' && !R.Modal.terkunci) R.Modal.tutup(); };
      document.addEventListener('keydown', R.Modal.esc);
      setTimeout(function () { var f = m.querySelector('[autofocus], input:not([type=radio]):not([type=checkbox]), .btn.utama'); if (f) f.focus(); }, 30);
      return m;
    },
    tutup: function () { R.Modal.terkunci = false; document.getElementById('modal-root').innerHTML = ''; if (R.Modal.esc) document.removeEventListener('keydown', R.Modal.esc); },
    konfirmasi: function (o) {
      return new Promise(function (ok) {
        var m = R.Modal.buka('<div class="modal-badan" style="text-align:center;padding-top:26px">' + (o.bahaya ? '<div class="bulat-hapus">' + R.ik('hapus') + '</div>' : '') +
          '<h3 style="margin:0;font-size:18px">' + R.esc(o.judul) + '</h3><p style="margin:0;color:var(--text2)">' + o.pesan + '</p></div>' +
          '<div class="modal-kaki"><button class="btn" data-j="0">Batal</button><button class="btn ' + (o.bahaya ? 'bahaya' : 'utama') + '" data-j="1">' + R.esc(o.ya || 'Ya') + '</button></div>', { kelas: 'kecil' });
        m.style.maxWidth = '420px';
        m.addEventListener('click', function (e) { var b = e.target.closest('[data-j]'); if (!b) return; R.Modal.tutup(); ok(b.getAttribute('data-j') === '1'); });
      });
    }
  };

  /* ---------------- klien API (POST text/plain = tanpa preflight CORS) ---------------- */
  function ApiError(code, message) { this.code = code || 'SERVER'; this.message = message || 'Terjadi kesalahan.'; }
  ApiError.prototype = Object.create(Error.prototype);
  R.ApiError = ApiError;
  var BACA = { 'app.boot': 1, batch: 1 };
  R.urlSiap = function () { return /^https:\/\/script\.google(usercontent)?\.com\/.+\/exec$/.test(String(CFG.GAS_API_URL || '')) || /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//.test(String(CFG.GAS_API_URL || '')); };
  R.API = {
    putus: false, lastMs: 0, versiServer: '',
    panggil: function (action, payload, o) {
      o = o || {};
      var self = this, req = { action: action, payload: payload || {} };
      if (o.sesudah) req.payload._sesudah = o.sesudah;
      if (!o.diam) R.Muat.mulai();
      return this._kirim(req, o, 0).then(function (res) {
        if (!o.diam) R.Muat.selesai();
        if (res.ms != null) self.lastMs = res.ms;
        if (res.v) self.versiServer = res.v;
        if (!res.ok) { var er = res.error || {}; throw new ApiError(er.code, er.message); }
        return o.lengkap ? res : res.data;
      }, function (err) {
        if (!o.diam) R.Muat.selesai();
        throw err instanceof ApiError ? err : new ApiError('JARINGAN', (err && err.message) || 'Koneksi gagal.');
      });
    },
    _kirim: function (req, o, coba) {
      var self = this, ctrl = window.AbortController ? new AbortController() : null;
      var batas = setTimeout(function () { if (ctrl) ctrl.abort(); }, o.batasMs || 45000);
      var bolehUlang = !!BACA[req.action];
      return fetch(CFG.GAS_API_URL, {
        method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(req), redirect: 'follow', signal: ctrl ? ctrl.signal : undefined
      }).then(function (r) { clearTimeout(batas); if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
        .then(function (t) { try { return JSON.parse(t); } catch (e) { throw new ApiError('KONFIG', 'Server membalas bukan JSON. Periksa URL /exec dan akses "Siapa saja".'); } })
        .then(function (res) {
          self.putus = false;
          if (!res.ok && res.error && res.error.code === 'SERVER_BUSY' && coba < 2) return R.jeda(700 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); });
          return res;
        }, function (err) {
          clearTimeout(batas);
          if (err instanceof ApiError) throw err;
          if (bolehUlang && coba < 2) return R.jeda(600 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); });
          self.putus = true;                                        // TULIS tidak pernah diulang otomatis saat jaringan putus
          throw new ApiError('JARINGAN', err && err.name === 'AbortError' ? 'Server tidak merespons (batas waktu). Coba lagi.' : 'Tidak dapat terhubung ke server. Periksa internet.');
        });
    }
  };

  /* ---------------- Store: data dari server + mutasi optimistik yang belum dikonfirmasi ---------------- */
  var dengar = [];
  function salin(o) { return JSON.parse(JSON.stringify(o)); }
  R.Store = {
    b: null, s: null, pending: [],
    dengar: function (fn) { dengar.push(fn); },
    terapkan: function (b) { this.b = b; this.hitung(); },
    hitung: function () {
      if (!this.b) return;
      var s = salin(this.b);
      this.pending.forEach(function (m) { try { m.apply(s); } catch (e) { } });
      s.kelasById = {}; s.kelas.forEach(function (k) { s.kelasById[k.id] = k; });
      s.siswaById = {}; s.perKelas = {};
      s.siswa.sort(function (a, b) { return a.nama.localeCompare(b.nama, 'id'); });
      s.siswa.forEach(function (x) { s.siswaById[x.id] = x; (s.perKelas[x.kelas] = s.perKelas[x.kelas] || []).push(x); });
      this.s = s;
      dengar.forEach(function (fn) { fn(s); });
    }
  };
  /** Ringkasan nilai siswa: daftar nilai per mapel, jumlah, rata-rata (jumlah ÷ banyak mapel, dibulatkan) */
  R.ringkas = function (s, idSiswa) {
    var n = s.nilai[idSiswa] || {}, vals = s.mapel.map(function (m) { return n[m.kol] === undefined || n[m.kol] === '' ? '' : Number(n[m.kol]); });
    var isi = vals.filter(function (v) { return v !== ''; }), jumlah = isi.reduce(function (a, b) { return a + b; }, 0);
    return { vals: vals, jumlah: isi.length ? jumlah : '', rata: isi.length ? Math.round(jumlah / s.mapel.length) : '', lengkap: isi.length === s.mapel.length, kosong: s.mapel.filter(function (m, i) { return vals[i] === ''; }).map(function (m) { return m.singkatan; }) };
  };
  R.judulKata = function (t) { return String(t || '').toLowerCase().replace(/(^|[\s-])([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); }); };
  R.labelKelas = function (k) { return k ? k.tingkat + ' ' + k.rombel : ''; };

  /* ---------------- Data: boot SWR (sessionStorage) + daftar dasar (localStorage, tanpa data siswa) ---------------- */
  var SEGAR = 30000;
  R.Data = {
    t: 0, inflight: null,
    pulihkan: function () {
      try {
        var o = JSON.parse(sessionStorage.getItem('raport_boot') || 'null');
        if (o && o.d && o.d.kelas) { this.t = 0; R.Store.terapkan(o.d); return true; }
        var l = JSON.parse(localStorage.getItem('raport_dasar') || 'null');           // hanya kelas, mapel, pengaturan sekolah
        if (l && l.kelas) { R.Store.terapkan({ peng: l.peng, kelas: l.kelas, mapel: l.mapel, siswa: [], nilai: {}, sebagian: true }); return true; }
      } catch (e) { }
      return false;
    },
    simpan: function (b) {
      this.t = Date.now();
      try { sessionStorage.setItem('raport_boot', JSON.stringify({ d: b, t: this.t })); localStorage.setItem('raport_dasar', JSON.stringify({ peng: b.peng, kelas: b.kelas, mapel: b.mapel })); } catch (e) { }
    },
    basi: function () { return !R.Store.b || R.Store.b.sebagian || Date.now() - this.t > SEGAR; },
    /** Ambil boot dari server. Dedupe permintaan yang sedang berjalan. diam=true → tanpa bilah progres. */
    muat: function (o) {
      o = o || {};
      var self = this;
      if (this.inflight) return this.inflight;
      var ep = R.Tulis.epoch;
      this.inflight = R.API.panggil('app.boot', o.paksa ? { _fresh: true } : {}, { diam: o.diam }).then(function (b) {
        self.inflight = null;
        if (ep !== R.Tulis.epoch || R.Tulis.jalan) return b;          // ada tulis sesudahnya: hasil ini sudah basi
        var lama = R.Store.b, beda = !lama || R.hash(lama) !== R.hash(b);
        self.simpan(b);
        if (beda) R.Store.terapkan(b);
        return b;
      }, function (er) { self.inflight = null; throw er; });
      return this.inflight;
    },
    segarkanBilaBasi: function () { if (this.basi() && !R.Tulis.jalan && R.urlSiap()) this.muat({ diam: !!R.Store.b }).catch(function () { }); }
  };

  /* ---------------- Antrean tulis optimistik: 1 panggilan per simpan (tulis + boot baru via _sesudah) ---------------- */
  var seq = 0;
  R.Tulis = {
    antre: Promise.resolve(), jalan: 0, epoch: 0,
    /** apply(state) mengubah tampilan seketika; bila server menolak, perubahan dibatalkan otomatis. */
    kirim: function (action, payload, apply, o) {
      o = o || {};
      var self = this, m = { id: ++seq, apply: apply || function () { } };
      payload = Object.assign({ oleh: R.Sesi.nama() || '' }, payload);
      R.Store.pending.push(m); R.Store.hitung();
      this.jalan++; this.epoch++;
      var p = this.antre.then(function () {
        return R.API.panggil(action, payload, { sesudah: [['app.boot', {}]], lengkap: true, diam: o.diam });
      }).then(function (res) {
        self.jalan--; buang(m);
        var b = res.sesudah && res.sesudah[0];
        if (b && b.ok) { R.Data.simpan(b.data); R.Store.terapkan(b.data); } else R.Store.hitung();
        return res.data;
      }, function (er) {
        self.jalan--; buang(m); R.Store.hitung();
        if (!o.senyap) R.toast((o.gagal || 'Gagal menyimpan') + ': ' + er.message, 'err', o.ulang === false ? null : { label: 'Coba lagi', fn: function () { R.Tulis.kirim(action, payload, apply, o); } });
        throw er;
      });
      this.antre = p.catch(function () { });
      return p;
    }
  };
  function buang(m) { R.Store.pending = R.Store.pending.filter(function (x) { return x !== m; }); }
  window.addEventListener('beforeunload', function (e) { if (R.Tulis.jalan) { e.preventDefault(); e.returnValue = 'Masih menyimpan data.'; } });

  /* ---------------- Sesi perangkat: kelas & nama wali kelas (localStorage) ---------------- */
  R.Sesi = {
    ambil: function () { try { return JSON.parse(localStorage.getItem('raport_sesi') || '{}'); } catch (e) { return {}; } },
    simpan: function (kelas, nama) { var o = this.ambil(); o.kelas = kelas; o.nama = nama; o.namaPer = o.namaPer || {}; o.namaPer[kelas] = nama; try { localStorage.setItem('raport_sesi', JSON.stringify(o)); } catch (e) { } },
    kelas: function () { return this.ambil().kelas || ''; },
    nama: function () { return this.ambil().nama || ''; },
    namaUntuk: function (kelas) { var o = this.ambil(); return (o.namaPer && o.namaPer[kelas]) || ''; },
    siap: function (kelas) { var o = this.ambil(); return o.kelas === kelas && !!o.nama; }
  };

  /* ---------------- Router: hash, penjaga seq, skeleton tertunda 90 ms, segarkan diam ---------------- */
  var rute = [], HST = {};
  R.HST = HST;
  R.Router = {
    kini: null, seq: 0, hashLama: '',
    daftar: function (pola, hal) {
      var kunci = [], re = new RegExp('^' + pola.replace(/:(\w+)/g, function (_, k) { kunci.push(k); return '([^/]+)'; }) + '$');
      rute.push({ re: re, kunci: kunci, hal: hal });
    },
    ke: function (h, ganti) { if (ganti) { history.replaceState(null, '', h); this.tampilkan(); } else if (location.hash === h) this.tampilkan(); else location.hash = h; },
    mulai: function () { var self = this; window.addEventListener('hashchange', function () { self.tampilkan(); }); this.tampilkan(); },
    tampilkan: function (diam) {
      var h = location.hash.replace(/^#/, '') || '/', path = h.split('?')[0], cocok = null, p = {};
      for (var i = 0; i < rute.length; i++) { var m = path.match(rute[i].re); if (m) { cocok = rute[i]; rute[i].kunci.forEach(function (k, j) { p[k] = decodeURIComponent(m[j + 1]); }); break; } }
      if (!cocok) { this.ke('#/', true); return; }
      var hal = cocok.hal, sama = this.kini && this.kini.hal === hal && JSON.stringify(this.kini.ctx.p) === JSON.stringify(p);
      if (diam && !sama) return;
      if (!diam && this.kini && this.kini.hal.tinggalkan && location.hash !== this.hashLama) {
        if (!this.kini.hal.tinggalkan(this.kini.ctx)) { history.replaceState(null, '', this.hashLama); return; }
      }
      if (diam && this.kini.ctx.dirender) {
        if (hal.segarkan === false) return;
        if (typeof hal.segarkan === 'function') { hal.segarkan(this.kini.ctx, R.Store.s); return; }
      }
      var el = document.getElementById('isi'), gulir = window.scrollY, ctx;
      if (diam) { ctx = this.kini.ctx; ctx._lepas(); }
      else { if (this.kini) this.kini.ctx._lepas(); this.hashLama = location.hash; ctx = buatCtx(el, p, ++this.seq); this.kini = { hal: hal, ctx: ctx }; }
      var s = R.Store.s;
      if (hal.perluData && (!s || (s.sebagian && hal.perluData === 'penuh'))) {
        R.Shell.topbar(hal, p, s);
        ctx.dirender = false;
        var t = setTimeout(function () { if (!ctx.basi() && !ctx.dirender) el.innerHTML = hal.kerangka ? hal.kerangka() : R.kerangkaUmum(); }, 90);
        ctx.nanti(function () { clearTimeout(t); });
        R.Data.segarkanBilaBasi();
        return;
      }
      if (hal.jaga) { var arah = hal.jaga(p, s); if (arah) { this.ke(arah, true); return; } }
      R.Shell.topbar(hal, p, s);
      hal.render(ctx, s);
      ctx.dirender = true;
      if (diam) window.scrollTo(0, gulir);
      else { window.scrollTo(0, 0); if (hal.judul) document.title = hal.judul(p, s) + ' — Raport Agama'; }
      R.Data.segarkanBilaBasi();
    },
    segarkanDiam: R.debounce(function () { R.Router.tampilkan(true); }, 120)
  };
  function buatCtx(el, p, seqKini) {
    var lepas = [];
    var ctx = {
      el: el, p: p, seq: seqKini,
      basi: function () { return seqKini !== R.Router.seq; },
      on: function (ev, sel, fn) {
        var h = function (e) { var t = sel ? e.target.closest(sel) : e.target; if (t && el.contains(t)) fn(e, t); };
        el.addEventListener(ev, h); lepas.push(function () { el.removeEventListener(ev, h); });
      },
      nanti: function (fn) { lepas.push(fn); },
      _lepas: function () { lepas.forEach(function (f) { try { f(); } catch (e) { } }); lepas = []; }
    };
    return ctx;
  }
  R.kerangkaUmum = function () {
    var b = ''; for (var i = 0; i < 6; i++) b += '<div class="sk" style="height:52px;margin-top:10px"></div>';
    return '<div class="hal"><div class="sk" style="height:34px;width:280px"></div><div class="stat" style="margin-top:22px"><div class="sk" style="height:84px"></div><div class="sk" style="height:84px"></div><div class="sk" style="height:84px"></div></div>' + b + '</div>';
  };
  R.Store.dengar(function () { if (R.Router.kini) R.Router.segarkanDiam(); });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') R.Data.segarkanBilaBasi(); });

  /* ---------------- muat pustaka hanya saat dibutuhkan ---------------- */
  var pustaka = {};
  R.muatSkrip = function (src) {
    if (pustaka[src]) return pustaka[src];
    pustaka[src] = new Promise(function (ok, gagal) {
      var s = document.createElement('script'); s.src = src; s.async = true;
      s.onload = ok; s.onerror = function () { delete pustaka[src]; gagal(new Error('Gagal memuat ' + src.split('/').pop() + '. Periksa internet.')); };
      document.head.appendChild(s);
    });
    return pustaka[src];
  };
  R.unduhBlob = function (blob, nama) {
    var url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = nama; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
  };
})();
