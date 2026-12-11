import { Router } from "express";
import {createFixtureAppointments} from "../services/fixtureAppointments.js";
import {createCRM} from "../../../src/crm.js";
import {AGENTS} from "../data/agents.js";
import { requireRole, requireWebhook, requestBudget, deny } from "../middleware/access.js";

/** Process-local fictional records only. No imported legacy handler, DB, or external API. */
export function createFixtureRouter(config,{limit=120,windowMs=60000,clock}={}){
  const router=Router();
  const crm=createCRM({appointments:createFixtureAppointments(),agents:AGENTS});
  const readers=requireRole(config,["viewer","operator","admin"]);
  const writers=requireRole(config,["operator","admin"]);
  const admins=requireRole(config,["admin"]);
  const budget=requestBudget({limit,windowMs,clock});
  const webhookBudget=requestBudget({limit,windowMs,clock});
  router.use(["/appointments","/leads","/bookings","/stats","/access"],budget);
  router.use("/vapi",webhookBudget);
  const send=(res,data)=>res.json({mode:"fixture",fictional:true,data});
  function operation(fields,fn){
    return (req,res)=>{
      if(!req.body||Array.isArray(req.body)||Object.keys(req.body).some(k=>!fields.includes(k)))return deny(req,res,400,"unexpected_fields");
      try{return send(res,fn(req.body));}
      catch(e){
        const conflict=["slot_conflict","idempotency_conflict","stale_revision","appointment_not_editable","invalid_transition"];
        const known=["confirmation_required","invalid_identity","outside_business_hours","unknown_service","invalid_search_window","invalid_lead_service"];
        if(conflict.includes(e.message))return deny(req,res,409,e.message);
        if(e.message==="not_found")return deny(req,res,404,"not_found");
        if(e.message==="fixture_capacity")return deny(req,res,503,"fixture_capacity");
        return deny(req,res,400,known.includes(e.message)?e.message:"invalid_appointment");
      }
    };
  }
  router.get("/appointments",readers,(_req,res)=>send(res,crm.bookings()));
  router.post("/appointments/availability",readers,operation(["agentKey","serviceKey","from","to","limit"],crm.availability));
  router.post("/appointments",writers,operation(["agentKey","serviceKey","requestKey","startDateTime","endDateTime","language","explicitConfirmation","leadId"],crm.book));
  router.patch("/appointments/reschedule",writers,operation(["agentKey","requestKey","revision","startDateTime","endDateTime","explicitConfirmation"],crm.reschedule));
  router.patch("/appointments/cancel",admins,operation(["agentKey","requestKey","revision","explicitConfirmation"],crm.cancel));
  router.get("/leads",readers,(_req,res)=>send(res,crm.list()));
  router.post("/leads",writers,operation(["agentKey","serviceKey"],crm.create));
  router.get("/bookings",readers,(_req,res)=>send(res,crm.bookings()));
  router.get("/stats",readers,(_req,res)=>send(res,crm.stats()));
  router.get("/access",admins,(req,res)=>send(res,{role:req.localRole,policy:"local_fixture_only"}));
  router.get("/leads/export",admins,(_req,res)=>send(res,crm.export()));
  router.patch("/leads/:id",writers,(req,res)=>operation(["status","revision"],body=>crm.update(req.params.id,body))(req,res));
  // Use the unified appointment cancellation endpoint; no separate booking write path.
  router.post("/vapi/webhook",requireWebhook(config),(req,res)=>{
    // This is a dedicated local fixture protocol, not a Vapi integration.
    if(req.body?.fixture!==true||req.body?.message?.type!=="fixture-ping"||
      Object.keys(req.body).length!==2||Object.keys(req.body.message).length!==1)
      return deny(req,res,400,"invalid_fixture_event");
    return send(res,{received:true,sideEffects:false});
  });
  // Unsupported methods/paths within these families must never fall through to a live handler.
  router.use(["/appointments","/leads","/bookings","/stats","/access","/vapi"],(req,res)=>deny(req,res,404,"not_found"));
  return router;
}
