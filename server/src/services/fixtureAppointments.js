import {validateSchedule,suggestSlots,calendarProjection} from "./schedule.js";
const confirm=x=>{if(x?.explicitConfirmation!==true)throw Error("confirmation_required");};
const identity=x=>{
  if(typeof x?.agentKey!=="string"||!/^[a-z][a-z0-9_-]{0,63}$/.test(x.agentKey)||typeof x?.requestKey!=="string"||!/^[A-Za-z0-9_-]{16,128}$/.test(x.requestKey))throw Error("invalid_identity");
  return x.agentKey+":"+x.requestKey;
};
const show=r=>({agentKey:r.agentKey,serviceKey:r.serviceKey,requestKey:r.requestKey,startDateTime:r.startDateTime,endDateTime:r.endDateTime,status:r.status,revision:r.revision,history:r.history.map(x=>({...x})),calendar:calendarProjection(r),fictional:true});
/** Bounded synchronous in-memory demonstration; no database or provider dependencies. */
export function createFixtureAppointments({clock=Date.now}={}){
  const rows=new Map();
  function conflicts(next,except){
    return [...rows.entries()].some(([id,r])=>id!==except&&r.agentKey===next.agentKey&&r.status==="confirmed"&&r.startDateTime<next.endDateTime&&r.endDateTime>next.startDateTime);
  }
  function change(input,action){
    confirm(input);const id=identity(input),row=rows.get(id),now=clock();
    if(!row)throw Error("not_found");
    if(row.revision!==input.revision)throw Error("stale_revision");
    if(row.status!=="confirmed"||Date.parse(row.startDateTime)<=now)throw Error("appointment_not_editable");
    let next={...row,status:"cancelled"};
    if(action==="rescheduled"){
      const prepared=validateSchedule({...row,startDateTime:input.startDateTime,endDateTime:input.endDateTime},now);
      if(conflicts(prepared,id))throw Error("slot_conflict");
      next={...row,startDateTime:prepared.startDateTime,endDateTime:prepared.endDateTime,reservationMinutes:prepared.reservationMinutes};
    }
    next.revision=row.revision+1;
    next.history=[...row.history,{revision:next.revision,action,startDateTime:row.startDateTime,endDateTime:row.endDateTime}].slice(-20);
    rows.set(id,next);return show(next);
  }
  return Object.freeze({
    list:()=>[...rows.values()].map(show),
    availability:input=>suggestSlots(input,[...rows.values()],clock()),
    book(input){
      confirm(input);const id=identity(input),next=validateSchedule(input,clock()),old=rows.get(id);
      if(old){if(old.requestHash!==next.requestHash)throw Error("idempotency_conflict");return show(old);}
      if(rows.size>=200)throw Error("fixture_capacity");
      if(conflicts(next))throw Error("slot_conflict");
      const row={...next,revision:0,history:[]};rows.set(id,row);return show(row);
    },
    reschedule:input=>change(input,"rescheduled"),
    cancel:input=>change(input,"cancelled")
  });
}
