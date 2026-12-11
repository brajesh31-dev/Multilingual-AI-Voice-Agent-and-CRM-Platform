import mongoose from "mongoose";
import {Booking} from "../models/Booking.js";
import {createReservationService} from "./reservations.js";
import {validateSchedule,suggestSlots,calendarProjection} from "./schedule.js";
function ready(){if(mongoose.connection.readyState!==1||mongoose.connection.name!=="voxnexus_test"||mongoose.connection.host!=="127.0.0.1")throw Error("reservation_unavailable");}
function key(input){
  if(!/^[a-z][a-z0-9_-]{0,63}$/.test(input.agentKey)||typeof input.agentKey!=="string"||typeof input.requestKey!=="string"||!/^[A-Za-z0-9_-]{16,128}$/.test(input.requestKey))throw Error("invalid_identity");
  return {agentKey:input.agentKey,requestKey:input.requestKey};
}
function confirm(input){if(input.explicitConfirmation!==true)throw Error("confirmation_required");}
function view(row){
  return {id:String(row._id),agentKey:row.agentKey,serviceKey:row.serviceKey,requestKey:row.requestKey,startDateTime:row.startDateTime,endDateTime:row.endDateTime,status:row.status,revision:row.revision,history:row.history||[],calendar:calendarProjection(row),fictional:true};
}
export async function createAppointmentService(){
  ready();const reservations=await createReservationService();
  async function get(input){ready();const row=await Booking.findOne(key(input)).lean();return row?view(row):null;}
  async function change(input,action,now){
    ready();confirm(input);
    if(!Number.isFinite(now)||!Number.isSafeInteger(input.revision)||input.revision<0)throw Error("invalid_revision");
    const query=key(input),row=await Booking.findOne(query).lean();
    if(!row)throw Error("not_found");
    if(row.revision!==input.revision)throw Error("stale_revision");
    if(row.status!=="confirmed"||Date.parse(row.startDateTime)<=now)throw Error("appointment_not_editable");
    let set={status:"cancelled"};
    if(action==="rescheduled"){
      const next=validateSchedule({...row,startDateTime:input.startDateTime,endDateTime:input.endDateTime},now);
      set={startDateTime:next.startDateTime,endDateTime:next.endDateTime,reservationMinutes:next.reservationMinutes};
    }
    const history={revision:row.revision+1,action,startDateTime:row.startDateTime,endDateTime:row.endDateTime};
    try{
      const updated=await Booking.collection.findOneAndUpdate({...query,status:"confirmed",revision:input.revision},
        {$set:{...set,updatedAt:new Date()},$inc:{revision:1},$push:{history:{$each:[history],$slice:-20}}},
        {returnDocument:"after",writeConcern:{w:"majority",j:true}});
      if(!updated)throw Error("stale_revision");
      return view(updated);
    }catch(e){if(e.code===11000)throw Error("slot_conflict");if(e.message==="stale_revision")throw e;throw Error("reservation_unavailable");}
  }
  return Object.freeze({
    get,
    async availability(input,now=Date.now()){
      ready();suggestSlots(input,[],now);
      const rows=await Booking.find({agentKey:input.agentKey,status:"confirmed",startDateTime:{$lt:input.to},endDateTime:{$gt:input.from}}).lean();
      return suggestSlots(input,rows,now);
    },
    async book(input,now=Date.now()){confirm(input);validateSchedule(input,now);await reservations.reserve(input,now);const row=await get(input);if(!row)throw Error("reservation_unavailable");return row;},
    reschedule:(input,now=Date.now())=>change(input,"rescheduled",now),
    cancel:(input,now=Date.now())=>change(input,"cancelled",now)
  });
}
