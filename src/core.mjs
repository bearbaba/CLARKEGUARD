import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
export const PROFILE=Object.freeze(JSON.parse(readFileSync(new URL("../profile/clarke.json",import.meta.url),"utf8")));
export const sha256=x=>createHash("sha256").update(x).digest("hex");
const hashValid=x=>typeof x==="string"&&/^[a-fA-F0-9]{64}$/.test(x);
const obj=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
export function canonical(x){
 if(Array.isArray(x)) return "["+x.map(canonical).join(",")+"]";
 if(obj(x)) return "{"+Object.keys(x).sort().map(k=>JSON.stringify(k)+":"+canonical(x[k])).join(",")+"}";
 return JSON.stringify(x);
}
const address=x=>typeof x==="string"&&/^0x[0-9a-fA-F]{40}$/.test(x)&&!/^0x0{40}$/.test(x);
const quantity=x=>typeof x==="string"&&/^(0|[1-9][0-9]{0,29})(\.[0-9]{1,18})?$/.test(x);
function wei(x){const [a,b=""]=x.split(".");return BigInt(a)*10n**18n+BigInt(b.padEnd(18,"0"));}
export function versionAtLeast(v,min){
 const parse=x=>typeof x==="string"&&/^v?\d{1,6}\.\d{1,6}\.\d{1,6}$/.test(x)?x.replace(/^v/,"").split(".").map(Number):null;
 const a=parse(v),b=parse(min);if(!a||!b)return null;
 for(let i=0;i<3;i++){if(a[i]!==b[i])return a[i]>b[i];}return true;
}
function exactURL(x,expected){return typeof x==="string"&&(x===expected||x===expected.slice(0,-1));}
export function evaluate(input,{manifestBytes=null,live=null}={}){
 if(!obj(input))throw Error("Expected an inventory object");
 const c=obj(input.config)?input.config:{},host=obj(input.host)?input.host:{},s=obj(input.stake)?input.stake:{};
 const checks=[];
 const add=(id,status,detail,origin="operator_input",critical=true)=>checks.push({id,status,detail,origin,critical});
 const eq=(id,value,expected,desc)=>add(id,value===undefined||value===null?"UNKNOWN":value===expected?"PASS":"FAIL",desc);
 const min=(id,v,n,unit)=>add(id,typeof v!=="number"||!Number.isFinite(v)||v<0?"UNKNOWN":v>=n?"PASS":"FAIL","Recommended "+n+" "+unit);
 eq("chain",c.chainId,PROFILE.chainId,"Expected chain 4221; not sufficient to distinguish deployments");
 add("deployment",c.addressManager===undefined?"UNKNOWN":address(c.addressManager)&&c.addressManager.toLowerCase()===PROFILE.addressManager.toLowerCase()?"PASS":"FAIL","Must select Clarke AddressManager");
 eq("genesis",c.genesis,PROFILE.genesis,"Expected deployment block 713692");
 eq("network_label",c.network,"clarke","Clarke label in effective config");
 const v=versionAtLeast(c.nodeVersion,PROFILE.minNodeVersion);
 add("node_version",v===null?"UNKNOWN":v?"PASS":"FAIL","Stable node >= 0.6.1; prereleases require manual review");
 for(const [id,x,url] of [["rpc_url",c.rpc,PROFILE.rpc],["ws_url",c.ws,PROFILE.ws]])add(id,x===undefined?"UNKNOWN":exactURL(x,url)?"PASS":"FAIL","Expected documented endpoint without embedded credentials");
 add("ws_key",c.wsKeyConfigured===true?"PASS":c.wsKeyConfigured===false?"FAIL":"UNKNOWN","Operator reports key configured; handshake not verified");
 add("wallets",c.owner===undefined||c.operator===undefined||c.validatorWallet===undefined?"UNKNOWN":address(c.owner)&&address(c.operator)&&address(c.validatorWallet)&&new Set([c.owner.toLowerCase(),c.operator.toLowerCase(),c.validatorWallet.toLowerCase()]).size===3?"PASS":"FAIL","Toolkit security policy: three distinct nonzero addresses; not a protocol minimum");
 eq("host_os",host.os,"linux","Linux host");
 add("host_arch",host.arch===undefined?"UNKNOWN":["amd64","x86_64","x64"].includes(host.arch)?"PASS":"FAIL","AMD64 host");
 min("ram",host.ramGB,PROFILE.ramGB,"GB RAM");
 min("cores",host.physicalCores,PROFILE.physicalCores,"physical cores");
 min("threads",host.logicalThreads,PROFILE.logicalThreads,"logical threads");
 min("disk",host.diskGB,PROFILE.diskGB,"GB storage");
 add("disk_type",host.diskType===undefined?"UNKNOWN":["ssd","nvme"].includes(host.diskType)?"PASS":"FAIL","SSD/NVMe recommended");
 min("bandwidth",host.networkMbps,PROFILE.networkMbps,"Mbps");
 add("inference",c.inferenceConfigured===true?"PASS":c.inferenceConfigured===false?"FAIL":"UNKNOWN","Operator-reported configuration; no model call");
 let manifestDigest=null;
 if(manifestBytes!==null){
  manifestDigest=sha256(manifestBytes);
  let valid=false;try{valid=obj(JSON.parse(manifestBytes.toString("utf8")));}catch{}
  add("manifest_json",valid?"PASS":"FAIL","Manifest must be JSON object","local_file");
  add("manifest_pin",!hashValid(c.trustedManifestSha256)?"UNKNOWN":manifestDigest===c.trustedManifestSha256.toLowerCase()?"PASS":"FAIL","Matches independently obtained operator-supplied SHA-256; not official signature or semantic validation","local_file");
 }else{
  add("manifest_json","UNKNOWN","Manifest file not provided","local_file");
  add("manifest_pin","UNKNOWN","Manifest bytes not inspected","local_file");
 }
 add("self_stake",!quantity(s.observedGEN)||!quantity(s.minimumGEN)?"UNKNOWN":wei(s.observedGEN)>=wei(s.minimumGEN)?"PASS":"FAIL","Compares operator-reported stake against operator-reported current epoch minimum; verify using official CLI","operator_input");
 if(quantity(s.minimumGEN)&&wei(s.minimumGEN)!==wei(PROFILE.minStakeGEN))add("stake_policy_drift","WARN","Reported threshold differs from documented reference; verify epoch","operator_input",false);
 add("rpc_chain",live?.chain==="PASS"?"PASS":live?.chain==="FAIL"?"FAIL":"UNKNOWN","Read-only eth_chainId check","live_rpc");
 add("rpc_deployment",live?.deployment==="PASS"?"PASS":live?.deployment==="FAIL"?"FAIL":"UNKNOWN","Code at Clarke AddressManager at genesis, absent at preceding block; RPC response is not a trust proof","live_rpc");
 add("ws_handshake","UNKNOWN","Not probed by this release; run official node doctor","not_tested");
 add("runtime_duties","UNKNOWN","Node sync, inference, validator priming, eligibility and uptime are not verified","not_tested");
 return {profile:PROFILE.id,manifestDigest,checks,decision:checks.some(x=>x.critical&&x.status==="FAIL")?"BLOCKED":checks.some(x=>x.critical&&x.status!=="PASS")?"INCOMPLETE":"PREFLIGHT_PASS"};
}
export function seal(payload){return {payload,sha256:sha256(canonical(payload))};}
export function verify(report){return obj(report)&&obj(report.payload)&&hashValid(report.sha256)&&sha256(canonical(report.payload))===report.sha256;}
export function diff(before,after){
 if(!verify(before)||!verify(after))throw Error("Invalid report digest");
 if(before.payload.profile!==after.payload.profile)throw Error("Different profiles; manual comparison required");
 const b=new Map(before.payload.checks.map(x=>[x.id,x.status])),a=new Map(after.payload.checks.map(x=>[x.id,x.status]));
 return [...new Set([...b.keys(),...a.keys()])].sort().filter(k=>b.get(k)!==a.get(k)).map(id=>({id,before:b.get(id)??null,after:a.get(id)??null}));
}
