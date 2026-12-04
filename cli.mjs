import {readFileSync,writeFileSync,statSync} from "node:fs";
import {evaluate,seal,verify,diff} from "./src/core.mjs";
import {probe} from "./src/rpc.mjs";
const read=p=>{if(statSync(p).size>2*1024*1024)throw Error("File exceeds 2 MiB limit");return readFileSync(p);};
const json=p=>JSON.parse(read(p).toString("utf8"));
const output=x=>console.log(JSON.stringify(x,null,2));
const help="Usage: node cli.mjs doctor --input inventory.json [--manifest path] [--live] [--out report.json]\n       node cli.mjs verify report.json\n       node cli.mjs diff before.json after.json";
try{
 const [cmd,...args]=process.argv.slice(2);
 if(!cmd||cmd==="--help"){console.log(help);}
 else if(cmd==="verify"&&args.length===1){const ok=verify(json(args[0]));output({integrity:ok});process.exitCode=ok?0:2;}
 else if(cmd==="diff"&&args.length===2){output(diff(json(args[0]),json(args[1])));}
 else if(cmd==="doctor"){
  const options={};for(let i=0;i<args.length;i++){const k=args[i];if(Object.hasOwn(options,k))throw Error("Duplicate option");if(k==="--live"){options[k]=true;continue;}if(!["--input","--manifest","--out"].includes(k)||!args[i+1]||args[i+1].startsWith("--"))throw Error("Invalid argument");options[k]=args[++i];}
  if(!options["--input"])throw Error("Inventory required");
  const inventory=json(options["--input"]);
  if(inventory.fixture===true&&options["--live"])throw Error("Synthetic fixture cannot be marked live");
  const manifest=options["--manifest"]?read(options["--manifest"]):null;
  const live=options["--live"]?await probe():null;
  const payload={schema:1,mode:inventory.fixture===true?"SYNTHETIC_FIXTURE":live?"OPERATOR_INPUT_AND_LIVE_RPC":"OPERATOR_INPUT_OFFLINE",...evaluate(inventory,{manifestBytes:manifest,live})};
  const result=seal(payload);
  if(options["--out"])writeFileSync(options["--out"],JSON.stringify(result,null,2)+"\n",{flag:"wx",mode:0o600});
  output(result);process.exitCode=payload.decision==="BLOCKED"?2:payload.decision==="INCOMPLETE"?1:0;
 }else throw Error("Unknown command");
}catch{console.error("CLARKEGUARD: invalid arguments, input, or output file. See --help. Existing output files are never overwritten.");process.exitCode=3;}
