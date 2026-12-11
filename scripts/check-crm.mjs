import test from "node:test";
import assert from "node:assert/strict";
import {createCRM} from "../src/crm.js";
import {AGENTS} from "../server/src/data/agents.js";
import {createFixtureAppointments} from "../server/src/services/fixtureAppointments.js";
const now=Date.parse("2026-12-12T00:00:00.000Z");
const demo=()=>createCRM({agents:AGENTS,appointments:createFixtureAppointments({clock:()=>now})});
const slot=(h,m=0)=>"2026-12-13T"+String(h).padStart(2,"0")+":"+String(m).padStart(2,"0")+":00.000Z";
const input=(key="first",hour=5)=>({agentKey:"voxnexus",serviceKey:"strategy",requestKey:"fixture_crm_"+key,startDateTime:slot(hour),endDateTime:slot(hour,30),explicitConfirmation:true});
test("all eight agents have fictional leads, service catalog and correct zero booking totals",()=>{
  const crm=demo();assert.equal(crm.list().length,8);assert.equal(crm.catalog().length,8);
  assert.equal(crm.catalog().reduce((s,a)=>s+a.services.length,0),32);
  assert.equal(crm.stats().confirmed,0);assert.equal(crm.stats().conversion,0);
});
test("lead creation accepts only catalog identifiers and revision-checked lifecycle",()=>{
  const crm=demo(),l=crm.create({agentKey:"voxnexus",serviceKey:"strategy"});
  assert.equal(l.status,"new");assert.throws(()=>crm.create({agentKey:"unknown",serviceKey:"strategy"}),/unknown_service/);
  assert.throws(()=>crm.update(l.id,{status:"booked",revision:0}),/invalid_transition/);
  const q=crm.update(l.id,{status:"qualified",revision:0});assert.equal(q.revision,1);
  assert.throws(()=>crm.update(l.id,{status:"callback",revision:0}),/stale_revision/);
  assert.equal(crm.update(l.id,{status:"callback",revision:1}).status,"callback");
});
test("linked appointment updates lead stage, statistics and history without duplicate records",()=>{
  const crm=demo(),id="lead-fixture-01";
  assert.throws(()=>crm.book({...input(),leadId:id}),/invalid_transition/);
  crm.update(id,{status:"qualified",revision:0});
  assert.throws(()=>crm.book({...input(),leadId:id,serviceKey:"voicebuild"}),/invalid_lead_service/);
  const a=crm.book({...input(),leadId:id});
  assert.equal(crm.list()[0].status,"booked");assert.equal(crm.stats().booked,1);assert.equal(crm.stats().confirmed,1);
  assert.equal(crm.book({...input(),leadId:id}).id,a.id);assert.equal(crm.bookings().length,1);
  assert.throws(()=>crm.update(id,{status:"not_fit",revision:2}),/invalid_transition/);
  assert.throws(()=>crm.book({...input("second",7),leadId:id}),/invalid_transition/);
  const moved=crm.reschedule({...input("first",6),revision:0});
  assert.equal(moved.calendar.id,a.calendar.id);assert.equal(crm.list()[0].history.length,3);
  crm.cancel({...input(),revision:1});assert.equal(crm.list()[0].status,"qualified");assert.equal(crm.stats().confirmed,0);
  assert.equal(crm.list()[0].history.at(-1).action,"appointment:cancelled");
});
test("standalone appointments create exactly one linked synthetic lead; conflict leaves state intact",()=>{
  const crm=demo(),b=crm.book(input());assert.equal(crm.list().length,9);assert.equal(crm.book(input()).leadId,b.leadId);
  assert.throws(()=>crm.book(input("conflict")),/slot_conflict/);
  assert.equal(crm.list().length,9);assert.equal(crm.bookings().length,1);
  const data=crm.export();assert.equal(data.fictional,true);assert.equal(data.appointments[0].calendar.externalSync,false);
  data.leads[0].name="mutated";assert.notEqual(crm.list()[0].name,"mutated");
  assert.ok(!JSON.stringify(crm.export()).includes("email"));
});
