import {canonicalMinute,prepareReservationIntent} from "./reservationIntent.js";
import {getAgent} from "../data/agents.js";

export const TIME_ZONE="Asia/Kolkata";
const DAY=1440, OFFSET=330, OPEN=600,CLOSE=1140;
const iso=m=>new Date(m*60000).toISOString();
const serviceFor=(agentKey,serviceKey)=>{
  const agent=getAgent(agentKey),service=agent?.services.find(s=>s.key===serviceKey);
  if(!service)throw new Error("unknown_service");
  return service;
};
export function withinBusinessHours(start,end){
  const a=canonicalMinute(start)+OFFSET,b=canonicalMinute(end)+OFFSET;
  return b>a&&Math.floor(a/DAY)===Math.floor(b/DAY)&&a%DAY>=OPEN&&b%DAY<=CLOSE;
}
export function validateSchedule(input,now=Date.now()){
  const prepared=prepareReservationIntent(input,now);
  if(!withinBusinessHours(prepared.startDateTime,prepared.endDateTime))throw new Error("outside_business_hours");
  return prepared;
}
/** Availability snapshot, never a confirmation. Fixed India timezone, 10:00–19:00 daily. */
export function suggestSlots({agentKey,serviceKey,from,to,limit=6},busy,now=Date.now()){
  const service=serviceFor(agentKey,serviceKey);
  const a=canonicalMinute(from),b=canonicalMinute(to);
  if(!Number.isFinite(now)||!Number.isInteger(limit)||limit<1||limit>24||a*60000<=now||b<=a||b-a>7*DAY||b*60000>now+30*DAY*60000)
    throw new Error("invalid_search_window");
  if(!Array.isArray(busy))throw new Error("availability_unknown");
  const intervals=busy.filter(x=>x.agentKey===agentKey&&x.status==="confirmed").map(x=>{
    const s=canonicalMinute(x.startDateTime),e=canonicalMinute(x.endDateTime);
    if(e<=s)throw new Error("availability_unknown");return [s,e];
  });
  const slots=[];
  for(let t=Math.ceil((a+OFFSET)/15)*15-OFFSET;t+service.durationMin<=b&&slots.length<limit;t+=15){
    const end=t+service.durationMin;
    if(withinBusinessHours(iso(t),iso(end))&&!intervals.some(([s,e])=>t<e&&end>s))
      slots.push({agentKey,serviceKey,startDateTime:iso(t),endDateTime:iso(end),timeZone:TIME_ZONE,fictional:true});
  }
  return slots;
}
export function calendarProjection(row){
  return {id:"fixture-calendar-"+row.requestKey,agentKey:row.agentKey,serviceKey:row.serviceKey,
    startDateTime:row.startDateTime,endDateTime:row.endDateTime,timeZone:TIME_ZONE,
    status:row.status,mode:"simulation",fictional:true,externalSync:false};
}
