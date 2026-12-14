// Penawaran grosir via WhatsApp. Daftar disimpan hanya di browser ini (localStorage).
// Hub TIDAK mengirim apa pun: tombol hanya membuka WhatsApp dengan pesan terisi, pemilik yang menekan kirim.
(() => {
  const root = document.getElementById("panel-tawar");
  if (!root) return;
  const KEY = "sam_tawar_v1";
  const ST = { belum: "Belum dihubungi", dikirim: "Sudah dikirim", membalas: "Membalas", lewati: "Tidak perlu" };
  const DEF_MSG = "Halo {nama}, kami Sumber Abadi Motor. Kami menyediakan sparepart dan variasi motor dengan harga grosir untuk bengkel. Kalau berminat, kami kirimkan daftar harganya. Terima kasih.";
  let S = { msg: DEF_MSG, rows: [], filter: "semua", q: "" };
  try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch {}
  const save = () => localStorage.setItem(KEY, JSON.stringify({ msg: S.msg, rows: S.rows }));
  let pending = null; // hasil "Cek dulu"

  // 0812-3456-7890 / +62 812... / 812... -> 628123456789
  const norm = raw => { let d = String(raw).replace(/\D/g, ""); if (!d) return ""; if (d.startsWith("62")) return d; if (d.startsWith("0")) return "62" + d.slice(1); if (d.startsWith("8")) return "62" + d; return d; };
  const okNo = d => /^628\d{8,12}$/.test(d);
  const fmt = d => "+" + d.slice(0, 2) + " " + d.slice(2, 5) + "-" + d.slice(5, 9) + "-" + d.slice(9);

  // Satu baris -> {nama, no, status}. Menerima: "Nama, 0812...", "0812...", "Nama;0812;sudah" dan lainnya.
  function parseLine(line) {
    const parts = line.split(/[,;\t|]/).map(x => x.replace(/^["'\s]+|["'\s]+$/g, "")).filter(Boolean);
    let no = "", nama = "", status = "belum";
    const rest = [];
    for (const p of parts) {
      const digits = p.replace(/\D/g, "");
      if (!no && digits.length >= 8 && digits.length >= p.replace(/[\s\-+().]/g, "").length - 1) no = p;
      else rest.push(p);
    }
    if (!no) { const m = line.match(/\+?\d[\d\s\-().]{7,}\d/); if (m) { no = m[0]; rest.length = 0; const r = line.replace(m[0], "").replace(/[,;\t|"]/g, " ").trim(); if (r) rest.push(r); } }
    for (const p of rest) {
      const k = Object.keys(ST).find(k => ST[k].toLowerCase() === p.toLowerCase() || k === p.toLowerCase());
      if (k) status = k; else if (!nama) nama = p;
    }
    return { nama, no: norm(no), status };
  }
  // Baris judul (nama,nomor,status) dilewati
  const isHeader = l => /^["\s]*nama["\s]*[,;\t|]/i.test(l) && /nomor|no\.?|hp|wa/i.test(l);

  // items: [{nama, raw, status}] -> {baru, ada, dobel, salah}
  function check(items) {
    const have = new Map(S.rows.map(r => [r.no, r])), seen = new Set(), res = { baru: [], ada: [], dobel: [], salah: [] };
    items.forEach(it => {
      const no = norm(it.raw);
      if (!okNo(no)) res.salah.push((it.nama ? it.nama + " - " : "") + (it.raw || "nomor kosong"));
      else if (have.has(no)) res.ada.push({ nama: it.nama, no, status: it.status, lama: have.get(no) });
      else if (seen.has(no)) res.dobel.push({ nama: it.nama, no });
      else { seen.add(no); res.baru.push({ nama: it.nama, no, status: it.status }); }
    });
    return res;
  }
  // baris teks bebas (dari file) -> item
  const itemsFromText = text => text.split("\n").map(x => x.trim()).filter(x => x && !isHeader(x)).map(l => { const r = parseLine(l); return { nama: r.nama, raw: r.no || l, status: r.status }; });
  // dua kolom (satu baris = satu bengkel)
  const itemsFromBoxes = () => {
    const a = $("tw-nama").value.split("\n"), b = $("tw-no").value.split("\n"), out = [];
    for (let i = 0; i < Math.max(a.length, b.length); i++) { const nama = (a[i] || "").trim(), raw = (b[i] || "").trim(); if (nama || raw) out.push({ nama, raw, status: "belum" }); }
    return out;
  };

  root.innerHTML = `
  <div class="tw">
    <section class="tw-box">
      <h3 class="sec">1. Naskah pesan</h3>
      <label for="tw-msg">Tulis pesan. <code>{nama}</code> diganti nama bengkel (kalau kosong jadi "Bapak/Ibu")</label>
      <textarea id="tw-msg" rows="4"></textarea>
      <small id="tw-prev"></small>
    </section>
    <section class="tw-box">
      <h3 class="sec">2. Masukkan nomor bengkel</h3>
      <p class="tw-hint"><b>Satu bengkel:</b> isi nama dan nomor, lalu Tambah.</p>
      <div class="tw-one"><div><label for="tw-n1">Nama bengkel</label><input id="tw-n1" autocomplete="off" placeholder="Bengkel Maju"></div><div><label for="tw-p1">Nomor WhatsApp</label><input id="tw-p1" type="tel" inputmode="tel" autocomplete="off" placeholder="0812-3456-7890"></div><button class="btn" id="tw-one">Tambah</button></div>
      <p class="tw-hint"><b>Banyak sekaligus:</b> tempel di dua kolom. Baris yang sejajar = satu bengkel. Bisa juga salin dua kolom dari Excel atau Google Sheets, tempel di kolom Nama, otomatis terbagi dua.</p>
      <div class="tw-cols">
        <div><label for="tw-nama">Nama bengkel</label><textarea id="tw-nama" rows="6" wrap="off" placeholder="Bengkel Maju&#10;Jaya Motor"></textarea></div>
        <div><label for="tw-no">Nomor WhatsApp</label><textarea id="tw-no" rows="6" wrap="off" inputmode="tel" placeholder="081234567890&#10;+62 857 1111 2222"></textarea></div>
      </div>
      <div class="tw-act"><button class="btn" id="tw-check">Cek dulu</button><label class="filebtn" for="tw-file">Ambil dari file (.csv / .txt)</label><input type="file" id="tw-file" accept=".csv,.txt,text/csv,text/plain" hidden></div>
      <div id="tw-rep" role="status" aria-live="polite"></div>
    </section>
    <section class="tw-box">
      <h3 class="sec">3. Daftar bengkel <span id="tw-cnt"></span></h3>
      <div class="tw-tools"><div class="tw-tabs" role="tablist" id="tw-tabs"></div><input id="tw-q" type="search" placeholder="Cari nama atau nomor" aria-label="Cari"></div>
      <ul class="tw-list" id="tw-list"></ul>
      <div class="tw-act"><button id="tw-exp">Ekspor CSV (cadangan)</button><button id="tw-clear">Hapus semua</button></div>
      <small>Daftar tersimpan di browser perangkat ini saja. Ekspor CSV untuk cadangan atau untuk membukanya di perangkat lain (lewat "Ambil dari file").</small>
    </section>
  </div>`;
  const $ = id => root.querySelector("#" + id);
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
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
    if (p.baru.length) { const b = el("button", "btn", "Tambahkan " + p.baru.length + " yang baru"); b.onclick = () => { S.rows.push(...p.baru.map(r => ({ nama: r.nama, no: r.no, status: r.status, tgl: "" }))); save(); pending = null; $("tw-nama").value = ""; $("tw-no").value = ""; renderReport(); renderList(); }; box.appendChild(b); }
  }

  function renderList() {
    const counts = { semua: S.rows.length }; Object.keys(ST).forEach(k => counts[k] = S.rows.filter(r => r.status === k).length);
    const tabs = $("tw-tabs"); tabs.textContent = "";
    [["semua", "Semua"], ...Object.entries(ST)].forEach(([k, t]) => { const b = el("button", S.filter === k ? "on" : "", t + " " + counts[k]); b.setAttribute("role", "tab"); b.setAttribute("aria-selected", S.filter === k); b.onclick = () => { S.filter = k; renderList(); }; tabs.appendChild(b); });
    $("tw-cnt").textContent = counts.belum ? "(" + counts.belum + " belum dihubungi)" : S.rows.length ? "(semua sudah dihubungi)" : "";
    const q = S.q.trim().toLowerCase(), qd = q.replace(/\D/g, "");
    const rows = S.rows.map((r, i) => ({ r, i })).filter(({ r }) => (S.filter === "semua" || r.status === S.filter) && (!q || (r.nama || "").toLowerCase().includes(q) || (qd && r.no.includes(qd))));
    const ul = $("tw-list"); ul.textContent = "";
    if (!rows.length) ul.appendChild(el("li", "tw-empty", S.rows.length ? "Tidak ada yang cocok." : "Daftar masih kosong. Tempel nomor di langkah 2."));
    rows.slice(0, 300).forEach(({ r, i }) => {
      const li = el("li", "tw-row s-" + r.status), who = el("div", "who");
      who.append(el("b", "", r.nama || "Tanpa nama"), el("span", "", fmt(r.no) + (r.tgl && r.status === "dikirim" ? "  ·  dikirim " + r.tgl : "")));
      const sel = el("select"); sel.setAttribute("aria-label", "Status " + (r.nama || r.no));
      Object.entries(ST).forEach(([k, t]) => { const o = el("option", "", t); o.value = k; o.selected = k === r.status; sel.appendChild(o); });
      sel.onchange = () => { r.status = sel.value; if (r.status === "dikirim" && !r.tgl) r.tgl = new Date().toLocaleDateString("id-ID"); save(); renderList(); };
      const a = el("a", "wa", "Kirim WA"); a.href = "https://wa.me/" + r.no + "?text=" + encodeURIComponent(msgFor(r.nama)); a.target = "_blank"; a.rel = "noopener";
      a.onclick = () => { if (r.status === "belum") { r.status = "dikirim"; r.tgl = new Date().toLocaleDateString("id-ID"); save(); setTimeout(renderList, 400); } };
      const del = el("button", "del", "Hapus"); del.setAttribute("aria-label", "Hapus " + (r.nama || r.no));
      del.onclick = () => { if (confirm("Hapus " + (r.nama || fmt(r.no)) + " dari daftar?")) { S.rows.splice(i, 1); save(); renderList(); } };
      li.append(who, sel, a, del); ul.appendChild(li);
    });
    if (rows.length > 300) ul.appendChild(el("li", "tw-empty", "Menampilkan 300 pertama dari " + rows.length + ". Pakai pencarian atau filter untuk mempersempit."));
  }

  const prev = () => { $("tw-prev").textContent = "Contoh hasil: " + msgFor("Bengkel Maju"); };
  $("tw-msg").value = S.msg; prev();
  $("tw-msg").oninput = e => { S.msg = e.target.value; save(); prev(); renderList(); };
  $("tw-check").onclick = () => { pending = check(itemsFromBoxes()); renderReport(); };
  // Tempel dari Excel/Sheets (kolom dipisah tab) di kolom Nama -> terbagi ke dua kolom
  $("tw-nama").addEventListener("input", e => {
    if (!e.target.value.includes("\t")) return;
    const L = e.target.value.split("\n").map(l => l.split("\t")), no = $("tw-no").value.split("\n");
    e.target.value = L.map(x => (x[0] || "").trim()).join("\n");
    $("tw-no").value = L.map((x, i) => (x[1] || no[i] || "").trim()).join("\n");
  });
  $("tw-one").onclick = () => {
    pending = check([{ nama: $("tw-n1").value.trim(), raw: $("tw-p1").value.trim(), status: "belum" }]);
    if (pending.baru.length) { S.rows.push({ ...pending.baru[0], tgl: "" }); save(); $("tw-n1").value = ""; $("tw-p1").value = ""; $("tw-n1").focus(); renderList(); const box = $("tw-rep"); box.textContent = ""; box.appendChild(el("p", "tw-ok", "Ditambahkan. Cek di daftar bawah.")); pending = null; }
    else renderReport();
  };
  $("tw-file").onchange = async e => {
    const f = e.target.files[0]; e.target.value = ""; if (!f) return;
    const it = itemsFromText(await f.text());
    $("tw-nama").value = it.map(x => x.nama).join("\n"); $("tw-no").value = it.map(x => x.raw).join("\n");
    pending = check(it.map((x, i) => ({ ...x }))); renderReport();
  };
  $("tw-q").oninput = e => { S.q = e.target.value; renderList(); };
  $("tw-exp").onclick = () => {
    const q = v => '"' + String(v ?? "").replace(/"/g, '""') + '"';
    const csv = "nama,nomor,status\n" + S.rows.map(r => [q(r.nama), q(r.no), q(ST[r.status])].join(",")).join("\n");
    const a = el("a"); a.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv" })); a.download = "daftar-bengkel.csv"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  $("tw-clear").onclick = () => { if (S.rows.length && confirm("Hapus SEMUA " + S.rows.length + " nomor dari daftar? Ekspor CSV dulu kalau perlu cadangan.")) { S.rows = []; save(); renderList(); } };
  renderList();
})();
