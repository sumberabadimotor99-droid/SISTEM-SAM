// ===== PENGATURAN HUB ADMIN SUMBER ABADI =====
// Link situs lama TIDAK berubah. Hub ini hanya membukanya di dalam satu halaman.
window.HUB = {
  username: "admin sam",
  // SHA-256 dari "username:password". Ganti lewat halaman ganti-password.html
  hash: "37944f32022de8ddb73e65b8ec0f8d8cec9db8258ec21c9010ca8cd5cdd1822e",
  modules: [
    { grup: "Bengkel", id: "pesanan", nama: "Pesanan", ikon: "🛒", url: "https://harga-grosir.web.app/admin",
      ket: "Pantau pesanan harga grosir" },
    { grup: "Bengkel", id: "member", nama: "Member & Chat", ikon: "👥", url: "https://sumberabadimotor99-droid.github.io/PROMO-MEMBER/",
      ket: "Member yang sudah daftar + kirim chat WhatsApp" }
    // Tambah menu baru (mis. ubah harga): salin satu baris { grup, id, nama, ikon, url, ket } di atas
  ]
};
