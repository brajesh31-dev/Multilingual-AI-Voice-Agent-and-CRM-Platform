import test,{before,after} from "node:test";
import assert from "node:assert/strict";
import {once} from "node:events";
import {readRuntime} from "../server/src/config/runtime.js";
import {createApp} from "../server/src/app.js";

test("offline config defaults and rejects external hosts, credentials and live mode",()=>{
  const c=readRuntime({});
  assert.equal(c.mode,"offline");
  assert.equal(c.host,"127.0.0.1");
  assert.equal(c.port,8080);
  for(const env of [
    {SERVER_MODE:"live"},{SERVER_HOST:"0.0.0.0"},{SERVER_HOST:"example.invalid"},
    {PORT:"NaN"},{PORT:"65536"},{CLIENT_ORIGIN:"https://example.invalid"},
    {CLIENT_ORIGIN:"http://localhost:5173/path"},{MONGODB_URI:"fixture"},
    {VAPI_PRIVATE_KEY:"fixture"},{GOOGLE_REFRESH_TOKEN:"fixture"}
  ]) assert.throws(()=>readRuntime(env));
  assert.equal(readRuntime({PORT:"0"}).port,0);
});
let server,base;
before(async()=>{
  server=createApp({}).listen(0,"127.0.0.1");
  await once(server,"listening");
  base="http://127.0.0.1:"+server.address().port;
});
after(async()=>{if(server){server.closeAllConnections();await new Promise(r=>server.close(r));}});
async function request(path,options={}){
  const r=await fetch(base+path,{...options,signal:AbortSignal.timeout(5000)});
  return {r,body:r.status===204?null:await r.json()};
}
test("health is live but integration readiness fails closed",async()=>{
  for(const path of ["/health","/api/health"]){
    const {r,body}=await request(path);
    assert.equal(r.status,200);assert.equal(body.ok,true);assert.equal(body.mode,"offline");
    assert.match(r.headers.get("x-request-id"),/^[0-9a-f-]{36}$/);
    assert.equal(r.headers.get("cache-control"),"no-store");
    assert.equal(r.headers.get("x-powered-by"),null);
  }
  const {r,body}=await request("/api/ready");
  assert.equal(r.status,503);assert.equal(body.ready,false);
});
test("original catalog is available with eight agents, 32 services and no provider identifiers",async()=>{
  const {r,body}=await request("/api/agents");
  assert.equal(r.status,200);assert.equal(body.length,8);
  assert.equal(body.reduce((n,a)=>n+a.services.length,0),32);
  for(const a of body){
    assert.equal(a.assistantId,null);assert.equal(a.mode,"offline");
    assert.deepEqual(Object.keys(a.greetings),["en","hi","mr"]);
  }
});
test("all sensitive route families are disabled, including booking writes",async()=>{
  for(const [path,method] of [
    ["/api/leads","GET"],["/api/leads/fake","PATCH"],["/api/bookings","GET"],
    ["/api/bookings/fake/cancel","PATCH"],["/api/stats","GET"],
    ["/api/agents/voxnexus/availability","GET"],["/api/vapi/webhook","POST"]
  ]){
    const {r,body}=await request(path,{method});
    assert.equal(r.status,503,path);assert.equal(body.error,"integration_disabled");
  }
});
test("CORS permits configured loopback origins and rejects others",async()=>{
  const allowed=await request("/api/agents",{headers:{Origin:"http://localhost:5173"}});
  assert.equal(allowed.r.headers.get("access-control-allow-origin"),"http://localhost:5173");
  const denied=await request("/api/agents",{headers:{Origin:"https://example.invalid"}});
  assert.equal(denied.r.status,403);assert.equal(denied.body.error,"origin_denied");
  assert.equal(denied.r.headers.get("access-control-allow-origin"),null);
});
test("invalid JSON and excessive requests have bounded sanitized errors",async()=>{
  for(const [payload,status,code] of [
    ["{not valid",400,"invalid_json"],
    [JSON.stringify({input:"x".repeat(140000)}),413,"payload_too_large"]
  ]){
    const {r,body}=await request("/api/vapi/webhook",{method:"POST",headers:{"Content-Type":"application/json"},body:payload});
    assert.equal(r.status,status);assert.equal(body.error,code);
    assert.equal(body.requestId,r.headers.get("x-request-id"));
  }
});
test("unknown route returns a sanitized 404 without reflecting path",async()=>{
  const {r,body}=await request("/api/no-such-route");
  assert.equal(r.status,404);assert.equal(body.error,"not_found");
  assert.deepEqual(Object.keys(body).sort(),["error","requestId"]);
});
