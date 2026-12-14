# SISTEM-SAM: Hub Admin Sumber Abadi Motor (catatan serah-terima)

Pemilik: bengkel & toko sparepart/variasi "Sumber Abadi". Bahasa kerja: Indonesia, santai, jelaskan sederhana.
Online: https://sumberabadimotor99-droid.github.io/SISTEM-SAM/ (GitHub Pages dari branch `main`, folder root).

## Apa ini
Satu halaman login (username + password) yang membuka situs admin lama dalam satu tempat via iframe.
Tanpa build; file statis: `index.html`, `app.js`, `live.js`, `style.css`, `config.js`, `ganti-password.html`, `assets/logo.webp`.
Menu diatur di `config.js` (`HUB.modules`). Beranda: kartu menu di atas, "Ringkasan" angka di bawah (`live.js`).

## ATURAN KERAS
- **JANGAN mengubah PROMO-MEMBER** (https://sumberabadimotor99-droid.github.io/PROMO-MEMBER/). Barcode pendaftaran member disebar ke publik; harus tidak terganggu. Hub hanya menampilkannya (iframe) dan hanya MEMBACA datanya.
- Situs harga-grosir (https://harga-grosir.web.app/admin): perubahan tampilannya dikerjakan di chat lain ("sales marketing"), jangan diubah dari sini.
- Hub hanya membaca data Firebase (collection `orders` di proyek harga-grosir, `member` di proyek promo-member-sam). Jangan menulis. Sesi Firebase hub memakai app bernama `hub-pesanan` / `hub-member` agar tidak bentrok dengan login asli.
- Jangan simpan password di repo (repo publik). Login hub = hash SHA-256 dari `username:password` di `config.js`; ganti lewat `ganti-password.html`. Password saat ini lemah, pemilik diminta menggantinya.
- Jangan force-push `main`. Git: kerja di `claude/tender-ride-3wubgc`, lalu fast-forward ke `main` (pemilik memilih tanpa pull request).
- Situs Public Gold/jadwal di screenshot awal hanya REFERENSI gaya, bukan menu.

## Status
Selesai: hub + login, menu Pesanan & Member & Chat, Beranda dirapikan, ringkasan angka (belum diuji dengan akun asli).
Belum: ganti password kuat, uji angka asli, notifikasi pesanan baru, PWA (pasang di HP), menu "ubah harga" (tunggu link dari pemilik).
Pemilik ingin memakai skill bernama "Genjutsu" untuk merapikan; skill itu tidak terlihat di sesi sebelumnya.
