import { createHash } from "node:crypto";
import { validateAppointment } from "../../../src/appointments.js";
import { getAgent } from "../data/agents.js";

export function canonicalMinute(value) {
  if(typeof value!=="string"||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:00\.000Z$/.test(value))
    throw new Error("Use canonical UTC minute boundaries");
  const t=Date.parse(value);
  if(!Number.isFinite(t)||new Date(t).toISOString()!==value)throw new Error("Invalid UTC minute");
  return t/60000;
}
export function occupiedMinutes(start,end) {
  const a=canonicalMinute(start),b=canonicalMinute(end);
  if(b-a<5||b-a>480)throw new Error("Invalid reservation interval");
  return Array.from({length:b-a},(_,i)=>a+i);
}
export function prepareReservation(input,now=Date.now()) {
  if(!input||typeof input!=="object")throw new Error("Invalid reservation");
  const {agentKey,serviceKey,requestKey,startDateTime,endDateTime,language="en"}=input;
  if(typeof requestKey!=="string"||!/^[A-Za-z0-9_-]{16,128}$/.test(requestKey))
    throw new Error("Invalid idempotency key");
  const agent=getAgent(agentKey),service=agent?.services.find(s=>s.key===serviceKey);
  if(!service||!["en","hi","mr"].includes(language))throw new Error("Unknown service or language");
  validateAppointment({start:startDateTime,end:endDateTime,durationMinutes:service.durationMin,now});
  const reservationMinutes=occupiedMinutes(startDateTime,endDateTime);
  // Stable fingerprint of reservation intent; no contact data in this phase.
  const requestHash=createHash("sha256").update(JSON.stringify([agentKey,serviceKey,startDateTime,endDateTime,language])).digest("hex");
  return {agentKey,serviceKey,serviceName:service.name,requestKey,requestHash,startDateTime,endDateTime,
    language,timeZone:"Asia/Kolkata",reservationMinutes,status:"confirmed"};
}
