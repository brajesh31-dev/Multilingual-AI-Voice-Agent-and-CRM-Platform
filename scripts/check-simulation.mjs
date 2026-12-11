import test from "node:test";
import assert from "node:assert/strict";
import {createCRM} from "../src/crm.js";
import {createSimulation,SCENARIOS,LANGS} from "../src/simulation.js";
import {AGENTS} from "../server/src/data/agents.js";
import {createFixtureAppointments} from "../server/src/services/fixtureAppointments.js";
const now=Date.parse("2026-12-12T00:00:00.000Z");
const demo=()=>{const crm=createCRM({agents:AGENTS,appointments:createFixtureAppointments({clock:()=>now})});return {crm,sim:createSimulation({crm,agents:AGENTS,clock:()=>now})};};
const input=(scenario="inquiry",language="en")=>({agentKey:"voxnexus",serviceKey:"strategy",scenario,language,explicitConfirmation:true});
const slot={agentKey:"voxnexus",serviceKey:"strategy",startDateTime:"2026-12-13T05:00:00.000Z",endDateTime:"2026-12-13T05:30:00.000Z"};
test("all 96 agent-language-scenario combinations are deterministic and fictional",()=>{
 const {sim,crm}=demo();for(const a of AGENTS)for(const language of LANGS)for(const scenario of SCENARIOS){const p=sim.preview({agentKey:a.key,serviceKey:a.services[0].key,language,scenario});assert.equal(p.fictional,true);assert.equal(p.transcript.length,3);assert.deepEqual(p,sim.preview(p));}
 assert.equal(sim.list().length,0);assert.equal(crm.list().length,8);
});
test("inquiry and callback create linked leads; decline leaves CRM untouched",()=>{
 const {sim,crm}=demo();const a=sim.run(input()),b=sim.run(input("callback","hi")),c=sim.run(input("decline","mr"));
 assert.equal(crm.list().find(l=>l.id===a.leadId).status,"qualified");assert.equal(crm.list().find(l=>l.id===b.leadId).status,"callback");assert.equal(c.leadId,null);assert.equal(crm.list().length,10);
 assert.deepEqual(sim.metrics().outcomes,{qualified:1,callback:1,declined:1,booked:0});
});
test("confirmed fictional booking shares CRM and historical metrics survive cancellation",()=>{
 const {sim,crm}=demo();const r=sim.run({...input("appointment"),slot});
 assert.equal(r.bookingId,crm.bookings()[0].id);assert.equal(crm.stats().confirmed,1);assert.equal(sim.metrics().bookedRate,100);
 const b=crm.bookings()[0];crm.cancel({...b,explicitConfirmation:true});assert.equal(crm.stats().confirmed,0);assert.equal(sim.metrics().bookedRate,100);
});
test("invalid, unconfirmed and conflicting scenarios have no side effects",()=>{
 const {sim,crm}=demo();for(const x of [{...input(),language:"fr"},{...input(),serviceKey:"unknown"},{...input(),explicitConfirmation:false},input("appointment")])assert.throws(()=>sim.run(x));
 assert.equal(sim.list().length,0);assert.equal(crm.list().length,8);
 sim.run({...input("appointment"),slot});assert.throws(()=>sim.run({...input("appointment"),slot}),/slot_conflict/);assert.equal(sim.list().length,1);assert.equal(crm.list().length,9);
});
test("analytics filters, zero denominator, copy isolation and bounded history",()=>{
 const {sim}=demo();assert.equal(sim.metrics().bookedRate,0);sim.run({...input("decline","hi"),text:"private marker"});assert.equal(sim.metrics({language:"en"}).sessions,0);assert.equal(sim.metrics({agentKey:"voxnexus",language:"hi"}).sessions,1);assert.ok(!JSON.stringify(sim.list()).includes("private marker"));
 const copy=sim.list();copy[0].transcript[0].text="modified";assert.notEqual(sim.list()[0].transcript[0].text,"modified");
 for(let i=1;i<100;i++)sim.run(input("decline"));assert.throws(()=>sim.run(input("decline")),/simulation_capacity/);assert.equal(sim.list().length,100);
});
