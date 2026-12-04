import {test} from "node:test";
import assert from "node:assert/strict";
import {EventEmitter} from "node:events";
import {observeWebSocket,acceptFor,classifyResponse} from "../src/ws.mjs";
import {evaluate,seal,verify} from "../src/core.mjs";
import {actionPlan} from "../src/remediation.mjs";
function transport(kind,inspect=()=>{}){
 return (url,opts)=>{
  inspect(url,opts);
  const req=new EventEmitter();req.destroy=()=>{};
  req.end=()=>queueMicrotask(()=>{
   if(kind==="timeout")return;
   if(kind==="error"){req.emit("error",Error("SECRET"));return;}
   if(typeof kind==="number"){req.emit("response",{statusCode:kind,destroy(){}});return;}
   const sock=new EventEmitter();sock.destroy=()=>{};
   req.emit("upgrade",{statusCode:101,headers:{upgrade:"websocket",connection:"Upgrade","sec-websocket-accept":kind==="good"?acceptFor(opts.headers["Sec-WebSocket-Key"]):"wrong"}},sock);
  });
  return req;
 };
}
test("authenticated upgrade validates RFC accept and fixed origin",async()=>{const r=await observeWebSocket({key:"LOCAL_KEY",requester:transport("good",(u,o)=>{assert.equal(u.href,"https://rpc.testnet-chain.genlayer.com/");assert.equal(o.headers["X-AccessKey"],"LOCAL_KEY");assert.equal(o.rejectUnauthorized,true);})});assert.deepEqual(r,{mode:"KEY_SUPPLIED",status:"PASS",reason:"VALID_UPGRADE"});});
test("anonymous upgrade sends no key",async()=>{const r=await observeWebSocket({requester:transport("good",(u,o)=>assert.equal(o.headers["X-AccessKey"],undefined))});assert.equal(r.mode,"ANONYMOUS");});
test("bad accept fails",async()=>assert.equal((await observeWebSocket({key:"K",requester:transport("bad")})).status,"FAIL"));
test("denied anonymous probe is not failed authenticated probe",async()=>{const r=await observeWebSocket({requester:transport(403)});assert.equal(r.reason,"ACCESS_DENIED");assert.equal(r.status,"UNKNOWN");});
test("denied keyed probe fails without logging secret",async()=>{const r=await observeWebSocket({key:"SECRET",requester:transport(401)});assert.equal(r.status,"FAIL");assert.doesNotMatch(JSON.stringify(r),/SECRET/);});
test("redirect and rate limiting remain unverified",async()=>{assert.equal((await observeWebSocket({requester:transport(302)})).reason,"REDIRECT_REJECTED");assert.equal(classifyResponse(429),"RATE_LIMITED");});
test("timeout and transport errors bounded",async()=>{assert.equal((await observeWebSocket({requester:transport("timeout"),timeoutMs:15})).reason,"TIMEOUT");assert.equal((await observeWebSocket({requester:transport("error")})).reason,"TRANSPORT_ERROR");});
test("invalid key rejected before network",async()=>{const r=await observeWebSocket({key:"bad\r\n",requester:()=>{throw Error("must not call")}});assert.equal(r.reason,"INVALID_KEY_FORMAT");});
test("anonymous result cannot establish keyed handshake",()=>{const p=evaluate({},{wsObservation:{mode:"ANONYMOUS",status:"PASS",reason:"VALID_UPGRADE"}});assert.equal(p.checks.find(x=>x.id==="ws_handshake").status,"UNKNOWN");assert.equal(verify(seal(p)),true);});
test("keyed handshake still cannot establish node runtime",()=>{const p=evaluate({},{wsObservation:{mode:"KEY_SUPPLIED",status:"PASS",reason:"VALID_UPGRADE"}});assert.equal(p.checks.find(x=>x.id==="ws_handshake").status,"PASS");assert.equal(p.checks.find(x=>x.id==="runtime_duties").status,"UNKNOWN");});
test("remediation prioritizes failures without automatic execution",()=>{const r=actionPlan([{id:"self_stake",status:"FAIL",critical:true},{id:"ram",status:"UNKNOWN",critical:true},{id:"chain",status:"PASS",critical:true}]);assert.equal(r[0].id,"self_stake");assert.equal(r.length,2);assert.match(r[0].action,/never transfer/);});
