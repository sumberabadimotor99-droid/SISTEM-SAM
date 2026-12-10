const $=id=>document.getElementById(id), H=window.HUB, KEY="sam_hub_ok";
async function sha(s){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")}
function show(ok){$("login").classList.toggle("hid",ok);$("app").classList.toggle("hid",!ok);if(ok&&!$("nav").children.length)build()}
$("f").onsubmit=async e=>{e.preventDefault();
  const h=await sha($("u").value.trim().toLowerCase()+":"+$("p").value);
  if($("u").value.trim().toLowerCase()===H.username&&h===H.hash){sessionStorage.setItem(KEY,"1");$("p").value="";$("e").textContent="";show(true)}
  else $("e").textContent="Username atau password salah"};
$("out").onclick=()=>{sessionStorage.removeItem(KEY);$("fr").innerHTML="";$("nav").innerHTML="";show(false)};
function build(){
  H.modules.forEach(m=>{const b=document.createElement("button");b.dataset.id=m.id;b.innerHTML=`<span>${m.ikon}</span>${m.nama}`;b.onclick=()=>open(m.id);$("nav").appendChild(b)});
  open(location.hash.slice(1)||H.modules[0].id)}
function open(id){
  const m=H.modules.find(x=>x.id===id)||H.modules[0];
  [...$("nav").children].forEach(b=>b.classList.toggle("on",b.dataset.id===m.id));
  $("t").textContent=m.nama;$("k").textContent=m.ket;$("ext").href=m.url;$("rl").onclick=()=>{const f=$("fr_"+m.id);if(f)f.src=m.url};
  [...$("fr").children].forEach(f=>f.classList.add("hid"));
  let f=$("fr_"+m.id);
  if(!f){f=document.createElement("iframe");f.id="fr_"+m.id;f.src=m.url;f.allow="clipboard-write";$("fr").appendChild(f)}
  f.classList.remove("hid");history.replaceState(null,"","#"+m.id)}
show(sessionStorage.getItem(KEY)==="1");
