import test,{before,after} from "node:test";
import assert from "node:assert/strict";
import {connectDB,disconnectDB} from "../server/src/config/db.js";
import {Booking} from "../server/src/models/Booking.js";
import {Agent} from "../server/src/models/Agent.js";
import {Lead} from "../server/src/models/Lead.js";
import {createReservationService} from "../server/src/services/reservations.js";
import {occupiedMinutes,prepareReservation} from "../server/src/services/reservationRules.js";
import {findOpenSlots,isSlotOpen} from "../server/src/services/booking.js";
import {getAgent} from "../server/src/data/agents.js";

const URI="mongodb://127.0.0.1:27017/voxnexus_test";
const now=Date.now(),start=Math.ceil((now+86400000)/60000)*60000;
const iso=(n)=>new Date(start+n*60000).toISOString();
const req=(key,offset=0,agentKey="voxnexus",serviceKey="strategy")=>({
  agentKey,serviceKey,requestKey:"fixture_request_"+key,startDateTime:iso(offset),endDateTime:iso(offset+30)
});
let service;
before(async()=>{
  assert.equal(process.env.VOXNEXUS_DISPOSABLE_DB,"1","Explicit disposable DB test flag required");
  const [a,b]=await Promise.all([connectDB({uri:URI,mode:"database-test"}),connectDB({uri:URI,mode:"database-test"})]);
  assert.equal(a,b);assert.equal(a.name,"voxnexus_test");
  assert.equal(await Booking.countDocuments(),0,"Test database must start empty");
  service=await createReservationService();
});
after(async()=>{await disconnectDB();});
test("runtime accepts only explicit disposable database, and schema validates input",async()=>{
  await assert.rejects(connectDB({uri:URI}),/disposable/);
  await assert.rejects(connectDB({uri:"mongodb://example.invalid/test",mode:"database-test"}),/disposable/);
  assert.equal(occupiedMinutes(iso(0),iso(30)).length,30);
  assert.throws(()=>prepareReservation({...req("invalid"),serviceKey:"missing"},now));
  assert.throws(()=>prepareReservation({...req("invalid"),endDateTime:iso(31)},now));
  assert.throws(()=>occupiedMinutes(iso(0).replace(":00.000Z",":01.000Z"),iso(30)));
  const prepared=prepareReservation(req("schema"),now);
  await assert.rejects(new Booking({...prepared,reservationMinutes:[1]}).validate());
  await assert.rejects(new Agent({key:"test",businessHoursStart:19,businessHoursEnd:10}).validate());
  await assert.rejects(new Lead({agentKey:"voxnexus",callId:"fixture",language:"unknown"}).validate());
});
test("indexes enforce atomic overlap protection under concurrent requests",async()=>{
  const outcomes=await Promise.allSettled(Array.from({length:12},(_,i)=>service.reserve(req("race_"+i,i%2*10),now)));
  assert.equal(outcomes.filter(x=>x.status==="fulfilled").length,1);
  assert.ok(outcomes.filter(x=>x.status==="rejected").every(x=>x.reason.message==="slot_conflict"));
  assert.equal(await Booking.countDocuments({agentKey:"voxnexus",status:"confirmed"}),1);
});
test("concurrent retries with same key produce one durable reservation",async()=>{
  const request=req("repeat",100);
  const records=await Promise.all(Array.from({length:8},()=>service.reserve(request,now)));
  assert.equal(new Set(records.map(x=>x.id)).size,1);
  assert.equal(records.filter(x=>!x.replayed).length,1);
  assert.equal(await Booking.countDocuments({requestKey:request.requestKey}),1);
  await assert.rejects(service.reserve(req("repeat",150),now),/idempotency_conflict/);
});
test("adjacent intervals and different agents can coexist",async()=>{
  const a=await service.reserve(req("adjacent_a",200),now);
  const b=await service.reserve(req("adjacent_b",230),now);
  const c=await service.reserve(req("different_agent",200,"events","discovery"),now);
  assert.ok([a,b,c].every(x=>x.status==="confirmed"));
});
test("cancellation releases occupancy while original key remains cancelled",async()=>{
  const request=req("cancel",300);
  const a=await service.reserve(request,now);
  const b=await service.cancel(request.agentKey,request.requestKey);
  assert.equal(a.id,b.id);assert.equal(b.status,"cancelled");
  assert.equal((await service.cancel(request.agentKey,request.requestKey)).replayed,true);
  assert.equal((await service.reserve(request,now)).status,"cancelled");
  assert.equal((await service.reserve(req("replacement",300),now)).status,"confirmed");
});
test("legacy records require migration; unsafe historical data cannot enable the service",async()=>{
  const old=await Booking.collection.insertOne({agentKey:"fixture_legacy",status:"confirmed"});
  try{await assert.rejects(createReservationService(),/legacy_reservation_migration_required/);}
  finally{await Booking.collection.deleteOne({_id:old.insertedId});}
});
test("disconnected database refuses reservations and never reports availability",async()=>{
  await disconnectDB();
  await assert.rejects(service.reserve(req("outage",400),now),/reservation_unavailable/);
  await assert.rejects(service.cancel("voxnexus","fixture_request_outage"),/reservation_unavailable/);
  assert.equal(await isSlotOpen("voxnexus",iso(400),iso(430)),false);
  await assert.rejects(findOpenSlots({agent:getAgent("voxnexus"),serviceKey:"strategy"}),/availability_unknown/);
  await connectDB({uri:URI,mode:"database-test"});
  const restarted=await createReservationService();
  assert.equal((await restarted.reserve(req("outage",400),now)).status,"confirmed");
});

