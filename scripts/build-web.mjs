import {mkdirSync,copyFileSync,readFileSync,writeFileSync} from "node:fs";
import {evaluate,seal,verify} from "../src/core.mjs";
mkdirSync("public/samples",{recursive:true});
for(const name of ["index.html","style.css","app.mjs"])copyFileSync("web/"+name,"public/"+name);
copyFileSync("src/portable.mjs","public/portable.mjs");
copyFileSync("src/remediation.mjs","public/remediation.mjs");
for(const [name,file] of [["pending","pending"],["ready","ready-inventory"]]){
 const x=JSON.parse(readFileSync("fixtures/"+file+".json","utf8"));
 const r=seal({schema:5,mode:"SYNTHETIC_FIXTURE",...evaluate(x)});
 if(!verify(r))throw Error("Sample report invalid");
 writeFileSync("public/samples/"+name+".json",JSON.stringify(r,null,2)+"\n");
}
