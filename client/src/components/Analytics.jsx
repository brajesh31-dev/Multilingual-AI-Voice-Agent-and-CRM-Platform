import {useState} from "react";
import {LANGS,SCENARIOS,OUTCOMES} from "../../../src/simulation.js";
const labels={en:"English",hi:"Hindi",mr:"Marathi",inquiry:"Service inquiry",callback:"Callback preference",decline:"Decline",appointment:"Sample appointment",qualified:"Qualified",declined:"Declined",booked:"Booked"};
const format=v=>new Intl.DateTimeFormat("en-IN",{timeZone:"Asia/Kolkata",dateStyle:"medium",timeStyle:"short"}).format(new Date(v))+" IST";
function Bars({title,rows,total}){
 return <section className="pipeline-lead"><h2>{title}</h2>{rows.map(([key,value])=><div key={key} className="analytic-bar"><div><span>{labels[key]||key}</span><strong>{value}</strong></div><progress aria-label={labels[key]||key} value={value} max={Math.max(1,total)}/></div>)}</section>;
}
export default function Analytics({crm,simulation}){
 const catalog=crm.catalog();
 const [agent,setAgent]=useState(catalog[0].key),[service,setService]=useState(catalog[0].services[0].key),[lang,setLang]=useState("en"),[scenario,setScenario]=useState("inquiry");
 const [filter,setFilter]=useState(""),[languageFilter,setLanguageFilter]=useState(""),[slots,setSlots]=useState([]),[slot,setSlot]=useState(""),[notice,setNotice]=useState(""),[version,refresh]=useState(0);
 const input={agentKey:agent,serviceKey:service,language:lang,scenario};
 const preview=simulation.preview(input),metrics=simulation.metrics({agentKey:filter,language:languageFilter}),history=simulation.list().filter(r=>(!filter||r.agentKey===filter)&&(!languageFilter||r.language===languageFilter)).reverse(),stats=crm.stats();
 const clearSlots=()=>{setSlots([]);setSlot("");setNotice("");};
 function availability(){
  try{const from=new Date(Math.ceil((Date.now()+3600000)/60000)*60000).toISOString();const to=new Date(Date.parse(from)+3*86400000).toISOString();const found=crm.availability({agentKey:agent,serviceKey:service,from,to});setSlots(found);setSlot("");setNotice(found.length?"Choose a fictional time.":"No sample times available.");}catch{setNotice("Availability unavailable.");}
 }
 function run(){
  try{const selected=slots.find(s=>s.startDateTime===slot);simulation.run({...input,slot:selected,explicitConfirmation:true});refresh(v=>v+1);clearSlots();setNotice("Fictional scenario recorded.");}catch(e){setNotice("Scenario not recorded: "+e.message.replaceAll("_"," "));}
 }
 return <section className="crm wrap" data-revision={version}>
  <h1>Analytics &amp; conversation simulation</h1><p className="sub">Scripted outcomes only. No live calls, free-text transcripts, customer records, tracking, or real appointments. Session data stays in this page until reload.</p>
  <section className="pipeline-lead"><h2>Scenario laboratory</h2>
   <div className="crm-tools"><label>Scenario agent<select value={agent} onChange={e=>{setAgent(e.target.value);setService(catalog.find(a=>a.key===e.target.value).services[0].key);clearSlots();}}>{catalog.map(a=><option key={a.key} value={a.key}>{a.brand}</option>)}</select></label>
   <label>Scenario service<select value={service} onChange={e=>{setService(e.target.value);clearSlots();}}>{catalog.find(a=>a.key===agent).services.map(s=><option key={s.key} value={s.key}>{s.name}</option>)}</select></label>
   <label>Scenario language<select value={lang} onChange={e=>{setLang(e.target.value);clearSlots();}}>{LANGS.map(l=><option key={l} value={l}>{labels[l]}</option>)}</select></label>
   <label>Scenario type<select value={scenario} onChange={e=>{setScenario(e.target.value);clearSlots();}}>{SCENARIOS.map(s=><option key={s} value={s}>{labels[s]}</option>)}</select></label></div>
   <div role="log" aria-label="Scenario preview" lang={lang}>{preview.transcript.map((r,i)=><p key={i}><b>{r.role==="assistant"?"AI assistant":"Sample visitor"}:</b> {r.text}</p>)}</div>
   {scenario==="appointment"&&<div className="crm-tools"><button className="btn" onClick={availability}>Find fictional slots</button><label>Scenario slot<select value={slot} onChange={e=>setSlot(e.target.value)}><option value="">Choose time</option>{slots.map(s=><option key={s.startDateTime} value={s.startDateTime}>{format(s.startDateTime)}</option>)}</select></label></div>}
   <button className="btn btn--primary" disabled={scenario==="appointment"&&!slot} onClick={run}>Confirm and run scenario</button><p role="status">{notice}</p>
  </section>
  <div className="crm-tools"><label>Analytics agent<select value={filter} onChange={e=>setFilter(e.target.value)}><option value="">All agents</option>{catalog.map(a=><option key={a.key} value={a.key}>{a.brand}</option>)}</select></label><label>Analytics language<select value={languageFilter} onChange={e=>setLanguageFilter(e.target.value)}><option value="">All languages</option>{LANGS.map(l=><option key={l} value={l}>{labels[l]}</option>)}</select></label></div>
  <div className="kpis"><div className="kpi"><span data-testid="scenario-count">{metrics.sessions}</span><span className="kpi-label">Recorded scenarios</span></div><div className="kpi"><span data-testid="scenario-booked-rate">{metrics.bookedRate}%</span><span className="kpi-label">Scenario booking rate (historical)</span></div><div className="kpi"><span data-testid="analytics-active-bookings">{stats.confirmed}</span><span className="kpi-label">Current CRM bookings (all agents)</span></div></div>
  <div className="crm-appointments"><Bars title="Scenario outcomes" rows={OUTCOMES.map(k=>[k,metrics.outcomes[k]])} total={metrics.sessions}/><Bars title="Language distribution" rows={LANGS.map(k=>[k,metrics.languages[k]])} total={metrics.sessions}/><Bars title="Scenarios by agent" rows={metrics.perAgent.map(a=>[a.brand,a.sessions])} total={metrics.sessions}/></div>
  <h2>Fictional conversation history</h2>{history.length===0?<p>No matching scenarios recorded.</p>:history.map(r=><article key={r.id} className="pipeline-lead"><h3>{labels[r.scenario]} · {labels[r.language]} · {labels[r.outcome]}</h3><p>{catalog.find(a=>a.key===r.agentKey)?.brand} · {format(r.at)} · {r.id}</p><details><summary>Scripted transcript</summary><div lang={r.language}>{r.transcript.map((m,i)=><p key={i}>{m.role}: {m.text}</p>)}</div></details></article>)}
 </section>;
}
