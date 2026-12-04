export const obj=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
export const hashValid=x=>typeof x==="string"&&/^[a-f0-9]{64}$/.test(x);
export function canonical(x,depth=0){
 if(depth>40)throw Error("Report nesting exceeds limit");
 if(Array.isArray(x))return "["+x.map(v=>canonical(v,depth+1)).join(",")+"]";
 if(obj(x))return "{"+Object.keys(x).sort().map(k=>JSON.stringify(k)+":"+canonical(x[k],depth+1)).join(",")+"}";
 return JSON.stringify(x);
}
export const decisionFor=checks=>checks.some(c=>c.critical&&c.status==="FAIL")?"BLOCKED":checks.some(c=>c.critical&&c.status!=="PASS")?"INCOMPLETE":"PREFLIGHT_PASS";
const required=["chain","deployment","genesis","node_version","rpc_url","ws_url","ws_key","wallets","host_os","host_arch","ram","cores","threads","disk","disk_type","bandwidth","inference","manifest_json","manifest_pin","self_stake","rpc_chain","rpc_deployment","ws_handshake","runtime_duties"];
export function reportShape(report){
 if(!obj(report)||!obj(report.payload)||!hashValid(report.sha256))return false;
 const p=report.payload;if(typeof p.profile!=="string"||!Array.isArray(p.checks)||!p.checks.length||p.checks.length>100)return false;
 const ids=new Map();
 for(const c of p.checks){
  if(!obj(c)||typeof c.id!=="string"||!/^[a-z_]+$/.test(c.id)||ids.has(c.id)||!["PASS","FAIL","UNKNOWN","WARN"].includes(c.status)||typeof c.detail!=="string"||c.detail.length>1000||typeof c.origin!=="string"||c.origin.length>100||typeof c.critical!=="boolean")return false;
  ids.set(c.id,c);
 }
 if(!required.every(id=>ids.get(id)?.critical===true))return false;
 // This tool does not attest node duties. Imported arbitrary reports cannot
 // silently turn an unsupported runtime check into a readiness certificate.
 if(ids.get("runtime_duties")?.status!=="UNKNOWN")return false;
 return p.decision===decisionFor(p.checks);
}
export async function verifyBrowser(report,cryptoImpl=globalThis.crypto){
 try{
  if(!reportShape(report))return false;
  const bytes=new TextEncoder().encode(canonical(report.payload));
  const digest=await cryptoImpl.subtle.digest("SHA-256",bytes);
  const hex=Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,"0")).join("");
  return hex===report.sha256;
 }catch{return false;}
}
export function diffChecks(a,b){
 if(a.payload.profile!==b.payload.profile)throw Error("Different reference profiles");
 const x=new Map(a.payload.checks.map(c=>[c.id,c])),y=new Map(b.payload.checks.map(c=>[c.id,c]));
 return [...new Set([...x.keys(),...y.keys()])].sort().flatMap(id=>{
 const before=x.get(id),after=y.get(id);
 return before?.status===after?.status&&before?.origin===after?.origin&&before?.critical===after?.critical&&before?.detail===after?.detail?[]:[{id,before:before?.status??null,after:after?.status??null,originBefore:before?.origin??null,originAfter:after?.origin??null}];
 });
}

export async function sealBrowser(payload,cryptoImpl=globalThis.crypto){
 const bytes=new TextEncoder().encode(canonical(payload));
 const digest=await cryptoImpl.subtle.digest("SHA-256",bytes);
 return {payload,sha256:Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,"0")).join("")};
}
