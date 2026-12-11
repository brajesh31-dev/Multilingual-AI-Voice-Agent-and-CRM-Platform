import {AGENTS,buildSystemPrompt} from "../../../server/src/data/agents.js";
import {Cpu,CalendarDays,Users,ChartNoAxesCombined,Layers,ShieldCheck,BookOpen,ArrowUpRight,AudioLines} from "lucide-react";

export const PAGES=Object.freeze([
 ["home","Overview"],["demos","Agent studio"],["crm","CRM"],["analytics","Analytics"],["catalog","Services"],["calendar","Calendar"],["prompts","Prompt studio"],["privacy","Privacy"],["guide","Guide"]
]);
const cards=[
 ["demos","Agent studio","Eight industry personas, three languages and a scripted text laboratory.",AudioLines],
 ["crm","CRM workspace","Manage fictional leads, stages and simulated appointments.",Users],
 ["analytics","Scenario laboratory","Run deterministic conversations and inspect recorded outcomes.",ChartNoAxesCombined],
 ["catalog","Service catalog","Explore all 32 original sample services.",Layers],
 ["calendar","Appointment calendar","Review the shared simulated booking schedule.",CalendarDays],
 ["prompts","Prompt studio","Inspect reviewed agent prompts and industry safeguards.",Cpu],
 ["privacy","Integration status","Understand disabled provider connections and privacy boundaries.",ShieldCheck],
 ["guide","Workspace guide","Learn the demo workflows and architecture.",BookOpen]
];
export function Overview({crm,simulation,navigate}){
 const stats=crm.stats(),m=simulation.metrics();
 return <section className="workspace wrap">
  <div className="workspace-hero"><div><p className="eyebrow">VOXNEXUS / WORKSPACE 01</p><h1>Intelligent conversations.<br/><span>Connected workflows.</span></h1><p>Explore a multilingual voice-agent and CRM platform through an entirely fictional, self-contained demonstration.</p><div className="controls"><button className="btn btn--primary" onClick={()=>navigate("demos")}>Explore agent studio <ArrowUpRight size={16}/></button><button className="btn" onClick={()=>navigate("crm")}>Open CRM</button></div></div><aside className="workspace-signal"><Cpu size={32}/><p className="eyebrow">SYSTEM STATUS</p><h2>Offline by design</h2><p>No microphone, live calls, customer records or provider credentials.</p><div className="signal-grid"><strong>08<span>Agents</span></strong><strong>32<span>Services</span></strong><strong>03<span>Languages</span></strong></div></aside></div>
  <div className="kpis"><div className="kpi"><span>{stats.leads}</span><span className="kpi-label">Sample leads</span></div><div className="kpi"><span>{stats.confirmed}</span><span className="kpi-label">Active simulated bookings</span></div><div className="kpi"><span>{m.sessions}</span><span className="kpi-label">Recorded scenarios</span></div></div>
  <h2>Explore the workspace</h2><div className="workspace-grid">{cards.map(([id,title,desc,Icon])=><button key={id} className="workspace-tile" onClick={()=>navigate(id)}><Icon size={24}/><strong className="tile-title">{title}</strong><p>{desc}</p><span>Open workspace <ArrowUpRight size={14}/></span></button>)}</div>
 </section>;
}
export function PromptStudio(){
 return <section className="workspace wrap"><h1>Prompt studio</h1><p>Read-only reviewed prompts for the eight fictional agents. These policies are not proof of actual LLM performance.</p>{AGENTS.map(a=><details className="workspace-tile prompt-detail" key={a.key}><summary>{a.agentName} · {a.industry}</summary><pre>{buildSystemPrompt(a)}</pre></details>)}</section>;
}
export function IntegrationStatus(){
 const systems=[["Vapi","Live voice SDK","Disabled"],["Deepgram","Speech recognition","Disabled"],["Groq","Model inference","Disabled"],["Azure / ElevenLabs","Provider speech","Disabled"],["Google Calendar","External appointments","Disabled"],["MongoDB","Production customer database","Disabled"],["Browser workspace","Fictional state in memory","Available"],["Local speech","Inactive development adapter","Disabled"]];
 return <section className="workspace wrap"><h2>Integration status</h2><p>Provider references are retained for development only. No external integration is activated in the public-demo design.</p><div className="workspace-grid">{systems.map(([name,desc,status])=><article className="workspace-tile" key={name}><ShieldCheck size={22}/><h3>{name}</h3><p>{desc}</p><strong>{status}</strong></article>)}</div><p>Public conversations are text-only; no speech synthesis, speech recognition or microphone permission is enabled. Reload clears fictional workspace state.</p></section>;
}
