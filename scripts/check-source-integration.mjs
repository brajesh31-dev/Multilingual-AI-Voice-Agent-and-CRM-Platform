/** Credential-free source integration smoke test; no real CRM or provider calls. */
import assert from "node:assert/strict";
import { once } from "node:events";
import { AGENTS, ASSISTANT_IDS, buildGreetings, buildSystemPrompt } from "../server/src/data/agents.js";
for (const key of ["MONGODB_URI", "VAPI_PRIVATE_KEY", "VAPI_WEBHOOK_SECRET",
  "GROQ_API_KEY", "GOOGLE_CLIENT_SECRET", "GOOGLE_REFRESH_TOKEN", "GOOGLE_CLIENT_ID",
  "VITE_VAPI_PUBLIC_KEY"]) {
  assert.ok(!process.env[key], "Integration checks must not use live credentials: " + key);
}
assert.deepEqual(ASSISTANT_IDS, {});
assert.equal(AGENTS.length, 8);
assert.equal(new Set(AGENTS.map(a => a.key)).size, 8);
assert.equal(AGENTS.reduce((sum, a) => sum + a.services.length, 0), 32);
for (const a of AGENTS) {
  assert.equal(a.assistantId, null);
  assert.deepEqual(Object.keys(buildGreetings(a)), ["en", "hi", "mr"]);
  assert.match(buildSystemPrompt(a), /getServices, checkAvailability, and bookAppointment/);
}
const { default: app } = await import("../server/src/app.js");
const server = app.listen(0, "127.0.0.1");
await once(server, "listening");
try {
  const origin = "http://127.0.0.1:" + server.address().port;
  const health = await fetch(origin + "/api/health", { signal: AbortSignal.timeout(5000) });
  assert.equal(health.status, 200);
  assert.equal((await health.json()).ok, true);
  const response = await fetch(origin + "/api/agents", { signal: AbortSignal.timeout(5000) });
  assert.equal(response.status, 200);
  const catalog = await response.json();
  assert.equal(catalog.length, 8);
  assert.ok(catalog.every(a => a.assistantId === null && a.services.length === 4));
  console.log("PASS original catalog: 8 agents, 32 services, 3 languages, no assistant IDs; loopback health and catalog.");
} finally {
  await new Promise(resolve => server.close(resolve));
}
