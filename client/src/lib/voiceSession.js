import {LANG_NAME} from "./voiceConfig.js";

export const MAX_TURNS=24;
export const COPY=Object.freeze({
  en:Object.freeze({question:"I would like to explore the sample services.",reply:"We can explore fictional service options. No real appointment is created.",switched:"Language changed. This remains a fictional demonstration."}),
  hi:Object.freeze({question:"मैं उदाहरण सेवाओं के बारे में जानना चाहता हूँ।",reply:"हम उदाहरण सेवाओं के विकल्प देख सकते हैं। कोई वास्तविक अपॉइंटमेंट नहीं बनाया जाता।",switched:"भाषा बदल दी गई है। यह केवल एक काल्पनिक डेमो है।"}),
  mr:Object.freeze({question:"मला नमुना सेवांबद्दल जाणून घ्यायचे आहे.",reply:"आपण नमुना सेवांचे पर्याय पाहू शकतो. कोणतीही प्रत्यक्ष अपॉइंटमेंट तयार होत नाही.",switched:"भाषा बदलली आहे. हा फक्त काल्पनिक डेमो आहे."})
});
const validLang=l=>typeof l==="string"&&Object.hasOwn(LANG_NAME,l);
const entry=(role,text,lang)=>Object.freeze({role,text,lang});
const state=(s)=>Object.freeze({...s,transcript:Object.freeze(s.transcript)});
function append(s,entries){return state({...s,transcript:[...s.transcript,...entries].slice(-MAX_TURNS)});}
export function newSession(agent,lang="en"){
  if(!validLang(lang)||agent?.fictional!==true||agent?.assistantId!==null||
     !agent.greetings||Object.keys(COPY).some(l=>typeof agent.greetings[l]!=="string"||!agent.greetings[l].trim()||agent.greetings[l].length>1500))
    throw new Error("Invalid fictional agent configuration");
  return state({status:"idle",lang,muted:false,transcript:[],greetings:Object.freeze({...agent.greetings})});
}
/** Pure, synchronous fixture state machine. No microphone, storage, network or real booking. */
export function transition(s,action){
  switch(action.type){
    case "start":
      if(s.status==="active")return s;
      return state({...s,status:"active",muted:false,transcript:[entry("assistant",s.greetings[s.lang],s.lang)]});
    case "language":
      if(!validLang(action.lang))throw new Error("Unsupported language");
      if(action.lang===s.lang)return s;
      return s.status==="active"?append({...s,lang:action.lang},[entry("assistant",COPY[action.lang].switched,action.lang)]):state({...s,lang:action.lang});
    case "sample":
      if(s.status!=="active")return s;
      return append(s,[entry("user",COPY[s.lang].question,s.lang),entry("assistant",COPY[s.lang].reply,s.lang)]);
    case "mute":
      return s.status==="active"?state({...s,muted:!s.muted}):s;
    case "clear":
      return state({...s,transcript:[]});
    case "end":
      return s.status==="active"?state({...s,status:"ended",muted:false}):s;
    default:throw new Error("Unknown session action");
  }
}
