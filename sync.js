// Penyimpanan bersama (realtime) untuk alat buatan hub: Spin Giveaway dan Chat Member Grosir.
// Memakai proyek Firebase TERPISAH khusus hub (HUB.firebase.hubdata). Tidak menyentuh data
// PROMO-MEMBER maupun harga-grosir. Kalau hubdata belum diisi di config.js, semuanya tetap
// tersimpan di browser saja (localStorage) seperti sebelumnya.
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { getFirestore, collection, doc, onSnapshot, setDoc, deleteDoc, writeBatch } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

if (!window.HubSync) {
  const cfg = (window.HUB.firebase || {}).hubdata, listeners = new Set();
  const S = { enabled: !!(cfg && cfg.projectId), state: "off", msg: "", err: "" }; // off | out | on
  let db = null, auth = null;
  const emit = () => { renderBars(); listeners.forEach(f => f(S.state)); };
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function renderBars() {
    document.querySelectorAll("[data-sync]").forEach(el => {
      const key = S.state + "|" + S.msg + "|" + S.err;
      if (el.dataset.k === key) return;
      if (el.contains(document.activeElement) && document.activeElement.tagName === "INPUT") return; // jangan hapus ketikan
      el.dataset.k = key;
      if (!S.enabled) { el.innerHTML = '<p class="sync-off">Data tersimpan di browser ini saja. Untuk dipakai bersama karyawan, aktifkan penyimpanan bersama (lihat SETUP-REALTIME.md).</p>'; return; }
      if (S.state === "on") { el.innerHTML = '<p class="sync-on"><b>Tersambung · realtime.</b> Semua karyawan melihat daftar yang sama. <button type="button" data-sync-out>Putuskan</button></p>' + (S.err ? `<p class="sync-err" role="alert">${esc(S.err)}</p>` : ""); return; }
      el.innerHTML = `<form class="sync-form" data-sync-in><b>Hubungkan penyimpanan bersama</b><span>Masuk sekali di perangkat ini. Pakai username dan password karyawan dari pemilik.</span>
        <input type="text" placeholder="Username" autocomplete="off" autocapitalize="none" required><input type="password" placeholder="Password" autocomplete="off" autocapitalize="none" spellcheck="false" required>
        <label class="sync-show"><input type="checkbox" data-sync-show> Tampilkan password</label>
        <button class="btn">Hubungkan</button><em role="alert">${esc(S.msg)}</em></form>`;
    });
  }
  document.addEventListener("submit", async e => {
    const f = e.target.closest("[data-sync-in]"); if (!f) return; e.preventDefault();
    const [em, pw] = f.querySelectorAll("input"); f.querySelector("button").disabled = true;
    // Firebase butuh format email: username "karyawan" otomatis jadi "karyawan@sam.local"
    const u = em.value.trim().toLowerCase().replace(/\s+/g, ""), mail = u.includes("@") ? u : u + "@sam.local";
    const tryIn = p => signInWithEmailAndPassword(auth, mail, p);
    try { try { await tryIn(pw.value); } catch (e1) { if (pw.value !== pw.value.trim() && pw.value.trim()) await tryIn(pw.value.trim()); else throw e1; } }
    catch (er) {
      const c = String(er.code || "").replace("auth/", "");
      const kind = /invalid-credential|wrong-password|user-not-found|invalid-login/.test(c) ? "Username atau password salah" : /too-many/.test(c) ? "Terlalu banyak percobaan. Tunggu beberapa menit lalu coba lagi" : /network/.test(c) ? "Gagal masuk. Cek koneksi internet" : /invalid-email/.test(c) ? "Username tidak valid" : /operation-not-allowed/.test(c) ? "Login email/password belum diaktifkan di Firebase" : /user-disabled/.test(c) ? "Akun ini dinonaktifkan di Firebase" : "Gagal masuk";
      S.msg = kind + " (mencoba: " + mail + (c ? ", kode: " + c : "") + ")"; S.state = "out"; delete document.querySelector("[data-sync]").dataset.k; emit();
    }
  });
  document.addEventListener("click", e => { if (e.target.closest("[data-sync-out]")) signOut(auth); });
  document.addEventListener("change", e => { const c = e.target.closest("[data-sync-show]"); if (c) c.closest("form").querySelector("input[placeholder=Password]").type = c.checked ? "text" : "password"; });
  document.addEventListener("hubhome", renderBars);
  document.addEventListener("panelopen", renderBars);

  const fail = e => { S.err = (e && e.code === "permission-denied") ? "Ditolak oleh aturan Firebase. Pastikan isi hub-firestore.rules sudah dipublish di tab Rules." : "Gagal sinkron. Cek koneksi internet."; emit(); };
  window.HubSync = {
    get enabled() { return S.enabled; }, get state() { return S.state; },
    onState(f) { listeners.add(f); return () => listeners.delete(f); },
    // dengarkan satu koleksi: cb([{id,...data}], dariPerangkatIni)
    watchCol(name, cb) { return onSnapshot(collection(db, name), snap => cb(snap.docs.map(d => ({ id: d.id, ...d.data() })), snap.metadata.hasPendingWrites), fail); },
    watchDoc(path, cb) { return onSnapshot(doc(db, path), snap => cb(snap.exists() ? snap.data() : null, snap.metadata.hasPendingWrites), fail); },
    setDoc(path, data) { return setDoc(doc(db, path), data, { merge: true }); },
    delDoc(path) { return deleteDoc(doc(db, path)); },
    // tulis/hapus banyak dokumen sekaligus (paket maks 400)
    async batchSet(col, items) { for (let i = 0; i < items.length; i += 400) { const b = writeBatch(db); items.slice(i, i + 400).forEach(({ id, data }) => b.set(doc(db, col, id), data, { merge: true })); await b.commit(); } },
    async batchDel(col, ids) { for (let i = 0; i < ids.length; i += 400) { const b = writeBatch(db); ids.slice(i, i + 400).forEach(id => b.delete(doc(db, col, id))); await b.commit(); } }
  };
  if (S.enabled) {
    try {
      const app = initializeApp(cfg, "hub-data"); auth = getAuth(app); db = getFirestore(app);
      onAuthStateChanged(auth, u => { S.err = ""; S.msg = u ? "" : S.msg; S.state = u ? "on" : "out"; emit(); });
    } catch { S.enabled = false; }
  }
  document.dispatchEvent(new Event("hubsync-ready"));
  renderBars();
}
