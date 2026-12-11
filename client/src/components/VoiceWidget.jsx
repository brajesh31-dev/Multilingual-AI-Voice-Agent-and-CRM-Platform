import {useEffect,useRef,useState} from "react";
import {X,Play,Square,Volume2,VolumeX,MessageSquare,Trash2} from "lucide-react";
import {AgentIcon} from "../lib/icons.jsx";
import {LANG_LABEL,LANG_LOCALE} from "../lib/voiceConfig.js";
import {newSession,transition} from "../lib/voiceSession.js";
import {createLocalSpeech} from "../lib/localSpeech.js";

export default function VoiceWidget({agent,onClose}){
  const [session,setSession]=useState(()=>newSession(agent));
  const current=useRef(session),speech=useRef(null),closeRef=useRef(null);
  const [audio,setAudio]=useState("ready");
  useEffect(()=>{
    const adapter=createLocalSpeech({synth:window.speechSynthesis,Utterance:window.SpeechSynthesisUtterance,onStatus:setAudio});
    speech.current=adapter;
    closeRef.current?.focus();
    return ()=>{adapter.dispose();speech.current=null;};
  },[]);
  function act(action){
    speech.current?.stop();setAudio("ready");
    const next=transition(current.current,action);
    current.current=next;setSession(next);
  }
  function play(){
    if(session.status!=="active"||session.muted)return;
    const line=[...session.transcript].reverse().find(x=>x.role==="assistant"&&x.lang===session.lang);
    if(line)speech.current?.speak(line.text,line.lang);
  }
  const active=session.status==="active";
  return (
    <div className="panel voice-fixture" role="dialog" aria-modal="true" aria-labelledby="voice-title"
      style={{"--accent-c":agent.color}} onKeyDown={e=>{
        if(e.key==="Escape"){e.stopPropagation();onClose();}
        if(e.key==="Tab"){
          const items=[...e.currentTarget.querySelectorAll("button:not([disabled])")];
          if(e.shiftKey&&document.activeElement===items[0]){e.preventDefault();items.at(-1)?.focus();}
          else if(!e.shiftKey&&document.activeElement===items.at(-1)){e.preventDefault();items[0]?.focus();}
        }
      }}>
      <button ref={closeRef} className="panel__x" aria-label="Close voice demonstration" onClick={onClose}><X size={18}/></button>
      <div className="panel__head">
        <span className="panel__icon"><AgentIcon agentKey={agent.key} size={24}/></span>
        <div><h3 id="voice-title">{agent.agentName} · {agent.brand}</h3><p>{agent.industry} · Fictional demo</p></div>
      </div>
      <p className="note">Scripted demonstration. No microphone, recording, AI provider call or real booking. Optional playback uses a matching voice reported as local by your device.</p>
      <div className="langs" role="group" aria-label="Conversation language">
        {Object.keys(LANG_LABEL).map(l=><button key={l} lang={LANG_LOCALE[l]} aria-pressed={session.lang===l} className={session.lang===l?"on":""} onClick={()=>act({type:"language",lang:l})}>{LANG_LABEL[l]}</button>)}
      </div>
      <div className="orb-wrap" aria-hidden="true"><div className={`orb ${active?"live":""}`} style={{"--vol":0}}><div className="orb__core"/></div></div>
      <p className="status" role="status">{active?"Simulation active":session.status==="ended"?"Simulation ended":"Ready for simulation"} · {LANG_LABEL[session.lang]}</p>
      <div className="controls voice-controls">
        {!active?<button className="btn btn--primary" onClick={()=>act({type:"start"})}><Play size={17}/> Start simulation</button>:<>
          <button className="btn" onClick={()=>act({type:"sample"})}><MessageSquare size={16}/> Sample turn</button>
          <button className="btn" aria-pressed={session.muted} onClick={()=>act({type:"mute"})}>{session.muted?<VolumeX size={16}/>:<Volume2 size={16}/>} {session.muted?"Unmute":"Mute"}</button>
          <button className="btn" disabled={session.muted||!session.transcript.some(x=>x.role==="assistant"&&x.lang===session.lang)} onClick={play}><Volume2 size={16}/> Play reply locally</button>
          <button className="btn btn--danger" onClick={()=>act({type:"end"})}><Square size={16}/> End</button>
        </>}
        <button className="btn" disabled={!session.transcript.length} onClick={()=>act({type:"clear"})}><Trash2 size={16}/> Clear transcript</button>
      </div>
      <p role="status" className="status">{audio==="unavailable"?"No matching local voice is available. Text remains available.":audio==="error"?"Local playback failed. You can retry or read the text.":audio==="speaking"?"Playing device-local speech.":""}</p>
      <div className="transcript" role="log" aria-label="Fictional transcript">
        {session.transcript.map((m,i)=><div key={i} lang={LANG_LOCALE[m.lang]} className={`bubble bubble--${m.role}`}>
          <span className="bubble__who">{m.role==="assistant"?agent.agentName:"Sample visitor"}</span>{m.text}
        </div>)}
      </div>
    </div>
  );
}
