const $=id=>document.getElementById(id), H=window.HUB, KEY="sam_hub_ok";
async function sha(s){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")}
function show(ok){$("login").classList.toggle("hid",ok);$("app").classList.toggle("hid",!ok);if(ok&&!$("nav").children.length)build()}
$("f").onsubmit=async e=>{e.preventDefault();
  const h=await sha($("u").value.trim().toLowerCase()+":"+$("p").value);
  if($("u").value.trim().toLowerCase()===H.username&&h===H.hash){sessionStorage.setItem(KEY,"1");$("p").value="";$("e").textContent="";show(true)}
  else $("e").textContent="Username atau password salah"};
$("out2").onclick=$("out").onclick=()=>{sessionStorage.removeItem(KEY);$("fr").innerHTML="";$("nav").innerHTML="";show(false)};
function build(){
  let g="";H.modules.forEach(m=>{if(m.grup&&m.grup!==g){g=m.grup;const l=document.createElement("div");l.className="grp";l.textContent=g;$("nav").appendChild(l)}
    const b=document.createElement("button");b.dataset.id=m.id;b.innerHTML=`<span>${m.ikon}</span>${m.nama}`;b.onclick=()=>open(m.id);$("nav").appendChild(b)});
  const home=document.createElement("button");home.dataset.id="home";home.innerHTML="<span>🏠</span>Beranda";home.onclick=()=>open("home");$("nav").prepend(home);
  $("home").innerHTML='<h2>Halo, Admin 👋</h2><p>Pilih yang mau dipantau hari ini.</p><div class="grid">'+H.modules.map(m=>`<button class="tile" data-go="${m.id}"><em>${m.grup||""}</em><span class="ic">${m.ikon}</span><b>${m.nama}</b><small>${m.ket}</small></button>`).join("")+'</div><h3 class="sec">Ringkasan</h3><div class="stats" id="stats"></div>';
  document.dispatchEvent(new Event("hubhome"));
  $("home").onclick=e=>{const t=e.target.closest("[data-go]");if(t)open(t.dataset.go)};
  open(location.hash.slice(1)||"home")}
function open(id){
  if(id==="home"){[...$("nav").querySelectorAll("button")].forEach(b=>b.classList.toggle("on",b.dataset.id==="home"));[...$("fr").children].forEach(f=>f.classList.add("hid"));
    $("t").textContent="Beranda";$("k").textContent="Semua pantauan Sumber Abadi";$("ext").classList.add("hid");$("rl").classList.add("hid");$("ld").classList.add("hid");$("home").classList.remove("hid");history.replaceState(null,"","#home");return}
  $("home").classList.add("hid");$("ext").classList.remove("hid");$("rl").classList.remove("hid");
  const m=H.modules.find(x=>x.id===id)||H.modules[0];
  [...$("nav").querySelectorAll("button")].forEach(b=>b.classList.toggle("on",b.dataset.id===m.id));
  $("t").textContent=m.nama;$("k").textContent=m.ket;$("ext").href=m.url;$("rl").onclick=()=>{const f=$("fr_"+m.id);if(f){$("ld").classList.remove("hid");f.src=m.url}};
  [...$("fr").children].forEach(f=>f.classList.add("hid"));
  let f=$("fr_"+m.id);
  if(!f){f=document.createElement("iframe");f.id="fr_"+m.id;f.src=m.url;f.allow="clipboard-write";f.onload=()=>$("ld").classList.add("hid");$("ld").classList.remove("hid");$("fr").appendChild(f)}else $("ld").classList.add("hid")
  f.classList.remove("hid");history.replaceState(null,"","#"+m.id)}
show(sessionStorage.getItem(KEY)==="1");

if(localStorage.getItem("sam_note")){$("note").classList.add("hid")}
$("nx").onclick=()=>{localStorage.setItem("sam_note","1");$("note").classList.add("hid")};
