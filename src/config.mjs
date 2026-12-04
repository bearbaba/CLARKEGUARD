// Deliberately restricted mapping/scalar dialect. Reject constructs that could
// change meaning in a full YAML parser; never silently interpret them.
const fields={
 "rollup.genlayerchainrpcurl":["rpc","string"],
 "rollup.genlayerchainwebsocketurl":["ws","string"],
 "consensus.consensusaddress":["addressManager","string"],
 "consensus.chainid":["chainId","number"],
 "consensus.genesis":["genesis","number"],
 "node.network":["network","string"],
 "node.mode":["mode","string"],
 "node.validatorWalletAddress":["validatorWallet","string"],
 "node.operatorAddress":["operator","string"],
 "consensus.manifestpath":["manifestPath","string"]
};
const envName=k=>"GENLAYERNODE_"+k.replaceAll(".","_").toUpperCase();
const own=(o,k)=>Object.hasOwn(o,k);
function scalar(s){
 // Support ordinary double/single quoted strings, plain scalars, comments.
 // No escapes in quoted strings: unsupported input is explicitly rejected.
 const m=/^(?:"([^"\\]*)"|'([^'\\]*)'|([^#"'\\]+?))(?:\s+#.*)?\s*$/.exec(s);
 if(!m)throw Error("Unsupported scalar");
 const v=m[1]??m[2]??m[3]?.trim();
 if(v===undefined||v===""||/[\x00-\x1f]/.test(v))throw Error("Unsupported scalar");
 if(m[1]===undefined&&m[2]===undefined&&(/^[!&*[{>|%@\x60]/.test(v)||/: /.test(v)||/^(?:null|~|yes|no|on|off|true|false)$/i.test(v)))throw Error("Unsupported plain scalar");
 return v;
}
export function parseSubset(source){
 if(typeof source!=="string"||Buffer.byteLength(source)>2*1024*1024)throw Error("Config too large");
 const map=Object.create(null), sections=new Set(),seen=new Set();
 let section=null;
 for(const line of source.replace(/^\uFEFF/,"").split(/\r?\n/)){
  if(/^\s*(?:#.*)?$/.test(line))continue;
  const top=/^([A-Za-z][A-Za-z0-9_-]*):\s*(?:#.*)?$/.exec(line);
  if(top){section=top[1];if(sections.has(section))throw Error("Duplicate section");sections.add(section);continue;}
  const entry=/^  ([A-Za-z][A-Za-z0-9_-]*):(?:[ ]+(.*))?$/.exec(line);
  if(!section||!entry)throw Error("Unsupported YAML structure; use a flat two-level mapping export");
  const k=section+"."+entry[1];if(seen.has(k))throw Error("Duplicate key");seen.add(k);
  // Empty quoted string is a supported explicit placeholder.
  const raw=(entry[2]??"").trim();
  if(raw===""||raw.startsWith("#"))throw Error("Nested, null or empty unquoted value unsupported");
  const empty=/^(?:""|'')(?:\s+#.*)?$/.test(raw);
  map[k]=empty?"":scalar(raw);
 }
 return map;
}
function typed(v,kind){if(kind==="string")return v;
 if(!/^(0|[1-9]\d{0,14})$/.test(v))return undefined;
 const n=Number(v);return Number.isSafeInteger(n)?n:undefined;
}
export function inspectConfig(source,env={}){
 const map=parseSubset(source),config={},findings=[];
 const add=(id,status,detail,critical=true)=>findings.push({id,status,detail,origin:"config_file_and_environment",critical});
 let absent=0,invalid=0,overrides=0;
 for(const [k,[name,type]] of Object.entries(fields)){
  const e=envName(k);
  if(!own(map,k)){if(own(env,e))absent++;continue;}
  let v=map[k];
  if(own(env,e)){if(typeof env[e]!=="string"){invalid++;continue;}v=env[e];overrides++;}
  const value=typed(v,type);
  if(value===undefined){invalid++;continue;}
  config[name]=value;
 }
 add("config_overrides",absent?"WARN":"PASS",absent?"Override targets absent keys; node ignores those variables":"No absent-key overrides in supported field set",false);
 add("config_types",invalid?"FAIL":"PASS",invalid?"Invalid decimal or override type":"Supported field types are valid");
 // Only presence is observed; actual secret values never included.
 const secretEnv="GENLAYERNODE_ROLLUP_GENLAYERCHAINRPCKEY";
 const inline=own(map,"rollup.genlayerchainrpckey")&&map["rollup.genlayerchainrpckey"].trim()!=="";
 const fileKey="rollup.genlayerchainrpckeyfile";
 const fileValue=own(map,fileKey)&&typeof env[envName(fileKey)]==="string"?env[envName(fileKey)]:map[fileKey];
 const file=typeof fileValue==="string"&&fileValue.trim()!=="";
 const key=typeof env[secretEnv]==="string"&&env[secretEnv].trim()!=="";
 add("inline_rpc_secret",inline?"FAIL":"PASS",inline?"RPC key in config; move to supported secret environment or key file":"No nonempty inline RPC key detected");
 config.wsKeyConfigured=key?true:file?undefined:false;
 add("rpc_key_file",file?"UNKNOWN":"PASS",file?"Key file declared but contents deliberately not read":"No key file declared",false);
 // Never expose URLs, manifest paths, addresses or raw environment values in findings.
 add("validator_mode",config.mode===undefined?"UNKNOWN":config.mode==="validator"?"PASS":"FAIL","Expected validator mode");
 add("manifest_path",config.manifestPath===undefined?"UNKNOWN":config.manifestPath.trim()!==""?"PASS":"FAIL","Manifest path configured; file identity requires separate verification");
 return {config,findings,overrideCount:overrides};
}
