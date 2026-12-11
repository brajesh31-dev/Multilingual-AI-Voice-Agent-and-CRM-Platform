import test from "node:test";
import assert from "node:assert/strict";
import {AGENTS,buildGreetings} from "../server/src/data/agents.js";
import {newSession,transition,MAX_TURNS,COPY} from "../client/src/lib/voiceSession.js";
import {createLocalSpeech} from "../client/src/lib/localSpeech.js";
import {LANG_LOCALE,VOICE_BY_LANG} from "../client/src/lib/voiceConfig.js";
const fixture=a=>({...a,greetings:buildGreetings(a)});
const start=(lang="en")=>transition(newSession(fixture(AGENTS[0]),lang),{type:"start"});
test("all eight agents start in all three languages with reviewed greetings",()=>{
  for(const a of AGENTS)for(const lang of Object.keys(LANG_LOCALE)){
    const s=transition(newSession(fixture(a),lang),{type:"start"});
    assert.equal(s.status,"active");assert.equal(s.transcript[0].text,buildGreetings(a)[lang]);assert.equal(s.transcript[0].lang,lang);
  }
});
test("language switches use explicit selection and localized sample turns",()=>{
  let s=start();
  for(const lang of ["hi","mr","en"]){
    s=transition(s,{type:"language",lang});
    assert.equal(s.transcript.at(-1).text,COPY[lang].switched);
    s=transition(s,{type:"sample",text:"ignored"});
    assert.equal(s.transcript.at(-2).text,COPY[lang].question);
    assert.equal(s.transcript.at(-1).text,COPY[lang].reply);
    assert.equal(s.transcript.at(-1).lang,lang);
  }
});
test("mute, end, restart and clear enforce session lifecycle",()=>{
  let s=start();
  assert.equal(transition(s,{type:"start"}),s);
  s=transition(s,{type:"mute"});assert.equal(s.muted,true);
  s=transition(s,{type:"end"});assert.equal(s.status,"ended");assert.equal(s.muted,false);
  assert.equal(transition(s,{type:"sample"}),s);
  s=transition(s,{type:"start"});assert.equal(s.transcript.length,1);
  s=transition(s,{type:"clear"});assert.deepEqual(s.transcript,[]);
});
test("bounded immutable transcript retains no arbitrary user text",()=>{
  let s=start();
  for(let i=0;i<50;i++)s=transition(s,{type:"sample",text:"private marker"});
  assert.equal(s.transcript.length,MAX_TURNS);assert.ok(!JSON.stringify(s).includes("private marker"));
  assert.ok(Object.isFrozen(s)&&Object.isFrozen(s.transcript)&&Object.isFrozen(s.transcript[0]));
});
test("invalid catalog or language fails closed",()=>{
  for(const a of [{...fixture(AGENTS[0]),assistantId:"external"},{...fixture(AGENTS[0]),fictional:false},{...fixture(AGENTS[0]),greetings:{en:"hello"}}])assert.throws(()=>newSession(a));
  assert.throws(()=>transition(start(),{type:"language",lang:"fr"}));
  assert.throws(()=>transition(start(),{type:"remote-call"}));
});
function harness(voices){
  const utterances=[],statuses=[];let cancelled=0;
  class Utterance{constructor(text){this.text=text;}}
  const synth={getVoices:()=>voices,speak:u=>utterances.push(u),cancel:()=>cancelled++};
  const adapter=createLocalSpeech({synth,Utterance,onStatus:s=>statuses.push(s)});
  return {adapter,utterances,statuses,cancelled:()=>cancelled};
}
test("speech adapter selects matching local voice only and never falls back remotely",()=>{
  const h=harness([{lang:"hi-IN",localService:false},{lang:"hi-IN",localService:true},{lang:"en-US",localService:true}]);
  assert.equal(h.adapter.speak("नमस्ते","hi"),true);assert.equal(h.utterances[0].voice.localService,true);assert.equal(h.utterances[0].lang,"hi-IN");
  assert.equal(h.adapter.speak("नमस्कार","mr"),false);assert.equal(h.utterances.length,1);assert.equal(h.statuses.at(-1),"unavailable");assert.equal(h.cancelled(),1);
  assert.equal(VOICE_BY_LANG.hi.provider,"azure");
});
test("speech cancellation and stale completion handlers cannot revive stopped playback",()=>{
  const h=harness([{lang:"en-IN",localService:true}]);h.adapter.speak("Hello","en");
  const stale=h.utterances[0].onend;h.adapter.stop();const count=h.statuses.length;stale();assert.equal(h.statuses.length,count);
  h.adapter.speak("Again","en");h.utterances[1].onend();assert.equal(h.statuses.at(-1),"ready");
  h.adapter.dispose();assert.equal(h.adapter.speak("No","en"),false);
});
test("speech errors and missing APIs leave text available and support retry",()=>{
  const h=harness([{lang:"mr-IN",localService:true}]);h.adapter.speak("नमस्कार","mr");h.utterances[0].onerror();assert.equal(h.statuses.at(-1),"error");
  assert.equal(h.adapter.speak("पुन्हा","mr"),true);
  const statuses=[];const missing=createLocalSpeech({onStatus:s=>statuses.push(s)});
  assert.equal(missing.speak("Hello","en"),false);assert.deepEqual(statuses,["unavailable"]);
});
