const Wallet={provider:null,signer:null,address:null,chainId:null,raw:null,found:[],
 discover(){window.addEventListener("eip6963:announceProvider",e=>{if(!this.found.find(f=>f.info.uuid===e.detail.info.uuid))this.found.push(e.detail)});window.dispatchEvent(new Event("eip6963:requestProvider"))},
 list(){if(this.found.length)return this.found.map(f=>({name:f.info.name,p:f.provider}));return window.ethereum?[{name:window.ethereum.isRabby?"Rabby":window.ethereum.isMetaMask?"MetaMask":"Browser wallet",p:window.ethereum}]:[]},
 async connect(p){this.raw=p;await p.request({method:"eth_requestAccounts"});this.provider=new ethers.BrowserProvider(p);this.signer=await this.provider.getSigner();this.address=await this.signer.getAddress();this.chainId=Number((await this.provider.getNetwork()).chainId);
  p.on?.("accountsChanged",a=>a.length?this.connect(p).then(()=>App.onWallet()):this.disconnect());p.on?.("chainChanged",()=>this.connect(p).then(()=>App.onWallet()))},
 disconnect(){this.provider=this.signer=this.address=this.chainId=null;App.onWallet()},
 short(a=this.address){return a?a.slice(0,6)+"…"+a.slice(-4):""},
 wrongNet(){return !CONFIG.chains.some(c=>c.id===this.chainId)},
 async switchNet(){const c=CONFIG.chains[CONFIG.active],id="0x"+c.id.toString(16);
  try{await this.raw.request({method:"wallet_switchEthereumChain",params:[{chainId:id}]})}
  catch(e){if(e.code===4902||e.code===-32603){try{await this.raw.request({method:"wallet_addEthereumChain",params:[{chainId:id,chainName:c.name,nativeCurrency:{name:c.coin,symbol:c.symbol,decimals:18},rpcUrls:[c.rpc],blockExplorerUrls:[c.explorer]}]})}catch(_){Nav.toast("Could not add network","error")}}else Nav.toast(e.code===4001?"Network switch rejected":"Could not switch network","error")}}};
Wallet.discover();
