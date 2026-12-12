import test from "node:test";
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {spawnSync} from "node:child_process";
import {once} from "node:events";
import {checkAvailability,createEvent} from "../server/src/services/googleCalendar.js";
import agents from "../server/src/routes/agents.js";
import webhook from "../server/src/routes/vapiWebhook.js";
const require=createRequire(new URL("../server/package.json",import.meta.url));
const express=require("express");
test("retained live adapters fail closed even when mounted directly",async()=>{
  const app=express();app.use("/legacy",agents);app.use("/provider",webhook);
  const server=app.listen(0,"127.0.0.1");await once(server,"listening");
  try{
    for(const [method,path] of [["GET","/legacy/leads"],["PATCH","/legacy/bookings/fixture/cancel"],["POST","/provider/webhook"]]){
      const response=await fetch("http://127.0.0.1:"+server.address().port+path,{method,signal:AbortSignal.timeout(5000)});
      assert.equal(response.status,503);
    }
    await assert.rejects(checkAvailability({}),/live_calendar_disabled/);
    await assert.rejects(createEvent({}),/live_calendar_disabled/);
  }finally{server.closeAllConnections();await new Promise(r=>server.close(r));}
});
test("retained provider entry points refuse execution before reading credentials",()=>{
  for(const file of ["server/scripts/googleAuth.js","server/scripts/provisionAll.js"]){
    const r=spawnSync(process.execPath,[file],{encoding:"utf8",timeout:5000,env:{PATH:process.env.PATH}});
    assert.equal(r.status,1);assert.match(r.stderr,/disabled in VoxNexus/);assert.equal(r.stdout,"");
  }
});
