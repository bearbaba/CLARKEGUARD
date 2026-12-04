import {PROFILE} from "./core.mjs";
const HEX=/^0x(?:[0-9a-fA-F]{2})*$/;
export async function probe(fetcher=globalThis.fetch,key=""){
 const summary={chain:"UNKNOWN",deployment:"UNKNOWN"};
 if(typeof key!=="string"||key.length>4096||/[\r\n\x00]/.test(key)||key.trim()!==key)return summary;
 let id=0;
 async function rpc(method,params){
  const requestId=++id;
  const headers={"content-type":"application/json"};
  if(key)headers["X-AccessKey"]=key;
  const res=await fetcher(PROFILE.rpc,{method:"POST",headers,body:JSON.stringify({jsonrpc:"2.0",id:requestId,method,params}),redirect:"error",signal:AbortSignal.timeout(8000)});
  if(!res.ok||!res.body)throw Error("RPC unavailable");
  const reader=res.body.getReader();let size=0;const chunks=[];
  try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>1024*1024){await reader.cancel();throw Error("Response too large");}chunks.push(Buffer.from(value));}}finally{reader.releaseLock();}
  const data=JSON.parse(Buffer.concat(chunks).toString("utf8"));
  if(data.jsonrpc!=="2.0"||data.id!==requestId||data.error||!Object.hasOwn(data,"result"))throw Error("Invalid RPC envelope");
  return data.result;
 }
 try{
  const chain=await rpc("eth_chainId",[]);
  if(typeof chain!=="string"||!/^0x[0-9a-fA-F]{1,16}$/.test(chain))return summary;
  summary.chain=BigInt(chain)===BigInt(PROFILE.chainId)?"PASS":"FAIL";
  if(summary.chain!=="PASS")return summary;
  const at=await rpc("eth_getCode",[PROFILE.addressManager,"0x"+PROFILE.genesis.toString(16)]);
  const prev=await rpc("eth_getCode",[PROFILE.addressManager,"latest"]);
  if(typeof at!=="string"||typeof prev!=="string"||!HEX.test(at)||!HEX.test(prev))return summary;
  summary.deployment=at!=="0x"&&prev!=="0x"?"PASS":"FAIL";
 }catch{/* No remote error content, URLs or credentials in reports. */}
 return summary;
}
