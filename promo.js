// Promo Toko: daftar promo (cuci motor, servis CVT, dll) + teks pesan WhatsApp yang bisa diganti kapan saja.
// Hub TIDAK mengirim apa pun: pemilik menyalin pesan lalu menempelnya sendiri (misalnya ke Siaran WhatsApp Business).
// Tersimpan di browser; kalau penyimpanan bersama aktif, dibagi ke semua karyawan lewat dokumen meta/promo.
(() => {
  const root = document.getElementById("panel-promo");
  if (!root) return;
  const KEY = "sam_promo_v1";
  const EMO = ["\u{1f44b}", "\u{2705}", "\u{1f60a}", "\u{1f64f}", "\u{1f525}", "\u{1f527}", "\u{1f6b2}", "\u{1f4c5}"];
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const tglId = s => { const d = new Date(s + "T00:00:00"); return isNaN(d) ? "" : d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }); };
  const sisa = s => { if (!s) return ""; const d = new Date(s + "T23:59:59"); if (isNaN(d)) return ""; const n = Math.ceil((d - new Date()) / 864e5); return n < 0 ? "Sudah berakhir" : n === 0 ? "Berakhir hari ini" : "Sisa " + n + " hari"; };
  const gen = p => "Halo {nama}! \u{1f44b}\n\nAda PROMO " + (p.judul || "...") + " di SUMBER ABADI MOTOR Samarinda! \u{1f527}\n" + (p.isi ? "\n" + p.isi + "\n" : "") + (p.sampai ? "\n\u{1f4c5} Berlaku sampai " + tglId(p.sampai) + "\n" : "") + "\nYuk mampir ke bengkel kami. Kami tunggu ya Kak! \u{1f64f}\n\nSalam,\nSUMBER ABADI MOTOR";
  let list = [];
  try { list = JSON.parse(localStorage.getItem(KEY) || "[]"); if (!Array.isArray(list)) list = []; } catch { list = []; }
  let synced = false, unsubs = [], timer = 0, lastTa = null;
  const useSync = () => synced && window.HubSync && window.HubSync.state === "on";
  const saveLocal = () => localStorage.setItem(KEY, JSON.stringify(list));
  const push = () => { saveLocal(); if (useSync()) { clearTimeout(timer); timer = setTimeout(() => window.HubSync.setDoc("meta/promo", { json: JSON.stringify(list) }), 600); } };

  root.innerHTML = `
  <div class="tw pm">
    <div class="sync" data-sync></div>
    <section class="tw-box">
      <h3 class="sec">Promo yang sedang berjalan</h3>
      <p class="tw-hint">Tambah promo, isi detailnya, lalu tekan <b>Salin pesan</b> dan tempel di WhatsApp (misalnya Siaran WhatsApp Business ke member). Kalau promo ganti, ubah teksnya di sini. Tidak perlu menulis ulang dari awal.</p>
      <div class="tw-emo" id="pm-emo"><span>Tambah emoji ke pesan yang sedang diketik:</span></div>
      <div class="tw-act"><button class="btn" id="pm-add" type="button">+ Tambah promo</button></div>
      <ul class="pm-list" id="pm-list"></ul>
    </section>
  </div>`;
  const $ = id => root.querySelector("#" + id);

  const toast = txt => { let d = document.getElementById("tw-toast"); if (!d) { d = el("div", "tw-toast"); d.id = "tw-toast"; d.setAttribute("role", "status"); document.body.appendChild(d); } d.textContent = txt; d.classList.add("on"); clearTimeout(d._t); d._t = setTimeout(() => d.classList.remove("on"), 4000); };
  const copy = txt => { const ok = () => toast("Pesan sudah disalin. Tempel di WhatsApp dengan Ctrl+V (HP: tahan lalu Tempel)."); const old = () => { const ta = document.createElement("textarea"); ta.value = txt; ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.appendChild(ta); ta.select(); let r = false; try { r = document.execCommand("copy"); } catch (x) {} ta.remove(); r ? ok() : toast("Gagal menyalin otomatis. Blok teks pesan lalu salin manual."); }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, old); else old(); };

  EMO.forEach(e => { const b = el("button", "", e); b.type = "button"; b.setAttribute("aria-label", "Sisipkan emoji " + e);
    b.onmousedown = ev => ev.preventDefault(); // jangan lepas fokus dari kotak pesan
    b.onclick = () => { const ta = lastTa && root.contains(lastTa) ? lastTa : null; if (!ta) { toast("Ketuk dulu kotak pesan yang mau diberi emoji."); return; } const s = ta.selectionStart ?? ta.value.length, en = ta.selectionEnd ?? s; ta.value = ta.value.slice(0, s) + e + ta.value.slice(en); ta.selectionStart = ta.selectionEnd = s + e.length; ta.dispatchEvent(new Event("input")); ta.focus(); };
    $("pm-emo").appendChild(b); });

  function render() {
    const ul = $("pm-list"); ul.textContent = "";
    if (!list.length) { ul.appendChild(el("li", "tw-empty", "Belum ada promo. Tekan \"+ Tambah promo\".")); return; }
    list.forEach(p => {
      const li = el("li", "pm-card" + (p.aktif ? "" : " off"));
      const head = el("div", "pm-head"), st = el("button", "pm-st" + (p.aktif ? " on" : ""), p.aktif ? "Aktif" : "Nonaktif"); st.type = "button";
      st.onclick = () => { p.aktif = !p.aktif; p.t = Date.now(); push(); render(); };
      const sub = el("small", "pm-sisa", sisa(p.sampai)); head.append(el("b", "", p.judul || "Promo tanpa judul"), st);
      const f = (lab, node) => { const l = el("label", "", lab); l.appendChild(node); return l; };
      const inJ = el("input"); inJ.type = "text"; inJ.value = p.judul || ""; inJ.placeholder = "Contoh: Servis CVT Rp25.000";
      const inI = el("textarea"); inI.rows = 2; inI.value = p.isi || ""; inI.placeholder = "Detail promo, misalnya: Servis CVT lengkap cuma Rp25.000, gratis cek kampas";
      const inS = el("input"); inS.type = "date"; inS.value = p.sampai || "";
      const msg = el("textarea", "pm-msg"); msg.rows = 8; msg.value = p.pesan || ""; msg.setAttribute("aria-label", "Teks pesan WhatsApp");
      [inI, msg].forEach(t => t.addEventListener("focus", () => { lastTa = t; })); 
      const upd = (k, v) => { p[k] = v; p.t = Date.now(); push(); };
      inJ.oninput = () => { upd("judul", inJ.value); head.firstChild.textContent = inJ.value || "Promo tanpa judul"; };
      inI.oninput = () => upd("isi", inI.value);
      inS.onchange = () => { upd("sampai", inS.value); sub.textContent = sisa(p.sampai); };
      msg.oninput = () => upd("pesan", msg.value);
      const act = el("div", "tw-act");
      const bc = el("button", "btn", "Salin pesan"); bc.type = "button"; bc.onclick = () => copy((p.pesan || "").split("{nama}").join("Kak"));
      const ba = el("button", "", "Isi pesan otomatis dari data di atas"); ba.type = "button"; ba.onclick = () => { if (p.pesan && p.pesan !== gen(p) && !confirm("Ganti teks pesan yang sekarang dengan teks otomatis?")) return; p.pesan = gen(p); p.t = Date.now(); push(); render(); };
      const bw = el("a", "pm-wa", "Buka WhatsApp"); bw.href = "https://wa.me/?text=" + encodeURIComponent((p.pesan || "").split("{nama}").join("Kak")); bw.target = "_blank"; bw.rel = "noopener";
      const bd = el("button", "del", "Hapus promo"); bd.type = "button"; bd.onclick = () => { if (confirm("Hapus promo \"" + (p.judul || "tanpa judul") + "\"?")) { list = list.filter(x => x.id !== p.id); push(); render(); } };
      act.append(bc, ba, bw, bd);
      const note = el("small", "pm-note", "{nama} otomatis jadi \"Kak\" saat disalin.");
      li.append(head, sub, f("Judul promo", inJ), f("Detail promo", inI), f("Berlaku sampai (boleh dikosongkan)", inS), f("Teks pesan WhatsApp (boleh diubah bebas)", msg), note, act);
      ul.appendChild(li);
    });
  }
  $("pm-add").onclick = () => { const p = { id: uid(), judul: "", isi: "", sampai: "", aktif: true, pesan: "", t: Date.now() }; p.pesan = gen(p); list.unshift(p); push(); render(); const f = $("pm-list").querySelector("input"); if (f) f.focus(); };
  list.sort((a, b) => (b.t || 0) - (a.t || 0)); render();

  function startSync() {
    if (synced) return; synced = true;
    unsubs.push(window.HubSync.watchDoc("meta/promo", (d, pend) => {
      if (pend) return;
      if (!d || typeof d.json !== "string") { if (list.length) window.HubSync.setDoc("meta/promo", { json: JSON.stringify(list) }); return; }
      if (root.contains(document.activeElement) && /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return; // jangan ganggu yang sedang mengetik
      try { const r = JSON.parse(d.json); if (Array.isArray(r) && JSON.stringify(r) !== JSON.stringify(list)) { list = r; saveLocal(); render(); } } catch {}
    }));
  }
  function stopSync() { if (!synced) return; unsubs.forEach(f => f()); unsubs = []; synced = false; }
  const initSync = () => { if (!window.HubSync) return; const go = st => st === "on" ? startSync() : stopSync(); window.HubSync.onState(go); go(window.HubSync.state); };
  if (window.HubSync) initSync(); else document.addEventListener("hubsync-ready", initSync, { once: true });
})();
