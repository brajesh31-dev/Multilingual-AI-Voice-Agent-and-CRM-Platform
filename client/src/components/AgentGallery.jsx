import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, MessageSquare } from "lucide-react";
import { AgentIcon } from "../lib/icons.jsx";
import VoiceWidget from "./VoiceWidget.jsx";

import {AGENTS,buildGreetings} from "../../../server/src/data/agents.js";
const agents=AGENTS.map(a=>({...a,greetings:buildGreetings(a)}));

export default function AgentGallery() {
  const [active, setActive] = useState(null);
  const trigger = useRef(null);
  const close = () => { setActive(null); requestAnimationFrame(() => trigger.current?.focus()); };

  return (
    <>
      {/* Hero */}
      <section className="hero">
        <div className="wrap">
          <span className="eyebrow hero__eyebrow"><span className="dot" /> VoxNexus AI · Voice Agent Studio</span>
          <h1>Explore AI scripted AI agents that guide and <span className="u">assist.</span></h1>
          <p className="lead">
            Explore eight fictional industry agents in English, हिंदी, or मराठी. Try scripted text conversations without audio playback. No microphone, external voice connection or real booking.
          </p>
          <div className="hero__langs">
            <span><b>8</b> fictional agents</span>
            <span><b>3</b> languages</span>
            <span><b>Offline</b> development</span>
          </div>
        </div>
      </section>

      {/* Agents */}
      <section className="sec wrap">
        <div className="sec__head">
          <h2>Fictional demo agents</h2>
          <span className="count">[ {agents.length || 8} ]</span>
        </div>


        <div className="grid">
          {agents.map((a, i) => (
            <motion.button
              key={a.key} className="card" onClick={(e) => { trigger.current = e.currentTarget; setActive(a); }}
              style={{ "--accent-c": a.color }}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: (i % 4) * 0.06, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="card__accent" />
              <span className="card__icon"><AgentIcon agentKey={a.key} size={24} /></span>
              <span className="card__industry">{a.industry}</span>
              <h3 className="card__brand">{a.brand}</h3>
              <p className="card__tag">{a.tagline}</p>
              <div className="card__foot">
                <span className="card__agent"><MessageSquare size={14} strokeWidth={2} /> {a.agentName}</span>
                <span className="card__cta">simulate <ArrowRight className="arr" size={13}/></span>
              </div>
            </motion.button>
          ))}
        </div>
      </section>

      {active && (
        <div className="modal" onClick={(e) => e.target.classList.contains("modal") && close()}>
          <VoiceWidget key={active.key} agent={active} onClose={close} />
        </div>
      )}
    </>
  );
}
