import {useEffect,useRef,useState} from "react";
import {STAGES} from "../../../src/crm.js";
import {AGENTS} from "../../../server/src/data/agents.js";
const label={new:"New",qualified:"Qualified",callback:"Callback",booked:"Booked",not_fit:"Not a fit"};
const next={new:["qualified","callback","not_fit"],qualified:["callback","not_fit"],callback:["qualified","not_fit"],not_fit:["new"],booked:[]};
const dateText=x=>new Intl.DateTimeFormat("en-IN",{timeZone:"Asia/Kolkata",dateStyle:"medium",timeStyle:"short"}).format(new Date(x))+" IST";
export default function CRM({crm}){
  const [version,refresh]=useState(0),[tab,setTab]=useState("pipeline"),[filter,setFilter]=useState(""),[query,setQuery]=useState(""),[sort,setSort]=useState("newest");
  const [agentKey,setAgent]=useState(AGENTS[0].key),[serviceKey,setService]=useState(AGENTS[0].services[0].key);
  const [selection,setSelection]=useState(null),[slot,setSlot]=useState(""),[notice,setNotice]=useState("");
  const statusRef=useRef(null),slotRef=useRef(null),scheduleTrigger=useRef(null),focusStatus=useRef(false);
  useEffect(()=>{if(selection)slotRef.current?.focus();},[selection]);
  useEffect(()=>{if(focusStatus.current){focusStatus.current=false;statusRef.current?.focus();}},[version]);
  const catalog=crm.catalog(),stats=crm.stats(),bookings=crm.bookings();
  const leads=crm.list().filter(l=>(!filter||l.agentKey===filter)&&[l.name,l.interest,l.id,l.agentKey].join(" ").toLowerCase().includes(query.toLowerCase()));
  if(sort==="newest")leads.reverse();else leads.sort((a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true}));
  function run(fn,message){try{fn();refresh(v=>v+1);setNotice(message);}catch(e){setNotice("Not changed: "+e.message.replaceAll("_"," "));}}
  function choose(lead,booking=null){
    scheduleTrigger.current=document.activeElement;
    try{
      const from=new Date(Math.ceil((Date.now()+3600000)/60000)*60000).toISOString();
      const to=new Date(Date.parse(from)+3*86400000).toISOString();
      const slots=crm.availability({agentKey:lead.agentKey,serviceKey:lead.serviceKey,from,to});
      setSelection({lead,booking,slots});setSlot("");setNotice(slots.length?"Select a fictional slot.":"No slots available in the sample window.");
    }catch(e){setNotice("Availability unavailable.");}
  }
  function confirmSlot(){
    const selected=selection?.slots.find(s=>s.startDateTime===slot);
    if(!selected)return;
    run(()=>{
      if(selection.booking)crm.reschedule({...selected,requestKey:selection.booking.requestKey,revision:selection.booking.revision,explicitConfirmation:true});
      else crm.book({...selected,leadId:selection.lead.id,requestKey:"fixture-ui-"+crypto.randomUUID(),explicitConfirmation:true});
      focusStatus.current=true;setSelection(null);setSlot("");
    },"Fictional appointment saved.");
  }
  function exportDemo(){
    const url=URL.createObjectURL(new Blob([JSON.stringify(crm.export(),null,2)],{type:"application/json"}));
    const a=document.createElement("a");a.href=url;a.download="voxnexus-fictional-crm.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
    setNotice("Fictional JSON export prepared.");
  }
  return <section className="crm wrap" data-revision={version}>
    <h1>CRM &amp; sales pipeline</h1><p className="sub">Fictional browser-only workspace. No customer records, provider calls, credentials or real bookings. Changes stay in this browser tab until reload.</p>
    <div className="kpis"><div className="kpi"><span data-testid="lead-count">{stats.leads}</span><span className="kpi-label">Sample leads</span></div><div className="kpi"><span data-testid="booking-count">{stats.confirmed}</span><span className="kpi-label">Simulated bookings</span></div><div className="kpi"><span>{stats.conversion}%</span><span className="kpi-label">Sample conversion</span></div></div>
    <div className="crm-tools">
      <label>New lead agent<select aria-label="New lead agent" value={agentKey} onChange={e=>{setAgent(e.target.value);setService(catalog.find(a=>a.key===e.target.value).services[0].key);}}>{catalog.map(a=><option key={a.key} value={a.key}>{a.brand}</option>)}</select></label>
      <label>Service<select aria-label="Service" value={serviceKey} onChange={e=>setService(e.target.value)}>{catalog.find(a=>a.key===agentKey).services.map(s=><option key={s.key} value={s.key}>{s.name}</option>)}</select></label>
      <button className="btn btn--primary" onClick={()=>run(()=>crm.create({agentKey,serviceKey}),"Fictional lead added.")}>Add sample lead</button>
      <button className="btn" onClick={exportDemo}>Export fictional JSON</button>
    </div>
    <div className="crm-tools">
      <label>Search leads<input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search sample records"/></label>
      <label>Filter by agent<select value={filter} onChange={e=>setFilter(e.target.value)}><option value="">All agents</option>{catalog.map(a=><option key={a.key} value={a.key}>{a.brand}</option>)}</select></label>
      <label>Sort leads<select value={sort} onChange={e=>setSort(e.target.value)}><option value="newest">Newest first</option><option value="name">Name</option></select></label>
    </div>
    <p ref={statusRef} tabIndex={-1} role="status">{notice}</p>
    <div className="tabs"><button aria-pressed={tab==="pipeline"} className={tab==="pipeline"?"on":""} onClick={()=>setTab("pipeline")}>Pipeline</button><button aria-pressed={tab==="appointments"} className={tab==="appointments"?"on":""} onClick={()=>setTab("appointments")}>Appointments</button></div>
    {tab==="pipeline"?<div className="pipeline">{STAGES.map(stage=><section key={stage} className="pipeline-stage" aria-label={label[stage]}><h2>{label[stage]} ({leads.filter(l=>l.status===stage).length})</h2>{leads.filter(l=>l.status===stage).map(l=><article key={l.id} className="pipeline-lead" data-testid={l.id}>
      <strong>{l.name}</strong><p>{catalog.find(a=>a.key===l.agentKey)?.brand} · {l.interest}</p>
      {next[stage].length>0&&<label>Move to<select aria-label={"Move "+l.name} value="" onChange={e=>run(()=>{crm.update(l.id,{status:e.target.value,revision:l.revision});focusStatus.current=true;},"Lead stage updated.")}><option value="" disabled>Choose stage</option>{next[stage].map(s=><option key={s} value={s}>{label[s]}</option>)}</select></label>}
      {stage==="qualified"&&<button className="btn" onClick={()=>choose(l)}>Schedule simulation</button>}
      <details><summary>Activity ({l.history.length})</summary><ul>{l.history.map(h=><li key={h.revision}>{h.action}</li>)}</ul></details>
    </article>)}{!leads.some(l=>l.status===stage)&&<p className="muted">No matching leads</p>}</section>)}</div>:<div className="crm-appointments">{bookings.filter(b=>!filter||b.agentKey===filter).map(b=><article className="pipeline-lead" key={b.id}><h2>{b.serviceName}</h2><p>{dateText(b.startDateTime)} · {b.status} (fictional)</p><p>Calendar projection only · No external sync</p>{b.status==="confirmed"&&<div className="controls"><button className="btn" onClick={()=>choose(crm.list().find(l=>l.id===b.leadId),b)}>Reschedule simulation</button><button className="btn btn--danger" onClick={()=>{if(window.confirm("Cancel this fictional appointment?"))run(()=>{crm.cancel({...b,explicitConfirmation:true});focusStatus.current=true;},"Fictional appointment cancelled.");}}>Cancel simulation</button></div>}<details><summary>Appointment activity</summary><ul>{b.history.map(h=><li key={h.revision}>{h.action} · {dateText(h.startDateTime)}</li>)}</ul></details></article>)}{!bookings.filter(b=>!filter||b.agentKey===filter).length&&<p>No fictional appointments yet.</p>}</div>}
    {selection&&<section className="pipeline-lead" aria-label="Choose sample slot"><h2>{selection.booking?"Reschedule":"Schedule"} fictional appointment</h2><p>{selection.lead.name} · {selection.lead.interest}</p><label>Sample slot<select ref={slotRef} value={slot} onChange={e=>setSlot(e.target.value)}><option value="">Choose a time</option>{selection.slots.map(s=><option key={s.startDateTime} value={s.startDateTime}>{dateText(s.startDateTime)}</option>)}</select></label><div className="controls"><button className="btn btn--primary" disabled={!slot} onClick={confirmSlot}>Confirm simulation</button><button className="btn" onClick={()=>{setSelection(null);requestAnimationFrame(()=>scheduleTrigger.current?.focus());}}>Dismiss</button></div></section>}
  </section>;
}
