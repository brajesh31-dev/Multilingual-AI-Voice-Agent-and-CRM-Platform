import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Cpu } from "lucide-react";
import IntroAnimation from "./components/IntroAnimation.jsx";
import AgentGallery from "./components/AgentGallery.jsx";
import CRM from "./components/CRM.jsx";
import Analytics from "./components/Analytics.jsx";
import {createCRM} from "../../src/crm.js";
import {createSimulation} from "../../src/simulation.js";
import {AGENTS} from "../../server/src/data/agents.js";
import {createFixtureAppointments} from "../../server/src/services/fixtureAppointments.js";

export default function App() {
  const [workspace]=useState(()=>{const crm=createCRM({agents:AGENTS,appointments:createFixtureAppointments()});return {crm,simulation:createSimulation({crm,agents:AGENTS})};});
  const [view, setView] = useState("demos");
  const [showIntro, setShowIntro] = useState(() => !sessionStorage.getItem("tc_intro_seen"));

  const endIntro = () => {
    sessionStorage.setItem("tc_intro_seen", "1");
    setShowIntro(false);
  };

  return (
    <div className="app">
      <AnimatePresence>
        {showIntro && <IntroAnimation key="intro" onDone={endIntro} />}
      </AnimatePresence>

      <header className="topbar">
        <div className="wrap topbar__in">
          <div className="brand">
            <span className="brand__mark"><Cpu size={16} strokeWidth={2} /></span>
            VoxNexus<span className="brand__ai">AI</span>
          </div>
          <nav className="nav">
            <button className={view === "demos" ? "on" : ""} onClick={() => setView("demos")}>Demos</button>
            <button className={view === "crm" ? "on" : ""} onClick={() => setView("crm")}>CRM</button>
            <button className={view === "analytics" ? "on" : ""} onClick={() => setView("analytics")}>Analytics</button>
          </nav>
        </div>
      </header>

      <main>{view === "demos" ? <AgentGallery /> : view === "crm" ? <CRM crm={workspace.crm}/> : <Analytics {...workspace}/>}</main>

      <footer>
        <div className="wrap footer__in">
          <span>VoxNexus AI — Voice Agent Studio · Maintainer: Brajesh Kumar</span>
          <span>EN · हिंदी · मराठी</span>
        </div>
      </footer>
    </div>
  );
}
