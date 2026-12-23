// Notifikasi pesanan baru di perangkat ini: suara, getar, spanduk di layar, dan notifikasi sistem (kalau diizinkan).
// Bekerja selama halaman hub terbuka (boleh di latar belakang). Hanya MEMBACA; tidak mengubah data apa pun.
(() => {
  const K = "sam_notif", KS = "sam_notif_snd";
  const rp = n => "Rp" + Math.round(n || 0).toLocaleString("id-ID");
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const sup = "Notification" in window;
  const perm = () => sup ? Notification.permission : "denied";
  const on = () => localStorage.getItem(K) === "1" && perm() === "granted";
  const snd = () => localStorage.getItem(KS) !== "0";
  let ctx = null, reg = null, flashT = 0, baseTitle = document.title;

  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
    navigator.serviceWorker.register("sw.js").then(r => { reg = r; }).catch(() => {});
    navigator.serviceWorker.addEventListener("message", e => { if (e.data && e.data.go) { const b = document.querySelector('#nav button[data-id="' + e.data.go + '"]'); if (b) b.click(); } });
  }
  const unlock = () => { try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === "suspended") ctx.resume(); } catch {} };
  ["click", "touchstart", "keydown"].forEach(ev => document.addEventListener(ev, unlock, { once: true, passive: true }));
  const beep = () => { if (!ctx) return; try { [0, .28].forEach((d, i) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = "sine"; o.frequency.value = i ? 1175 : 880; g.gain.setValueAtTime(.0001, ctx.currentTime + d); g.gain.exponentialRampToValueAtTime(.35, ctx.currentTime + d + .02); g.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + d + .25); o.connect(g); g.connect(ctx.destination); o.start(ctx.currentTime + d); o.stop(ctx.currentTime + d + .26); }); } catch {} };
  const banner = (title, body) => {
    let b = document.getElementById("nt-banner");
    if (!b) { b = el("div", "nt-banner"); b.id = "nt-banner"; b.setAttribute("role", "alert"); document.body.appendChild(b); }
    b.textContent = ""; const t = el("div", "nt-t"); t.append(el("b", "", title), el("span", "", body));
    const go = el("button", "btn", "Lihat pesanan"); go.type = "button"; go.onclick = () => { b.classList.remove("on"); const n = document.querySelector('#nav button[data-id="pesanan"]'); if (n) n.click(); };
    const x = el("button", "nt-x", "Tutup"); x.type = "button"; x.onclick = () => b.classList.remove("on");
    b.append(t, go, x); b.classList.add("on"); clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove("on"), 30000);
  };
  const flash = n => { clearInterval(flashT); let k = 0; flashT = setInterval(() => { document.title = k++ % 2 ? baseTitle : "(" + n + ") Pesanan baru!"; if (k > 40 || !document.hidden && k > 6) { clearInterval(flashT); document.title = baseTitle; } }, 1000); };
  function alertNew(list) {
    const n = list.length, o = list[0] || {}, nama = o.nama || o.name || o.customer || o.pelanggan || o.toko || "", tot = o.total;
    const title = n > 1 ? n + " pesanan baru!" : "Pesanan baru!";
    const body = n > 1 ? "Ada " + n + " pesanan yang belum diproses." : [nama, tot ? rp(tot) : ""].filter(Boolean).join(" · ") || "Ada pesanan masuk.";
    banner(title, body); flash(n);
    if (on()) {
      if (snd()) beep();
      if (navigator.vibrate) try { navigator.vibrate([200, 100, 200]); } catch {}
      const opt = { body, tag: "sam-pesanan", renotify: true, icon: "assets/logo.webp", badge: "assets/logo.webp" };
      if (reg && reg.showNotification) reg.showNotification(title, opt).catch(() => {});
      else if (sup) try { new Notification(title, opt); } catch {}
    }
  }
  async function enable() {
    if (!sup) return "unsupported";
    unlock();
    const r = perm() === "granted" ? "granted" : await Notification.requestPermission();
    if (r === "granted") { localStorage.setItem(K, "1"); beep(); alertNew([{ nama: "Contoh pelanggan", total: 150000 }]); }
    return r;
  }
  function paint() {
    const home = document.getElementById("home"); if (!home) return;
    let box = document.getElementById("nt-box");
    if (!box) { box = el("div", "nt-box"); box.id = "nt-box"; const a = home.querySelector("#attn"); if (a) a.before(box); else return; }
    box.textContent = "";
    const p = perm(), h = el("b", "", "Notifikasi pesanan baru di perangkat ini");
    const s = el("span", "");
    if (!sup) s.textContent = "Browser ini belum mendukung notifikasi. Spanduk di layar tetap muncul saat halaman terbuka.";
    else if (p === "denied") s.textContent = "Notifikasi diblokir di pengaturan browser. Buka pengaturan situs (ikon gembok di alamat), ubah Notifikasi jadi Izinkan, lalu muat ulang.";
    else if (on()) s.textContent = "Aktif. Saat ada pesanan baru, perangkat ini berbunyi dan menampilkan pemberitahuan selama halaman hub terbuka.";
    else s.textContent = "Belum aktif. Nyalakan di setiap HP/komputer yang mau diberi tahu (milik Bapak dan karyawan).";
    box.append(h, s);
    const row = el("div", "nt-row");
    if (sup && p !== "denied") {
      const b = el("button", on() ? "" : "btn", on() ? "Matikan" : "Aktifkan notifikasi"); b.type = "button";
      b.onclick = async () => { if (on()) localStorage.setItem(K, "0"); else await enable(); paint(); };
      row.appendChild(b);
      if (on()) {
        const t = el("button", "", "Coba bunyi"); t.type = "button"; t.onclick = () => { unlock(); beep(); alertNew([{ nama: "Contoh pelanggan", total: 150000 }]); }; row.appendChild(t);
        const l = el("label", "nt-snd"); const c = el("input"); c.type = "checkbox"; c.checked = snd(); c.onchange = () => localStorage.setItem(KS, c.checked ? "1" : "0"); l.append(c, " Pakai suara"); row.appendChild(l);
      }
    }
    box.appendChild(row);
    // notifikasi saat hub tertutup: lewat aplikasi ntfy (gratis). Kode topik hanya disimpan di perangkat ini, tidak di repo.
    const d = el("details", "nt-ntfy"); const sm = el("summary", "", "Notifikasi saat hub ditutup (aplikasi ntfy)"); d.appendChild(sm);
    const ol = el("ol"); ["Pasang aplikasi ntfy (gratis) di HP, dari Play Store atau App Store.", "Buka ntfy, tekan +, lalu tulis kode topik dari pemilik dan tekan Berlangganan.", "Setiap ada pesanan baru, HP berbunyi walau hub dan browser tertutup. Pasang ini di HP pemilik dan karyawan."].forEach(x => ol.appendChild(el("li", "", x))); d.appendChild(ol);
    const inp = el("input"); inp.type = "text"; inp.placeholder = "Tempel kode topik di sini untuk uji coba"; inp.autocomplete = "off"; inp.autocapitalize = "none"; inp.spellcheck = false; inp.value = localStorage.getItem("sam_ntfy") || ""; inp.setAttribute("aria-label", "Kode topik ntfy");
    const bt = el("button", "", "Kirim notifikasi percobaan"); bt.type = "button"; const msg = el("small", "", "");
    bt.onclick = async () => { const v = inp.value.trim().replace(/[^A-Za-z0-9_-]/g, ""); if (!v) { msg.textContent = "Isi kode topik dulu."; return; } localStorage.setItem("sam_ntfy", v); msg.textContent = "Mengirim…";
      try { const r = await fetch("https://ntfy.sh/" + v, { method: "POST", headers: { Title: "Percobaan notifikasi", Priority: "high", Tags: "bell" }, body: "Kalau ini muncul di HP, notifikasi saat hub tertutup sudah jalan." }); msg.textContent = r.ok ? "Terkirim. Cek HP yang sudah memasang ntfy." : "Gagal mengirim (kode " + r.status + ")."; } catch { msg.textContent = "Gagal mengirim. Cek koneksi internet."; } };
    d.append(inp, bt, msg); box.appendChild(d);
  }
  document.addEventListener("hubhome", paint);
  window.HubNotify = { orders: alertNew, enable, paint };
  paint();
})();
