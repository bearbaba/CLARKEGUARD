import {PROFILE,sha256} from "./core.mjs";
export const OFFICIAL_URL="https://docs.genlayer.com/validators/clarke.protocol-manifest.json";
export function inspectManifest(bytes){
 const summary={status:"UNKNOWN",sha256:sha256(bytes),identity:"UNKNOWN"};
 try{
  const m=JSON.parse(bytes.toString("utf8"));
  if(!m||typeof m!=="object"||Array.isArray(m))return {...summary,status:"FAIL",identity:"FAIL"};
  if(!Object.hasOwn(m,"chainId")||!Object.hasOwn(m,"registry"))return summary;
  const valid=(m.chainId===PROFILE.chainId||m.chainId===String(PROFILE.chainId))&&typeof m.registry==="string"&&m.registry.toLowerCase()===PROFILE.addressManager.toLowerCase();
  return {...summary,status:valid?"PASS":"FAIL",identity:valid?"PASS":"FAIL"};
 }catch{return {...summary,status:"FAIL",identity:"FAIL"};}
}
export async function observeOfficialManifest(fetcher=globalThis.fetch){
 try{
  const res=await fetcher(OFFICIAL_URL,{redirect:"error",signal:AbortSignal.timeout(10000),headers:{accept:"application/json"}});
  if(!res.ok||!res.body)throw Error("Unavailable");
  const r=res.body.getReader(),chunks=[];let n=0;
  try{for(;;){const {done,value}=await r.read();if(done)break;n+=value.length;if(n>2*1024*1024){await r.cancel();throw Error("Limit");}chunks.push(Buffer.from(value));}}finally{r.releaseLock();}
  return inspectManifest(Buffer.concat(chunks));
 }catch{return {status:"UNKNOWN",sha256:null,identity:"UNKNOWN"};}
}
