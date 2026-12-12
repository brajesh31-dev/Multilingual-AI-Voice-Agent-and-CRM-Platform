/** Historical provider implementation is retained in Git history; no live adapter is enabled. */
const disabled=()=>{throw new Error("live_calendar_disabled");};
export async function checkAvailability(){disabled();}
export async function createEvent(){disabled();}
export function humanSlot(date,tz="Asia/Kolkata"){
  return new Intl.DateTimeFormat("en-GB",{timeZone:tz,weekday:"long",day:"numeric",month:"long",hour:"numeric",minute:"2-digit",hour12:true}).format(date);
}
