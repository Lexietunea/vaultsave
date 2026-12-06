// All blockchain calls live here; UI never talks to the contract directly.
const ERC=["function approve(address,uint256) returns (bool)","function allowance(address,address) view returns (uint256)"];
const ERRS={BadAmount:"Invalid amount",BadParams:"Invalid plan settings (check duration, interval and target)",DepositsClosed:"Deposits are closed for this plan",FullWithdrawalOnly:"This plan only allows a full withdrawal",NotMatured:"Plan has not matured yet",VaultClosed:"Plan is closed",NotOwner:"Not your plan",NoSuchVault:"Plan not found",NothingReceived:"No tokens received"};
const Savings={ready(){return !!CONFIG.contractAddress&&CONFIG.abiVerified},
 rp(){return Wallet.provider||new ethers.JsonRpcProvider(CONFIG.rpcUrl,CONFIG.chainId)},
 c(w){return new ethers.Contract(CONFIG.contractAddress,CONFIG.abi,w?Wallet.signer:this.rp())},
 tok(a){return CONFIG.tokens.find(t=>t.address&&a&&t.address.toLowerCase()===a.toLowerCase())||{symbol:"TOKEN",decimals:18}},
 fmt(v,a){const t=this.tok(a);return (+ethers.formatUnits(v,t.decimals)).toLocaleString(undefined,{maximumFractionDigits:6})+" "+t.symbol},
 totals(ps){const m={};ps.forEach(p=>{const s=this.tok(p.token).symbol;m[s]=m[s]||{v:0n,a:p.token};m[s].v+=p.balance});return Object.values(m).map(x=>this.fmt(x.v,x.a)).join(" · ")},
 err(e){const n=e.revert?.name;return ERRS[n]||n||e.shortMessage||e.message||"Transaction failed"},
 async rules(){if(!this.ready())return null;const c=this.c(),k=["BPS","STANDARD_EARLY_BPS","STRICT_EARLY_BPS","STRICT_MISS_BPS","HARDCORE_EARLY_BPS","HARDCORE_MISS_STEP_BPS","HARDCORE_MISS_CAP_BPS","POOL_SHARE_BPS","MIN_BONUS_DAYS","MAX_DURATION_DAYS"],v=await Promise.all(k.map(n=>c[n]())),r={};k.forEach((n,i)=>r[n]=Number(v[i]));return r},
 async getPlans(){if(!this.ready()||!Wallet.signer)return[];const c=this.c(true),ids=await c.vaultsOf(Wallet.address);
  return Promise.all(ids.map(async id=>{const v=await c.getVault(id),m=Number(v.mode);return{id,name:(CONFIG.modes[m]?.name||"Savings")+" plan #"+id,token:v.token,mode:m,balance:v.balance,target:v.targetAmount,deposited:v.deposited,createdAt:Number(v.start),endAt:Number(v.end),status:Number(v.closedAt)?1:0}}))},
 async approve(T,v,onStep){const e=new ethers.Contract(T.address,ERC,Wallet.signer);if(await e.allowance(Wallet.address,CONFIG.contractAddress)<v){onStep&&onStep("approve");await(await e.approve(CONFIG.contractAddress,v)).wait()}},
 async create(f,onStep){const T=f.token,u=x=>ethers.parseUnits(String(x||0),T.decimals),init=u(f.initial),c=this.c(true);
  const p={token:T.address,mode:f.mode,durationDays:f.days,intervalDays:f.interval,targetAmount:u(f.target),bonusEnabled:f.bonus,initialDeposit:init};
  if(init>0n)await this.approve(T,init,onStep);
  await c.createVault.staticCall(p);                     // simulate first: surfaces contract errors before the wallet popup
  onStep("wallet");const tx=await c.createVault(p);onStep("pending");const rc=await tx.wait();if(rc.status!==1)throw new Error("Transaction reverted");return rc},
 async deposit(p,amt){const T=this.tok(p.token),v=ethers.parseUnits(String(amt),T.decimals);await this.approve(T,v);return(await this.c(true).deposit(p.id,v)).wait()},
 async preview(p){const[net,penalty,early,missed]=await this.c(true).previewWithdraw(p.id,p.balance);return{net,penalty,early,missed:Number(missed)}},
 async withdraw(p){return(await this.c(true).withdraw(p.id,p.balance,Wallet.address)).wait()}};
