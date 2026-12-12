import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {spawn} from "node:child_process";
import {once} from "node:events";
import {resolve} from "node:path";
const require=createRequire(resolve(process.env.BROWSER_TOOL_DIR,"package.json"));
const {chromium}=require("playwright");
const origin="http://127.0.0.1:4174";
const server=spawn(process.execPath,["node_modules/vite/bin/vite.js","preview","--host","127.0.0.1","--port","4174","--strictPort"],{cwd:"client",stdio:"inherit"});
let browser;
try{
 let ready=false;for(let i=0;i<80;i++){try{if((await fetch(origin)).ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,250));}assert.ok(ready);
 browser=await chromium.launch({headless:true});
 const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:"reduce"});
 const external=[],errors=[],violations=[];
 await context.route("**/*",r=>{if(r.request().url().startsWith(origin+"/")&&!r.request().url().includes("/api/"))return r.continue();external.push(r.request().url());return r.abort();});
 await context.addInitScript(()=>{window.__mediaRequests=0;Object.defineProperty(navigator.mediaDevices,"getUserMedia",{value:()=>{window.__mediaRequests++;throw Error("Microphone requested");}});if(window.speechSynthesis)Object.defineProperty(window.speechSynthesis,"speak",{value:()=>{window.__mediaRequests++;throw Error("Speech synthesis requested");}});});
 const page=await context.newPage();page.on("pageerror",e=>errors.push(e.message));
 const nav=page.getByRole("navigation",{name:"Workspace navigation"});
 const routes=[["Overview","home"],["Agent studio","demos"],["CRM","crm"],["Analytics","analytics"],["Services","catalog"],["Calendar","calendar"],["Prompt studio","prompts"],["Privacy","privacy"],["Guide","guide"]];
 async function go(label,key){await nav.getByRole("link",{name:label,exact:true}).click();await page.waitForFunction(k=>location.hash==="#"+k,key);await nav.getByRole("link",{name:label,exact:true}).waitFor();await page.waitForFunction(k=>document.querySelector('nav [aria-current="page"]')?.getAttribute("href")==="#"+k,key);}
 async function audit(label){if(!(await page.evaluate(()=>Boolean(window.axe))))await page.evaluate(require("node:fs").readFileSync(require.resolve("axe-core/axe.min.js"),"utf8"));const report=await page.evaluate(()=>window.axe.run({runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa"]}}));for(const v of report.violations)violations.push({label,id:v.id,impact:v.impact,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))});console.log("AXE "+label+": "+report.violations.length+" violations");}
 await page.goto(origin);
 await page.getByRole("button",{name:"Skip to main content",exact:true}).waitFor({state:"attached"});
 await page.keyboard.press("Tab");assert.equal(await page.evaluate(()=>document.activeElement.textContent.trim()),"Skip to main content");
 await page.keyboard.press("Enter");assert.equal(await page.evaluate(()=>document.activeElement.id),"main-content");
 for(const [label,key] of routes){await go(label,key);assert.equal(await page.locator("main h1").count(),1,label+" h1 count");await audit(label+" desktop");}
 await go("Overview","home");assert.equal(await page.evaluate(()=>document.activeElement.id),"main-content");
 const intro=page.getByRole("button",{name:"Read studio introduction"});await intro.focus();await page.keyboard.press("Enter");
 await page.getByRole("dialog",{name:"Studio introduction"}).waitFor();assert.equal(await page.locator(".intro__progress").count(),0);await audit("reduced-motion introduction");
 await page.keyboard.press("Escape");await page.getByRole("dialog").waitFor({state:"hidden"});await page.waitForFunction(()=>document.activeElement.textContent==="Read studio introduction");
 await go("Agent studio","demos");const card=page.locator(".grid .card").first();await card.focus();await page.keyboard.press("Enter");
 const dialog=page.getByRole("dialog");await dialog.waitFor();assert.equal(await page.evaluate(()=>document.activeElement.getAttribute("aria-label")),"Close voice demonstration");
 await page.keyboard.press("Shift+Tab");assert.equal(await page.evaluate(()=>document.activeElement.getAttribute("role")),"log");
 await page.keyboard.press("Tab");assert.equal(await page.evaluate(()=>document.activeElement.getAttribute("aria-label")),"Close voice demonstration");
 await dialog.getByRole("button",{name:"Start simulation"}).focus();await page.keyboard.press("Enter");await page.waitForFunction(()=>document.activeElement.textContent.includes("Sample turn"));
 await dialog.getByRole("button",{name:"हिंदी",exact:true}).click();await dialog.getByRole("button",{name:"Sample turn"}).click();assert.ok((await dialog.getByRole("log").innerText()).includes("उदाहरण"));
 await dialog.getByRole("button",{name:"मराठी",exact:true}).click();await dialog.getByRole("button",{name:"Sample turn"}).click();assert.ok((await dialog.getByRole("log").innerText()).includes("नमुना"));
 await audit("active text dialogue");await dialog.getByRole("button",{name:"End",exact:true}).focus();await page.keyboard.press("Enter");await page.waitForFunction(()=>document.activeElement.textContent.includes("Start simulation"));
 await page.keyboard.press("Escape");await dialog.waitFor({state:"hidden"});await page.waitForFunction(()=>document.activeElement===document.querySelector(".grid .card"));
 await go("Analytics","analytics");await page.getByRole("button",{name:"Confirm and run scenario"}).click();await audit("populated analytics");
 await go("CRM","crm");const schedule=page.getByTestId("lead-fixture-added-1").getByRole("button",{name:"Schedule simulation"});await schedule.focus();await page.keyboard.press("Enter");await page.waitForFunction(()=>document.activeElement.tagName==="SELECT"&&document.activeElement.closest('[aria-label="Choose sample slot"]'));await audit("CRM scheduling");await page.getByRole("button",{name:"Dismiss",exact:true}).click();await page.waitForFunction(()=>document.activeElement.textContent==="Schedule simulation");
 for(const width of [320,390,768]){await page.setViewportSize({width,height:844});for(const [label,key] of routes){await go(label,key);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"Overflow "+label+" at "+width);const small=await page.locator("nav a").evaluateAll(xs=>xs.some(x=>x.getBoundingClientRect().height<44));assert.equal(small,false,"Short navigation target");}console.log("PASS all nine views at "+width+"px");}
 await go("Agent studio","demos");await card.click();await dialog.waitFor();assert.ok(await dialog.evaluate(e=>e.getBoundingClientRect().width<=innerWidth&&e.getBoundingClientRect().height<=innerHeight));await audit("mobile text dialogue");await page.keyboard.press("Escape");
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);assert.equal(await page.evaluate(()=>window.__mediaRequests),0);
 assert.deepEqual(violations,[]);console.log("PASS accessibility: WCAG 2.0/2.1 A/AA automated rules, nine desktop views, populated states, keyboard navigation, modal focus, reduced motion, 320/390/768px reflow, no external requests or media APIs.");
 await context.close();
}finally{await browser?.close();if(server.exitCode===null){server.kill();await once(server,"exit").catch(()=>{});}}
