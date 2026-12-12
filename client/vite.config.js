import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import {readFileSync,readdirSync,existsSync} from "node:fs";
import {dirname,join,resolve} from "node:path";
import {fileURLToPath} from "node:url";
const clientRoot=dirname(fileURLToPath(import.meta.url));
const repoRoot=resolve(clientRoot,"..");
function packageRoot(id){
  const normalized=id.replaceAll("\\","/").split("?")[0];
  const marker="/node_modules/", offset=normalized.lastIndexOf(marker);
  if(offset<0)return null;
  const parts=normalized.slice(offset+marker.length).split("/");
  const name=parts[0].startsWith("@")?parts.slice(0,2).join("/"):parts[0];
  const root=normalized.slice(0,offset+marker.length)+name;
  return existsSync(join(root,"package.json"))?root:null;
}
function licenseRecord(root){
  const pkg=JSON.parse(readFileSync(join(root,"package.json"),"utf8"));
  const files=readdirSync(root,{withFileTypes:true}).filter(e=>e.isFile()&&/^(licen[cs]e|copying|notice|copyright)(?:[._-].*)?$/i.test(e.name)).map(e=>e.name).sort();
  if(!files.some(n=>/^(licen[cs]e|copying)(?:[._-].*)?$/i.test(n)))throw Error("Missing installed license for "+pkg.name);
  return {name:pkg.name,version:pkg.version,license:pkg.license,files:files.map(name=>({name,text:readFileSync(join(root,name),"utf8")}))};
}

// Production-only policy; the local development server retains HMR support.
const policy = [
  "default-src 'self'", "script-src 'self'", "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:", "font-src 'self'", "connect-src 'none'",
  "media-src 'none'", "object-src 'none'", "worker-src 'none'", "frame-src 'none'",
  "base-uri 'none'", "form-action 'none'"
].join("; ");

function staticBoundary(){
  return {
    name:"voxnexus-static-boundary",apply:"build",
    transformIndexHtml:{
      order:"post",
      handler(){return [{tag:"meta",attrs:{"http-equiv":"Content-Security-Policy",content:policy},injectTo:"head-prepend"}];}
    },
    generateBundle(_options,bundle){
      const blocked=/(?:\/node_modules\/(?:@vapi-ai|@daily-co|googleapis|mongoose|express|node-fetch)\/|\/server\/(?:scripts|src\/(?:models|routes|config|middleware))\/|\/server\/src\/services\/(?:googleCalendar|reservations|appointmentEngine|booking|reservationRules)\.js$|\/client\/src\/lib\/localSpeech\.js$)/;
      const packages=new Set([join(clientRoot,"node_modules","vite")]); // Vite modulepreload helper may enter the output.
      for(const chunk of Object.values(bundle)){
        if(chunk.type!=="chunk")continue;
        for(const id of Object.keys(chunk.modules)){
          if(blocked.test(id.replaceAll("\\","/")))this.error("Forbidden runtime module in static bundle: "+id);
          const root=packageRoot(id);if(root)packages.add(root);else if(id.includes("/node_modules/")&&!id.startsWith("\0"))this.error("Unresolved bundled package: "+id);
        }
      }
      const records=[...packages].map(licenseRecord).sort((a,b)=>(a.name+"@"+a.version).localeCompare(b.name+"@"+b.version));
      const sections=["VoxNexus AI — installed license texts for bundled modules and Vite build helper","Project MIT scope is separate from third-party terms. Original license and notice texts follow.",...records.map(r=>[r.name+"@"+r.version+" | "+r.license,...r.files.map(f=>f.name+"\n"+f.text)].join("\n"))];
      this.emitFile({type:"asset",fileName:"THIRD-PARTY-NOTICES.txt",source:sections.join("\n\n---\n\n")+"\n"});
      this.emitFile({type:"asset",fileName:"LICENSE.txt",source:readFileSync(join(repoRoot,"LICENSE"),"utf8")});
      this.emitFile({type:"asset",fileName:"SOURCE-NOTICE.txt",source:readFileSync(join(repoRoot,"SOURCE-NOTICE.md"),"utf8")});
      console.log("Reviewed bundled package notice records: "+records.map(r=>r.name+"@"+r.version+" ("+r.license+")").join(", "));
    }
  };
}
export default defineConfig({
  plugins: [react(),staticBoundary()],
  server: { host:"127.0.0.1",port: 5173 },
  preview:{host:"127.0.0.1"},
  build:{sourcemap:false}
});
