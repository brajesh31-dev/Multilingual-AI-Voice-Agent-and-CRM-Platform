import {AGENTS,buildSystemPrompt} from "../../../server/src/data/agents.js";
import {Cpu,CalendarDays,Users,ChartNoAxesCombined,Layers,ShieldCheck,BookOpen,ArrowUpRight,AudioLines} from "lucide-react";

export const PAGES=Object.freeze([
 ["home","Overview"],["demos","Agent studio"],["crm","CRM"],["analytics","Analytics"],["catalog","Services"],["calendar","Calendar"],["prompts","Prompt studio"],["integrations","Integrations"],["docs","Guide"]
]);
const cards=[
 ["demos","Agent studio","Eight industry personas, three languages and a scripted voice laboratory.",AudioLines],
 ["crm","CRM workspace","Manage fictional leads, stages and simulated appointments.",Users],
 ["analytics","Scenario laboratory","Run deterministic conversations and inspect recorded outcomes.",ChartNoAxesCombined],
 ["catalog","Service catalog","Explore all 32 original sample services.",Layers],
 ["calendar","Appointment calendar","Review the shared simulated booking schedule.",CalendarDays],
 ["prompts","Prompt studio","Inspect reviewed agent prompts and industry safeguards.",Cpu],
 ["integrations","Integration status","Understand disabled provider connections and privacy boundaries.",ShieldCheck],
 ["docs","Workspace guide","Learn the demo workflows and architecture.",BookOpen]
];
export function Overview({crm,simulation,navigate}){
 const stats=crm.stats(),m=simulation.metrics();
 return <section className="workspace wrap">
  <div className="workspace-hero"><div><p className="eyebrow">VOXNEXUS / WORKSPACE 01</p><h1>Intelligent conversations.<br/><span>Connected workflows.</span></h1><p>Explore a multilingual voice-agent and CRM platform through an entirely fictional, self-contained demonstration.</p><div className="controls"><button className="btn btn--primary" onClick={()=>navigate("demos")}>Explore agent studio <ArrowUpRight size={16}/></button><button className="btn" onClick={()=>navigate("crm")}>Open CRM</button></div></div><aside className="workspace-signal"><Cpu size={32}/><p className="eyebrow">SYSTEM STATUS</p><h2>Offline by design</h2><p>No microphone, live calls, customer records or provider credentials.</p><div className="signal-grid"><strong>08<span>Agents</span></strong><strong>32<span>Services</span></strong><strong>03<span>Languages</span></strong></div></aside></div>
  <div className="kpis"><div className="kpi"><span>{stats.leads}</span><label>Sample leads</label></div><div className="kpi"><span>{stats.confirmed}</span><label>Active simulated bookings</label></div><div className="kpi"><span>{m.sessions}</span><label>Recorded scenarios</label></div></div>
  <h2>Explore the workspace</h2><div className="workspace-grid">{cards.map(([id,title,desc,Icon])=><button key={id} className="workspace-tile" onClick={()=>navigate(id)}><Icon size={24}/><h3>{title}</h3><p>{desc}</p><span>Open workspace <ArrowUpRight size={14}/></span></button>)}</div>
 </section>;
}
export function Catalog({navigate}){
 return <section className="workspace wrap"><h1>Service catalog</h1><p>32 fictional offerings across eight industries. Durations are demo configuration, not live offers or prices.</p><div className="workspace-grid">{AGENTS.map(a=><article className="workspace-tile" key={a.key}><p className="eyebrow">{a.industry}</p><h2>{a.brand}</h2>{a.services.map(s=><div className="catalog-service" key={s.key}><strong>{s.name}</strong><span>{s.durationMin} min</span><p>{s.desc}</p></div>)}</article>)}</div><button className="btn" onClick={()=>navigate("demos")}>Explore agents</button></section>;
}
export function CalendarView({crm,navigate}){
 const rows=crm.bookings().sort((a,b)=>a.startDateTime.localeCompare(b.startDateTime));
 const format=x=>new Intl.DateTimeFormat("en-IN",{timeZone:"Asia/Kolkata",dateStyle:"medium",timeStyle:"short"}).format(new Date(x));
 return <section className="workspace wrap"><h1>Appointment calendar</h1><p>Read-only projection of the shared fictional appointments in Asia/Kolkata. No external calendar synchronization.</p><button className="btn btn--primary" onClick={()=>navigate("crm")}>Manage fictional appointments</button><div className="workspace-grid" aria-label="Calendar records">{rows.map(b=><article className="workspace-tile" key={b.id}><p className="eyebrow">{b.status} · fictional</p><h2>{b.serviceName}</h2><p>{format(b.startDateTime)} – {format(b.endDateTime)} IST</p><p>{AGENTS.find(a=>a.key===b.agentKey)?.brand}</p><small>Revision {b.revision} · Local projection only</small></article>)}</div>{!rows.length&&<p>No fictional appointments yet. Create one in CRM or the scenario laboratory.</p>}</section>;
}
export function PromptStudio(){
 return <section className="workspace wrap"><h1>Prompt studio</h1><p>Read-only reviewed prompts for the eight fictional agents. These policies are not proof of actual LLM performance.</p>{AGENTS.map(a=><details className="workspace-tile prompt-detail" key={a.key}><summary>{a.agentName} · {a.industry}</summary><pre>{buildSystemPrompt(a)}</pre></details>)}</section>;
}
export function Integrations(){
 const systems=[["Vapi","Live voice SDK","Disabled"],["Deepgram","Speech recognition","Disabled"],["Groq","Model inference","Disabled"],["Azure / ElevenLabs","Provider speech","Disabled"],["Google Calendar","External appointments","Disabled"],["MongoDB","Production customer database","Disabled"],["Browser workspace","Fictional state in memory","Available"],["Local speech","Optional voice reported local by device","Optional"]];
 return <section className="workspace wrap"><h1>Integrations &amp; privacy</h1><p>Provider references are retained for development only. No external integration is activated in the public-demo design.</p><div className="workspace-grid">{systems.map(([name,desc,status])=><article className="workspace-tile" key={name}><ShieldCheck size={22}/><h2>{name}</h2><p>{desc}</p><strong>{status}</strong></article>)}</div><p>Local playback depends on browser voice availability. No microphone permission is requested. Reload clears fictional workspace state.</p></section>;
}
export function Guide({navigate}){
 return <section className="workspace wrap"><h1>Workspace guide</h1><p>VoxNexus AI · Maintainer Brajesh Kumar · MIT-licensed project source (dependencies retain their own terms).</p><div className="workspace-grid">{[["Agent studio","Select an agent, choose English, Hindi or Marathi, start the simulation and explore scripted replies.","demos"],["CRM","Add a sample lead, qualify it, choose a fictional time, and explicitly confirm. Manage rescheduling and cancellation in Appointments.","crm"],["Analytics","Choose a scenario, inspect the preview, confirm and inspect the resulting metrics. A decline creates no lead.","analytics"],["Calendar","Review the simulated schedule; manage changes from CRM.","calendar"],["Privacy","The browser demonstration keeps sample records in memory. It does not collect real contact information or activate provider services.","integrations"]].map(([title,desc,id])=><article className="workspace-tile" key={id}><h2>{title}</h2><p>{desc}</p><button className="btn" onClick={()=>navigate(id)}>Open {title}</button></article>)}</div><h2>Architecture</h2><p>React and Vite present the shared deterministic CRM, appointment and scenario modules. A separate local Express fixture API and disposable MongoDB test suite verify backend contracts; neither is required by the static workspace.</p></section>;
}
