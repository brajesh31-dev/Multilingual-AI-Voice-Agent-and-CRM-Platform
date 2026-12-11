import { Router } from "express";
import { requireRole, requireWebhook, requestBudget, deny } from "../middleware/access.js";

/** Process-local fictional records only. No imported legacy handler, DB, or external API. */
export function createFixtureRouter(config,{limit=120,windowMs=60000,clock}={}){
  const router=Router();
  const leads=[{id:"lead-fixture-01",agentKey:"voxnexus",name:"Fictional prospect",status:"new"}];
  const bookings=[{id:"booking-fixture-01",agentKey:"voxnexus",status:"confirmed"}];
  const readers=requireRole(config,["viewer","operator","admin"]);
  const writers=requireRole(config,["operator","admin"]);
  const admins=requireRole(config,["admin"]);
  const budget=requestBudget({limit,windowMs,clock});
  const webhookBudget=requestBudget({limit,windowMs,clock});
  router.use(["/leads","/bookings","/stats","/access"],budget);
  router.use("/vapi",webhookBudget);
  const send=(res,data)=>res.json({mode:"fixture",fictional:true,data});
  router.get("/leads",readers,(_req,res)=>send(res,leads));
  router.get("/bookings",readers,(_req,res)=>send(res,bookings));
  router.get("/stats",readers,(_req,res)=>send(res,{leads:leads.length,confirmed:bookings.filter(b=>b.status==="confirmed").length}));
  router.get("/access",admins,(req,res)=>send(res,{role:req.localRole,policy:"local_fixture_only"}));
  router.patch("/leads/:id",writers,(req,res)=>{
    const body=req.body;
    if(!body||Object.keys(body).length!==1||!["new","qualified","callback","not_fit"].includes(body.status))
      return deny(req,res,400,"invalid_status");
    const lead=leads.find(x=>x.id===req.params.id);
    if(!lead)return deny(req,res,404,"not_found");
    lead.status=body.status;return send(res,lead);
  });
  router.patch("/bookings/:id/cancel",admins,(req,res)=>{
    if(req.body&&Object.keys(req.body).length)return deny(req,res,400,"unexpected_fields");
    const booking=bookings.find(x=>x.id===req.params.id);
    if(!booking)return deny(req,res,404,"not_found");
    booking.status="cancelled";return send(res,booking);
  });
  router.post("/vapi/webhook",requireWebhook(config),(req,res)=>{
    // This is a dedicated local fixture protocol, not a Vapi integration.
    if(req.body?.fixture!==true||req.body?.message?.type!=="fixture-ping"||
      Object.keys(req.body).length!==2||Object.keys(req.body.message).length!==1)
      return deny(req,res,400,"invalid_fixture_event");
    return send(res,{received:true,sideEffects:false});
  });
  // Unsupported methods/paths within these families must never fall through to a live handler.
  router.use(["/leads","/bookings","/stats","/access","/vapi"],(req,res)=>deny(req,res,404,"not_found"));
  return router;
}
