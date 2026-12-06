// EVM-only. Add chains/tokens below. Token addresses and decimals are per chain: VERIFY before mainnet use.
// Nothing here is a real deployment: paste your contract address per chain.
const _t=(s,n,d,a,c)=>({symbol:s,name:n,decimals:d,address:a,color:c});
const _u=(a,b,d=6)=>[_t("USDC","USD Coin",d,a,"#2775CA"),_t("USDT","Tether USD",d,b,"#26A17B")];
const CONFIG={
 appName:"VaultSave",            // change product name here
 abiVerified:true,                 // ABI below taken from the verified SavingsVault contract
 active:0,                        // index into chains[] (set by the chain switch)
 chains:[
  // Ink (OP Stack L2 on Ethereum). Chain ID, RPC, explorer and native USDC address from Ink/Circle docs.
  {id:57073,name:"Ink",symbol:"ETH",coin:"Ether",color:"#7132F5",rpc:"https://rpc-gel.inkonchain.com",explorer:"https://explorer.inkonchain.com",
   contract:"0x76548F07f6aBF1f076812eF664F81aFe139165bd",
   erc20:[_t("USDC","USD Coin",6,"0x2D270e6886d130D724215A266106e6832161EAEd","#2775CA"),
          _t("USDT0","Tether USD₮0",6,"","#26A17B")]}, // USDT0: paste the Ink token address to enable it
  {id:1,name:"Ethereum",symbol:"ETH",coin:"Ether",color:"#8C9EFF",rpc:"https://eth.llamarpc.com",explorer:"https://etherscan.io",
   contract:"", // <-- PASTE SAVINGS CONTRACT ADDRESS FOR THIS CHAIN
   erc20:_u("0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48","0xdAC17F958D2ee523a2206206994597C13D831ec7")},
  {id:8453,name:"Base",symbol:"ETH",coin:"Ether",color:"#3B82F6",rpc:"https://mainnet.base.org",explorer:"https://basescan.org",contract:"0x33cB2b016D173aE0210DEF41261Bb065b4D8F3a7",
   erc20:_u("0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913","")},
  {id:56,name:"BNB Chain",symbol:"BNB",coin:"BNB",color:"#F3BA2F",rpc:"https://bsc-dataseed.bnbchain.org",explorer:"https://bscscan.com",contract:"",
   erc20:_u("0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d","0x55d398326f99059fF775485246999027B3197955",18)},
  {id:42161,name:"Arbitrum",symbol:"ETH",coin:"Ether",color:"#28A0F0",rpc:"https://arb1.arbitrum.io/rpc",explorer:"https://arbiscan.io",contract:"",
   erc20:_u("0xaf88d065e77c8cC2239327C5EDb3A432268e5831","0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9")}
 ],
 // SavingsVault ABI (from the verified contract). ERC-20 only: the contract has no payable functions.
 abi:[
  "error BadAmount()","error BadParams()","error DepositsClosed()","error FullWithdrawalOnly()","error NoSuchVault()","error NotMatured()","error NotOwner()","error NothingReceived()","error VaultClosed()","error ZeroAddress()",
  "function createVault(tuple(address token,uint8 mode,uint32 durationDays,uint32 intervalDays,uint256 targetAmount,bool bonusEnabled,uint256 initialDeposit) p) returns (uint256 id)",
  "function deposit(uint256 id,uint256 amount)",
  "function withdraw(uint256 id,uint256 amount,address to)",
  "function previewWithdraw(uint256 id,uint256 amount) view returns (uint256 net,uint256 penalty,bool early,uint256 missed)",
  "function getVault(uint256 id) view returns (tuple(address owner,address token,uint8 mode,uint8 outcome,bool bonusEnabled,uint32 sessions,uint32 finalMisses,uint64 start,uint64 end,uint64 interval,uint64 lastUpdate,uint64 closedAt,uint256 targetAmount,uint256 perSession,uint256 balance,uint256 deposited,uint256 balanceSeconds))",
  "function vaultsOf(address account) view returns (uint256[])",
  "function settle(uint256 id)","function misses(uint256 id) view returns (uint256)",
  "function BPS() view returns (uint256)","function STANDARD_EARLY_BPS() view returns (uint256)","function STRICT_EARLY_BPS() view returns (uint256)","function STRICT_MISS_BPS() view returns (uint256)",
  "function HARDCORE_EARLY_BPS() view returns (uint256)","function HARDCORE_MISS_STEP_BPS() view returns (uint256)","function HARDCORE_MISS_CAP_BPS() view returns (uint256)",
  "function POOL_SHARE_BPS() view returns (uint256)","function MIN_BONUS_DAYS() view returns (uint256)","function MAX_DURATION_DAYS() view returns (uint256)"
 ],
 // Mode ids assume the contract enum order Chill=0, Standard=1, Strict=2, Hardcore=3. VERIFY against the source.
 // Penalty/reward values must match the contract. null = shown as "defined by contract".
 modes:[
  {id:0,name:"Chill",icon:"zap",color:"#F5B942",desc:"Save at your own pace. No pressure, no deadlines.",rules:["No interest","Withdraw anytime","No early withdrawal penalty","Any amount","No mandatory schedule"],penalty:null,needsTarget:false},
  {id:1,name:"Standard",icon:"shield-check",color:"#00E6C3",desc:"Build a consistent savings habit with flexible rules.",rules:["Set a savings target","Choose a schedule","Early withdrawals incur a penalty (see below)"],penalty:null,needsTarget:true},
  {id:2,name:"Strict",icon:"lock",color:"#FF4FD8",desc:"Stay disciplined and commit to your financial goals.",rules:["Target amount and duration","Restrictive withdrawals","Early withdrawal penalties","Missed schedule penalties"],penalty:null,needsTarget:true},
  {id:3,name:"Hardcore",icon:"crown",color:"#F5B942",desc:"For users who want maximum savings discipline.",rules:["Strong commitment","Configurable target and duration","Strictest withdrawal rules","Early withdrawal and missed schedule penalties"],penalty:null,needsTarget:true}
 ],
 faq:[
  ["What is decentralized savings?","Savings rules are enforced by a smart contract instead of a company. You keep control of your wallet."],
  ["How does the app work?","Connect a wallet, create a plan, deposit, and withdraw according to the plan's mode rules."],
  ["What are the four modes?","Chill (flexible), Standard (habit), Strict (disciplined), Hardcore (maximum discipline). Exact penalties come from the contract."],
  ["Can I withdraw early / what if I miss a deposit?","Depends on the mode. Penalty values are read from the contract and shown before you confirm."],
  ["Who controls my funds?","You sign every transaction. The app never holds keys or funds."],
  ["How do I connect my wallet?","Click Connect Wallet and choose MetaMask, Rabby or another injected wallet."],
  ["Which assets and networks are supported?","EVM networks only. Savings are held in ERC-20 tokens such as USDC. The contract does not accept native ETH/BNB deposits."],
  ["What happens at target?","The plan becomes completable according to contract rules."]
 ]};

// Active-chain values used everywhere else in the app.
(()=>{const A=()=>CONFIG.chains[CONFIG.active];Object.defineProperties(CONFIG,{
 chainId:{get:()=>A().id},networkName:{get:()=>A().name},symbol:{get:()=>A().symbol},explorer:{get:()=>A().explorer},rpcUrl:{get:()=>A().rpc},contractAddress:{get:()=>A().contract},
 tokens:{get:()=>A().erc20.filter(t=>t.address)}})})();
