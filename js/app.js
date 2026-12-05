const App={plans:[],mode:null,chart:null,filter:"All",
 init(){document.querySelectorAll(".appName").forEach(e=>e.textContent=CONFIG.appName);document.title=CONFIG.appName;Nav.init();
  $("#modesGrid").innerHTML=CONFIG.modes.map(m=>this.modeCard(m)).join("");
  $("#createModes").innerHTML=CONFIG.modes.map(m=>this.modeCard(m)).join("");
  $("#modesGrid").onclick=e=>{const m=e.target.closest(".mode");if(m)this.modeInfo(CONFIG.modes[m.dataset.id])};
  $("#createModes").onclick=e=>{const m=e.target.closest(".mode");if(!m)return;this.mode=+m.dataset.id;document.querySelectorAll("#createModes .mode").forEach(x=>x.classList.toggle("sel",x===m));this.check()};
  this.renderTokens();$("#net").onclick=()=>this.chainModal();
  ["fName","fTarget","fDays","fFreq","fOk"].forEach(i=>$("#"+i).addEventListener("input",()=>this.check()));
  $("#createBtn").onclick=()=>this.create();
  $("#walletBtn").onclick=()=>Wallet.address?this.walletMenu():this.walletModal();
  document.querySelectorAll(".walletAct").forEach(b=>b.onclick=()=>Wallet.address?Nav.toast("Wallet already connected"):this.walletModal());
  $("#period").onclick=e=>{if(e.target.tagName==="BUTTON"){this.seg(e);this.drawChart()}};
  $("#filter").onclick=e=>{if(e.target.tagName==="BUTTON"){this.seg(e);this.filter=e.target.textContent;this.renderPlans()}};
  document.querySelectorAll(".seg").forEach(s=>{if(!s.id)s.onclick=e=>this.seg(e)});
  $("#faq").innerHTML=CONFIG.faq.map(f=>`<details><summary>${f[0]}</summary><p>${f[1]}</p></details>`).join("");
  this.onWallet();this.check();lucide.createIcons()},
renderTokens(){this.tokens=CONFIG.tokens;this.token=0;$("#tokenPick").innerHTML=this.tokens.map((t,i)=>`<button type="button" class="tk${i?"":" sel"}" data-i="${i}" style="--c:${t.color}"><i>${t.symbol[0]}</i><b>${t.symbol}</b></button>`).join("");$("#tokenPick").onclick=e=>{const b=e.target.closest(".tk");if(!b)return;this.token=+b.dataset.i;document.querySelectorAll(".tk").forEach(x=>x.classList.toggle("sel",x===b));this.check()};$("#assets").innerHTML=this.tokens.map(t=>`<div class="asset" style="--c:${t.color}"><i>${t.symbol[0]}</i><div><b>${t.symbol}</b><small>${t.name}</small></div></div>`).join("");lucide.createIcons()},
 chainModal(){Nav.modal(`<h3>Select network</h3>${CONFIG.chains.map((c,i)=>`<button class="opt" data-i="${i}"><span>${c.name}</span><span>${i===CONFIG.active?"●":c.symbol}</span></button>`).join("")}<p style="font-size:12px;margin-top:8px">EVM networks only.</p>`);
  $("#mBody").querySelectorAll(".opt").forEach(b=>b.onclick=async()=>{CONFIG.active=+b.dataset.i;Nav.close();this.renderTokens();this.check();if(Wallet.address&&Wallet.chainId!==CONFIG.chainId)await Wallet.switchNet();else this.onWallet()})},
 seg(e){if(e.target.tagName!=="BUTTON")return;[...e.currentTarget.children].forEach(b=>b.classList.toggle("on",b===e.target))},
 modeCard(m){return `<div class="mode" data-id="${m.id}" style="--c:${m.color}"><i data-lucide="${m.icon}"></i><b>${m.name}</b><small>${m.desc}</small></div>`},
 modeInfo(m){Nav.modal(`<h3 style="color:${m.color}">${m.name} mode</h3><p>${m.desc}</p><ul style="margin:12px 0 12px 18px;color:var(--tx)">${m.rules.map(r=>`<li>${r}</li>`).join("")}</ul><p>Penalty: ${m.penalty??"defined by the smart contract"}</p><button class="btn" onclick="Nav.close();location.hash='create'">Use this mode</button>`)},
 walletModal(){const l=Wallet.list();Nav.modal(`<h3>Connect wallet</h3>${l.length?l.map((w,i)=>`<button class="opt" data-i="${i}">${w.name}<span>→</span></button>`).join(""):'<p>No wallet detected. Install MetaMask or Rabby and reload.</p>'}`);
  $("#mBody").querySelectorAll(".opt").forEach(b=>b.onclick=async()=>{b.textContent="Waiting for wallet…";try{await Wallet.connect(l[b.dataset.i].p);Nav.close();this.onWallet();Nav.toast("Wallet connected","ok")}catch(e){Nav.close();Nav.toast(e.code===4001?"Connection request rejected":"Connection failed","error")}})},
 walletMenu(){Nav.modal(`<h3>${Wallet.short()}</h3><p>Chain ID: ${Wallet.chainId}</p><button class="opt" id="dc">Disconnect<span>✕</span></button>`);$("#dc").onclick=()=>{Wallet.disconnect();Nav.close()}},
 async onWallet(){const c=!!Wallet.address;if(c){const i=CONFIG.chains.findIndex(x=>x.id===Wallet.chainId);if(i>=0&&i!==CONFIG.active){CONFIG.active=i;this.renderTokens();this.check()}}$("#walletBtn").textContent=c?Wallet.short():"Connect Wallet";
  document.querySelectorAll(".walletAct").forEach(b=>b.style.display=c?"none":"");
  const n=$("#net");n.className="pill "+(c?(Wallet.wrongNet()?"bad":"ok"):"");n.textContent=(c&&Wallet.wrongNet()?"Unsupported network":CONFIG.networkName)+" ▾";
  if(c&&Wallet.wrongNet())Nav.toast("Please switch to "+CONFIG.networkName,"error"),Wallet.switchNet();
  if(c)$("#plans").innerHTML='<div class="sk"></div><div class="sk"></div>';try{this.plans=c?await Savings.getPlans():[]}catch(e){this.plans=[];Nav.toast("Could not load plans from contract","error")}
  this.renderStats();this.renderPlans();this.drawChart();this.renderSettings()},
 renderStats(){const a=this.plans.filter(p=>p.status===0).length,s=this.plans.length?Savings.totals(this.plans):"—";
  const d=[["wallet","Total Savings",s],["layers","Active Plans",Wallet.address?a:"—"],["gift","Rewards Earned","—"],["calendar","Days Saved","—"]];
  $("#stats").innerHTML=d.map(x=>`<div class="card stat"><i data-lucide="${x[0]}"></i><small>${x[1]}</small><b>${x[2]}</b></div>`).join("");lucide.createIcons()},
 renderPlans(){const st=["Active","Completed","Withdrawn"],f=this.plans.filter(p=>this.filter==="All"||st[p.status]===this.filter);
  $("#plans").innerHTML=f.length?f.map(p=>{const pct=p.target>0n?Number(p.balance*100n/p.target):0;return `<div class="plan"><div class="row between"><b>${p.name}</b><span class="pill">${st[p.status]}</span></div><small>${CONFIG.modes[p.mode]?.name} · ends ${new Date(p.endAt*1e3).toLocaleDateString()}</small><div class="bar"><i style="width:${Math.min(pct,100)}%"></i></div><small>${Savings.fmt(p.balance,p.token)} / ${Savings.fmt(p.target,p.token)} (${pct}%)</small><div class="row" style="margin-top:10px"><button class="btn ghost" onclick="App.deposit(${p.id})">Deposit</button><button class="btn ghost" onclick="App.withdraw(${p.id})">Withdraw</button></div></div>`}).join(""):`<div class="card"><p class="empty">${Wallet.address?"No savings plans yet.":"Connect your wallet to see your plans."}</p><div class="row" style="justify-content:center"><button class="btn" data-go="create">Create Savings</button></div></div>`},
 async deposit(id){const a=prompt("Amount to deposit");if(!a||+a<=0)return;try{await Savings.deposit(this.plans.find(p=>p.id==id),a);Nav.toast("Deposit confirmed","ok");this.onWallet()}catch(e){Nav.toast("Deposit failed or rejected","error")}},
 async withdraw(id){if(!confirm("Withdrawal may incur penalties defined by the contract. Continue?"))return;try{await Savings.withdraw(id);Nav.toast("Withdrawal confirmed","ok");this.onWallet()}catch(e){Nav.toast("Withdrawal failed or rejected","error")}},
 drawChart(){const has=this.plans.length>0;$("#chartEmpty").style.display=has?"none":"grid";$(".ghost").style.display=has?"none":"";this.chart?.destroy();this.chart=null;if(!has)return;
  const pts=this.plans.map(p=>({x:new Date(p.createdAt*1e3).toLocaleDateString(),y:p.target>0n?Number(p.balance*100n/p.target):0}));
  this.chart=new Chart($("#chart"),{type:"line",data:{labels:pts.map(p=>p.x),datasets:[{data:pts.map(p=>p.y),borderColor:"#00E6C3",backgroundColor:"rgba(0,230,195,.12)",fill:true,tension:.4}]},options:{maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{x:{ticks:{color:"#91AAA7"}},y:{ticks:{color:"#91AAA7"}}}}})},
 vals(){return{token:this.tokens[this.token],name:$("#fName").value.trim(),target:+$("#fTarget").value,days:+$("#fDays").value,freq:$("#fFreq").selectedIndex,mode:this.mode,ok:$("#fOk").checked}},
 valid(){const v=this.vals(),m=CONFIG.modes[v.mode];return v.name&&v.mode!==null&&v.days>0&&(!m.needsTarget||v.target>0)&&v.target>=0&&v.ok},
 check(){const v=this.vals(),T=v.token,m=v.mode!==null?CONFIG.modes[v.mode]:null,end=v.days>0?new Date(Date.now()+v.days*864e5).toLocaleDateString():"—";
  const r=[["Asset",T.symbol+" · "+T.name],["Target",v.target>0?v.target+" "+T.symbol:"—"],["Mode",m?m.name:"—"],["Duration",v.days>0?v.days+" days":"—"],["Frequency",$("#fFreq").value],["Est. completion",end],["Conditions",m?m.rules.join("; "):"Select a mode"],["Penalties",m?(m.penalty??"Defined by contract"):"—"],...(T.note?[["Note",T.note]]:[])];
  $("#summary").innerHTML=r.map(x=>`<div class="sum"><span>${x[0]}</span><b>${x[1]}</b></div>`).join("");$("#createBtn").disabled=!this.valid()},
 async create(){const e=$("#cErr");e.textContent="";if(!Wallet.address)return this.walletModal();
  if(Wallet.wrongNet())return Wallet.switchNet();if(!Savings.ready()){e.textContent="No contract configured. Set contractAddress in js/config.js.";return}
  const steps=["Review","Wallet confirmation","Pending on-chain","Confirmed"];const draw=i=>Nav.modal(`<h3>Creating plan</h3>${steps.map((s,k)=>`<div class="step ${k<i?"done":k===i?"on":""}">${k<i?"✓":"•"} ${s}</div>`).join("")}`);
  draw(1);try{await Savings.create(this.vals(),s=>draw(s==="wallet"?1:2));Nav.close();Nav.toast("Savings plan confirmed on-chain","ok");this.onWallet();location.hash="my"}catch(err){Nav.close();Nav.toast(err.code===4001||err.code==="ACTION_REJECTED"?"Transaction rejected":"Transaction failed","error")}},
 renderSettings(){$("#setBox").innerHTML=[["Wallet",Wallet.address?Wallet.short():"Not connected"],["Network",Wallet.address?(CONFIG.chainId?CONFIG.networkName:"Chain "+Wallet.chainId):"—"],["Contract",CONFIG.contractAddress||"Not configured"],["Display currency","USD (coming soon)"]].map(x=>`<div class="sum"><span>${x[0]}</span><b>${x[1]}</b></div>`).join("")+(Wallet.address?'<br><button class="btn ghost" onclick="Wallet.disconnect()">Disconnect wallet</button>':"")}};
window.addEventListener("DOMContentLoaded",()=>App.init());
