import test from "node:test";
import assert from "node:assert/strict";
import {overlaps,validateAppointment,assessAvailability} from "../src/appointments.js";

const first={start:"2030-01-02T10:00:00.000Z",end:"2030-01-02T10:30:00.000Z"};
const next={start:first.end,end:"2030-01-02T11:00:00.000Z"};
const now=Date.parse("2030-01-01T00:00:00.000Z");
test("allow adjacent half-open intervals",()=>assert.equal(overlaps(first,next),false));
test("detect overlapping intervals",()=>assert.equal(overlaps(first,{start:"2030-01-02T10:15:00.000Z",end:next.end}),true));
test("validate configured duration and future window",()=>{
  assert.equal(validateAppointment({...first,durationMinutes:30,now}).durationMinutes,30);
  assert.throws(()=>validateAppointment({...first,durationMinutes:60,now}));
  assert.throws(()=>validateAppointment({...first,durationMinutes:30,now:Date.parse(first.start)}));
});
test("reject invalid or noncanonical date",()=>{
  assert.throws(()=>validateAppointment({...first,start:"2030-02-30T10:00:00.000Z",durationMinutes:30,now}));
  assert.throws(()=>overlaps({...first,start:"2030-01-02"},next));
});
test("unknown availability cannot become a booking",()=>{
  assert.deepEqual(assessAvailability(first,null),{available:false,reason:"availability_unknown"});
  assert.deepEqual(assessAvailability(first,[first]),{available:false,reason:"conflict"});
  assert.deepEqual(assessAvailability(first,[next]),{available:true,reason:"snapshot_only"});
});
test("malformed availability records fail closed",()=>{
  assert.equal(assessAvailability(first,[{}]).available,false);
  assert.equal(assessAvailability({...first,end:first.start},[]).available,false);
});
