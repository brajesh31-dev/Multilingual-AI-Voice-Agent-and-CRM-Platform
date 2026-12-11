import {useEffect,useRef,useState} from "react";
import {X,Play,Square,MessageSquare,Trash2} from "lucide-react";
import {AgentIcon} from "../lib/icons.jsx";
import {LANG_LABEL,LANG_LOCALE} from "../lib/voiceConfig.js";
import {newSession,transition} from "../lib/voiceSession.js";

export default function VoiceWidget({agent,onClose}){
  const [session,setSession]=useState(()=>newSession(agent));
  const current=useRef(session),closeRef=useRef(null),dialogRef=useRef(null),sampleRef=useRef(null),startRef=useRef(null);
  useEffect(()=>{
    const d=dialogRef.current;d.showModal();closeRef.current?.focus();return ()=>{if(d.open)d.close();};
  },[]);
  function act(action){
    const next=transition(current.current,action);if(action.type==="clear")closeRef.current?.focus();
    current.current=next;setSession(next);
  }
  const active=session.status==="active";
  useEffect(()=>{if(session.status==="active")sampleRef.current?.focus();else if(session.status==="ended")startRef.current?.focus();},[session.status]);
  return (
    <dialog ref={dialogRef} className="panel voice-fixture" aria-modal="true" aria-labelledby="voice-title" onCancel={e=>{e.preventDefault();onClose();}}
      style={{"--accent-c":agent.color}} onKeyDown={e=>{
        if(e.key==="Escape"){e.preventDefault();e.stopPropagation();onClose();}
        if(e.key==="Tab"){
          const items=[...e.currentTarget.querySelectorAll("button:not([disabled]),[tabindex=\"0\"]")];
          if(e.shiftKey&&document.activeElement===items[0]){e.preventDefault();items.at(-1)?.focus();}
          else if(!e.shiftKey&&document.activeElement===items.at(-1)){e.preventDefault();items[0]?.focus();}
        }
      }}>
      <button ref={closeRef} className="panel__x" aria-label="Close voice demonstration" onClick={onClose}><X size={18}/></button>
      <div className="panel__head">
        <span className="panel__icon"><AgentIcon agentKey={agent.key} size={24}/></span>
        <div><h2 id="voice-title">{agent.agentName} · {agent.brand}</h2><p>{agent.industry} · Fictional demo</p></div>
      </div>
      <p className="note">Scripted demonstration. No microphone, recording, AI provider call or real booking. Text only; no audio playback is enabled in this public workspace.</p>
      <div className="langs" role="group" aria-label="Conversation language">
        {Object.keys(LANG_LABEL).map(l=><button key={l} lang={LANG_LOCALE[l]} aria-pressed={session.lang===l} className={session.lang===l?"on":""} onClick={()=>act({type:"language",lang:l})}>{LANG_LABEL[l]}</button>)}
      </div>
      <div className="orb-wrap" aria-hidden="true"><div className={`orb ${active?"live":""}`} style={{"--vol":0}}><div className="orb__core"/></div></div>
      <p className="status" role="status">{active?"Simulation active":session.status==="ended"?"Simulation ended":"Ready for simulation"} · {LANG_LABEL[session.lang]}</p>
      <div className="controls voice-controls">
        {!active?<button ref={startRef} className="btn btn--primary" onClick={()=>act({type:"start"})}><Play size={17}/> Start simulation</button>:<>
          <button ref={sampleRef} className="btn" onClick={()=>act({type:"sample"})}><MessageSquare size={16}/> Sample turn</button>
          <button className="btn btn--danger" onClick={()=>act({type:"end"})}><Square size={16}/> End</button>
        </>}
        <button className="btn" disabled={!session.transcript.length} onClick={()=>act({type:"clear"})}><Trash2 size={16}/> Clear transcript</button>
      </div>
      <div className="transcript" tabIndex={0} role="log" aria-label="Fictional transcript">
        {session.transcript.map((m,i)=><div key={i} lang={LANG_LOCALE[m.lang]} className={`bubble bubble--${m.role}`}>
          <span className="bubble__who">{m.role==="assistant"?agent.agentName:"Sample visitor"}</span>{m.text}
        </div>)}
      </div>
    </dialog>
  );
}
