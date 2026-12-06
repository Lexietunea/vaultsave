// Theme switching (palettes live in css/themes.css). Choice is remembered when storage is available.
const cv=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const Theme={list:[["teal","Teal","#030B0D","#00E6C3"],["black","Black","#000","#fff"],["white","White","#F4F7F9","#00A88C"],["blue","Blue","#050B1A","#3B82F6"]],
 get(){try{return localStorage.getItem("vs-theme")||"teal"}catch(e){return"teal"}},
 set(t){document.documentElement.dataset.theme=t;try{localStorage.setItem("vs-theme",t)}catch(e){}
  document.querySelectorAll(".sw").forEach(b=>b.classList.toggle("on",b.dataset.t===t));if(window.App&&App.chart)App.drawChart()},
 picker(){return `<div class="sum"><span>Theme</span><div class="row">${this.list.map(x=>`<button class="sw${x[0]===this.get()?" on":""}" data-t="${x[0]}" title="${x[1]}" style="--s1:${x[2]};--s2:${x[3]}"></button>`).join("")}</div></div>`},
 init(){document.getElementById("themeBtn").onclick=()=>{const i=this.list.findIndex(x=>x[0]===this.get());this.set(this.list[(i+1)%this.list.length][0])};
  document.addEventListener("click",e=>{const b=e.target.closest(".sw");if(b)this.set(b.dataset.t)})}};
document.documentElement.dataset.theme=Theme.get();
addEventListener("DOMContentLoaded",()=>Theme.init());
