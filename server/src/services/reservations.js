import mongoose from "mongoose";
import { Booking } from "../models/Booking.js";
import { prepareReservation } from "./reservationRules.js";

const unavailable=()=>new Error("reservation_unavailable");
function ready(){if(mongoose.connection.readyState!==1)throw unavailable();}
function result(row,replayed=false){
  return {id:String(row._id),status:row.status,replayed,agentKey:row.agentKey,
    startDateTime:row.startDateTime,endDateTime:row.endDateTime};
}

/** Explicit initialization; never mount this service against unreviewed legacy data. */
export async function createReservationService() {
  ready();
  // Index creation must succeed before any write. Existing incompatible records require migration.
  if(await Booking.exists({$or:[
    {requestKey:{$exists:false}},{requestHash:{$exists:false}},
    {status:"confirmed", "reservationMinutes.0":{$exists:false}}
  ]}))throw new Error("legacy_reservation_migration_required");
  await Booking.createIndexes();
  const indexes=await Booking.collection.indexes();
  for(const name of ["agent_request_unique","agent_minute_unique"]){
    const i=indexes.find(x=>x.name===name);
    if(!i||i.unique!==true)throw new Error("reservation_index_required");
  }
  return Object.freeze({
    async reserve(input,now=Date.now()){
      const prepared=prepareReservation(input,now);
      ready();
      // Single-document insert + unique multikey index atomically rejects overlapping minutes.
      // Never treat a preflight availability snapshot as confirmation.
      try {
        const row=await Booking.create(prepared);
        return result(row);
      }catch(err){
        if(err?.code!==11000)throw unavailable();
        let existing;
        try{existing=await Booking.findOne({agentKey:prepared.agentKey,requestKey:prepared.requestKey}).lean();}
        catch{throw unavailable();}
        if(!existing)throw new Error("slot_conflict");
        if(existing.requestHash!==prepared.requestHash)throw new Error("idempotency_conflict");
        return result(existing,true);
      }
    },
    async cancel(agentKey,requestKey){
      ready();
      if(typeof agentKey!=="string"||typeof requestKey!=="string"||!/^[A-Za-z0-9_-]{16,128}$/.test(requestKey))
        throw new Error("Invalid cancellation request");
      try{
        const row=await Booking.findOneAndUpdate({agentKey,requestKey,status:"confirmed"},
          {$set:{status:"cancelled"}},{new:true,runValidators:true}).lean();
        if(row)return result(row);
        const existing=await Booking.findOne({agentKey,requestKey}).lean();
        return existing?result(existing,true):null;
      }catch{throw unavailable();}
    }
  });
}
