// Spin Giveaway. Semua data disimpan hanya di browser ini (localStorage), tidak dikirim ke mana pun.
(() => {
  const root = document.getElementById("panel-spin");
  if (!root) return;
  const KEY = "sam_spin_v1";
  const COLORS = [["#d71920", "#fff"], ["#1f2430", "#fff"], ["#fdf1d8", "#1f2430"], ["#f5b82e", "#1f2430"]];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lines = s => s.split("\n").map(x => x.trim()).filter(Boolean);
  // Acak yang adil (tanpa bias) dari generator acak browser.
  const rnd = n => { const lim = Math.floor(2 ** 32 / n) * n, b = new Uint32Array(1); do crypto.getRandomValues(b); while (b[0] >= lim); return b[0] % n; };

  let S = { hadiah: "", peserta: "", mode: "peserta", hapus: true, view: "slot", th: "krem", log: [] };
  try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch {}
  let synced = false, unsubs = [], pushT = 0;
  const useSync = () => synced && window.HubSync && window.HubSync.state === "on";
  // yang dibagi ke semua karyawan: daftar hadiah/peserta, centang, dan hasil. Tampilan/tema/mode tetap milik perangkat masing-masing.
  const push = () => window.HubSync.setDoc("spin/state", { hadiah: S.hadiah, peserta: S.peserta, hapus: !!S.hapus, log: S.log, at: Date.now() });
  const save = (now) => { localStorage.setItem(KEY, JSON.stringify(S)); if (useSync()) { clearTimeout(pushT); if (now) push(); else pushT = setTimeout(push, 500); } };
  let rot = 0, busy = false;

  root.innerHTML = `
  <div class="sync" data-sync></div>
  <div class="spin">
    <div class="spin-stage" data-th="krem">
      <div class="slot" id="slot"><div class="slot-lab" id="slot-lab">Siap diundi</div><div class="slot-box" id="slot-box" role="img" aria-label="Nama pemenang"></div><div class="slot-sub" id="slot-sub"></div></div>
      <div class="wheel-wrap hid"><i class="ptr" aria-hidden="true"></i><canvas id="wheel" width="560" height="560" role="img" aria-label="Roda undian"></canvas></div>
      <button class="btn" id="go">Putar</button>
      <div class="result" id="res" role="status" aria-live="polite"></div>
      <div class="rv" id="rv" role="dialog" aria-modal="true" aria-labelledby="rv-t" hidden>
        <div class="rv-in"><small id="rv-n"></small><b id="rv-t"></b><span id="rv-h"></span><button class="btn" id="rv-next">Lanjut</button></div>
      </div>
    </div>
    <div class="spin-side">
      <fieldset class="seg"><legend>Tampilan</legend>
        <label><input type="radio" name="view" value="slot"> Panggung (huruf berputar)</label>
        <label><input type="radio" name="view" value="roda"> Roda</label>
      </fieldset>
      <fieldset class="seg"><legend>Tema panggung</legend>
        <label><input type="radio" name="th" value="krem"> Krem</label>
        <label><input type="radio" name="th" value="merah"> Merah</label>
        <label><input type="radio" name="th" value="gelap"> Gelap</label>
      </fieldset>
      <fieldset class="seg"><legend>Isi undian</legend>
        <label><input type="radio" name="mode" value="peserta"> Nama peserta</label>
        <label><input type="radio" name="mode" value="hadiah"> Hadiah</label>
      </fieldset>
      <label for="sp-hadiah">Daftar hadiah <small>(satu per baris)</small></label>
      <textarea id="sp-hadiah" rows="5" placeholder="Contoh:&#10;Helm&#10;Voucher oli"></textarea>
      <label for="sp-peserta">Daftar peserta <small>(satu per baris)</small></label>
      <textarea id="sp-peserta" rows="7" placeholder="Contoh:&#10;Andi&#10;Budi"></textarea>
      <label class="chk"><input type="checkbox" id="sp-hapus"> Yang sudah keluar tidak diputar lagi</label>
      <div class="spin-act"><button id="sp-full">Layar penuh</button><button id="sp-copy">Salin hasil</button><button id="sp-reset">Kosongkan hasil</button></div>
      <h3 class="sec">Hasil</h3>
      <ol class="log" id="log"></ol>
    </div>
  </div>`;
  const $ = id => root.querySelector("#" + id), cv = $("wheel"), ctx = cv.getContext("2d");
  const wheelItems = () => lines(S.mode === "hadiah" ? S.hadiah : S.peserta);

  function draw() {
    const items = wheelItems(), n = items.length, W = cv.width, c = W / 2, r = c - 6;
    ctx.clearRect(0, 0, W, W);
    if (!n) {
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(c, c, r, 0, 7); ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = "#dfe3e6"; ctx.stroke();
      ctx.fillStyle = "#4e5663"; ctx.font = "600 26px 'Plus Jakarta Sans','Segoe UI',sans-serif"; ctx.textAlign = "center";
      ctx.fillText("Isi daftar dulu", c, c + 8); return;
    }
    const seg = Math.PI * 2 / n, fs = n <= 8 ? 30 : n <= 16 ? 24 : n <= 30 ? 17 : 0;
    for (let i = 0; i < n; i++) {
      let k = i % 4; if (i === n - 1 && n > 1 && k === 0) k = 2;
      const a0 = -Math.PI / 2 + i * seg;
      ctx.beginPath(); ctx.moveTo(c, c); ctx.arc(c, c, r, a0, a0 + seg); ctx.closePath();
      ctx.fillStyle = COLORS[k][0]; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = "#fff"; ctx.stroke();
      if (fs) {
        ctx.save(); ctx.translate(c, c); ctx.rotate(a0 + seg / 2); ctx.textAlign = "right"; ctx.fillStyle = COLORS[k][1];
        ctx.font = `700 ${fs}px 'Plus Jakarta Sans','Segoe UI',sans-serif`;
        let t = items[i]; const max = r - 40;
        while (t.length > 1 && ctx.measureText(t).width > max) t = t.slice(0, -2) + "…";
        ctx.fillText(t, r - 18, fs / 3); ctx.restore();
      }
    }
    ctx.beginPath(); ctx.arc(c, c, 26, 0, 7); ctx.fillStyle = "#fff"; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = "#1f2430"; ctx.stroke();
  }

  function renderLog() {
    const ol = $("log"); ol.textContent = "";
    S.log.forEach(e => { const li = document.createElement("li"); li.textContent = [e.pemenang, e.hadiah].filter(Boolean).join(" → ") || "-"; ol.appendChild(li); });
    $("res").classList.toggle("hid", !S.log.length);
    if (!busy && S.log.length) { const e = S.log[S.log.length - 1]; $("res").textContent = ""; showResult(e); }
  }
  function showResult(e) {
    const r = $("res"); r.textContent = "";
    const a = document.createElement("small"), b = document.createElement("b");
    a.textContent = e.pemenang && e.hadiah ? "Pemenang" : (e.pemenang ? "Pemenang" : "Hadiah");
    b.textContent = e.pemenang || e.hadiah;
    r.append(a, b);
    if (e.pemenang && e.hadiah) { const h = document.createElement("span"); h.textContent = "Hadiah: " + e.hadiah; r.appendChild(h); }
    r.classList.remove("hid");
  }

  // Layar hasil ala "Wrapped": blok warna penuh, nama raksasa, muncul bertahap.
  function reveal(e, n) {
    const rv = $("rv"), big = e.pemenang || e.hadiah;
    rv.dataset.c = (n - 1) % 3;
    $("rv-n").textContent = (e.pemenang ? "Pemenang ke-" : "Hadiah ke-") + n;
    $("rv-t").textContent = big;
    $("rv-t").className = big.length > 22 ? "s3" : big.length > 12 ? "s2" : "s1";
    $("rv-h").textContent = e.pemenang && e.hadiah ? "Hadiah: " + e.hadiah : "";
    rv.hidden = false; confetti(rv);
    // ulangi animasi tiap kali dibuka
    rv.querySelector(".rv-in").style.animation = "none"; void rv.offsetWidth; rv.querySelector(".rv-in").style.animation = "";
    rv.querySelectorAll(".rv-in > *").forEach(x => { x.style.animation = "none"; void x.offsetWidth; x.style.animation = ""; });
    $("rv-next").focus();
  }
  const closeRv = () => { $("rv").hidden = true; $("go").focus(); };
  $("rv-next").onclick = closeRv;
  document.addEventListener("keydown", ev => { if (ev.key === "Escape" && !$("rv").hidden) closeRv(); });

  const ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  function paintBoxes(txt, state) {
    const box = $("slot-box"); box.textContent = "";
    const chars = [...txt]; box.className = "slot-box" + (chars.length > 16 ? " sm" : chars.length > 10 ? " md" : "");
    chars.forEach(ch => { const d = document.createElement("span"); if (ch === " ") d.className = "sp"; else { d.className = state; d.textContent = ch; } box.appendChild(d); });
    box.setAttribute("aria-label", state === "ok" ? "Hasil: " + txt : "Sedang mengundi");
  }
  function idleSlot() {
    const items = wheelItems(), nextH = lines(S.hadiah)[0];
    $("slot-lab").textContent = items.length ? "Siap diundi" : "Isi daftar dulu";
    paintBoxes(items.length ? "?????" : "-----", "idle");
    $("slot-sub").textContent = S.mode === "peserta" && nextH ? "Hadiah berikutnya: " + nextH : "";
  }
  function applyView() {
    const st = root.querySelector(".spin-stage"); st.dataset.th = S.th; st.classList.toggle("isslot", S.view === "slot");
    const slot = S.view === "slot";
    $("slot").classList.toggle("hid", !slot); root.querySelector(".wheel-wrap").classList.toggle("hid", slot);
    if (slot && !busy) idleSlot();
  }
  function confetti(host) {
    host.querySelectorAll(".cf").forEach(x => x.remove());
    if (reduce) return;
    const cols = ["#d71920", "#f5b82e", "#fff", "#1f2430", "#ff7a59"];
    for (let i = 0; i < 46; i++) {
      const p = document.createElement("i"); p.className = "cf"; p.setAttribute("aria-hidden", "true");
      p.style.cssText = `left:${Math.random() * 100}%;background:${cols[i % cols.length]};animation-delay:${(Math.random() * 1.2).toFixed(2)}s;animation-duration:${(2.2 + Math.random() * 1.8).toFixed(2)}s;transform:rotate(${Math.floor(Math.random() * 360)}deg)`;
      host.appendChild(p);
    }
  }

  function sync() {
    $("sp-hadiah").value = S.hadiah; $("sp-peserta").value = S.peserta; $("sp-hapus").checked = S.hapus;
    root.querySelectorAll("[name=mode]").forEach(x => x.checked = x.value === S.mode);
    root.querySelectorAll("[name=view]").forEach(x => x.checked = x.value === S.view);
    root.querySelectorAll("[name=th]").forEach(x => x.checked = x.value === S.th);
    applyView(); draw(); renderLog();
  }

  function finish(items, idx) {
    const won = items[idx], other = lines(S.mode === "hadiah" ? S.peserta : S.hadiah)[0] || "";
    const e = S.mode === "hadiah" ? { hadiah: won, pemenang: other } : { pemenang: won, hadiah: other };
    S.log.push(e);
    if (S.hapus) {
      const rm = (txt, val) => { const l = lines(txt), i = l.indexOf(val); if (i > -1) l.splice(i, 1); return l.join("\n"); };
      if (S.mode === "hadiah") { S.hadiah = rm(S.hadiah, won); if (other) S.peserta = rm(S.peserta, other); }
      else { S.peserta = rm(S.peserta, won); if (other) S.hadiah = rm(S.hadiah, other); }
    }
    save(true); busy = false; $("go").disabled = false;
    cv.style.transition = "none"; rot = 0; cv.style.transform = "rotate(0deg)";
    $("sp-hadiah").value = S.hadiah; $("sp-peserta").value = S.peserta;
    draw();
    const ol = $("log"); ol.textContent = ""; S.log.forEach(x => { const li = document.createElement("li"); li.textContent = [x.pemenang, x.hadiah].filter(Boolean).join(" → ") || "-"; ol.appendChild(li); });
    showResult(e); reveal(e, S.log.length);
    if (S.view === "slot") { $("slot-lab").textContent = (e.pemenang ? "Pemenang ke-" : "Hadiah ke-") + S.log.length; $("slot-sub").textContent = e.pemenang && e.hadiah ? "Hadiah: " + e.hadiah : ""; }
  }

  $("go").onclick = () => {
    if (busy) return;
    const items = wheelItems(); if (!items.length) { $("res").textContent = "Isi daftar dulu."; $("res").classList.remove("hid"); return; }
    busy = true; $("go").disabled = true; $("res").classList.add("hid");
    const n = items.length, idx = rnd(n);
    if (S.view === "slot") {
      // huruf berputar lalu berhenti satu per satu dari kiri; hasil sudah ditentukan oleh rnd di atas
      const word = items[idx]; $("slot-lab").textContent = "Mengundi…"; $("slot-sub").textContent = "";
      if (reduce) { paintBoxes(word, "ok"); setTimeout(() => finish(items, idx), 200); return; }
      paintBoxes(word, "run");
      const spans = [...$("slot-box").children], real = [...word];
      const t0 = performance.now(), base = 1600, step = 320;
      const tick = () => {
        const t = performance.now() - t0; let left = 0;
        spans.forEach((d, i) => {
          if (real[i] === " ") return;
          if (t >= base + i * step) { if (d.className !== "ok") { d.className = "ok"; d.textContent = real[i]; } }
          else { left++; d.textContent = ALPHA[Math.floor(Math.random() * ALPHA.length)]; }
        });
        if (left) setTimeout(tick, 70); else { $("slot-box").setAttribute("aria-label", "Hasil: " + word); setTimeout(() => finish(items, idx), 700); }
      };
      tick(); return;
    }
    const seg = 360 / n, jitter = (Math.random() - .5) * seg * .7;
    const target = 360 * 6 + (360 - ((idx + .5) * seg + jitter));
    rot = rot - (rot % 360) + target;
    const secs = reduce ? 0 : 5;
    cv.style.transition = `transform ${secs}s cubic-bezier(.12,.6,.1,1)`;
    cv.style.transform = `rotate(${rot}deg)`;
    const done = () => { cv.removeEventListener("transitionend", done); finish(items, idx); };
    if (secs) cv.addEventListener("transitionend", done); else done();
  };

  $("sp-hadiah").oninput = e => { S.hadiah = e.target.value; save(); if (S.mode === "hadiah") draw(); if (S.view === "slot") idleSlot(); };
  $("sp-peserta").oninput = e => { S.peserta = e.target.value; save(); if (S.mode === "peserta") draw(); if (S.view === "slot") idleSlot(); };
  $("sp-hapus").onchange = e => { S.hapus = e.target.checked; save(); };
  root.querySelectorAll("[name=mode]").forEach(x => x.onchange = () => { S.mode = x.value; save(); draw(); if (S.view === "slot") idleSlot(); });
  root.querySelectorAll("[name=view]").forEach(x => x.onchange = () => { S.view = x.value; save(); applyView(); });
  root.querySelectorAll("[name=th]").forEach(x => x.onchange = () => { S.th = x.value; save(); applyView(); });
  $("sp-reset").onclick = () => { if (!S.log.length || confirm("Kosongkan semua hasil?")) { S.log = []; save(true); $("log").textContent = ""; $("res").classList.add("hid"); } };
  $("sp-copy").onclick = async () => {
    const t = S.log.map((e, i) => `${i + 1}. ${[e.pemenang, e.hadiah].filter(Boolean).join(" → ")}`).join("\n");
    try { await navigator.clipboard.writeText(t); $("sp-copy").textContent = "Tersalin"; setTimeout(() => $("sp-copy").textContent = "Salin hasil", 1500); } catch { prompt("Salin hasil:", t); }
  };
  $("sp-full").onclick = () => { const el = root.querySelector(".spin-stage"); (document.fullscreenElement ? document.exitFullscreen() : el.requestFullscreen?.()); };

  sync();

  // ----- penyimpanan bersama (realtime) -----
  function applyRemote(d) {
    if (busy) return;
    const f = document.activeElement;
    if (f !== $("sp-hadiah")) S.hadiah = d.hadiah || "";
    if (f !== $("sp-peserta")) S.peserta = d.peserta || "";
    S.hapus = d.hapus !== false; S.log = Array.isArray(d.log) ? d.log : [];
    localStorage.setItem(KEY, JSON.stringify(S));
    $("sp-hadiah").value = S.hadiah; $("sp-peserta").value = S.peserta; $("sp-hapus").checked = S.hapus;
    const ol = $("log"); ol.textContent = ""; S.log.forEach(x => { const li = document.createElement("li"); li.textContent = [x.pemenang, x.hadiah].filter(Boolean).join(" → ") || "-"; ol.appendChild(li); });
    draw(); if (S.view === "slot") idleSlot();
    if (S.log.length) showResult(S.log[S.log.length - 1]); else $("res").classList.add("hid");
  }
  function startSync() {
    if (synced) return; synced = true;
    unsubs.push(window.HubSync.watchDoc("spin/state", (d, pend) => {
      if (!d) { if (S.hadiah || S.peserta || S.log.length) push(); return; } // karyawan pertama: unggah isi browser ini
      if (!pend) applyRemote(d);
    }));
  }
  function stopSync() { unsubs.forEach(f => f()); unsubs = []; synced = false; }
  const initSync = () => { if (!window.HubSync) return; const go = st => st === "on" ? startSync() : stopSync(); window.HubSync.onState(go); go(window.HubSync.state); };
  if (window.HubSync) initSync(); else document.addEventListener("hubsync-ready", initSync, { once: true });
})();
