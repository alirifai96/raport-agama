# Raport Agama SMP An-Nur — Frontend

Aplikasi web (PWA) untuk mengisi dan mencetak raport mata pelajaran Agama SMP An-Nur Tebing Suluh.
Backend: Google Apps Script (REST API JSON) + Google Sheets. Frontend: HTML/CSS/JS murni di GitHub Pages.

- Pengaturan satu-satunya: `js/config.js` → `GAS_API_URL` (URL Aplikasi Web Apps Script berakhiran `/exec`).
- Panduan lengkap: `PANDUAN-INSTALASI.md`.
- Pustaka pihak ketiga (dimuat hanya saat dibutuhkan): jsPDF 2.5.2 (MIT) dan SheetJS 0.20.3 (Apache-2.0) di `js/vendor/`.
