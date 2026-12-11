import test,{before,after} from "node:test";
import assert from "node:assert/strict";
import {once} from "node:events";
import {randomBytes} from "node:crypto";
import {readAccess} from "../server/src/config/access.js";
import {createApp} from "../server/src/app.js";

const secret=()=>randomBytes(32).toString("base64url");
const env={LOCAL_AUTH_MODE:"fixture",LOCAL_VIEWER_TOKEN:secret(),LOCAL_OPERATOR_TOKEN:secret(),LOCAL_ADMIN_TOKEN:secret(),LOCAL_WEBHOOK_SECRET:secret()};
const token=role=>env["LOCAL_"+role.toUpperCase()+"_TOKEN"];
const authorization=role=>({Authorization:"Bearer "+token(role)});
let server,base;
before(async()=>{server=createApp(env).listen(0,"127.0.0.1");await once(server,"listening");base="http://127.0.0.1:"+server.address().port;});
after(async()=>{if(server){server.closeAllConnections();await new Promise(r=>server.close(r));}});
async function request(path,{role,headers={},method="GET",body,origin=base}={}){
  const r=await fetch(origin+path,{method,headers:{...(role?authorization(role):{}),...(body===undefined?{}:{"Content-Type":"application/json"}),...headers},...(body===undefined?{}:{body:JSON.stringify(body)}),signal:AbortSignal.timeout(5000)});
  return {status:r.status,headers:r.headers,body:await r.json()};
}
test("reject missing, malformed and reused configuration; hash local credentials",()=>{
  assert.equal(readAccess({}).enabled,false);
  for(const change of [{LOCAL_VIEWER_TOKEN:""},{LOCAL_VIEWER_TOKEN:"short"},{LOCAL_ADMIN_TOKEN:token("viewer")},{LOCAL_WEBHOOK_SECRET:token("admin")},{LOCAL_AUTH_MODE:"live"},{LOCAL_AUTH_MODE:"disabled"}])
    assert.throws(()=>readAccess({...env,...change}));
  const config=readAccess(env);
  for(const value of Object.values(env).slice(1))assert.ok(!JSON.stringify(config).includes(value));
});
test("CRM reads require valid bearer credentials",async()=>{
  for(const path of ["/api/leads","/api/bookings","/api/stats"]){
    assert.equal((await request(path)).status,401);
    assert.equal((await request(path,{headers:{Authorization:"Bearer "+secret()}})).status,401);
    assert.equal((await request(path,{headers:{Authorization:"Basic "+token("viewer")}})).status,401);
    const r=await request(path,{role:"viewer"});assert.equal(r.status,200);assert.equal(r.body.fictional,true);
  }
});
test("viewer cannot mutate; operator can qualify only known fictional leads",async()=>{
  const path="/api/leads/lead-fixture-01";
  assert.equal((await request(path,{role:"viewer",method:"PATCH",body:{status:"qualified",revision:0}})).status,403);
  assert.equal((await request(path,{role:"operator",method:"PATCH",body:{status:"booked",revision:0}})).status,409);
  assert.equal((await request(path,{role:"operator",method:"PATCH",body:{status:"qualified",role:"admin"}})).status,400);
  assert.equal((await request("/api/leads/unknown",{role:"operator",method:"PATCH",body:{status:"qualified",revision:0}})).status,404);
  const r=await request(path,{role:"operator",method:"PATCH",body:{status:"qualified",revision:0}});
  assert.equal(r.body.data.status,"qualified");
  assert.equal((await request("/api/leads",{role:"viewer"})).body.data[0].status,"qualified");
});
test("admin-only inspection and export enforce role policy",async()=>{
  for(const role of ["viewer","operator"]){
    assert.equal((await request("/api/access",{role})).status,403);
    assert.equal((await request("/api/leads/export",{role})).status,403);
  }
  assert.equal((await request("/api/access",{role:"admin"})).body.data.role,"admin");
  const exported=await request("/api/leads/export",{role:"admin"});
  assert.equal(exported.body.data.fictional,true);
  assert.equal(exported.body.data.leads.length,8);
  assert.equal(exported.body.data.appointments.length,0);
});
test("webhook requires its own secret and accepts only inert fictional pings",async()=>{
  const path="/api/vapi/webhook",body={fixture:true,message:{type:"fixture-ping"}};
  assert.equal((await request(path,{method:"POST",body})).status,401);
  assert.equal((await request(path,{method:"POST",body,role:"admin",headers:{"X-Vapi-Secret":token("admin")}})).status,401);
  const headers={"X-Vapi-Secret":env.LOCAL_WEBHOOK_SECRET};
  assert.equal((await request(path,{method:"POST",headers,body:{fixture:true,message:{type:"tool-calls"}}})).status,400);
  assert.equal((await request(path,{method:"POST",headers,body:{...body,extra:true}})).status,400);
  assert.equal((await request(path,{method:"POST",headers,body})).body.data.sideEffects,false);
  assert.equal((await request("/api/leads",{headers:{Authorization:"Bearer "+env.LOCAL_WEBHOOK_SECRET}})).status,401);
});
test("unsupported methods and live integrations cannot escape fixture boundary",async()=>{
  assert.equal((await request("/api/bookings",{role:"admin",method:"POST",body:{}})).status,404);
  assert.equal((await request("/api/agents/voxnexus/availability",{role:"admin"})).status,503);
  assert.equal((await request("/api/ready",{role:"admin"})).status,503);
  assert.throws(()=>createApp({...env,MONGODB_URI:"fixture"}));
});
test("fixed request budget limits invalid attempts and resets without trusting proxy headers",async()=>{
  let now=0;
  const limited=createApp(env,{fixtureBudget:{limit:2,windowMs:1000,clock:()=>now}}).listen(0,"127.0.0.1");
  await once(limited,"listening");const origin="http://127.0.0.1:"+limited.address().port;
  try{
    for(let i=0;i<2;i++)assert.equal((await request("/api/leads",{origin,headers:{"X-Forwarded-For":"192.0.2."+i}})).status,401);
    const blocked=await request("/api/leads",{origin,role:"admin"});
    assert.equal(blocked.status,429);assert.equal(blocked.headers.get("retry-after"),"1");
    now=1001;assert.equal((await request("/api/leads",{origin,role:"viewer"})).status,200);
  }finally{limited.closeAllConnections();await new Promise(r=>limited.close(r));}
});

