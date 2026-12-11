import test from "node:test";
import assert from "node:assert/strict";
import {verifySharedSecret,verifyOperator,assertSeparateSecrets} from "../src/security.js";

const a = "a".repeat(40), b = "b".repeat(40);
test("reject missing or weak secret configuration",()=>{
  assert.equal(verifySharedSecret(a,undefined),false);
  assert.equal(verifySharedSecret("short","short"),false);
});
test("require exact valid shared secret",()=>{
  assert.equal(verifySharedSecret(a,a),true);
  assert.equal(verifySharedSecret(b,a),false);
  assert.equal(verifySharedSecret(a+" ",a),false);
});
test("operator authentication requires explicit Bearer header",()=>{
  assert.equal(verifyOperator("Bearer "+a,a),true);
  for(const h of [undefined,a,"Basic "+a,"Bearer "+b,"Bearer  "+a]) assert.equal(verifyOperator(h,a),false);
});
test("require separate operator and webhook secrets",()=>{
  assert.doesNotThrow(()=>assertSeparateSecrets(a,b));
  assert.throws(()=>assertSeparateSecrets(a,a));
  assert.throws(()=>assertSeparateSecrets("",b));
});
