# Panduan Instalasi — Aplikasi Raport Agama SMP An-Nur (v1.0.0)

Aplikasi ini terdiri dari dua bagian:

| Bagian | Isi | Tempat |
|---|---|---|
| **Backend** | `appsscript.json`, `Kode.gs`, `Logika.gs`, `Setup.gs` | Google Apps Script (akun Google sekolah/admin) |
| **Frontend** | `index.html`, `css/`, `js/`, `img/`, `manifest.json`, `sw.js` | GitHub Pages (gratis) |

Data disimpan di **Google Sheets** (dibuat otomatis), arsip PDF di **Google Drive** (folder *Arsip PDF Raport*).

---

## A. Backend (Google Apps Script) — ±15 menit

1. Masuk ke Google dengan **akun pemilik aplikasi** (admin). Spreadsheet & arsip PDF akan dibuat di akun ini.
2. Buka <https://script.google.com/home/projects/create>. Ganti judul proyek menjadi **Raport Agama Backend**.
3. Klik ⚙ **Setelan proyek** → centang **Tampilkan file manifes "appsscript.json" di editor**.
4. Tempel berkas berikut (urutan bebas, nama harus persis):
   - `appsscript.json` → sudah ada, cukup **ganti seluruh isinya**.
   - `Kode.gs` → sudah ada (bila bernama `Code.gs`, ganti nama menjadi `Kode`), **ganti seluruh isinya**.
   - `Logika.gs`, `Setup.gs` → klik **+** di samping *Berkas* → **Skrip** → ketik nama tanpa `.gs` → tempel isi.
   - Tekan **Ctrl+S** setelah setiap berkas.
5. Buka `Setup.gs`, pilih fungsi **setupAppEnvironment** di toolbar, klik **▷ Jalankan**.
   Izinkan akses (*Tinjau izin → pilih akun → Lanjutan → Buka … (tidak aman) → Izinkan*).
   Tunggu sampai Log eksekusi menulis **✅ Setup selesai**. Catat alamat spreadsheet di log.
   > Fungsi ini aman dijalankan ulang: data yang sudah ada tidak digandakan atau ditimpa.
6. **Deploy → Deployment baru → Aplikasi web**: *Jalankan sebagai* **Saya**, *Yang memiliki akses* **Siapa saja** → **Deploy** → salin **URL Aplikasi web** (berakhiran `/exec`).
7. Uji: buka URL `/exec` di browser. Harus tampil teks yang diawali `{"ok":true`.

## B. Frontend (GitHub Pages) — ±15 menit

