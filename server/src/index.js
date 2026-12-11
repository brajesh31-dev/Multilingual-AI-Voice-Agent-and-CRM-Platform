import "dotenv/config";
import { readRuntime } from "./config/runtime.js";
import { createApp } from "./app.js";

const config=readRuntime();
const server=createApp().listen(config.port,config.host,()=>{
  console.log("VoxNexus AI offline development server listening on loopback.");
});
server.requestTimeout=30000;
server.headersTimeout=15000;
server.keepAliveTimeout=5000;
server.on("error",()=>{
  console.error("Server listener failed.");
  process.exitCode=1;
});
let stopping=false;
function shutdown(failed=false) {
  if(stopping)return;
  stopping=true;
  if(failed)process.exitCode=1;
  const deadline=setTimeout(()=>{server.closeAllConnections();process.exit(1);},5000);
  deadline.unref();
  server.close(()=>{clearTimeout(deadline);});
}
process.once("SIGINT",()=>shutdown());
process.once("SIGTERM",()=>shutdown());
process.on("unhandledRejection",()=>{
  console.error("Unhandled asynchronous failure; stopping server.");
  shutdown(true);
});
