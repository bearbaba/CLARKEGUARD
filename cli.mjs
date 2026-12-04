import {readFileSync,writeFileSync,statSync} from "node:fs";
import {evaluate,seal,verify,diff} from "./src/core.mjs";
import {probe} from "./src/rpc.mjs";
import {collectHost} from "./src/host.mjs";
import {renderReport} from "./src/report.mjs";
import {inspectConfig} from "./src/config.mjs";
import {observeOfficialManifest} from "./src/manifest.mjs";
import {sha256} from "./src/core.mjs";
import {observeWebSocket} from "./src/ws.mjs";
import {actionPlan} from "./src/remediation.mjs";
const read=p=>{if(statSync(p).size>2*1024*1024)throw Error("File exceeds 2 MiB limit");return readFileSync(p);};
const json=p=>JSON.parse(read(p).toString("utf8"));
const output=x=>console.log(JSON.stringify(x,null,2));
const help="Usage: node cli.mjs doctor --input inventory.json [--manifest path] [--official-manifest] [--doctor-transcript path] [--config path] [--live] [--ws-handshake] [--use-rpc-key] [--collect-host path] [--out report.json] [--html report.html]\n       node cli.mjs verify report.json\n       node cli.mjs diff before.json after.json\n       node cli.mjs plan report.json";
try{
 const [cmd,...args]=process.argv.slice(2);
 if(!cmd||cmd==="--help"){console.log(help);}
 else if(cmd==="verify"&&args.length===1){const ok=verify(json(args[0]));output({integrity:ok});process.exitCode=ok?0:2;}
 else if(cmd==="plan"&&args.length===1){const r=json(args[0]);if(!verify(r))throw Error("Invalid report");output(actionPlan(r.payload.checks));}
 else if(cmd==="diff"&&args.length===2){output(diff(json(args[0]),json(args[1])));}
 else if(cmd==="doctor"){
  const options={};for(let i=0;i<args.length;i++){const k=args[i];if(Object.hasOwn(options,k))throw Error("Duplicate option");if(k==="--live"||k==="--official-manifest"||k==="--ws-handshake"||k==="--use-rpc-key"){options[k]=true;continue;}if(!["--input","--manifest","--out","--collect-host","--html","--config","--doctor-transcript"].includes(k)||!args[i+1]||args[i+1].startsWith("--"))throw Error("Invalid argument");options[k]=args[++i];}
  if(!options["--input"])throw Error("Inventory required");
  if(options["--use-rpc-key"]&&!options["--live"]&&!options["--ws-handshake"])throw Error("Key option requires a network probe");
  const inventory=json(options["--input"]);if(!inventory||typeof inventory!=="object"||Array.isArray(inventory))throw Error("Inventory object required");
  const key=options["--use-rpc-key"]?process.env.GENLAYERNODE_ROLLUP_GENLAYERCHAINRPCKEY??"":"";
  if(options["--use-rpc-key"]&&!key)throw Error("Requested RPC key missing");
  if(inventory.fixture===true&&(options["--live"]||options["--collect-host"]||options["--config"]||options["--official-manifest"]||options["--doctor-transcript"]||options["--ws-handshake"]))throw Error("Synthetic fixture cannot be marked live");
  const manifest=options["--manifest"]?read(options["--manifest"]):null;
  const live=options["--live"]?await probe(globalThis.fetch,key):null;
  const hostObservation=options["--collect-host"]?collectHost(options["--collect-host"]):null;
  const configInspection=options["--config"]?inspectConfig(read(options["--config"]).toString("utf8"),process.env):null;
  const officialManifest=options["--official-manifest"]?await observeOfficialManifest():null;
  const doctorEvidence=options["--doctor-transcript"]?{sha256:sha256(read(options["--doctor-transcript"])),origin:"operator_supplied_transcript",attestation:"NOT_VERIFIED"}:null;
  const wsObservation=options["--ws-handshake"]?await observeWebSocket({key}):null;
  const payload={schema:5,configInspection:configInspection?"RESTRICTED_YAML_WITH_PROCESS_ENV":null,mode:inventory.fixture===true?"SYNTHETIC_FIXTURE":live||wsObservation||officialManifest?(hostObservation?"OPERATOR_INPUT_LOCAL_HOST_AND_NETWORK_OBSERVATIONS":"OPERATOR_INPUT_AND_NETWORK_OBSERVATIONS"):hostObservation?"OPERATOR_INPUT_AND_LOCAL_HOST":"OPERATOR_INPUT_OFFLINE",...evaluate(inventory,{manifestBytes:manifest,live,hostObservation,configInspection,officialManifest,doctorEvidence,wsObservation})};
  const result=seal(payload);
  if(options["--out"])writeFileSync(options["--out"],JSON.stringify(result,null,2)+"\n",{flag:"wx",mode:0o600});
  if(options["--html"])writeFileSync(options["--html"],renderReport(result),{flag:"wx",mode:0o600});
  output(result);process.exitCode=payload.decision==="BLOCKED"?2:payload.decision==="INCOMPLETE"?1:0;
 }else throw Error("Unknown command");
}catch{console.error("CLARKEGUARD: invalid arguments, input, or output file. See --help. Existing output files are never overwritten.");process.exitCode=3;}
