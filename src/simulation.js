/** Deterministic fictional scenarios. No free-text ingestion or network effects. */
export const OUTCOMES=Object.freeze(["qualified","callback","declined","booked"]);
export const LANGS=Object.freeze(["en","hi","mr"]);
export const SCENARIOS=Object.freeze(["inquiry","callback","decline","appointment"]);
const scripts={
en:{inquiry:["I am exploring sample services.","We can review the fictional catalog. No personal details are needed."],callback:["I prefer to continue another time.","Understood. This records only a fictional callback preference; no message will be sent."],decline:["I do not want to continue.","Understood. The demonstration stops here."],appointment:["I want to try a sample appointment.","Choose a fictional slot and explicitly confirm. No real appointment will be made."]},
hi:{inquiry:["मैं नमूना सेवाएँ देखना चाहता हूँ।","हम काल्पनिक सेवाएँ देख सकते हैं। निजी जानकारी की आवश्यकता नहीं है।"],callback:["मैं बाद में जारी रखना चाहता हूँ।","ठीक है। यह केवल काल्पनिक कॉलबैक है; कोई संदेश नहीं भेजा जाएगा।"],decline:["मैं आगे नहीं बढ़ना चाहता हूँ।","ठीक है। डेमो यहीं समाप्त होता है।"],appointment:["मैं एक नमूना अपॉइंटमेंट आज़माना चाहता हूँ।","काल्पनिक समय चुनें और पुष्टि करें। कोई वास्तविक अपॉइंटमेंट नहीं बनेगा।"]},
mr:{inquiry:["मला नमुना सेवा पाहायच्या आहेत.","आपण काल्पनिक सेवा पाहू शकतो. वैयक्तिक माहितीची गरज नाही."],callback:["मला नंतर पुढे जायचे आहे.","ठीक आहे. ही फक्त काल्पनिक कॉलबॅक नोंद आहे; संदेश पाठवला जाणार नाही."],decline:["मला पुढे जायचे नाही.","ठीक आहे. प्रात्यक्षिक येथे संपते."],appointment:["मला नमुना अपॉइंटमेंट करून पाहायची आहे.","काल्पनिक वेळ निवडा आणि पुष्टी करा. प्रत्यक्ष अपॉइंटमेंट होणार नाही."]}
};
export function createSimulation({crm,agents,clock=Date.now}){
 const history=[];let seq=0;
 function preview(input){
  const {agentKey,serviceKey,language,scenario}=input||{};
  const agent=agents.find(a=>a.key===agentKey);
  if(!agent?.services.some(s=>s.key===serviceKey)||!LANGS.includes(language)||!SCENARIOS.includes(scenario))throw Error("invalid_scenario");
  const [question,reply]=scripts[language][scenario];
  return {agentKey,serviceKey,language,scenario,fictional:true,transcript:[{role:"assistant",text:{en:"I am an AI assistant in a fictional demonstration.",hi:"मैं एक काल्पनिक डेमो का AI सहायक हूँ।",mr:"मी काल्पनिक प्रात्यक्षिकातील AI सहाय्यक आहे."}[language]},{role:"visitor",text:question},{role:"assistant",text:reply}]};
 }
 function run(input){
  const p=preview(input);
  if(history.length>=100)throw Error("simulation_capacity");
  if(input.explicitConfirmation!==true)throw Error("confirmation_required");
  const now=clock();if(!Number.isFinite(now))throw Error("invalid_clock");
  let leadId=null,bookingId=null,outcome;
  if(p.scenario==="appointment"){
   if(!input.slot||input.slot.agentKey!==p.agentKey||input.slot.serviceKey!==p.serviceKey)throw Error("invalid_slot");
   const b=crm.book({agentKey:p.agentKey,serviceKey:p.serviceKey,language:p.language,requestKey:"fixture-scenario-"+String(seq+1).padStart(8,"0"),startDateTime:input.slot.startDateTime,endDateTime:input.slot.endDateTime,explicitConfirmation:true});
   leadId=b.leadId;bookingId=b.id;outcome="booked";
  }else if(p.scenario==="decline"){outcome="declined";}
  else{
   const l=crm.create({agentKey:p.agentKey,serviceKey:p.serviceKey});leadId=l.id;
   outcome=p.scenario==="callback"?"callback":"qualified";
   crm.update(l.id,{status:outcome,revision:l.revision});
  }
  const row={...p,id:"scenario-"+(++seq),at:new Date(now).toISOString(),outcome,leadId,bookingId};
  history.push(row);return structuredClone(row);
 }
 function list(){return structuredClone(history);}
 function metrics({agentKey="",language=""}={}){
  const rows=history.filter(r=>(!agentKey||r.agentKey===agentKey)&&(!language||r.language===language));
  const count=(keys,field)=>Object.fromEntries(keys.map(k=>[k,rows.filter(r=>r[field]===k).length]));
  const outcomes=count(OUTCOMES,"outcome"),languages=count(LANGS,"language");
  return {fictional:true,sessions:rows.length,outcomes,languages,bookedRate:rows.length?Math.round(outcomes.booked/rows.length*100):0,perAgent:agents.map(a=>({key:a.key,brand:a.brand,sessions:rows.filter(r=>r.agentKey===a.key).length}))};
 }
 return Object.freeze({preview,run,list,metrics});
}
