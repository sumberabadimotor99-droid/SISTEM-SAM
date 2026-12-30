// Service worker hub: hanya untuk menampilkan notifikasi pesanan baru (tidak menyimpan cache, tidak mengubah halaman).
// Pengait fetch kosong: syarat pemasangan sebagai aplikasi di sebagian browser; tidak menyimpan cache.
self.addEventListener("fetch", () => {});
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
    for (const c of list) { if ("focus" in c) { c.postMessage({ go: "pesanan" }); return c.focus(); } }
    return self.clients.openWindow("./#pesanan");
  }));
});
