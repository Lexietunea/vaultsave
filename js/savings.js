// All blockchain calls live here; UI never talks to the contract directly.
const ERC=["function approve(address,uint256) returns (bool)","function allowance(address,address) view returns (uint256)"];
const Savings={ready(){return !!CONFIG.contractAddress},
 c(){return new ethers.Contract(CONFIG.contractAddress,CONFIG.abi,Wallet.signer)},
 tok(a){const z=!a||a===ethers.ZeroAddress;return CONFIG.tokens.find(t=>z?t.native&&t.symbol===CONFIG.symbol:t.address&&t.address.toLowerCase()===a.toLowerCase())||{symbol:"?",decimals:18}},
 fmt(v,a){const t=this.tok(a);return (+ethers.formatUnits(v,t.decimals)).toLocaleString(undefined,{maximumFractionDigits:6})+" "+t.symbol},
 totals(ps){const m={};ps.forEach(p=>{const s=this.tok(p.token).symbol;m[s]=m[s]||{v:0n,a:p.token};m[s].v+=p.balance});return Object.values(m).map(x=>this.fmt(x.v,x.a)).join(" · ")},
 async getPlans(){if(!this.ready()||!Wallet.signer)return[];const r=await this.c().getPlans(Wallet.address);return r.map(p=>({id:p.id,name:p.name,token:p.token,mode:Number(p.mode),balance:p.balance,target:p.target,createdAt:Number(p.createdAt),endAt:Number(p.endAt),frequency:Number(p.frequency),status:Number(p.status)}))},
 async create(f,onStep){const T=f.token,t=ethers.parseUnits(String(f.target),T.decimals);onStep("wallet");
  const tx=await this.c().createPlan(f.name,T.address||ethers.ZeroAddress,t,f.mode,f.days,f.freq);onStep("pending");
  const rc=await tx.wait();if(rc.status!==1)throw new Error("Transaction reverted");return rc},
 async deposit(p,amt){const T=this.tok(p.token),v=ethers.parseUnits(String(amt),T.decimals);
  if(T.address){const e=new ethers.Contract(T.address,ERC,Wallet.signer);if(await e.allowance(Wallet.address,CONFIG.contractAddress)<v)await(await e.approve(CONFIG.contractAddress,v)).wait();return(await this.c().deposit(p.id,v)).wait()}
  return(await this.c().deposit(p.id,v,{value:v})).wait()},
 async withdraw(id){const tx=await this.c().withdraw(id);return tx.wait()}};
