const $=id=>document.getElementById(id), H=window.HUB, KEY="sam_hub_ok";
const ICONS={
  home:'<path d="M3 11l9-8 9 8v10H3z"/>',
  pesanan:'<path d="M3 4h3l2 12h11l2-8H7"/><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/>',
  member:'<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-4 3-6 7-6s7 2 7 6"/><path d="M17 5a3.5 3.5 0 010 7M19 14c2 1 3 3 3 6"/>',
  repliz:'<path d="M3 6h18v12H3z"/><path d="M3 7l9 6 9-6"/>',
  tawar:'<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
  promo:'<path d="M3 12l9-9h8v8l-9 9z"/><circle cx="16" cy="8" r="1.5"/>',
  spin:'<circle cx="12" cy="12" r="9"/><path d="M12 3v9l6.4 6.4M12 12H3"/>'
};
const ic=(id,fb)=>ICONS[id]?`<svg class="ic" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">${ICONS[id]}</svg>`:`<span class="ic">${fb||""}</span>`;
const EXT='<svg class="x" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/></svg>';
async function sha(s){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")}
function show(ok){$("login").classList.toggle("hid",ok);$("app").classList.toggle("hid",!ok);if(ok&&!$("nav").children.length)build()}
$("f").onsubmit=async e=>{e.preventDefault();
  const h=await sha($("u").value.trim().toLowerCase()+":"+$("p").value);
  if($("u").value.trim().toLowerCase()===H.username&&h===H.hash){sessionStorage.setItem(KEY,"1");$("p").value="";$("e").textContent="";show(true)}
  else $("e").textContent="Username atau password salah"};
$("out2").onclick=$("out").onclick=()=>{sessionStorage.removeItem(KEY);localStorage.removeItem("sam_members_cache");$("fr").innerHTML="";$("nav").innerHTML="";show(false)};
function build(){
  let g="";H.modules.forEach(m=>{if(m.sembunyi)return;if(m.grup&&m.grup!==g){g=m.grup;const l=document.createElement("div");l.className="grp";l.textContent=g;$("nav").appendChild(l)}
    const b=document.createElement("button");b.dataset.id=m.id;b.innerHTML=`${ic(m.id,m.ikon)}<span class="nm">${m.nama}</span>${m.tab?EXT:""}`;b.onclick=()=>open(m.id);$("nav").appendChild(b)});
  const home=document.createElement("button");home.dataset.id="home";home.innerHTML=`${ic("home")}<span class="nm">Beranda</span>`;home.onclick=()=>open("home");$("nav").prepend(home);
  $("home").innerHTML='<div class="eye">RUANG KELOLA ANDA</div><h2>Halo, Admin</h2><p>Pilih yang mau dipantau hari ini.</p><div class="grid">'+H.modules.filter(m=>!m.sembunyi).map((m,i)=>`<button class="tile" data-go="${m.id}"><em>${(m.grup||"Utama").toUpperCase()}</em>${ic(m.id,m.ikon)}<b>${m.nama}${m.tab?EXT:""}</b><small>${m.ket}</small></button>`).join("")+'</div><div id="attn"></div><h3 class="sec">Ringkasan</h3><div class="stats" id="stats"></div>';
  document.dispatchEvent(new Event("hubhome"));
  $("home").onclick=e=>{const t=e.target.closest("[data-go]");if(t)open(t.dataset.go)};
  const h0=location.hash.slice(1);open(H.modules.some(x=>x.id===h0&&!x.tab)?h0:"home")}
function open(id){
  const stOn=id==="member"||id==="promo";$("subtabs").classList.toggle("hid",!stOn);if(stOn)[...$("subtabs").children].forEach(b=>b.classList.toggle("on",b.dataset.st===id));
  $("note").style.display=(id==="home"||(H.modules.find(x=>x.id===id)||{}).panel)?"none":""; // catatan iframe tidak relevan di Beranda dan panel
  if(id==="home"){[...$("nav").querySelectorAll("button")].forEach(b=>b.classList.toggle("on",b.dataset.id==="home"));[...$("fr").children].forEach(f=>f.classList.add("hid"));
    $("t").textContent="Beranda";$("k").textContent="Semua pantauan Sumber Abadi";$("ext").classList.add("hid");$("rl").classList.add("hid");$("ld").classList.add("hid");$("home").classList.remove("hid");history.replaceState(null,"","#home");return}
  $("home").classList.add("hid");$("ext").classList.remove("hid");$("rl").classList.remove("hid");
  const m=H.modules.find(x=>x.id===id)||H.modules[0];
  if(m.panel){
    [...$("nav").querySelectorAll("button")].forEach(b=>b.classList.toggle("on",b.dataset.id===(m.nav||m.id)));
    [...$("fr").children].forEach(f=>f.classList.add("hid"));
    $("t").textContent=m.nama;$("k").textContent=m.ket;$("ext").classList.add("hid");$("rl").classList.add("hid");$("ld").classList.add("hid");
    $("panel-"+m.id).classList.remove("hid");history.replaceState(null,"","#"+m.id);
    document.dispatchEvent(new CustomEvent("panelopen",{detail:m.id}));return}
  if(m.tab){const l=document.createElement("a");l.href=m.url;l.target="_blank";l.rel="noopener";l.click();return}
  [...$("nav").querySelectorAll("button")].forEach(b=>b.classList.toggle("on",b.dataset.id===m.id));
  $("t").textContent=m.nama;$("k").textContent=m.ket;$("ext").href=m.url;$("rl").onclick=()=>{const f=$("fr_"+m.id);if(f){$("ld").classList.remove("hid");f.src=m.url}};
  [...$("fr").children].forEach(f=>f.classList.add("hid"));
  let f=$("fr_"+m.id);
  if(!f){f=document.createElement("iframe");f.id="fr_"+m.id;f.src=m.url;f.allow="clipboard-write";f.onload=()=>$("ld").classList.add("hid");$("ld").classList.remove("hid");$("fr").appendChild(f)}else $("ld").classList.add("hid")
  f.classList.remove("hid");history.replaceState(null,"","#"+m.id)}
show(sessionStorage.getItem(KEY)==="1");

if(localStorage.getItem("sam_note")){$("note").classList.add("hid")}
$("nx").onclick=()=>{localStorage.setItem("sam_note","1");$("note").classList.add("hid")};
$("bell").onclick=()=>open("pesanan");
$("subtabs").onclick=e=>{const b=e.target.closest("[data-st]");if(b)open(b.dataset.st)};
