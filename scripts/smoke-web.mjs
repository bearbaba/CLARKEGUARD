import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {verify} from "../src/core.mjs";
const base="https://clarkeguard.vercel.app";
async function get(path){
 const r=await fetch(base+path,{redirect:"error",signal:AbortSignal.timeout(15000)});
 assert.equal(r.status,200,"Unexpected HTTP status for "+path);
 return r;
}
const root=await get("/");
const html=await root.text();
assert.match(html,/CLARKEGUARD/);
assert.match(html,/\.\/app\.mjs/);
assert.match(root.headers.get("content-security-policy")||"",/frame-ancestors 'none'/);
for(const p of ["/app.mjs","/portable.mjs","/style.css"]){
 const r=await get(p);assert.ok((await r.text()).length>100,p);
}
for(const [name,decision] of [["pending","BLOCKED"],["ready","INCOMPLETE"]]){
 const r=await get("/samples/"+name+".json");
 const p=await r.json();assert.equal(verify(p),true);assert.equal(p.payload.mode,"SYNTHETIC_FIXTURE");assert.equal(p.payload.decision,decision);
 console.log(name+" "+decision+" digest "+p.sha256);
}
if(process.argv[2]){
 const dom=readFileSync(process.argv[2],"utf8");
 assert.match(dom,/id="verdict">BLOCKED</);
 assert.match(dom,/Digest and report structure verified/);
 assert.match(dom,/id="rows">[\s\S]*?<tr>/);
 console.log("Headless browser: initial sample rendered with verified digest");
}
console.log("Production smoke: PASS");
