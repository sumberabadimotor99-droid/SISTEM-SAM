// ===== PENGATURAN HUB ADMIN SUMBER ABADI =====
// Link situs lama TIDAK berubah. Hub ini hanya membukanya di dalam satu halaman.
window.HUB = {
  username: "sam",
  // SHA-256 dari "username:password". Ganti lewat halaman ganti-password.html
  hash: "3c353c9bd420ac5d17891029d4f4a79210195c4c3afa0317931eb4059017ab85",
  modules: [
    { grup: "Bengkel", id: "pesanan", nama: "Pesanan", ikon: "🛒", url: "https://harga-grosir.web.app/admin",
      ket: "Pantau pesanan harga grosir" },
    { grup: "Bengkel", id: "member", nama: "Member & Chat", ikon: "👥", url: "https://sumberabadimotor99-droid.github.io/PROMO-MEMBER/",
      ket: "Member yang sudah daftar + kirim chat WhatsApp" },
    { grup: "Komunitas", id: "jadwal", nama: "Public Gold", ikon: "🪙", url: "https://ruang-emas-jadwal-zoom-2026.tinaleontin1627.chatgpt.site/admin?bulan=2026-12",
      ket: "Jadwal pembicara komunitas" }
    // Tambah situs baru: salin satu baris { id, nama, ikon, url, ket } di atas
  ]
};
