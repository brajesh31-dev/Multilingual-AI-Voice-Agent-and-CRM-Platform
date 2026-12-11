import { Router } from "express";
import { AGENTS, buildGreetings } from "../data/agents.js";
import { AGENT_POLICIES, PROMPT_VERSION } from "../data/agentPolicy.js";

/** Preserve the original catalog but expose no provisioned assistant IDs. */
export function createOfflineRouter() {
  const router = Router();
  router.get("/agents", (_req,res)=>res.json(AGENTS.map(a=>({
    key:a.key,brand:a.brand,industry:a.industry,agentName:a.agentName,color:a.color,
    emoji:a.emoji,tagline:a.tagline,blurb:a.blurb,
    services:a.services.map(s=>({name:s.name,durationMin:s.durationMin,priceHint:s.priceHint})),
    greetings:buildGreetings(a),assistantId:null,mode:"offline",fictional:true,promptVersion:PROMPT_VERSION,
    qualificationTopics:AGENT_POLICIES[a.key].questions
  }))));
  // Retain original route modules for the later persistence and auth phases.
  // Until those gates pass, do not mount routes that read private data or mutate bookings.
  const disabled=(req,res)=>res.status(503).json({
    error:"integration_disabled",mode:"offline",requestId:req.requestId
  });
  router.use(["/appointments","/leads","/bookings","/stats","/vapi"],disabled);
  router.all("/agents/:key/availability",disabled);
  return router;
}
