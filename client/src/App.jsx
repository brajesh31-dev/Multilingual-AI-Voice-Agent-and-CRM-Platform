import {useEffect,useState} from "react";
import {Cpu} from "lucide-react";
import AgentGallery from "./components/AgentGallery.jsx";
import CRM from "./components/CRM.jsx";
import Analytics from "./components/Analytics.jsx";
import {Catalog,Calendar,Guide,Privacy} from "./components/WorkspacePages.jsx";
import {createCRM} from "../../src/crm.js";
import {createSimulation} from "../../src/simulation.js";
import {AGENTS} from "../../server/src/data/agents.js";
import {createFixtureAppointments} from "../../server/src/services/fixtureAppointments.js";

const views=[["demos","Demos"],["catalog","Catalog"],["crm","CRM"],["calendar","Calendar"],["analytics","Analytics"],["guide","Guide"],["privacy","Privacy"]];
const readView=()=>{const key=window.location.hash.slice(1);return views.some(([v])=>v===key)?key:"demos";};
export default function App(){
 const [workspace]=useState(()=>{const crm=createCRM({agents:AGENTS,appointments:createFixtureAppointments()});return {crm,simulation:createSimulation({crm,agents:AGENTS})};});
 const [view,setView]=useState(readView);
 useEffect(()=>{const change=()=>{setView(readView());window.scrollTo(0,0);};window.addEventListener("hashchange",change);return()=>window.removeEventListener("hashchange",change);},[]);
 function navigate(key){if(!views.some(([v])=>v===key))return;window.location.hash=key;setView(key);window.scrollTo(0,0);}
 return <div className="app">
 <header className="topbar"><div className="wrap topbar__in"><div className="brand"><span className="brand__mark"><Cpu size={16}/></span>VoxNexus<span className="brand__ai">AI</span></div><nav className="nav" aria-label="Main navigation">{views.map(([key,label])=><button key={key} className={view===key?"on":""} aria-current={view===key?"page":undefined} onClick={()=>navigate(key)}>{label}</button>)}</nav></div></header>
 <div className="demo-strip">STATIC WORKSPACE · FICTIONAL DATA · NO LIVE INTEGRATIONS</div>
 <main id="main-content">{view==="demos"?<AgentGallery/>:view==="catalog"?<Catalog navigate={navigate}/>:view==="crm"?<CRM crm={workspace.crm}/>:view==="calendar"?<Calendar crm={workspace.crm} navigate={navigate}/>:view==="analytics"?<Analytics {...workspace}/>:view==="guide"?<Guide navigate={navigate}/>:<Privacy navigate={navigate}/>}</main>
 <footer><div className="wrap footer__in"><span>VoxNexus AI · Maintainer: Brajesh Kumar</span><span>EN · हिंदी · मराठी · Fictional demo</span></div></footer>
 </div>;
}
