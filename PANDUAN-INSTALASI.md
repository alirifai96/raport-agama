# Panduan Instalasi — Aplikasi Raport Agama SMP An-Nur (v1.1.1)

Aplikasi ini terdiri dari dua bagian:

| Bagian | Isi | Tempat |
|---|---|---|
| **Backend** | `appsscript.json`, `Kode.gs`, `Logika.gs`, `Admin.gs`, `Setup.gs` | Google Apps Script (akun Google sekolah/admin) |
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
   - `Logika.gs`, `Admin.gs`, `Setup.gs` → klik **+** di samping *Berkas* → **Skrip** → ketik nama tanpa `.gs` → tempel isi.
   - Tekan **Ctrl+S** setelah setiap berkas.
5. Buka `Setup.gs`, pilih fungsi **setupAppEnvironment** di toolbar, klik **▷ Jalankan**.
   Izinkan akses (*Tinjau izin → pilih akun → Lanjutan → Buka … (tidak aman) → Izinkan*).
   Tunggu sampai Log eksekusi menulis **✅ Setup selesai**. Catat alamat spreadsheet dan **PIN ADMIN** di log (PIN hanya tampil sekali).
   > Sudah pernah menjalankan setup v1.0.0? Tempel `Admin.gs` dan berkas lain yang baru, jalankan ulang `setupAppEnvironment` (data aman) untuk membuat PIN, lalu **Deploy → Kelola deployment → Versi baru**.
   > Fungsi ini aman dijalankan ulang: data yang sudah ada tidak digandakan atau ditimpa.
6. **Deploy → Deployment baru → Aplikasi web**: *Jalankan sebagai* **Saya**, *Yang memiliki akses* **Siapa saja** → **Deploy** → salin **URL Aplikasi web** (berakhiran `/exec`).
7. Uji: buka URL `/exec` di browser. Harus tampil teks yang diawali `{"ok":true`.

## B. Frontend (GitHub Pages) — ±15 menit

1. Ekstrak `raport-agama-frontend-v1.1.1.zip`. Folder hasil ekstrak **`raport-agama`** inilah folder yang dikirim ke GitHub (di dalamnya langsung terlihat `index.html`, `css`, `js`, `img`).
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

1. **Masuk halaman admin**: buka aplikasi → di bawah kartu *Pilih Kelas* klik **Masuk Admin** (atau buka `…/#/admin`) → masukkan PIN admin. Sesi admin berlaku 8 jam di tab itu saja. Salah PIN 5× → dikunci 15 menit.
2. Tab **Pengaturan Sekolah**: kop raport, `Nama kepala sekolah`, `Semester aktif`, `Tahun pelajaran`, `Diberikan di`, `Pada tanggal` → **Simpan Pengaturan**.
3. Tab **Kelas**: ubah isian lalu klik **Simpan** pada baris itu (kode, tingkat, rombel, wali kelas, urutan, aktif). Mengganti kode kelas ikut memindahkan semua siswanya. Ikon 🗑 menghapus kelas: kelas yang masih berisi siswa meminta konfirmasi dan siswanya ikut dihapus dari aplikasi. Data tetap tersimpan di spreadsheet (kolom `aktif` = `DIHAPUS`, siswa `dihapus` = `YA`); kosongkan/ubah kembali untuk memulihkan.
4. Tab **Mata Pelajaran**: nama mapel di raport, nama singkat, alias judul kolom Excel, KKM (maks. 8 mapel; mapel yang tidak dipakai cukup dinonaktifkan).
5. Tab lain: **Ringkasan** (kemajuan pengisian per kelas + tombol *Buka kelas* untuk mengerjakan tugas wali kelas), **Riwayat** (siapa mengubah apa), **Arsip PDF**, **Keamanan** (ganti PIN, akhiri semua sesi admin).
6. Bagikan alamat aplikasi **hanya** ke wali kelas (grup WhatsApp internal). PIN admin jangan dibagikan.
7. Wali kelas: buka aplikasi → pilih kelas → ketik nama lengkap + gelar → **Impor Excel** (atau **Unduh Template**, isi, lalu impor) → periksa → **Cetak Semua** / **Simpan PDF Kelas**.
8. Uji cetak 1 raport dan bandingkan dengan raport Word lama. Di dialog cetak pilih kertas **F4/Folio (215 × 330 mm)**, skala **100%**, margin **Tidak ada/None**.

> Semua pengaturan juga bisa diubah langsung di spreadsheet database (tab PENGATURAN, KELAS, MAPEL). Perubahan langsung terbaca aplikasi.
> Lupa PIN: di Apps Script jalankan fungsi `resetPinAdmin` → PIN baru tampil di Log eksekusi.

## D. Pasang di HP (PWA, opsional)

- **Android (Chrome)**: buka alamat aplikasi → menu ⋮ → **Instal aplikasi**.
- **iPhone (Safari)**: tombol Bagikan → **Tambahkan ke Layar Utama**.

## E. Ganti semester / tahun pelajaran

- Admin → **Pengaturan Sekolah** → ubah *Semester aktif* (mis. GENAP) → Simpan. Siswa tetap, kolom nilai kosong untuk semester baru; nilai semester lama tetap tersimpan.
- Tahun pelajaran baru: ubah `TAHUN_PELAJARAN`. Daftar siswa per tahun dimulai kosong; impor ulang per kelas.
- Untuk mencetak ulang semester lama, kembalikan sementara nilai `SEMESTER_AKTIF`/`TAHUN_PELAJARAN`.

## F. Memperbarui kode

- **Backend**: setelah mengubah berkas `.gs` → **Deploy → Kelola deployment → ✏ → Versi: Versi baru → Deploy** (URL tetap).
- **Frontend**: `git add .` → `git commit -m "pembaruan"` → `git push`. Tekan **Ctrl+Shift+R** bila tampilan masih versi lama.

## Keamanan & batasan (sesuai keputusan PRD)

- Wali kelas **tanpa login & tanpa PIN** (sesuai PRD): siapa pun yang memegang tautan dapat membuka dan mengubah nilai kelas mana pun. Setiap perubahan dicatat di tab **LOG** (waktu, kelas, nama yang diketik, aksi). Jangan sebarkan tautan di luar wali kelas; bila tersebar, buat **Deployment baru** (URL baru) lalu perbarui `js/config.js`.
- Halaman admin dilindungi PIN. PIN tidak disimpan; yang tersimpan hanya hash + salt di **Script Properties**, bersama secret sesi, ID spreadsheet & folder (tidak ada di kode atau GitHub) (bukan di kode atau GitHub). Jangan menambah editor proyek Apps Script sembarangan.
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
| Lupa PIN admin / PIN terkunci | Jalankan `resetPinAdmin` di Apps Script. |
| "…is not defined" saat menjalankan | Ada berkas `.gs` yang belum ditempel/disimpan. |
