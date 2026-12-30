// ===== PENGATURAN HUB ADMIN SUMBER ABADI =====
// Link situs lama TIDAK berubah. Hub ini hanya membukanya di dalam satu halaman.
window.HUB = {
  username: "admin sam",
  // SHA-256 dari "username:password". Ganti lewat halaman ganti-password.html
  hash: "37944f32022de8ddb73e65b8ec0f8d8cec9db8258ec21c9010ca8cd5cdd1822e",
  // Konfigurasi web Firebase kedua situs (nilai ini memang publik, sama seperti di situsnya).
  // Hub hanya MEMBACA data; tidak menulis/mengubah apa pun.
  firebase: {
    // Penyimpanan bersama untuk Spin & Chat Member Grosir (proyek Firebase khusus hub).
    // Kosongkan = data hanya di browser. Cara mengisi: lihat SETUP-REALTIME.md
    hubdata: {
      "apiKey": "AIzaSyDrSyWXd807sNulDLm68hS0aDafCkpL8Hg",
      "authDomain": "sistem-sam.firebaseapp.com",
      "projectId": "sistem-sam",
      "storageBucket": "sistem-sam.firebasestorage.app",
      "messagingSenderId": "791078056071",
      "appId": "1:791078056071:web:578db6aac8728070538822"
    },
    pesanan: {
      "apiKey": "AIzaSyAP3oxQRkEUGr0YGUyjdMzhOUC530_SEH8",
      "authDomain": "harga-grosir.firebaseapp.com",
      "projectId": "harga-grosir",
      "storageBucket": "harga-grosir.firebasestorage.app",
      "messagingSenderId": "783289784214",
      "appId": "1:783289784214:web:9c10971e6b24bbfd152fb7"
    },
    member: {
      "apiKey": "AIzaSyCq_y7P6-VHDJoY3nfQIiJpA9GJBRaVeYc",
      "authDomain": "promo-member-sam-c43fa.firebaseapp.com",
      "projectId": "promo-member-sam-c43fa",
      "storageBucket": "promo-member-sam-c43fa.firebasestorage.app",
      "messagingSenderId": "571054543236",
      "appId": "1:571054543236:web:0f8459a0aeb3bf43d68dd1"
    }
  },
  modules: [
    { grup: "Bengkel", id: "pesanan", nama: "Pesanan", ikon: "🛒", url: "https://harga-grosir.web.app/admin",
      ket: "Pantau pesanan. Ubah harga di menu Daftar Harga" },
    { grup: "Bengkel", id: "member", nama: "Member & Chat", ikon: "👥", url: "member-baru/",
      ket: "Member yang sudah daftar, kirim chat WhatsApp, dan promo bengkel" },
    { grup: "Bengkel", id: "promo", nama: "Promo Bengkel", ikon: "", url: "", sembunyi: true, nav: "member",
      ket: "Daftar promo (cuci motor, servis CVT, dll) dan teks pesannya. Bisa diganti kapan saja", panel: true },
    // panel:true = halaman buatan hub sendiri (tidak membuka situs luar). tab:true = dibuka di tab baru.
    { grup: "Alat", id: "spin", nama: "Spin Giveaway", ikon: "", url: "",
      ket: "Putar hadiah atau pemenang. Daftar diisi sendiri", panel: true },
    { grup: "Alat", id: "tawar", nama: "Chat Member Grosir", ikon: "", url: "",
      ket: "Daftar nomor bengkel + naskah pesan. Kirim sendiri lewat WhatsApp", panel: true },
    { grup: "Pesan", id: "repliz", nama: "Pesan IG & TikTok", ikon: "", url: "https://repliz.com/user/dashboard",
      ket: "Cek DM dan balas otomatis lewat Repliz. Dibuka di tab baru", tab: true }
  ]
};
