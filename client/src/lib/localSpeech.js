import {LANG_LOCALE} from "./voiceConfig.js";
/** Optional device-local TTS. No remote voice fallback and no microphone access. */
export function createLocalSpeech({synth,Utterance,onStatus=()=>{}}={}){
  let generation=0,disposed=false,owned=null;
  function stop(){
    generation++;
    if(owned){owned.onend=null;owned.onerror=null;owned=null;try{synth.cancel();}catch{}}
  }
  function speak(text,lang){
    if(disposed)return false;
    stop();
    if(!synth||typeof Utterance!=="function"||typeof text!=="string"||!text.trim()||text.length>1500||
       !Object.hasOwn(LANG_LOCALE,lang)){onStatus("unavailable");return false;}
    try{
      const voice=synth.getVoices().find(v=>v.localService===true&&typeof v.lang==="string"&&v.lang.toLowerCase().split("-")[0]===lang);
      if(!voice){onStatus("unavailable");return false;}
      const utterance=new Utterance(text),id=generation;
      utterance.voice=voice;utterance.lang=voice.lang;
      utterance.onend=()=>{if(!disposed&&id===generation){owned=null;onStatus("ready");}};
      utterance.onerror=()=>{if(!disposed&&id===generation){owned=null;onStatus("error");}};
      owned=utterance;onStatus("speaking");synth.speak(utterance);return true;
    }catch{owned=null;onStatus("error");return false;}
  }
  return Object.freeze({speak,stop,dispose(){stop();disposed=true;}});
}
