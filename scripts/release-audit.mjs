import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {sha256} from "../src/core.mjs";
const base="https://clarkeguard.vercel.app";
for(const path of ["index.html","app.mjs","style.css","portable.mjs","remediation.mjs","evaluator.mjs","inventory.mjs","reference.mjs","samples/pending.json","samples/ready.json"]){
 const r=await fetch(base+"/"+(path==="index.html"?"":path),{redirect:"error",signal:AbortSignal.timeout(15000),cache:"no-store"});
 assert.equal(r.status,200,path);
 const data=Buffer.from(await r.arrayBuffer()),expected=readFileSync("public/"+path);
 assert.equal(sha256(data),sha256(expected),path+" does not match local reproducible build");
 if(path==="index.html"){assert.match(data.toString(),/Operator toolkit · v1\.0/);assert.match(r.headers.get("content-security-policy")||"",/frame-ancestors 'none'/);}
 console.log(path+" SHA256 "+sha256(data));
}
console.log("PRODUCTION ASSETS MATCH REPRODUCIBLE BUILD");
