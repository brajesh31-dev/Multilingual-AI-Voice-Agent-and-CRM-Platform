import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
export const base="/Multilingual-AI-Voice-Agent-and-CRM-Platform/";
export const live="https://brajesh31-dev.github.io"+base;
export const staged="http://127.0.0.1:4175"+base;
export function target(port){
  const external=process.env.VOXNEXUS_TEST_URL;
  assert.ok(!external||external===live||external===staged,"Only the exact approved Pages targets are allowed");
  return {external,origin:external||"http://127.0.0.1:"+port,entry:external||"http://127.0.0.1:"+port+"/"};
}
export async function installBoundary(context,{external,entry},unexpected,errors){
  const manifest=external?JSON.parse(readFileSync(process.env.VOXNEXUS_MANIFEST,"utf8")):null;
  const files=manifest?.files||{};
  const root=new URL(entry),pending=new Set();
  let media=0;
  await context.exposeBinding("__recordMediaAttempt",()=>{media++;});
  await context.addInitScript(()=>{
    const reject=()=>{void window.__recordMediaAttempt();throw Error("Media API disabled");};
    if(navigator.mediaDevices){
      for(const name of ["getUserMedia","getDisplayMedia","enumerateDevices"])if(name in navigator.mediaDevices)Object.defineProperty(navigator.mediaDevices,name,{value:reject});
    }
    if(window.speechSynthesis)Object.defineProperty(window.speechSynthesis,"speak",{value:reject});
    for(const name of ["SpeechRecognition","webkitSpeechRecognition","MediaRecorder","RTCPeerConnection"])if(name in window)Object.defineProperty(window,name,{value:class{constructor(){reject();}}});
  });
  const allowed=url=>{
    const u=new URL(url);
    if(u.origin!==root.origin||!u.pathname.startsWith(root.pathname)||u.search)return false;
    const rel=u.pathname.slice(root.pathname.length)||"index.html";
    if(manifest)return Object.hasOwn(files,rel)?rel:false;
    return !rel.includes("api/")&&!rel.includes("fictional-boundary-probe")?rel:false;
  };
  await context.route("**/*",r=>{
    if(allowed(r.request().url())&&r.request().method()==="GET")return r.continue();
    unexpected.push(r.request().url());return r.abort();
  });
  await context.routeWebSocket("**/*",ws=>{unexpected.push("WebSocket: "+ws.url());ws.close();});
  context.on("response",response=>{
    if(!manifest)return;
    const task=(async()=>{
      try{
        const path=allowed(response.url());
        assert.ok(path,"Unexpected response URL");
        assert.equal(response.status(),200,"Static asset status");
        const body=await response.body();
        assert.equal(createHash("sha256").update(body).digest("hex"),files[path].sha256,"Response bytes differ: "+path);
      }catch(e){errors.push(String(e));}
    })();
    pending.add(task);void task.finally(()=>pending.delete(task));
  });
  return async()=>{
    await Promise.all([...pending]);
    assert.equal(media,0,"Unexpected media attempts across navigation");
  };
}
