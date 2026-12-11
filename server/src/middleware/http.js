import { randomUUID } from "node:crypto";

export function requestContext(req, res, next) {
  req.requestId = randomUUID();
  res.setHeader("X-Request-Id", req.requestId);
  res.setHeader("Cache-Control", "no-store");
  next();
}
export function notFound(req,res) {
  res.status(404).json({error:"not_found",requestId:req.requestId});
}
export function errorHandler(err,req,res,next) {
  if (res.headersSent) return next(err);
  let status=500, error="internal_error";
  if (err.code==="ORIGIN_DENIED") { status=403; error="origin_denied"; }
  else if (err.type==="entity.too.large") { status=413; error="payload_too_large"; }
  else if (err.type==="entity.parse.failed") { status=400; error="invalid_json"; }
  else if (err.status===415) { status=415; error="unsupported_media"; }
  // Do not log raw request bodies, credentials, URLs or error internals.
  res.status(status).json({error,requestId:req.requestId});
}
