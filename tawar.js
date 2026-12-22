// Chat Member Grosir (penawaran grosir via WhatsApp). Daftar disimpan hanya di browser ini (localStorage).
// Hub TIDAK mengirim apa pun: tombol hanya membuka WhatsApp dengan pesan terisi, pemilik yang menekan kirim.
(() => {
  const root = document.getElementById("panel-tawar");
  if (!root) return;
  const KEY = "sam_tawar_v1";
  const ST = { belum: "Belum dihubungi", dikirim: "Sudah dikirim", membalas: "Membalas", lewati: "Tidak perlu" };
  const DEF_MSG = "Halo {nama}, kami Sumber Abadi Motor. Kami menyediakan sparepart dan variasi motor dengan harga grosir untuk bengkel. Kalau berminat, kami kirimkan daftar harganya. Terima kasih.";
  const WIL = ["Kalimantan Timur", "Kalimantan Tengah", "Kalimantan Barat", "Kalimantan Selatan", "Kalimantan Utara"];
  const wilNewKey = "sam_tawar_wil", wilNew = () => { const v = localStorage.getItem(wilNewKey) || ""; return WIL.includes(v) ? v : ""; };
  const NASKAH = "Halo {nama}! \u{1f44b}\n\nPerkenalkan, saya Nelta dari SUMBER ABADI MOTOR Samarinda. Kami perwakilan distributor Petroasia, Shell, Luminaire, Scorch, HOT53, Kingland & Gentire.\n\nKami menyediakan berbagai sparepart dan kebutuhan motor dengan harga grosir yang kompetitif. Oli mesin mulai dari 40 ribuan, cocok untuk dijual kembali dan menambah keuntungan usaha Kakak.\n\nKenapa pilih produk kami?\n\u{2705} Harga bersahabat, peluang cuan lebih besar\n\u{2705} Kualitas top dan sudah terbukti\n\u{2705} Produk 100% ORIGINAL\n\u{2705} Dipakai juga di bengkel Sumber Abadi Motor sendiri, jadi kualitasnya sudah kami percaya dan buktikan\n\nKami berharap bisa menjalin kerja sama yang baik, baik untuk kebutuhan bengkel maupun usaha jual kembali.\n\nIzin ya Kak, kami kirimkan katalog produk dan harga grosirnya. \u{1f60a}\n\nSalam,\nSUMBER ABADI MOTOR";
  const EMO = ["\u{1f44b}", "\u{2705}", "\u{1f60a}", "\u{1f64f}", "\u{1f525}", "\u{1f4e6}"];
  const SEL = new Set();
  let S = { msg: DEF_MSG, rows: [], filter: "semua", q: "", fw: "semua", page: 0 };
  try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch {}
  let synced = false, unsubs = [], localBackup = [], upDone = false, msgTimer = 0;
  const useSync = () => synced && window.HubSync && window.HubSync.state === "on";
  // Mode bersama (Firebase): daftar & status dibaca/ditulis per nomor, jadi dua karyawan yang mengubah baris berbeda tidak saling menimpa.
  const save = () => { if (!useSync()) localStorage.setItem(KEY, JSON.stringify({ msg: S.msg, rows: S.rows })); };
  const persistRow = r => { if (useSync()) window.HubSync.setDoc("tawar/" + r.no, { nama: r.nama || "", no: r.no, status: r.status, tgl: r.tgl || "", wil: r.wil || "", t: r.t || Date.now() }); else save(); };
  const removeRow = r => { if (useSync()) window.HubSync.delDoc("tawar/" + r.no); else { const i = S.rows.indexOf(r); if (i > -1) S.rows.splice(i, 1); save(); } };
  const addRows = list => { const now = Date.now(), items = list.map((r, k) => ({ nama: r.nama || "", no: r.no, status: r.status, tgl: "", wil: r.wil || wilNew(), t: now + k }));
    if (useSync()) window.HubSync.batchSet("tawar", items.map(x => ({ id: x.no, data: x }))); else { S.rows.push(...items); save(); } };
  const clearRows = () => { if (useSync()) window.HubSync.batchDel("tawar", S.rows.map(r => r.no)); else { S.rows = []; save(); } };
  let pending = null; // hasil "Cek dulu"

  // 0812-3456-7890 / +62 812... / 812... -> 628123456789
  const norm = raw => { let d = String(raw).replace(/\D/g, ""); if (!d) return ""; if (d.startsWith("62")) return d; if (d.startsWith("0")) return "62" + d.slice(1); if (d.startsWith("8")) return "62" + d; return d; };
  const okNo = d => /^628\d{8,12}$/.test(d);
  const fmt = d => "+" + d.slice(0, 2) + " " + d.slice(2, 5) + "-" + d.slice(5, 9) + "-" + d.slice(9);

  // Satu baris -> {nama, no, status}. Menerima: "Nama, 0812...", "0812...", "Nama;0812;sudah" dan lainnya.
  function parseLine(line) {
    const parts = line.split(/[,;\t|>\u2192]/).map(x => x.replace(/^["'\s]+|["'\s]+$/g, "")).filter(Boolean);
    let no = "", nama = "", status = "belum", wil = "";
    const rest = [];
    for (const p of parts) {
      const digits = p.replace(/\D/g, "");
      if (!no && digits.length >= 8 && digits.length >= p.replace(/[\s\-+().]/g, "").length - 1) no = p;
      else rest.push(p);
    }
    if (!no) { const m = line.match(/\+?\d[\d\s\-().]{7,}\d/); if (m) { no = m[0]; rest.length = 0; const r = line.replace(m[0], "").replace(/[,;\t|"]/g, " ").trim(); if (r) rest.push(r); } }
    for (const p of rest) {
      const k = Object.keys(ST).find(k => ST[k].toLowerCase() === p.toLowerCase() || k === p.toLowerCase());
      const w = WIL.find(x => x.toLowerCase() === p.toLowerCase());
      if (w) wil = w; else if (k) status = k; else if (!nama) nama = p;
    }
    return { nama, raw: no, no: norm(no), status, wil };
  }
  // Baris judul (nama,nomor,status) dilewati
  const isHeader = l => /^["\s]*nama["\s]*[,;\t|]/i.test(l) && /nomor|no\.?|hp|wa|telepon/i.test(l);

  // items: [{nama, raw, status}] -> {baru, ada, dobel, salah}
  function check(items) {
    const have = new Map(S.rows.map(r => [r.no, r])), seen = new Set(), res = { baru: [], ada: [], dobel: [], salah: [] };
    items.forEach(it => {
      const no = norm(it.raw);
      if (!okNo(no)) res.salah.push((it.nama ? it.nama + " - " : "") + (it.raw || "nomor kosong"));
      else if (have.has(no)) res.ada.push({ nama: it.nama, no, status: it.status, wil: it.wil || "", lama: have.get(no) });
      else if (seen.has(no)) res.dobel.push({ nama: it.nama, no });
      else { seen.add(no); res.baru.push({ nama: it.nama, no, status: it.status, wil: it.wil || "" }); }
    });
    return res;
  }
  // baris teks bebas (dari file / tempelan) -> item
  const itemsFromText = text => text.split("\n").map(x => x.trim()).filter(x => x && !isHeader(x)).map(l => { const r = parseLine(l); return { nama: r.nama, raw: r.raw || "", status: r.status, wil: r.wil || "" }; });

  root.innerHTML = `
  <div class="tw">
    <div class="sync" data-sync></div>
    <section class="tw-box">
      <h3 class="sec">1. Naskah pesan</h3>
      <label for="tw-msg">Tulis pesan. <code>{nama}</code> diganti nama bengkel (kalau kosong jadi "Bapak/Ibu")</label>
      <textarea id="tw-msg" rows="4"></textarea>
      <div class="tw-emo" id="tw-emo"><span>Tambah emoji (ketuk, tidak perlu tempel):</span></div>
      <div class="tw-act"><button type="button" id="tw-tpl">Pakai naskah Sumber Abadi (sudah ada emoji)</button></div>
      <small class="tw-badmsg" id="tw-badmsg" hidden></small>
      <small id="tw-prev"></small>
      <label class="tw-wnew" for="tw-via">Tombol "Kirim WA" membuka lewat <select id="tw-via"><option value="wa">WhatsApp biasa (HP / aplikasi)</option><option value="web">WhatsApp Web (browser komputer, emoji aman)</option><option value="copy">Aplikasi WhatsApp Desktop: pesan disalin, tempel dengan Ctrl+V</option></select></label>
    </section>
    <section class="tw-box">
      <h3 class="sec">2. Masukkan nomor bengkel</h3>
      <p class="tw-hint">Satu toko = satu baris. Nama di kolom kiri, nomor di kolom kanan. Bisa tempel banyak sekaligus, misalnya <code>sumber abadi &gt; 082225238243</code> per baris, atau salin dua kolom dari Excel / Google Sheets.</p>
      <label class="tw-wnew" for="tw-wnew">Daerah untuk nomor yang ditambahkan <select id="tw-wnew"></select></label>
      <div class="tw-selbar" id="tw-selbar">
        <button id="tw-all" type="button">Pilih semua</button>
        <button id="tw-none" type="button">Batal pilih</button>
        <button id="tw-delsel" type="button" class="danger" disabled>Hapus terpilih (0)</button>
        <button id="tw-empty" type="button">Kosongkan semua baris</button>
      </div>
      <div class="tw-head" aria-hidden="true"><span></span><span>Nama toko / bengkel</span><span></span><span>Nomor WhatsApp</span></div>
      <div class="tw-grid" id="tw-grid"></div>
      <div class="tw-act"><button id="tw-addrow">+ Tambah baris</button><button class="btn" id="tw-check">Cek dulu</button><label class="filebtn" for="tw-file">Ambil dari file (.csv / .txt)</label><input type="file" id="tw-file" accept=".csv,.txt,text/csv,text/plain" hidden></div>
      <div id="tw-rep" role="status" aria-live="polite"></div>
    </section>
    <section class="tw-box">
      <h3 class="sec">3. Daftar bengkel <span id="tw-cnt"></span></h3>
      <div class="tw-up" id="tw-up" hidden></div>
      <div class="tw-tools"><div class="tw-tabs" role="tablist" id="tw-tabs"></div><select id="tw-wf" aria-label="Filter daerah"></select><input id="tw-q" type="search" placeholder="Cari nama atau nomor" aria-label="Cari"></div>
      <div class="tw-bulk"><label for="tw-wset">Atur daerah untuk yang tampil:</label><select id="tw-wset"></select><button id="tw-wapply" type="button">Terapkan</button></div>
      <button type="button" class="tw-ptoggle" id="tw-ptoggle">Pilih beberapa bengkel (untuk hapus / ubah daerah)</button>
      <div class="tw-selbar" id="tw-lsel">
        <button id="tw-lall" type="button">Pilih semua yang tampil</button>
        <button id="tw-lpage" type="button">Pilih halaman ini</button>
        <button id="tw-lnone" type="button">Batal pilih</button>
        <button id="tw-ldel" type="button" class="danger" disabled>Hapus terpilih (0)</button>
      </div>
      <div class="tw-pg" id="tw-pg1"></div>
      <ul class="tw-list" id="tw-list"></ul>
      <div class="tw-pg" id="tw-pg2"></div>
      <div class="tw-act"><button id="tw-exp">Ekspor CSV (cadangan)</button><button id="tw-clear">Hapus semua</button></div>
      <small>Daftar tersimpan di browser perangkat ini saja. Ekspor CSV untuk cadangan atau untuk membukanya di perangkat lain (lewat "Ambil dari file").</small>
    </section>
  </div>`;
  const $ = id => root.querySelector("#" + id);
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const viaKey = "sam_tawar_via", via = () => { const v = localStorage.getItem(viaKey); return v === "web" || v === "copy" ? v : "wa"; };
  const waUrl = (no, nama) => via() === "copy" ? "https://wa.me/" + no : (via() === "web" ? "https://web.whatsapp.com/send?phone=" + no + "&text=" : "https://wa.me/" + no + "?text=") + encodeURIComponent(msgFor(nama));
  const toast = txt => { let d = document.getElementById("tw-toast"); if (!d) { d = el("div", "tw-toast"); d.id = "tw-toast"; d.setAttribute("role", "status"); document.body.appendChild(d); } d.textContent = txt; d.classList.add("on"); clearTimeout(d._t); d._t = setTimeout(() => d.classList.remove("on"), 5000); };
  const copyMsg = nama => { const m = msgFor(nama); const ok = () => toast("Pesan sudah disalin. Di WhatsApp, klik kotak ketik lalu tekan Ctrl+V."); const old = () => { const ta = document.createElement("textarea"); ta.value = m; ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.appendChild(ta); ta.select(); let r = false; try { r = document.execCommand("copy"); } catch (x) {} ta.remove(); r ? ok() : toast("Gagal menyalin otomatis. Salin pesan dari kotak naskah."); }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(m).then(ok, old); else old(); };
  const msgFor = nama => S.msg.split("{nama}").join(nama || "Bapak/Ibu");

  function renderReport() {
    const box = $("tw-rep"); box.textContent = "";
    if (!pending) return;
    const p = pending, lines = [
      [p.baru.length, "baru, siap ditambahkan"],
      [p.ada.length, "sudah ada di daftar (dilewati)"],
      [p.dobel.length, "dobel di tempelan ini (dilewati)"],
      [p.salah.length, "nomor tidak valid"]];
    const ul = el("ul", "tw-sum");
    lines.forEach(([n, t]) => { const li = el("li"); li.append(el("b", n ? "" : "z", n), " " + t); ul.appendChild(li); });
    box.appendChild(ul);
    const det = (title, arr) => { if (!arr.length) return; const d = el("details"); d.appendChild(el("summary", "", title + " (" + arr.length + ")")); const u = el("ul", "tw-mini"); arr.slice(0, 50).forEach(x => u.appendChild(el("li", "", typeof x === "string" ? x : (x.nama ? x.nama + " - " : "") + fmt(x.no) + (x.lama ? " (di daftar: " + (x.lama.nama || "tanpa nama") + ", " + ST[x.lama.status] + ")" : "")))); d.appendChild(u); box.appendChild(d); };
    det("Sudah ada di daftar", p.ada); det("Tidak valid, perlu dicek", p.salah); det("Dobel", p.dobel);
    if (p.salah.length) { const d = el("button", "tw-rmbad", "Hapus " + p.salah.length + " baris tidak valid dari tabel"); d.onclick = () => { removeBad(); }; box.appendChild(d); }
    const upd = p.ada.filter(x => x.wil && x.lama.wil !== x.wil);
    if (upd.length) { const u = el("button", "btn tw-updw", "Perbarui daerah " + upd.length + " bengkel yang sudah ada"); u.title = "Hanya daerah yang diubah. Nama dan status pesan tidak berubah."; u.onclick = () => {
      if (!confirm("Ubah daerah " + upd.length + " bengkel yang sudah ada di daftar sesuai file? Nama dan status pesan tidak berubah.")) return;
      upd.forEach(x => { x.lama.wil = x.wil; });
      if (useSync()) window.HubSync.batchSet("tawar", upd.map(x => ({ id: x.no, data: { wil: x.wil } }))); else save();
      pending = check(itemsFromGrid()); renderReport(); renderList(); }; box.appendChild(u); }
    if (p.baru.length) { const b = el("button", "btn", "Tambahkan " + p.baru.length + " yang baru"); b.onclick = () => { addRows(p.baru); S.fw = "semua"; S.filter = "semua"; pending = null; resetGrid(); renderReport(); renderList(); }; box.appendChild(b); }
  }

  function renderList() {
    const counts = { semua: S.rows.length }; Object.keys(ST).forEach(k => counts[k] = S.rows.filter(r => r.status === k).length);
    const tabs = $("tw-tabs"); tabs.textContent = "";
    [["semua", "Semua"], ...Object.entries(ST)].forEach(([k, t]) => { const b = el("button", S.filter === k ? "on" : "", t + " " + counts[k]); b.setAttribute("role", "tab"); b.setAttribute("aria-selected", S.filter === k); b.onclick = () => { S.filter = k; S.page = 0; renderList(); }; tabs.appendChild(b); });
    $("tw-cnt").textContent = counts.belum ? "(" + counts.belum + " belum dihubungi)" : S.rows.length ? "(semua sudah dihubungi)" : "";
    const q = S.q.trim().toLowerCase(), qd = q.replace(/\D/g, "");
    const wc = { semua: S.rows.length, "": S.rows.filter(r => !r.wil).length }; WIL.forEach(w => wc[w] = S.rows.filter(r => r.wil === w).length);
    const wf = $("tw-wf"); wf.textContent = ""; [["semua", "Semua daerah"], ...WIL.map(w => [w, w]), ["", "Belum diatur"]].forEach(([k, n]) => { const o = el("option", "", n + " (" + wc[k] + ")"); o.value = k; wf.appendChild(o); }); wf.value = S.fw;
    const rows = S.rows.map(r => ({ r })).filter(({ r }) => (S.filter === "semua" || r.status === S.filter) && (S.fw === "semua" || (r.wil || "") === S.fw) && (!q || (r.nama || "").toLowerCase().includes(q) || (qd && r.no.includes(qd))));
    const fk = S.filter + "|" + S.fw + "|" + S.q; if (S._fk !== fk) { SEL.clear(); S._fk = fk; }
    const have = new Set(S.rows.map(r => r.no)); [...SEL].forEach(n => { if (!have.has(n)) SEL.delete(n); });
    S._vis = rows.map(x => x.r);
    const ul = $("tw-list"); ul.textContent = "";
    if (!rows.length) ul.appendChild(el("li", "tw-empty", S.rows.length ? "Tidak ada yang cocok." : "Daftar masih kosong. Tempel nomor di langkah 2."));
    const PER = 50, pages = Math.max(1, Math.ceil(rows.length / PER));
    if (S.page >= pages) S.page = pages - 1; if (S.page < 0) S.page = 0;
    const from = S.page * PER;
    ["tw-pg1", "tw-pg2"].forEach(id => {
      const pg = $(id); pg.textContent = ""; if (rows.length <= PER) return;
      const prev = el("button", "", "‹ Sebelumnya"), next = el("button", "", "Berikutnya ›");
      prev.disabled = S.page === 0; next.disabled = S.page >= pages - 1;
      prev.onclick = () => { S.page--; renderList(); if (id === "tw-pg2") $("tw-pg1").scrollIntoView({ block: "start" }); };
      next.onclick = () => { S.page++; renderList(); if (id === "tw-pg2") $("tw-pg1").scrollIntoView({ block: "start" }); };
      const sel = el("select"); sel.setAttribute("aria-label", "Pilih halaman");
      for (let i = 0; i < pages; i++) { const o = el("option", "", "Halaman " + (i + 1) + " dari " + pages); o.value = i; o.selected = i === S.page; sel.appendChild(o); }
      sel.onchange = () => { S.page = +sel.value; renderList(); };
      const info = el("span", "tw-pgi", (from + 1) + "–" + Math.min(from + PER, rows.length) + " dari " + rows.length);
      pg.append(prev, sel, next, info);
    });
    const pageRows = rows.slice(from, from + PER).map(x => x.r); S._pg = pageRows;
    const updLsel = () => { const n = S._vis.filter(r => SEL.has(r.no)).length; $("tw-ldel").textContent = "Hapus terpilih (" + n + ")"; $("tw-ldel").disabled = !n; $("tw-lall").textContent = "Pilih semua yang tampil (" + S._vis.length + ")"; $("tw-lsel").hidden = !S._vis.length; };
    let lastP = -1;
    rows.slice(from, from + PER).forEach(({ r }, ix) => {
      const li = el("li", "tw-row s-" + r.status + (SEL.has(r.no) ? " sel" : "")), who = el("div", "who");
      who.append(el("b", "", r.nama || "Tanpa nama"), el("span", "", fmt(r.no) + (r.wil ? "  ·  " + r.wil : "") + (r.tgl && r.status === "dikirim" ? "  ·  dikirim " + r.tgl : "")));
      const sw = el("select"); sw.setAttribute("aria-label", "Daerah " + (r.nama || r.no));
      [["", "Daerah?"], ...WIL.map(w => [w, w])].forEach(([k, n]) => { const o = el("option", "", n); o.value = k; o.selected = k === (r.wil || ""); sw.appendChild(o); });
      sw.onchange = () => { r.wil = sw.value; persistRow(r); renderList(); };
      const sel = el("select"); sel.setAttribute("aria-label", "Status " + (r.nama || r.no));
      Object.entries(ST).forEach(([k, t]) => { const o = el("option", "", t); o.value = k; o.selected = k === r.status; sel.appendChild(o); });
      sel.onchange = () => { r.status = sel.value; if (r.status === "dikirim" && !r.tgl) r.tgl = new Date().toLocaleDateString("id-ID"); persistRow(r); renderList(); };
      const a = el("a", "wa", "Kirim WA"); a.href = waUrl(r.no, r.nama); a.target = "_blank"; a.rel = "noopener";
      a.onclick = () => { if (via() === "copy") copyMsg(r.nama); if (r.status === "belum") { r.status = "dikirim"; r.tgl = new Date().toLocaleDateString("id-ID"); persistRow(r); setTimeout(renderList, 400); } };
      const del = el("button", "del", "Hapus"); del.setAttribute("aria-label", "Hapus " + (r.nama || r.no));
      del.onclick = () => { if (confirm("Hapus " + (r.nama || fmt(r.no)) + " dari daftar?")) { removeRow(r); renderList(); } };
      const hd = el("div", "hd"), pk = el("label", "pk"), cb = el("input"); cb.type = "checkbox"; cb.checked = SEL.has(r.no); cb.setAttribute("aria-label", "Pilih " + (r.nama || r.no)); pk.appendChild(cb);
      cb.onclick = e => { const on = cb.checked; if (e.shiftKey && lastP > -1) { const [x, y] = [Math.min(ix, lastP), Math.max(ix, lastP)]; for (let k = x; k <= y; k++) { on ? SEL.add(pageRows[k].no) : SEL.delete(pageRows[k].no); } renderList(); } else { on ? SEL.add(r.no) : SEL.delete(r.no); li.classList.toggle("sel", on); updLsel(); } lastP = ix; };
      hd.append(pk, who);
      const more = el("div", "more"); more.append(sel, sw, del);
      const tg = el("button", "tg", (ST[r.status] || "") + (r.status === "dikirim" && r.tgl ? " " + r.tgl : "") + "  ·  ubah \u25BE"); tg.type = "button"; tg.setAttribute("aria-expanded", "false");
      tg.onclick = () => { const o = li.classList.toggle("open"); tg.setAttribute("aria-expanded", o); };
      li.append(hd, tg, more, a); ul.appendChild(li);
    });
    updLsel();
  }

  const prev = () => { $("tw-prev").textContent = "Contoh hasil: " + msgFor("Bengkel Maju"); const bad = /\uFFFD/.test(S.msg), m = $("tw-badmsg"); m.hidden = !bad; m.textContent = bad ? "Ada karakter rusak (\uFFFD) di naskah, biasanya emoji yang gagal tertempel. Hapus tanda itu lalu ketuk emoji di atas, atau tekan tombol \"Pakai naskah Sumber Abadi\"." : ""; };
  const setMsg = v => { S.msg = v; $("tw-msg").value = v; save(); if (useSync()) { clearTimeout(msgTimer); window.HubSync.setDoc("meta/tawar", { msg: S.msg }); } prev(); renderList(); };
  EMO.forEach(e => { const b = el("button", "", e); b.type = "button"; b.setAttribute("aria-label", "Sisipkan emoji " + e); b.onclick = () => { const ta = $("tw-msg"), s = ta.selectionStart ?? ta.value.length, en = ta.selectionEnd ?? s; setMsg(ta.value.slice(0, s) + e + ta.value.slice(en)); ta.focus(); ta.selectionStart = ta.selectionEnd = s + e.length; }; $("tw-emo").appendChild(b); });
  $("tw-tpl").onclick = () => { if (S.msg.trim() && S.msg !== NASKAH && !confirm("Ganti naskah yang sekarang dengan naskah Sumber Abadi?")) return; setMsg(NASKAH); };
  $("tw-msg").value = S.msg; prev(); $("tw-via").value = via(); $("tw-via").onchange = e => { localStorage.setItem(viaKey, e.target.value); renderList(); };
  $("tw-msg").oninput = e => { S.msg = e.target.value; save(); if (useSync()) { clearTimeout(msgTimer); msgTimer = setTimeout(() => window.HubSync.setDoc("meta/tawar", { msg: S.msg }), 600); } prev(); renderList(); };
  // ----- tabel input: satu baris = satu toko -----
  const grid = $("tw-grid"), rowsEls = () => [...grid.children];
  function addRow(nama = "", no = "") {
    const r = el("div", "tw-gr"), a = el("input", "nm"), b = el("input", "no"), arrow = el("i", "", ">"), pk = el("label", "pk"), cb = el("input"); cb.type = "checkbox"; cb.setAttribute("aria-label", "Pilih baris ini"); pk.appendChild(cb);
    a.placeholder = "Nama toko"; a.setAttribute("aria-label", "Nama toko"); a.autocomplete = "off"; a.value = nama;
    b.placeholder = "0812-3456-7890"; b.type = "tel"; b.inputMode = "tel"; b.setAttribute("aria-label", "Nomor WhatsApp"); b.autocomplete = "off"; b.value = no;
    arrow.setAttribute("aria-hidden", "true"); r.append(pk, a, arrow, b); grid.appendChild(r); return r;
  }
  function resetGrid() { grid.textContent = ""; for (let i = 0; i < 5; i++) addRow(); updSel(); }
  const checks = () => rowsEls().map(r => r.querySelector(".pk input"));
  function updSel() {
    const n = checks().filter(c => c.checked).length;
    $("tw-delsel").textContent = "Hapus terpilih (" + n + ")"; $("tw-delsel").disabled = !n;
    rowsEls().forEach(r => r.classList.toggle("sel", r.querySelector(".pk input").checked));
  }
  let lastPick = -1;
  grid.addEventListener("click", e => {
    if (!e.target.matches(".pk input")) return;
    const cs = checks(), i = cs.indexOf(e.target);
    if (e.shiftKey && lastPick > -1) { const [a, b] = [Math.min(i, lastPick), Math.max(i, lastPick)]; for (let k = a; k <= b; k++) cs[k].checked = e.target.checked; }
    lastPick = i; updSel();
  });
  const keepMin = () => { while (rowsEls().length < 5) addRow(); };
  $("tw-all").onclick = () => { checks().forEach(c => c.checked = true); updSel(); };
  $("tw-none").onclick = () => { checks().forEach(c => c.checked = false); updSel(); };
  $("tw-delsel").onclick = () => { rowsEls().forEach(r => { if (r.querySelector(".pk input").checked) r.remove(); }); keepMin(); lastPick = -1; updSel(); pending = null; renderReport(); };
  $("tw-empty").onclick = () => { const filled = itemsFromGrid().length; if (!filled || filled < 4 || confirm("Kosongkan semua " + filled + " baris yang sudah diisi? Yang sudah masuk Daftar bengkel (langkah 3) tidak ikut terhapus.")) { resetGrid(); pending = null; renderReport(); } };
  function fillFrom(start, items) {
    items.forEach((it, k) => { while (rowsEls().length <= start + k) addRow(); const r = rowsEls()[start + k]; if (it.nama != null) r.querySelector(".nm").value = it.nama; if (it.raw != null) r.querySelector(".no").value = it.raw; r.dataset.wil = it.wil || ""; });
  }
  const itemsFromGrid = () => rowsEls().map(r => ({ nama: r.querySelector(".nm").value.trim(), raw: r.querySelector(".no").value.trim(), status: "belum", wil: r.dataset.wil || "" })).filter(x => x.nama || x.raw);
  grid.addEventListener("paste", e => {
    const t = e.clipboardData.getData("text"), inp = e.target;
    if (!inp.matches("input") || !/[\n\t>\u2192]/.test(t.trim())) return; // tempelan satu baris biasa: biarkan normal
    e.preventDefault();
    const idx = rowsEls().indexOf(inp.parentNode), lines = t.split(/\r?\n/).map(x => x.trim()).filter(x => x && !isHeader(x));
    if (inp.classList.contains("no") && !lines.some(l => /[\t>,;|\u2192]/.test(l))) fillFrom(idx, lines.map(l => ({ raw: l })));
    else fillFrom(idx, itemsFromText(lines.join("\n")));
  });
  grid.addEventListener("keydown", e => {
    if (e.key !== "Enter" || !e.target.matches("input")) return; e.preventDefault();
    const r = e.target.parentNode, rows = rowsEls(), i = rows.indexOf(r);
    if (e.target.classList.contains("nm")) r.querySelector(".no").focus();
    else { (rows[i + 1] || addRow()).querySelector(".nm").focus(); }
  });
  $("tw-addrow").onclick = () => addRow().querySelector(".nm").focus();
  const rowBad = r => { const nm = r.querySelector(".nm").value.trim(), raw = r.querySelector(".no").value.trim(); return !!(nm || raw) && !okNo(norm(raw)); };
  const markBad = () => rowsEls().forEach(r => r.classList.toggle("bad", rowBad(r)));
  function removeBad() { rowsEls().forEach(r => { if (rowBad(r)) r.remove(); }); keepMin(); lastPick = -1; updSel(); pending = check(itemsFromGrid()); markBad(); renderReport(); }
  $("tw-check").onclick = () => { pending = check(itemsFromGrid()); markBad(); renderReport(); };
  $("tw-file").onchange = async e => {
    const f = e.target.files[0]; e.target.value = ""; if (!f) return;
    const it = itemsFromText(await f.text()); resetGrid(); fillFrom(0, it);
    pending = check(it); renderReport();
  };
  resetGrid();
  const box = $("tw-ptoggle").closest(".tw-box");
  $("tw-ptoggle").onclick = () => { const on = box.classList.toggle("picking"); $("tw-ptoggle").textContent = on ? "Selesai memilih" : "Pilih beberapa bengkel (untuk hapus / ubah daerah)"; if (!on) { SEL.clear(); renderList(); } };
  root.querySelectorAll(".tw-box").forEach((b, i) => { if (i > 1) return; const h = b.querySelector(".sec"); h.classList.add("fold"); h.setAttribute("role", "button"); h.tabIndex = 0; const tgl = () => b.classList.toggle("cl"); h.onclick = tgl; h.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tgl(); } }; if (matchMedia("(max-width:720px)").matches && S.rows.length) b.classList.add("cl"); });
  $("tw-lall").onclick = () => { S._vis.forEach(r => SEL.add(r.no)); renderList(); };
  $("tw-lpage").onclick = () => { (S._pg || []).forEach(r => SEL.add(r.no)); renderList(); };
  $("tw-lnone").onclick = () => { SEL.clear(); renderList(); };
  $("tw-ldel").onclick = () => {
    const del = S._vis.filter(r => SEL.has(r.no)); if (!del.length) return;
    if (!confirm("Hapus " + del.length + " bengkel terpilih dari daftar? Ekspor CSV dulu kalau perlu cadangan.")) return;
    if (useSync()) window.HubSync.batchDel("tawar", del.map(r => r.no)); else { const gone = new Set(del.map(r => r.no)); S.rows = S.rows.filter(r => !gone.has(r.no)); save(); }
    SEL.clear(); renderList();
  };
  $("tw-q").oninput = e => { S.q = e.target.value; S.page = 0; renderList(); };
  const fillWil = (sel, first) => { [[first[0], first[1]], ...WIL.map(w => [w, w])].forEach(([k, n]) => { const o = el("option", "", n); o.value = k; sel.appendChild(o); }); };
  fillWil($("tw-wnew"), ["", "Belum diatur"]); $("tw-wnew").value = wilNew(); $("tw-wnew").onchange = e => localStorage.setItem(wilNewKey, e.target.value);
  fillWil($("tw-wset"), ["", "Belum diatur"]);
  $("tw-wf").onchange = e => { S.fw = e.target.value; S.page = 0; renderList(); };
  $("tw-wapply").onclick = () => {
    const q = S.q.trim().toLowerCase(), qd = q.replace(/\D/g, "");
    const list = S.rows.filter(r => (S.filter === "semua" || r.status === S.filter) && (S.fw === "semua" || (r.wil || "") === S.fw) && (!q || (r.nama || "").toLowerCase().includes(q) || (qd && r.no.includes(qd))));
    const w = $("tw-wset").value; if (!list.length) return;
    if (!confirm("Ubah daerah " + list.length + " bengkel yang tampil menjadi \"" + (w || "Belum diatur") + "\"?")) return;
    list.forEach(r => r.wil = w);
    if (useSync()) window.HubSync.batchSet("tawar", list.map(r => ({ id: r.no, data: { wil: w } }))); else save();
    renderList();
  };
  $("tw-exp").onclick = () => {
    const q = v => '"' + String(v ?? "").replace(/"/g, '""') + '"';
    const csv = "nama,nomor,status,daerah\n" + S.rows.map(r => [q(r.nama), q(r.no), q(ST[r.status]), q(r.wil || "")].join(",")).join("\n");
    const a = el("a"); a.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv" })); a.download = "daftar-bengkel.csv"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  $("tw-clear").onclick = () => { if (S.rows.length && confirm("Hapus SEMUA " + S.rows.length + " nomor dari daftar? Ekspor CSV dulu kalau perlu cadangan.")) { clearRows(); renderList(); } };
  renderList();

  // ----- penyimpanan bersama (realtime), aktif kalau hub sudah dihubungkan -----
  function offerUpload() {
    const box = $("tw-up"), have = new Set(S.rows.map(r => r.no)), local = localBackup.filter(r => r.no && !have.has(r.no));
    if (!synced || upDone || !local.length) { box.hidden = true; return; }
    box.hidden = false; box.textContent = "";
    box.append(el("span", "", "Ada " + local.length + " nomor tersimpan di browser ini yang belum ada di penyimpanan bersama. "));
    const b = el("button", "btn", "Unggah " + local.length + " nomor");
    b.onclick = async () => { b.disabled = true; await window.HubSync.batchSet("tawar", local.map((r, k) => ({ id: r.no, data: { nama: r.nama || "", no: r.no, status: r.status || "belum", tgl: r.tgl || "", wil: r.wil || "", t: Date.now() + k } }))); upDone = true; localStorage.setItem(KEY, JSON.stringify({ msg: S.msg, rows: [] })); localBackup = []; offerUpload(); };
    box.appendChild(b);
  }
  function startSync() {
    if (synced) return; synced = true; upDone = false; localBackup = S.rows.slice();
    unsubs.push(window.HubSync.watchCol("tawar", docs => {
      S.rows = docs.map(d => ({ nama: d.nama || "", no: d.no || d.id, status: ST[d.status] ? d.status : "belum", tgl: d.tgl || "", wil: WIL.includes(d.wil) ? d.wil : "", t: d.t || 0 })).sort((a, b) => a.t - b.t);
      renderList(); offerUpload();
    }));
    unsubs.push(window.HubSync.watchDoc("meta/tawar", (d, pend) => {
      if (!d) { if (S.msg !== DEF_MSG) window.HubSync.setDoc("meta/tawar", { msg: S.msg }); return; }
      if (pend || typeof d.msg !== "string" || d.msg === S.msg) return;
      S.msg = d.msg; if (document.activeElement !== $("tw-msg")) $("tw-msg").value = S.msg; prev(); renderList();
    }));
  }
  function stopSync() {
    if (!synced) return; unsubs.forEach(f => f()); unsubs = []; synced = false;
    try { S.rows = JSON.parse(localStorage.getItem(KEY) || "{}").rows || []; } catch { S.rows = []; }
    $("tw-up").hidden = true; renderList();
  }
  const initSync = () => { if (!window.HubSync) return; const go = st => st === "on" ? startSync() : stopSync(); window.HubSync.onState(go); go(window.HubSync.state); };
  if (window.HubSync) initSync(); else document.addEventListener("hubsync-ready", initSync, { once: true });
})();