1. Ekstrak `raport-agama-frontend-v1.0.0.zip`. Folder hasil ekstrak **`raport-agama`** inilah folder yang dikirim ke GitHub (di dalamnya langsung terlihat `index.html`, `css`, `js`, `img`).
2. Buka `js/config.js` dengan Notepad, ganti `GANTI_DENGAN_URL_EXEC_APPS_SCRIPT` dengan URL `/exec` dari langkah A6, simpan.
3. Buat repository **Public** baru di <https://github.com/new> (misal `raport-agama`), **tanpa** README.
4. Di folder `raport-agama`, buka PowerShell/Terminal lalu jalankan satu per satu:
   ```
   git init
   git add .
   git commit -m "Raport Agama v1.0.0"
   git branch -M main
   git remote add origin https://github.com/USERNAME/raport-agama.git
   git push -u origin main
   ```
   Bila diminta password, gunakan **Personal Access Token** (<https://github.com/settings/tokens>, centang *repo*), bukan password akun.
5. Repository → **Settings → Pages** → *Source*: **Deploy from a branch**, *Branch*: **main / (root)** → **Save**. Centang **Enforce HTTPS**.
6. Tunggu 1–2 menit. Alamat aplikasi: `https://USERNAME.github.io/raport-agama/`.

## C. Setelan awal (admin, sekali)

1. Buka spreadsheet **🗃️ Database — Raport Agama SMP An-Nur** (alamat ada di log setup):
   - Tab **PENGATURAN**: periksa kop, `KEPALA_SEKOLAH`, `SEMESTER_AKTIF` (GANJIL/GENAP), `TAHUN_PELAJARAN`, `TEMPAT_RAPORT`, `TANGGAL_RAPORT` (tulis sebagai teks, mis. *20 Desember 2025*).
   - Tab **KELAS**: sesuaikan 5 kelas (`id` unik tanpa spasi mis. `IXA`, `tingkat` IX, `rombel` A, `nama_tingkat` SEMBILAN, `urutan`, `aktif` YA/TIDAK).
   - Tab **MAPEL**: nama mapel & `kkm` (maks. 8 mapel; kolom `alias` dipakai untuk mencocokkan judul kolom Excel saat impor).
   - Perubahan langsung terbaca aplikasi (cache dibersihkan otomatis oleh pemicu edit).
2. Bagikan alamat aplikasi **hanya** ke wali kelas (grup WhatsApp internal).
3. Wali kelas: buka aplikasi → pilih kelas → ketik nama lengkap + gelar → **Impor Excel** (atau **Unduh Template**, isi, lalu impor) → periksa → **Cetak Semua** / **Simpan PDF Kelas**.
4. Uji cetak 1 raport dan bandingkan dengan raport Word lama. Di dialog cetak pilih kertas **F4/Folio (215 × 330 mm)**, skala **100%**, margin **Tidak ada/None**.

## D. Pasang di HP (PWA, opsional)

- **Android (Chrome)**: buka alamat aplikasi → menu ⋮ → **Instal aplikasi**.
- **iPhone (Safari)**: tombol Bagikan → **Tambahkan ke Layar Utama**.

## E. Ganti semester / tahun pelajaran

- Ubah `SEMESTER_AKTIF` (mis. GENAP) di tab PENGATURAN. Siswa tetap, kolom nilai kosong untuk semester baru; nilai semester lama tetap tersimpan.
- Tahun pelajaran baru: ubah `TAHUN_PELAJARAN`. Daftar siswa per tahun dimulai kosong; impor ulang per kelas.
- Untuk mencetak ulang semester lama, kembalikan sementara nilai `SEMESTER_AKTIF`/`TAHUN_PELAJARAN`.

## F. Memperbarui kode

- **Backend**: setelah mengubah berkas `.gs` → **Deploy → Kelola deployment → ✏ → Versi: Versi baru → Deploy** (URL tetap).
- **Frontend**: `git add .` → `git commit -m "pembaruan"` → `git push`. Tekan **Ctrl+Shift+R** bila tampilan masih versi lama.

## Keamanan & batasan (sesuai keputusan PRD)

- Aplikasi **tanpa login & tanpa PIN**: siapa pun yang memegang tautan dapat membuka dan mengubah nilai kelas mana pun. Setiap perubahan dicatat di tab **LOG** (waktu, kelas, nama yang diketik, aksi). Jangan sebarkan tautan di luar wali kelas; bila tersebar, buat **Deployment baru** (URL baru) lalu perbarui `js/config.js`.
- ID spreadsheet & folder tersimpan di **Script Properties** (bukan di kode atau GitHub). Jangan menambah editor proyek Apps Script sembarangan.
- Tanda tangan dilakukan **manual setelah dicetak** (scan tanda tangan kepala sekolah sengaja tidak dipasang di aplikasi publik).
- Arsip PDF di Drive milik akun admin. Wali kelas mengunduh PDF langsung dari aplikasi; folder Drive hanya bisa dibuka pemilik akun.

## Jika ada masalah

| Gejala | Solusi |
|---|---|
| "Konfigurasi belum lengkap" | `js/config.js` masih berisi contoh. Ulangi B2 lalu `git add . && git commit -m "config" && git push`. |
| "Backend belum disiapkan" | Jalankan `setupAppEnvironment` (A5). |
| "Server membalas bukan JSON" | URL harus berakhiran `/exec`, akses deployment **Siapa saja**. |
| Situs 404 di GitHub Pages | Folder yang di-push salah. Di repository harus langsung terlihat `index.html` (lihat panduan github-pages). |
| Ubah data di spreadsheet tapi aplikasi tidak berubah | Pemicu edit belum aktif: jalankan `bersihkanCache` dari editor, atau jalankan ulang `setupAppEnvironment`. |
| Hasil cetak bukan F4 / terpotong | Di dialog cetak pilih kertas F4/Folio 215×330 mm, skala 100%, margin None. Atau gunakan **Simpan PDF** (selalu F4). |
| "…is not defined" saat menjalankan | Ada berkas `.gs` yang belum ditempel/disimpan. |
