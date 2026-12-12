import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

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
      for(const chunk of Object.values(bundle)){
        if(chunk.type!=="chunk")continue;
        for(const id of Object.keys(chunk.modules)){
          if(blocked.test(id.replaceAll("\\","/")))this.error("Forbidden runtime module in static bundle: "+id);
        }
      }
    }
  };
}
export default defineConfig({
  plugins: [react(),staticBoundary()],
  server: { host:"127.0.0.1",port: 5173 },
  preview:{host:"127.0.0.1"},
  build:{sourcemap:false}
});
