import test from "node:test";
import assert from "node:assert/strict";
import {identity,disclosures} from "../src/identity.js";
test("project identity uses approved maintainer metadata",()=>{
  assert.equal(identity.maintainer,"Brajesh Kumar");
  assert.equal(identity.product,"VoxNexus AI");
  assert.deepEqual(Object.keys(disclosures),identity.languages);
  assert.ok(Object.values(disclosures).every(value=>value.includes("AI")));
});
