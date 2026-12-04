import {request} from "node:https";
import {randomBytes,createHash} from "node:crypto";
import {PROFILE} from "./core.mjs";
const GUID="258EAFA5-E914-47DA-95CA-C5AB0DC85B11";
export const acceptFor=k=>createHash("sha1").update(k+GUID).digest("base64");
export function classifyUpgrade(response,nonce){
 const h=response.headers??{};
 const connection=typeof h.connection==="string"&&h.connection.toLowerCase().split(",").some(x=>x.trim()==="upgrade");
 return response.statusCode===101&&typeof h.upgrade==="string"&&h.upgrade.toLowerCase()==="websocket"&&connection&&h["sec-websocket-accept"]===acceptFor(nonce)&&!h["sec-websocket-extensions"]&&!h["sec-websocket-protocol"]?"PASS":"FAIL";
}
export function classifyResponse(code){
 if(code===401||code===403)return "ACCESS_DENIED";
 if(code===429)return "RATE_LIMITED";
 if(code>=300&&code<400)return "REDIRECT_REJECTED";
 if(code>=500)return "SERVER_ERROR";
 return "UNEXPECTED_HTTP";
}
// Only the fixed documented WSS endpoint is contacted; no redirects, no
// frames or subscriptions, no raw error/response/credential output.
export async function observeWebSocket({key="",requester=request,timeoutMs=8000}={}){
 const authenticated=typeof key==="string"&&key.length>0;
 const mode=authenticated?"KEY_SUPPLIED":"ANONYMOUS";
 if(typeof key!=="string"||key.length>4096||/[\r\n\x00]/.test(key)||key.trim()!==key)return {mode,status:"UNKNOWN",reason:"INVALID_KEY_FORMAT"};
 return new Promise(resolve=>{
  let req,timer,done=false;
  const finish=(status,reason)=>{if(done)return;done=true;clearTimeout(timer);req?.destroy();resolve({mode,status,reason});};
  try{
   const nonce=randomBytes(16).toString("base64"),url=new URL(PROFILE.ws);url.protocol="https:";
   const headers={Connection:"Upgrade",Upgrade:"websocket","Sec-WebSocket-Version":"13","Sec-WebSocket-Key":nonce};
   if(authenticated)headers["X-AccessKey"]=key;
   req=requester(url,{method:"GET",headers,agent:false,rejectUnauthorized:true,maxHeaderSize:16384});
   req.once("upgrade",(res,socket)=>{socket.on("error",()=>{});socket.destroy();const status=classifyUpgrade(res,nonce);finish(status,status==="PASS"?"VALID_UPGRADE":"INVALID_UPGRADE");});
   req.once("response",res=>{res.destroy();const reason=classifyResponse(res.statusCode);finish(reason==="ACCESS_DENIED"&&authenticated?"FAIL":"UNKNOWN",reason);});
   req.once("error",()=>finish("UNKNOWN","TRANSPORT_ERROR"));
   timer=setTimeout(()=>finish("UNKNOWN","TIMEOUT"),Math.min(10000,Math.max(10,timeoutMs)));
   req.end();
  }catch{finish("UNKNOWN","TRANSPORT_ERROR");}
 });
}
