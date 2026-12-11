import {useEffect,useState} from "react";
import {AnimatePresence,MotionConfig} from "framer-motion";
import {Cpu} from "lucide-react";
import IntroAnimation from "./components/IntroAnimation.jsx";
import AgentGallery from "./components/AgentGallery.jsx";
import CRM from "./components/CRM.jsx";
import Analytics from "./components/Analytics.jsx";
import {PAGES,Overview,PromptStudio,IntegrationStatus} from "./components/Workspace.jsx";
import {Catalog,Calendar,Guide,Privacy} from "./components/WorkspacePages.jsx";
import {createCRM} from "../../src/crm.js";
import {createSimulation} from "../../src/simulation.js";
import {AGENTS} from "../../server/src/data/agents.js";
import {createFixtureAppointments} from "../../server/src/services/fixtureAppointments.js";

function readRoute(){const raw=window.location.hash.slice(1);const id=({integrations:"privacy",docs:"guide"})[raw]||raw;return PAGES.some(([key])=>key===id)?id:"home";}
export default function App(){
 const [workspace]=useState(()=>{const crm=createCRM({agents:AGENTS,appointments:createFixtureAppointments()});return {crm,simulation:createSimulation({crm,agents:AGENTS})};});
 const [view,setView]=useState(readRoute),[showIntro,setShowIntro]=useState(false);
 useEffect(()=>{
  const sync=()=>{const id=readRoute();setView(id);window.scrollTo(0,0);};
  window.addEventListener("hashchange",sync);return ()=>window.removeEventListener("hashchange",sync);
 },[]);
 useEffect(()=>{document.title=PAGES.find(([key])=>key===view)[1]+" | VoxNexus AI";},[view]);
 function navigate(id){if(PAGES.some(([key])=>key===id))window.location.hash=id;}
 let page;
 switch(view){
  case "demos":page=<AgentGallery/>;break;
  case "crm":page=<CRM crm={workspace.crm}/>;break;
  case "analytics":page=<Analytics {...workspace}/>;break;
  case "catalog":page=<Catalog navigate={navigate}/>;break;
  case "calendar":page=<Calendar crm={workspace.crm} navigate={navigate}/>;break;
  case "prompts":page=<PromptStudio/>;break;
  case "privacy":page=<><Privacy navigate={navigate}/><IntegrationStatus/></>;break;
  case "guide":page=<Guide navigate={navigate}/>;break;
  default:page=<><Overview {...workspace} navigate={navigate}/><div className="wrap intro-replay"><button className="btn" onClick={()=>setShowIntro(true)}>Play studio intro</button></div></>;
 }
 return <MotionConfig reducedMotion="user"><div className="app">
  <AnimatePresence>{showIntro&&<IntroAnimation key="intro" onDone={()=>setShowIntro(false)}/>}</AnimatePresence>
  <header className="topbar"><div className="wrap topbar__in workspace-nav"><a className="brand" href="#home"><span className="brand__mark"><Cpu size={16}/></span>VoxNexus<span className="brand__ai">AI</span></a><nav className="nav" aria-label="Workspace navigation">{PAGES.map(([id,label])=><a key={id} href={"#"+id} className={view===id?"on":""} aria-current={view===id?"page":undefined}>{label}</a>)}</nav></div></header>
  <main id="main-content">{page}</main>
  <footer><div className="wrap footer__in"><span>VoxNexus AI · Fictional demonstration · Brajesh Kumar</span><span>EN · हिंदी · मराठी</span><a href="#privacy">Privacy &amp; integrations</a></div></footer>
 </div></MotionConfig>;
}
