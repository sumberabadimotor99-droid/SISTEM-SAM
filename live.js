// Ringkasan angka di Beranda. HANYA MEMBACA data. Tidak menulis/mengubah apa pun di situs lama.
// Setiap situs memakai "app" Firebase bernama sendiri (hub-...), jadi sesi login-nya terpisah
// dari login asli PROMO-MEMBER / harga-grosir dan tidak saling mengganggu.
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { getFirestore, collection, onSnapshot, query, orderBy, limit } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const H = window.HUB, $ = id => document.getElementById(id);
const rp = n => "Rp" + Math.round(n || 0).toLocaleString("id-ID");
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const state = { pesanan: { st: "init" }, member: { st: "init" } };

const sameDay = iso => { const d = new Date(iso), n = new Date(); return d.toDateString() === n.toDateString(); };

const SERVICES = {
  pesanan: {
    label: "Pesanan", hint: "Masuk dengan akun admin harga-grosir",
    listen(db, set) {
      let first = true;
      return onSnapshot(query(collection(db, "orders"), orderBy("at", "desc"), limit(200)), snap => {
        const o = snap.docs.map(d => d.data());
        if (!first && window.HubNotify) { const nw = snap.docChanges().filter(c => c.type === "added" && c.doc.data().status === "baru").map(c => c.doc.data()); if (nw.length) window.HubNotify.orders(nw); }
        first = false;
        const baru = o.filter(x => x.status === "baru").length;
        const hari = o.filter(x => x.at && sameDay(x.at) && x.status !== "batal");
        set({ st: "ok", baru, hari: hari.length, omzet: hari.reduce((t, x) => t + (x.total || 0), 0) });
        const b = document.querySelector('#nav button[data-id="pesanan"]');
        if (b) { b.querySelector("i")?.remove(); if (baru) b.insertAdjacentHTML("beforeend", `<i class="bd">${baru}</i>`); }
      }, e => set({ st: "err", msg: e.code === "permission-denied" ? "Akun ini belum jadi admin di situs Pesanan" : "Gagal memuat" }));
    },
    cards: s => [["Pesanan baru", s.baru, s.baru ? "warn" : ""], ["Pesanan hari ini", s.hari], ["Omzet hari ini", rp(s.omzet)]]
  },
  member: {
    label: "Member", hint: "Masuk dengan email & PIN seperti di PROMO-MEMBER",
    listen(db, set) {
      return onSnapshot(collection(db, "member"), snap => {
        const m = snap.docs.map(d => d.data()), w = Date.now() - 7 * 864e5;
        window.HubMembers = { list: snap.docs.map(d => { const x = d.data(); return { nama: String(x.nama || ""), nomor: String(x.nomor || d.id).replace(/\D/g, "") }; }).filter(x => x.nomor) };
        document.dispatchEvent(new Event("hubmembers"));
        set({ st: "ok", total: m.length, baru: m.filter(x => x.ditambah > w).length });
      }, e => set({ st: "err", msg: e.code === "permission-denied" ? "Akun ini tidak punya akses data member" : "Gagal memuat" }));
    },
    cards: s => [["Total member", s.total], ["Member baru (7 hari)", s.baru]]
  }
};

const opened = new Set();
function render() {
  const bl = $("bell");
  if (bl) { const n = state.pesanan.st === "ok" ? state.pesanan.baru : 0; bl.querySelector("i").textContent = n || ""; bl.setAttribute("aria-label", n ? n + " pesanan baru" : "Pesanan"); }
  const at = $("attn");
  if (at) { const s = state.pesanan;
    at.innerHTML = s.st !== "ok" ? "" : s.baru
      ? `<div class="attn"><h3>Perlu perhatian</h3><button class="row" data-go="pesanan"><span>Pesanan belum diproses</span><i></i><b>${s.baru}</b></button></div>`
      : `<div class="attn ok"><h3>Perlu perhatian</h3><p>Semua beres. Tidak ada pesanan baru.</p></div>`; }
  const el = $("stats"); if (!el) return;
  if (el.contains(document.activeElement) && document.activeElement.tagName === "INPUT") return; // jangan hapus ketikan
  el.innerHTML = Object.entries(SERVICES).map(([id, sv]) => {
    const s = state[id];
    if (s.st === "ok") return sv.cards(s).map(([l, v, c]) => `<div class="stat ${c || ""}"><small>${l}</small><b>${esc(v)}</b></div>`).join("")
      + `<button class="stat-x" data-out="${id}" title="Putuskan ${sv.label}">Putuskan ${sv.label}</button>`;
    if (s.st === "err") return `<div class="stat off"><small>${sv.label}</small><span>${esc(s.msg)}</span><button data-out="${id}">Keluar</button></div>`;
    if (s.st === "init") return `<div class="stat off"><small>${sv.label}</small><span>Memuat…</span></div>`;
    return `<details class="stat off cn" data-d="${id}" ${(opened.has(id) || s.msg) ? "open" : ""}><summary><span>${sv.label}</span><u>Hubungkan</u></summary>
      <form data-cn="${id}"><span>${sv.hint}</span><input type="email" placeholder="Email" autocomplete="off" required><input type="password" placeholder="Password / PIN" autocomplete="off" required>
      <button>Hubungkan</button><em>${esc(s.msg || "")}</em></form></details>`;
  }).join("");
}

for (const [id, sv] of Object.entries(SERVICES)) {
  const set = v => { state[id] = v; render(); };
  try {
    const app = initializeApp(H.firebase[id], "hub-" + id), auth = getAuth(app), db = getFirestore(app);
    let off = null;
    state[id].auth = auth;
    onAuthStateChanged(auth, u => {
      if (off) { off(); off = null; }
      if (u) off = sv.listen(db, v => { state[id] = { ...v, auth }; render(); });
      else { state[id] = { st: "out", auth }; if (id === "member") { window.HubMembers = null; document.dispatchEvent(new Event("hubmembers")); } render(); }
    });
  } catch { set({ st: "err", msg: "Gagal menyambung" }); }
}

document.addEventListener("submit", async e => {
  const f = e.target.closest("[data-cn]"); if (!f) return; e.preventDefault();
  const id = f.dataset.cn, [em, pw] = f.querySelectorAll("input");
  f.querySelector("button").disabled = true;
  try { await signInWithEmailAndPassword(state[id].auth, em.value.trim(), pw.value); }
  catch (er) { state[id] = { ...state[id], st: "out", msg: /invalid|wrong|user-not/.test(er.code || "") ? "Email atau password salah" : "Gagal masuk" }; render(); }
});
document.addEventListener("click", e => {
  const b = e.target.closest("[data-out]"); if (b) signOut(state[b.dataset.out].auth);
});
// keluar dari hub = putuskan juga ringkasan angka
$("out")?.addEventListener("click", () => Object.values(state).forEach(s => s.auth && signOut(s.auth)));
render();
document.addEventListener("hubhome", render);
document.addEventListener("toggle", e => { const d = e.target.dataset && e.target.dataset.d; if (d) e.target.open ? opened.add(d) : opened.delete(d); }, true);
