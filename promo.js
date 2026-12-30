// Promo Bengkel: daftar promo (cuci motor, servis CVT, dll) + teks pesan WhatsApp yang bisa diganti kapan saja.
// Hub TIDAK mengirim apa pun: pemilik menyalin pesan lalu menempelnya sendiri (misalnya ke Siaran WhatsApp Business).
// Tersimpan di browser; kalau penyimpanan bersama aktif, dibagi ke semua karyawan lewat dokumen meta/promo.
(() => {
  const root = document.getElementById("panel-promo");
  if (!root) return;
  const KEY = "sam_promo_v1";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const tglId = s => { const d = new Date(s + "T00:00:00"); return isNaN(d) ? "" : d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }); };
  const sisa = s => { if (!s) return ""; const d = new Date(s + "T23:59:59"); if (isNaN(d)) return ""; const n = Math.ceil((d - new Date()) / 864e5); return n < 0 ? "Sudah berakhir" : n === 0 ? "Berakhir hari ini" : "Sisa " + n + " hari"; };
  const paketTxt = p => (p.paket || []).filter(k => k.nama || k.harga || k.isi).map(k => "\n*" + [k.nama, k.harga].filter(Boolean).join(" - ") + "*\n" + String(k.isi || "").split("\n").map(s => s.trim()).filter(Boolean).map(s => "- " + s).join("\n")).join("\n");
  const kapan = p => p.mulai && p.sampai ? "Berlaku tanggal " + tglId(p.mulai) + " sampai " + tglId(p.sampai) + "." : p.sampai ? "Berlaku sampai " + tglId(p.sampai) + "." : p.mulai ? "Mulai tanggal " + tglId(p.mulai) + "." : "";
  const gen = p => "Halo Kak {nama}!\n\nAda PROMO " + (p.judul || "...") + " di SUMBER ABADI MOTOR Samarinda.\n" + (p.isi ? "\n" + p.isi + "\n" : "") + (paketTxt(p) ? paketTxt(p) + "\n" : "") + (kapan(p) ? "\n" + kapan(p) + "\n" : "") + "\nYuk mampir ke bengkel kami. Kami tunggu ya Kak.\n\nSalam,\nSUMBER ABADI MOTOR";
  const fill = (msg, nama) => nama ? (msg || "").split("{nama}").join(nama) : (msg || "").split(" {nama}").join("").split("{nama}").join("");
  let list = [];
  try { list = JSON.parse(localStorage.getItem(KEY) || "[]"); if (!Array.isArray(list)) list = []; } catch { list = []; }
  let synced = false, unsubs = [], timer = 0;
  const useSync = () => synced && window.HubSync && window.HubSync.state === "on";
  const saveLocal = () => localStorage.setItem(KEY, JSON.stringify(list));
  const push = () => { saveLocal(); if (useSync()) { clearTimeout(timer); timer = setTimeout(() => window.HubSync.setDoc("meta/promo", { json: JSON.stringify(list) }), 600); } };

  root.innerHTML = `
  <div class="tw pm">
    <div class="sync" data-sync></div>
    <section class="tw-box">
      <h3 class="sec">Promo Bengkel</h3>
      <p class="tw-hint">Ini khusus promo bengkel (servis, cuci motor, paket, dll), terpisah dari promo ulang tahun dan tanggal kembar di Promo Member. Tambah promo, isi detailnya (boleh pakai daftar paket), lalu tekan <b>Salin pesan</b> dan tempel di WhatsApp (misalnya Siaran WhatsApp Business ke member). Kalau promo ganti, ubah teksnya di sini. Tidak perlu menulis ulang dari awal.</p>
      <div class="tw-act"><button class="btn" id="pm-add" type="button">+ Tambah promo</button></div>
      <ul class="pm-list" id="pm-list"></ul>
    </section>
    <section class="tw-box" id="pm-send">
      <h3 class="sec">Kirim ke member</h3>
      <div id="pm-sendbody"></div>
    </section>
  </div>`;
  const $ = id => root.querySelector("#" + id);

  const toast = txt => { let d = document.getElementById("tw-toast"); if (!d) { d = el("div", "tw-toast"); d.id = "tw-toast"; d.setAttribute("role", "status"); document.body.appendChild(d); } d.textContent = txt; d.classList.add("on"); clearTimeout(d._t); d._t = setTimeout(() => d.classList.remove("on"), 4000); };
  const copy = txt => { const ok = () => toast("Pesan sudah disalin. Tempel di WhatsApp dengan Ctrl+V (HP: tahan lalu Tempel)."); const old = () => { const ta = document.createElement("textarea"); ta.value = txt; ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.appendChild(ta); ta.select(); let r = false; try { r = document.execCommand("copy"); } catch (x) {} ta.remove(); r ? ok() : toast("Gagal menyalin otomatis. Blok teks pesan lalu salin manual."); }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, old); else old(); };

  function render() {
    const ul = $("pm-list"); ul.textContent = "";
    if (!list.length) { ul.appendChild(el("li", "tw-empty", "Belum ada promo. Tekan \"+ Tambah promo\".")); return; }
    list.forEach(p => {
      const li = el("li", "pm-card" + (p.aktif ? "" : " off"));
      const head = el("div", "pm-head"), st = el("button", "pm-st" + (p.aktif ? " on" : ""), p.aktif ? "Aktif" : "Nonaktif"); st.type = "button";
      st.onclick = () => { p.aktif = !p.aktif; p.t = Date.now(); push(); render(); renderSend(); };
      const sub = el("small", "pm-sisa", sisa(p.sampai)); head.append(el("b", "", p.judul || "Promo tanpa judul"), st);
      const f = (lab, node) => { const l = el("label", "", lab); l.appendChild(node); return l; };
      const inJ = el("input"); inJ.type = "text"; inJ.value = p.judul || ""; inJ.placeholder = "Contoh: Servis CVT Rp25.000";
      const inI = el("textarea"); inI.rows = 2; inI.value = p.isi || ""; inI.placeholder = "Detail promo, misalnya: Servis CVT lengkap cuma Rp25.000, gratis cek kampas";
      const inS = el("input"); inS.type = "date"; inS.value = p.sampai || "";
      const inM = el("input"); inM.type = "date"; inM.value = p.mulai || "";
      const pk = el("div", "pm-pk"); p.paket = Array.isArray(p.paket) ? p.paket : [];
      const msg = el("textarea", "pm-msg"); msg.rows = 8; msg.value = p.pesan || ""; msg.setAttribute("aria-label", "Teks pesan WhatsApp");
            const upd = (k, v) => { const was = !p.pesan || p.pesan === gen(p); p[k] = v; p.t = Date.now(); if (was) { p.pesan = gen(p); msg.value = p.pesan; } push(); renderList(); };
      inJ.oninput = () => { upd("judul", inJ.value); head.firstChild.textContent = inJ.value || "Promo tanpa judul"; };
      inJ.onchange = () => renderSend();
      inI.oninput = () => upd("isi", inI.value);
      inS.onchange = () => { upd("sampai", inS.value); sub.textContent = sisa(p.sampai); };
      inM.onchange = () => upd("mulai", inM.value);
      const drawPk = () => {
        pk.textContent = "";
        p.paket.forEach((k, ix) => {
          const row = el("div", "pm-pkrow");
          const a = el("input"); a.type = "text"; a.placeholder = "Nama paket, misal: Paket 1"; a.value = k.nama || ""; a.oninput = () => upd("paket", p.paket.map((x, y) => y === ix ? { ...x, nama: a.value } : x));
          const h = el("input"); h.type = "text"; h.placeholder = "Harga, misal: Rp100rb"; h.value = k.harga || ""; h.oninput = () => upd("paket", p.paket.map((x, y) => y === ix ? { ...x, harga: h.value } : x));
          const s = el("textarea"); s.rows = 3; s.placeholder = "Isi paket, satu baris satu item:\nServis CVT\nOli mesin 0,8L\nOli gardan"; s.value = k.isi || ""; s.oninput = () => upd("paket", p.paket.map((x, y) => y === ix ? { ...x, isi: s.value } : x));
          const d = el("button", "del", "Hapus paket"); d.type = "button"; d.onclick = () => { upd("paket", p.paket.filter((x, y) => y !== ix)); drawPk(); };
          row.append(a, h, s, d); pk.appendChild(row);
        });
        const ad = el("button", "", "+ Tambah paket"); ad.type = "button"; ad.onclick = () => { upd("paket", p.paket.concat([{ nama: "Paket " + (p.paket.length + 1), harga: "", isi: "" }])); drawPk(); };
        pk.appendChild(ad);
      };
      drawPk();
      msg.oninput = () => upd("pesan", msg.value);
      const act = el("div", "tw-act");
      const bc = el("button", "btn", "Salin pesan"); bc.type = "button"; bc.onclick = () => copy(fill(p.pesan, ""));
      const ba = el("button", "", "Isi pesan otomatis dari data di atas"); ba.type = "button"; ba.onclick = () => { if (p.pesan && p.pesan !== gen(p) && !confirm("Ganti teks pesan yang sekarang dengan teks otomatis?")) return; p.pesan = gen(p); p.t = Date.now(); push(); render(); };
      const bw = el("a", "pm-wa", "Buka WhatsApp"); bw.href = "https://wa.me/?text=" + encodeURIComponent(fill(p.pesan, "")); bw.target = "_blank"; bw.rel = "noopener";
      const bd = el("button", "del", "Hapus promo"); bd.type = "button"; bd.onclick = () => { if (confirm("Hapus promo \"" + (p.judul || "tanpa judul") + "\"?")) { list = list.filter(x => x.id !== p.id); push(); render(); } };
      act.append(bc, ba, bw, bd);
      const note = el("small", "pm-note", "{nama} otomatis diganti nama member saat dikirim ke member. Kalau disalin umum, bagian nama dihilangkan.");
      li.append(head, sub, f("Judul promo", inJ), f("Detail promo", inI), f("Daftar paket (kalau promonya berupa paket)", pk), f("Berlaku mulai (boleh dikosongkan)", inM), f("Berlaku sampai (boleh dikosongkan)", inS), f("Teks pesan WhatsApp (boleh diubah bebas)", msg), note, act);
      ul.appendChild(li);
    });
  }
  $("pm-add").onclick = () => { const p = { id: uid(), judul: "", isi: "", paket: [], mulai: "", sampai: "", aktif: true, pesan: "", t: Date.now() }; p.pesan = gen(p); list.unshift(p); push(); render(); const f = $("pm-list").querySelector("input"); if (f) f.focus(); };
  list.sort((a, b) => (b.t || 0) - (a.t || 0)); render();

  // ----- kirim ke member (daftar member dibaca dari PROMO-MEMBER lewat Beranda > Ringkasan > Member; hanya membaca) -----
  const viaKey = "sam_tawar_via", via = () => { const v = localStorage.getItem(viaKey); return v === "web" || v === "copy" ? v : "wa"; };
  const SK = id => "sam_promo_sent_" + id;
  const getSent = id => { try { return JSON.parse(localStorage.getItem(SK(id)) || "{}"); } catch { return {}; } };
  const setSent = (id, o) => localStorage.setItem(SK(id), JSON.stringify(o));
  const hpTxt = n => String(n).startsWith("62") ? "0" + String(n).slice(2) : String(n);
  let selId = "", q = "";
  // Daftar member: dari login Member di Beranda (terbaru), atau salinan terakhir yang disimpan di perangkat dan dibagi ke karyawan lewat proyek hub (nama + nomor saja).
  const MK = "sam_members_cache";
  const readCache = () => { try { const c = JSON.parse(localStorage.getItem(MK) || "null"); return c && Array.isArray(c.list) ? c : null; } catch { return null; } };
  const live = () => (window.HubMembers && window.HubMembers.list) || null;
  const members = () => live() || (readCache() || {}).list || null;
  const fromCache = () => !live() && !!readCache();
  const pushMembers = () => { const l = live(); if (!l) return; const c = { t: Date.now(), list: l }; try { localStorage.setItem(MK, JSON.stringify(c)); } catch {} if (useSync()) window.HubSync.setDoc("meta/members", { json: JSON.stringify(l), t: c.t }); };
  function renderSend() {
    const body = $("pm-sendbody"); if (!body) return;
    if (body.contains(document.activeElement) && document.activeElement.tagName === "INPUT") { renderList(); return; }
    body.textContent = "";
    const ms = members();
    if (!ms) {
      body.append(el("p", "tw-hint", "Daftar member belum ada di perangkat ini. Pemilik cukup sekali: di Beranda, bagian Ringkasan, tekan Hubungkan di kartu Member dan masuk dengan email dan PIN seperti di Promo Member. Setelah itu daftarnya tersimpan dan ikut tampil di perangkat karyawan, tinggal klik Kirim WA."));
      const b = el("button", "btn", "Buka Beranda"); b.type = "button"; b.onclick = () => { const h = document.querySelector('#nav button[data-id="home"]'); if (h) h.click(); }; body.appendChild(b); return;
    }
    const act = list.filter(p => p.aktif);
    if (!act.length) { body.append(el("p", "tw-hint", "Belum ada promo yang aktif. Buat promo di atas dan pastikan statusnya Aktif.")); return; }
    if (!act.some(p => p.id === selId)) selId = act[0].id;
    const sel = el("select"); sel.setAttribute("aria-label", "Promo yang dikirim");
    act.forEach(p => { const o = el("option", "", p.judul || "Promo tanpa judul"); o.value = p.id; o.selected = p.id === selId; sel.appendChild(o); });
    sel.onchange = () => { selId = sel.value; renderSend(); };
    const vs = el("select"); vs.setAttribute("aria-label", "Buka WhatsApp lewat");
    [["wa", "WhatsApp biasa (HP / aplikasi)"], ["web", "WhatsApp Web (browser komputer)"], ["copy", "Aplikasi Desktop: pesan disalin, tempel dengan Ctrl+V"]].forEach(([k, n]) => { const o = el("option", "", n); o.value = k; o.selected = k === via(); vs.appendChild(o); });
    vs.onchange = () => { localStorage.setItem(viaKey, vs.value); renderList(); };
    const l1 = el("label", "", "Promo yang dikirim"); l1.appendChild(sel);
    const l2 = el("label", "", "Tombol Kirim WA membuka lewat"); l2.appendChild(vs);
    const qi = el("input"); qi.type = "search"; qi.placeholder = "Cari nama atau nomor member"; qi.setAttribute("aria-label", "Cari member"); qi.value = q; qi.oninput = () => { q = qi.value; renderList(); };
    const prog = el("div", "pm-prog"); prog.id = "pm-prog";
    const ul = el("ul", "pm-mem"); ul.id = "pm-mem";
    const rs = el("button", "", "Kosongkan tanda terkirim untuk promo ini"); rs.type = "button"; rs.onclick = () => { if (confirm("Hapus semua tanda terkirim untuk promo ini? (hanya di perangkat ini)")) { setSent(selId, {}); renderList(); } };
    body.append(l1, l2, qi, prog, ul, rs);
    if (fromCache()) { const c = readCache(); body.append(el("p", "tw-hint", "Daftar member dari data terakhir (" + new Date(c.t).toLocaleDateString("id-ID", { day: "numeric", month: "long" }) + "). Member yang baru daftar muncul setelah pemilik menghubungkan kartu Member di Beranda.")); }
    renderList();
  }
  function renderList() {
    const ul = $("pm-mem"), prog = $("pm-prog"), ms = members(), p = list.find(x => x.id === selId); if (!ul || !ms || !p) return;
    const sent = getSent(p.id), done = ms.filter(m => sent[m.nomor]).length, qq = q.trim().toLowerCase(), qd = qq.replace(/\D/g, "");
    prog.textContent = done + " dari " + ms.length + " member sudah dikirimi promo ini (tanda ini tersimpan di perangkat ini)";
    const show = ms.filter(m => !qq || (m.nama || "").toLowerCase().includes(qq) || (qd.length >= 3 && (m.nomor.includes(qd) || hpTxt(m.nomor).includes(qd)))).sort((a, b) => (sent[a.nomor] ? 1 : 0) - (sent[b.nomor] ? 1 : 0) || (a.nama || "").localeCompare(b.nama || ""));
    ul.textContent = "";
    if (!show.length) { ul.appendChild(el("li", "tw-empty", ms.length ? "Tidak ada member yang cocok." : "Belum ada member.")); return; }
    show.slice(0, 100).forEach(m => {
      const li = el("li", "pm-m" + (sent[m.nomor] ? " done" : "")), who = el("div", "who"); who.append(el("b", "", m.nama || "Tanpa nama"), el("span", "", hpTxt(m.nomor)));
      const msg = fill(p.pesan, m.nama || "");
      const a = el("a", "wa", sent[m.nomor] ? "Terkirim" : "Kirim WA");
      a.href = via() === "copy" ? "https://wa.me/" + m.nomor : (via() === "web" ? "https://web.whatsapp.com/send?phone=" + m.nomor + "&text=" : "https://wa.me/" + m.nomor + "?text=") + encodeURIComponent(msg);
      a.target = "_blank"; a.rel = "noopener";
      a.onclick = () => { if (via() === "copy") copy(msg); const s = getSent(p.id); s[m.nomor] = 1; setSent(p.id, s); setTimeout(renderList, 400); };
      li.append(who, a); ul.appendChild(li);
    });
    if (show.length > 100) ul.appendChild(el("li", "tw-empty", "Menampilkan 100 pertama dari " + show.length + ". Pakai pencarian untuk mempersempit."));
  }
  document.addEventListener("hubmembers", () => { pushMembers(); renderSend(); });
  document.addEventListener("panelopen", e => { if (e.detail === "promo") renderSend(); });
  renderSend();

  function startSync() {
    if (synced) return; synced = true; startMembersSync();
    unsubs.push(window.HubSync.watchDoc("meta/promo", (d, pend) => {
      if (pend) return;
      if (!d || typeof d.json !== "string") { if (list.length) window.HubSync.setDoc("meta/promo", { json: JSON.stringify(list) }); return; }
      if (root.contains(document.activeElement) && /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return; // jangan ganggu yang sedang mengetik
      try { const r = JSON.parse(d.json); if (Array.isArray(r) && JSON.stringify(r) !== JSON.stringify(list)) { list = r; saveLocal(); render(); } } catch {}
    }));
  }
  function startMembersSync() {
    unsubs.push(window.HubSync.watchDoc("meta/members", d => {
      if (!d || typeof d.json !== "string") { pushMembers(); return; }
      const c = readCache(); if (c && c.t >= (d.t || 0)) { if (live()) pushMembers(); return; }
      try { const l = JSON.parse(d.json); if (Array.isArray(l)) { localStorage.setItem(MK, JSON.stringify({ t: d.t || Date.now(), list: l })); renderSend(); } } catch {}
    }));
  }
  function stopSync() { if (!synced) return; unsubs.forEach(f => f()); unsubs = []; synced = false; }
  const initSync = () => { if (!window.HubSync) return; const go = st => st === "on" ? startSync() : stopSync(); window.HubSync.onState(go); go(window.HubSync.state); };
  if (window.HubSync) initSync(); else document.addEventListener("hubsync-ready", initSync, { once: true });
})();
