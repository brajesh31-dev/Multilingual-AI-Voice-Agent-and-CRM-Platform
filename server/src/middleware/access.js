import { createHash, timingSafeEqual } from "node:crypto";
const digest=v=>createHash("sha256").update(v,"utf8").digest();
const valid=v=>typeof v==="string"&&/^[A-Za-z0-9_-]{43,128}$/.test(v);
function matches(value,hash){
  return valid(value)&&timingSafeEqual(digest(value),Buffer.from(hash,"hex"));
}
export function deny(req,res,status,error){
  return res.status(status).json({error,requestId:req.requestId});
}
function singleHeader(req,name){
  let count=0;
  for(let i=0;i<req.rawHeaders.length;i+=2)if(req.rawHeaders[i].toLowerCase()===name)count++;
  return count===1?req.get(name):null;
}
export function requireRole(config,roles){
  return (req,res,next)=>{
    if(!config.enabled)return deny(req,res,503,"integration_disabled");
    const auth=singleHeader(req,"authorization");
    const token=typeof auth==="string"?/^Bearer ([A-Za-z0-9_-]{43,128})$/.exec(auth)?.[1]:null;
    let role=null;
    for(const entry of config.roles)if(matches(token,entry.hash))role=entry.role;
    if(!role){res.set("WWW-Authenticate",'Bearer realm="VoxNexus local"');return deny(req,res,401,"unauthorized");}
    if(!roles.includes(role))return deny(req,res,403,"forbidden");
    req.localRole=role;
    next();
  };
}
export function requireWebhook(config){
  return (req,res,next)=>{
    if(!config.enabled)return deny(req,res,503,"integration_disabled");
    if(!matches(singleHeader(req,"x-vapi-secret"),config.webhookHash))return deny(req,res,401,"unauthorized");
    next();
  };
}
/** Bounded per-process request budget. Proxy headers are not trusted. */
export function requestBudget({limit=120,windowMs=60000,clock=()=>performance.now()}={}){
  if(!Number.isSafeInteger(limit)||limit<1||!Number.isSafeInteger(windowMs)||windowMs<1)throw new Error("Invalid rate policy");
  let start=clock(),used=0;
  return (req,res,next)=>{
    const now=clock();
    if(now-start>=windowMs||now<start){start=now;used=0;}
    if(used>=limit){
      res.set("Retry-After",String(Math.max(1,Math.ceil((windowMs-(now-start))/1000))));
      return deny(req,res,429,"rate_limited");
    }
    used++;next();
  };
}
