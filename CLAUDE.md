# SISTEM-SAM: Hub Admin Sumber Abadi Motor (catatan serah-terima)

Pemilik: bengkel & toko sparepart/variasi "Sumber Abadi". Bahasa kerja: Indonesia, santai, jelaskan sederhana.
Online: https://sumberabadimotor99-droid.github.io/SISTEM-SAM/ (GitHub Pages dari branch `main`, folder root).

## Apa ini
Satu halaman login (username + password) yang membuka situs admin lama dalam satu tempat via iframe.
Tanpa build; file statis: `index.html`, `app.js`, `live.js`, `sync.js`, `promo.js`, `notify.js`, `sw.js`, `manifest.json`, `style.css`, `config.js`, `ganti-password.html`, `assets/logo.webp`.
Menu diatur di `config.js` (`HUB.modules`). Beranda: kartu menu di atas, "Ringkasan" angka di bawah (`live.js`).

## ATURAN KERAS
- **JANGAN mengubah PROMO-MEMBER** (https://sumberabadimotor99-droid.github.io/PROMO-MEMBER/). Barcode pendaftaran member disebar ke publik; harus tidak terganggu. Hub hanya menampilkannya (iframe) dan hanya MEMBACA datanya.
- Situs harga-grosir (https://harga-grosir.web.app/admin): perubahan tampilannya dikerjakan di chat lain ("sales marketing"), jangan diubah dari sini.
- Hub hanya MEMBACA data Firebase situs lain (collection `orders` di proyek harga-grosir, `member` di proyek promo-member-sam). Jangan menulis ke sana. Pengecualian (izin pemilik): `sync.js` boleh menulis ke proyek Firebase khusus hub (`HUB.firebase.hubdata`, collection `tawar`, `spin`, `meta`) untuk Spin dan Chat Member Grosir. Lihat `SETUP-REALTIME.md`. Sesi Firebase hub memakai app bernama `hub-pesanan` / `hub-member` agar tidak bentrok dengan login asli.
- Jangan simpan password di repo (repo publik). Login hub = hash SHA-256 dari `username:password` di `config.js`; ganti lewat `ganti-password.html`. Password saat ini lemah, pemilik diminta menggantinya.
- Jangan force-push `main`. Git: kerja di `claude/tender-ride-3wubgc`, lalu fast-forward ke `main` (pemilik memilih tanpa pull request).
- Situs Public Gold/jadwal di screenshot awal hanya REFERENSI gaya, bukan menu.

## Status
Selesai: hub + login; menu Pesanan & Member & Chat (iframe); tampilan "Ruang Kelola" (terang, kartu membulat, Plus Jakarta Sans; lihat `PANDUAN-GAYA.md`); lonceng dan lencana pesanan baru + kotak "Perlu perhatian" di Beranda (`live.js`); notifikasi pesanan baru per perangkat (`notify.js` + `sw.js`: spanduk, suara, getar, notifikasi sistem; hanya jalan selama halaman hub terbuka, belum ada push saat tertutup karena butuh server); menu **Promo Bengkel** (dulu Promo Toko; ada daftar paket + tanggal mulai/sampai) (`promo.js`: daftar promo cuci motor/servis CVT dll + teks pesan WA yang bisa diganti; tombol Salin pesan, tersimpan di browser dan dibagi realtime lewat dokumen `meta/promo` di proyek hub, tanpa mengubah aturan Firestore; bagian "Kirim ke member" memakai daftar member yang dibaca `live.js` dari PROMO-MEMBER setelah login di Beranda, `window.HubMembers`, hanya membaca; tanda terkirim hanya di localStorage); menu Alat: **Spin Giveaway** (`spin.js`, layar hasil ala Wrapped) dan **Chat Member Grosir** (`tawar.js`, daftar nomor bengkel, template, tombol buka WhatsApp, kirim manual). Data spin dan penawaran di localStorage browser (ekspor CSV untuk cadangan); kalau `hubdata` diisi di `config.js` maka dibagi realtime ke karyawan lewat Firebase khusus hub (`sync.js`, belum diaktifkan: menunggu pemilik membuat proyeknya).
Ubah harga grosir: sudah ada di situs Pesanan, menu "Daftar Harga". Jangan dibuat ulang di hub (hub hanya membaca).
Dilewati atas keputusan pemilik: iSeller, pengingat servis, DM Instagram via API. Pesan IG/TikTok dan chat otomatis diserahkan ke Repliz; hub hanya punya pintasan "Pesan IG & TikTok" (tab baru, `config.js`). Angka belum terbalas di Beranda baru dibuat kalau Repliz punya API/webhook resmi (belum dicek).
Belum: ganti password kuat (MENDESAK), uji angka asli (Firebase belum diuji dengan akun asli), merapikan tampilan PROMO-MEMBER lewat salinan terpisah (butuh persetujuan pemilik; jangan ubah situs hidup), ambil peserta spin dari daftar member.
Hub bisa dipasang di HP sebagai aplikasi (PWA: `manifest.json`, ikon di `assets/icon-*.png`; Chrome Android: menu ⋮ → Pasang aplikasi / Tambahkan ke layar utama). Bukan file apk. Catatan: font Plus Jakarta Sans dimuat dari Google Fonts (huruf cadangan dipakai bila tidak ada internet).
