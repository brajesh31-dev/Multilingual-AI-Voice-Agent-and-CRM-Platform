import express from "express";
import cors from "cors";
import helmet from "helmet";
import { readRuntime } from "./config/runtime.js";
import { requestContext, notFound, errorHandler } from "./middleware/http.js";
import { createOfflineRouter } from "./routes/offline.js";
import { readAccess } from "./config/access.js";
import { createFixtureRouter } from "./routes/fixtures.js";

/** Build the HTTP application without opening sockets or connecting to services. */
export function createApp(env = process.env, {fixtureBudget} = {}) {
  const config = readRuntime(env);
  const access = readAccess(env);
  const app = express();
  app.set("trust proxy", false);
  app.disable("x-powered-by");
  app.use(requestContext);
  app.use(helmet({crossOriginResourcePolicy:{policy:"cross-origin"}}));
  app.use(cors({
    origin(origin, cb) {
      if (!origin || config.origins.includes(origin)) return cb(null,true);
      const err = new Error("Origin denied");
      err.code="ORIGIN_DENIED";
      return cb(err);
    },
    methods:["GET","HEAD","OPTIONS","POST","PATCH"],
    allowedHeaders:["Content-Type","Authorization","X-Vapi-Secret"],
    exposedHeaders:["X-Request-Id"]
  }));
  app.use(express.json({limit:"128kb",strict:true}));
  app.get("/",(_req,res)=>res.json({service:"voxnexus-ai",status:"up",mode:config.mode}));
  app.get(["/health","/api/health"],(_req,res)=>res.json({ok:true,mode:config.mode,ts:new Date().toISOString()}));
  app.get("/api/ready",(req,res)=>res.status(503).json({
    ready:false,mode:config.mode,reason:"live_integrations_disabled",requestId:req.requestId
  }));
  if (access.enabled) app.use("/api",createFixtureRouter(access,fixtureBudget));
  app.use("/api",createOfflineRouter());
  app.use(notFound);
  app.use(errorHandler);
  return app;
}

// Legacy API adapter compatibility. No connection warming at import time.
export default createApp();
