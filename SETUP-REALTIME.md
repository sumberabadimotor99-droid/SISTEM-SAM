# Mengaktifkan penyimpanan bersama (realtime) untuk karyawan

Berlaku untuk **Spin Giveaway** dan **Chat Member Grosir**. Sebelum ini datanya hanya di browser masing-masing.
Sesudah ini: semua karyawan melihat daftar yang sama dan perubahan muncul langsung.

Pakai proyek Firebase **baru dan terpisah**. Data Promo Member dan Pesanan tidak disentuh.
Gratis (paket Spark) sudah cukup untuk pemakaian ini. Tidak ada password atau kunci rahasia yang masuk repo.

## Langkah (sekali saja, sekitar 10 menit)
1. Buka https://console.firebase.google.com lalu **Add project**. Nama bebas, misalnya `sam-hub`. Matikan Google Analytics.
2. Menu **Build > Firestore Database > Create database**. Pilih lokasi `asia-southeast2 (Jakarta)`, mode **production**.
3. Tab **Rules**: hapus isinya, tempel isi file `hub-firestore.rules` dari repo ini, lalu **Publish**.
4. Menu **Build > Authentication > Get started > Email/Password > Enable**.
5. Tab **Users > Add user**: isi email `USERNAME@sam.local` (misalnya `karyawan@sam.local`) dan password minimal 6 karakter.
   Karyawan cukup mengetik **username** saja (`karyawan`); hub menambahkan `@sam.local` sendiri.
   Satu akun ini dipakai semua karyawan. Mau akun terpisah per karyawan: tambah user lain, misalnya `budi@sam.local`.
   Catat passwordnya di tempat aman, jangan ditulis di repo atau chat.
6. Ikon roda gigi **Project settings > General > Your apps > Web (</>)**. Daftarkan aplikasi web, lalu salin blok `firebaseConfig`.
   Nilai ini memang publik (sama seperti di situs lain), aman ditempel ke repo.
7. Kirim blok `firebaseConfig` itu ke Claude, atau tempel sendiri di `config.js` pada baris `hubdata: null,` menjadi:
   ```js
   hubdata: { apiKey: "...", authDomain: "...", projectId: "...", storageBucket: "...", messagingSenderId: "...", appId: "..." },
   ```
8. Di tiap HP/laptop karyawan: buka Spin Giveaway atau Chat Member Grosir, isi username + password di kotak "Hubungkan penyimpanan bersama". Cukup sekali per perangkat.

## Nomor lama yang sudah ada di browser
Setelah terhubung, kalau browser itu punya nomor yang belum ada di penyimpanan bersama, muncul tombol **Unggah**. Tekan satu kali di satu perangkat saja.

## Cara kerjanya
- Chat Member Grosir: tiap nomor satu catatan, jadi dua karyawan yang mengubah baris berbeda tidak saling menimpa. Nomor dobel otomatis terdeteksi.
- Spin Giveaway: daftar hadiah/peserta dan hasil dibagi. Tema dan tampilan tetap per perangkat. Kalau dua orang mengetik di kotak yang sama bersamaan, yang terakhir menang.
- Kalau internet putus, perubahan ditahan dan terkirim otomatis saat sambungan kembali (selama halaman tidak ditutup).
- Siapa pun yang memegang username + password bisa membaca dan mengubah data ini. Ganti password di Authentication kalau ada karyawan yang berhenti.
