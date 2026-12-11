/** Shared fictional CRM state; appointment adapter is the single source of booking truth. */
export const STAGES=Object.freeze(["new","qualified","callback","booked","not_fit"]);
const transitions={new:["qualified","callback","not_fit"],qualified:["callback","not_fit"],callback:["qualified","not_fit"],not_fit:["new"]};
export function createCRM({appointments,agents}){
  const leads=new Map(),links=new Map();let seq=0;
  const agentFor=k=>agents.find(a=>a.key===k);
  const serviceFor=(a,s)=>agentFor(a)?.services.find(x=>x.key===s);
  const bookingKey=b=>b.agentKey+":"+b.requestKey;
  const rows=()=>appointments.list();
  const activeFor=id=>rows().filter(b=>links.get(bookingKey(b))===id&&b.status==="confirmed");
  const display=l=>({...l,status:activeFor(l.id).length?"booked":l.baseStatus,history:l.history.map(x=>({...x})),fictional:true});
  function add(agentKey,serviceKey,id){
    if(leads.size>=250)throw Error("fixture_capacity");
    const service=serviceFor(agentKey,serviceKey);if(!service)throw Error("unknown_service");
    const row={id:id||"lead-fixture-added-"+(++seq),agentKey,serviceKey,name:"Fictional prospect "+(leads.size+1),interest:service.name,baseStatus:"new",revision:0,history:[]};
    leads.set(row.id,row);return row;
  }
  for(const [i,a] of agents.entries())add(a.key,a.services[0].key,"lead-fixture-"+String(i+1).padStart(2,"0"));
  function requireLead(id){const l=leads.get(id);if(!l)throw Error("not_found");return l;}
  function log(l,action){l.revision++;l.history=[...l.history,{revision:l.revision,action}].slice(-20);}
  function bookingView(b){return {...b,id:bookingKey(b),leadId:links.get(bookingKey(b)),serviceName:serviceFor(b.agentKey,b.serviceKey)?.name||b.serviceKey,calendar:{...b.calendar,id:"fixture-calendar-"+bookingKey(b)}};}
  function list(){return [...leads.values()].map(display);}
  function bookings(){return rows().map(bookingView);}
  return Object.freeze({
    list,bookings,
    catalog:()=>agents.map(a=>({key:a.key,brand:a.brand,services:a.services.map(s=>({key:s.key,name:s.name,durationMin:s.durationMin}))})),
    create:({agentKey,serviceKey})=>display(add(agentKey,serviceKey)),
    update(id,{status,revision}){
      const l=requireLead(id);
      if(revision!==l.revision)throw Error("stale_revision");
      if(activeFor(id).length||!transitions[l.baseStatus]?.includes(status))throw Error("invalid_transition");
      l.baseStatus=status;log(l,"stage:"+status);return display(l);
    },
    availability:appointments.availability,
    book(input){
      const id=bookingKey(input),linked=links.get(id);
      let l=linked?requireLead(linked):input.leadId?requireLead(input.leadId):null;
      if(linked&&input.leadId&&linked!==input.leadId)throw Error("idempotency_conflict");
      if(l&&(l.agentKey!==input.agentKey||l.serviceKey!==input.serviceKey))throw Error("invalid_lead_service");
      if(!linked&&l&&(l.baseStatus!=="qualified"||activeFor(l.id).length))throw Error("invalid_transition");
      if(!l&&leads.size>=250)throw Error("fixture_capacity");
      const b=appointments.book(input);
      if(!linked){if(!l){l=add(input.agentKey,input.serviceKey);l.baseStatus="qualified";}
        links.set(id,l.id);log(l,"appointment:confirmed");}
      return bookingView(b);
    },
    reschedule(input){const b=appointments.reschedule(input);log(requireLead(links.get(bookingKey(b))),"appointment:rescheduled");return bookingView(b);},
    cancel(input){const b=appointments.cancel(input);log(requireLead(links.get(bookingKey(b))),"appointment:cancelled");return bookingView(b);},
    stats(){
      const ls=list(),bs=bookings();
      const summarize=(l,b)=>({leads:l.length,confirmed:b.filter(x=>x.status==="confirmed").length,booked:l.filter(x=>x.status==="booked").length,conversion:l.length?Math.round(l.filter(x=>x.status==="booked").length/l.length*100):0});
      return {...summarize(ls,bs),perAgent:agents.map(a=>({key:a.key,brand:a.brand,...summarize(ls.filter(l=>l.agentKey===a.key),bs.filter(b=>b.agentKey===a.key))}))};
    },
    export(){return {fictional:true,leads:list(),appointments:bookings()};}
  });
}