import {createAppointmentService} from "../server/src/services/appointmentEngine.js";
import {withinBusinessHours,suggestSlots} from "../server/src/services/schedule.js";
const tomorrow=new Date(Date.now()+3*86400000).toISOString().slice(0,10);
const at=(h,m=0)=>tomorrow+"T"+String(h).padStart(2,"0")+":"+String(m).padStart(2,"0")+":00.000Z";
const appointment=(name,h,m=0)=>{const begin=at(h,m);return {agentKey:"voxnexus",serviceKey:"strategy",requestKey:"fixture_schedule_"+name,startDateTime:begin,endDateTime:new Date(Date.parse(begin)+1800000).toISOString(),explicitConfirmation:true};};
test("appointment window follows IST and rejects out-of-hours or overnight intervals",()=>{
  assert.equal(withinBusinessHours(at(4,30),at(5)),true);
  assert.equal(withinBusinessHours(at(13),at(13,30)),true);
  assert.equal(withinBusinessHours(at(13,15),at(13,45)),false);
  assert.equal(withinBusinessHours(at(4),at(4,30)),false);
  assert.throws(()=>suggestSlots({agentKey:"voxnexus",serviceKey:"strategy",from:at(5),to:at(6)},null),/availability_unknown/);
});
test("appointment booking requires affirmative confirmation and valid business hours",async()=>{
  const engine=await createAppointmentService();
  await assert.rejects(engine.book({...appointment("bad",5),explicitConfirmation:false}),/confirmation_required/);
  await assert.rejects(engine.book(appointment("early",4)),/outside_business_hours/);
  const row=await engine.book(appointment("first",5));
  assert.equal(row.revision,0);assert.equal(row.calendar.externalSync,false);
  assert.equal((await engine.book(appointment("first",5))).id,row.id);
  const slots=await engine.availability({agentKey:"voxnexus",serviceKey:"strategy",from:at(5),to:at(7)});
  assert.ok(slots.length>0);assert.equal(slots[0].startDateTime,at(5,30));
});
test("atomic rescheduling preserves old appointment on conflict and releases old slot on success",async()=>{
  const engine=await createAppointmentService();
  const first=await engine.get(appointment("first",5));
  const occupied=await engine.book(appointment("other",6));
  const change={...appointment("first",6),revision:first.revision};
  await assert.rejects(engine.reschedule(change),/slot_conflict/);
  assert.equal((await engine.get(change)).startDateTime,at(5));
  const moved=await engine.reschedule({...appointment("first",7),revision:0});
  assert.equal(moved.revision,1);assert.equal(moved.calendar.id,first.calendar.id);
  assert.equal(moved.calendar.startDateTime,at(7));assert.equal(moved.history[0].startDateTime,at(5));
  assert.equal((await engine.book(appointment("reuse",5))).status,"confirmed");
  assert.equal(occupied.status,"confirmed");
  await assert.rejects(engine.reschedule({...appointment("first",8),revision:0}),/stale_revision/);
});
test("concurrent revisions permit one mutation and cancellation updates calendar projection",async()=>{
  const engine=await createAppointmentService();
  const outcomes=await Promise.allSettled([8,9].map(h=>engine.reschedule({...appointment("first",h),revision:1})));
  assert.equal(outcomes.filter(x=>x.status==="fulfilled").length,1);
  assert.equal(outcomes.filter(x=>x.status==="rejected")[0].reason.message,"stale_revision");
  const row=await engine.get(appointment("first",5));
  const cancelled=await engine.cancel({...appointment("first",5),revision:row.revision});
  assert.equal(cancelled.status,"cancelled");assert.equal(cancelled.calendar.status,"cancelled");assert.equal(cancelled.history.length,3);
  await assert.rejects(engine.cancel({...appointment("first",5),revision:cancelled.revision}),/appointment_not_editable/);
});
test("appointment engine refuses disconnected database",async()=>{
  const engine=await createAppointmentService();
  await disconnectDB();
  await assert.rejects(engine.book(appointment("unavailable",10)),/reservation_unavailable/);
  await assert.rejects(engine.availability({agentKey:"voxnexus",serviceKey:"strategy",from:at(10),to:at(11)}),/reservation_unavailable/);
  await connectDB({uri:URI,mode:"database-test"});
});
