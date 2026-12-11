import {createHash} from "node:crypto";
import {prepareReservationIntent} from "./reservationIntent.js";
export {canonicalMinute,occupiedMinutes} from "./reservationIntent.js";
export function prepareReservation(input,now=Date.now()){
  const intent=prepareReservationIntent(input,now);
  return {...intent,requestHash:createHash("sha256").update(intent.requestHash).digest("hex")};
}
