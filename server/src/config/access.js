import { createHash } from "node:crypto";
import { assertSeparateSecrets } from "../../../src/security.js";

const names=["viewer","operator","admin"];
const digest=value=>createHash("sha256").update(value,"utf8").digest("hex");

/** Only local fictional-data access is enabled. Never accept provider credentials here. */
export function readAccess(env={}){
  const enabled=env.LOCAL_AUTH_MODE||"disabled";
  if(!["disabled","fixture"].includes(enabled))throw new Error("Invalid local access mode");
  const tokens=names.map(role=>env["LOCAL_"+role.toUpperCase()+"_TOKEN"]);
  const webhook=env.LOCAL_WEBHOOK_SECRET;
  if(enabled==="disabled"){
    if([...tokens,webhook].some(Boolean))throw new Error("Local credentials require fixture mode");
    return Object.freeze({enabled:false});
  }
  for(const token of [...tokens,webhook]){
    if(typeof token!=="string"||!/^[A-Za-z0-9_-]{43,128}$/.test(token))
      throw new Error("Configure distinct high-entropy local tokens");
  }
  for(const token of tokens)assertSeparateSecrets(token,webhook);
  if(new Set(tokens.map(digest)).size!==tokens.length)throw new Error("Role tokens must be distinct");
  return Object.freeze({enabled:true,roles:Object.freeze(names.map((role,i)=>Object.freeze({role,hash:digest(tokens[i])}))),webhookHash:digest(webhook)});
}