test("fictional appointment endpoints enforce roles, confirmation and revision checks",async()=>{
  const date=new Date(Date.now()+86400000).toISOString().slice(0,10);
  const at=h=>date+"T"+h+":00.000Z";
  const body={agentKey:"voxnexus",serviceKey:"strategy",requestKey:"fixture_http_booking_01",startDateTime:at("05:00"),endDateTime:at("05:30"),explicitConfirmation:true};
  const path="/api/appointments";
  assert.equal((await request(path)).status,401);
  assert.equal((await request(path,{role:"viewer",method:"POST",body})).status,403);
  assert.equal((await request(path,{role:"operator",method:"POST",body:{...body,explicitConfirmation:false}})).status,400);
  assert.equal((await request(path,{role:"operator",method:"POST",body:{...body,email:"fixture"}})).status,400);
  const created=await request(path,{role:"operator",method:"POST",body});
  assert.equal(created.status,200);assert.equal(created.body.data.calendar.externalSync,false);
  const available=await request(path+"/availability",{role:"viewer",method:"POST",body:{agentKey:body.agentKey,serviceKey:body.serviceKey,from:at("05:00"),to:at("07:00")}});
  assert.equal(available.body.data[0].startDateTime,at("05:30"));
  const move={agentKey:body.agentKey,requestKey:body.requestKey,revision:0,startDateTime:at("06:00"),endDateTime:at("06:30"),explicitConfirmation:true};
  const moved=await request(path+"/reschedule",{role:"operator",method:"PATCH",body:move});
  assert.equal(moved.status,200);assert.equal(moved.body.data.revision,1);
  assert.equal((await request(path+"/reschedule",{role:"operator",method:"PATCH",body:move})).status,409);
  const cancel={agentKey:body.agentKey,requestKey:body.requestKey,revision:1,explicitConfirmation:true};
  assert.equal((await request(path+"/cancel",{role:"operator",method:"PATCH",body:cancel})).status,403);
  const cancelled=await request(path+"/cancel",{role:"admin",method:"PATCH",body:cancel});
  assert.equal(cancelled.body.data.calendar.status,"cancelled");
  assert.equal((await request(path,{role:"viewer"})).body.data.length,1);
  assert.deepEqual((await request("/api/bookings",{role:"viewer"})).body.data,(await request(path,{role:"viewer"})).body.data);
  assert.equal((await request("/api/stats",{role:"viewer"})).body.data.confirmed,0);
  assert.equal((await request("/api/leads",{role:"viewer"})).body.data.length,9);
});
