const Nav={pages:[["home","Home","home"],["my","My Savings","wallet"],["create","Create Savings","plus-square"],["history","Savings History","history"],["leaderboard","Leaderboard","trophy"],["settings","Settings","settings"],["help","Help / FAQ","help-circle"]],
 init(){$("#nav").innerHTML=this.pages.map(p=>`<a data-p="${p[0]}"><i data-lucide="${p[2]}"></i>${p[1]}</a>`).join("");
  $("#nav").onclick=e=>{const a=e.target.closest("a");if(a)location.hash=a.dataset.p};
  document.addEventListener("click",e=>{const g=e.target.closest("[data-go]");if(g)location.hash=g.dataset.go});
  $("#burger").onclick=()=>document.body.classList.toggle("open");$("#scrim").onclick=()=>document.body.classList.remove("open");
  $("#mClose").onclick=()=>this.close();$("#modal").onclick=e=>{if(e.target.id==="modal")this.close()};
  window.onhashchange=()=>this.show();this.show()},
 show(){const id=(location.hash||"#home").slice(1);const ok=this.pages.some(p=>p[0]===id)?id:"home";
  document.querySelectorAll(".page").forEach(p=>p.classList.toggle("on",p.id===ok));
  document.querySelectorAll("#nav a").forEach(a=>a.classList.toggle("on",a.dataset.p===ok));document.body.classList.remove("open");scrollTo(0,0)},
 modal(html){$("#mBody").innerHTML=html;$("#modal").classList.add("on");lucide.createIcons()},close(){$("#modal").classList.remove("on")},
 toast(m,t=""){const d=document.createElement("div");d.className="toast "+t;d.textContent=m;$("#toasts").append(d);setTimeout(()=>d.remove(),4500)}};
const $=s=>document.querySelector(s);
