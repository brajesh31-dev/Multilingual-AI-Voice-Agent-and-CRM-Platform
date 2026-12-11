/** One-time transfer of exact lockfiles from authorized archive metadata. */
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");
const expected = {
  client: {
    snapshot: "163651ac87cba46ff25f79a472bc21f7e72a23e41d5c7a2f67c7829fddffd63b",
    lock: "bd676689370b50e9e555d009aa5a10b9ed1379d3ce857dd636ebb95e611fe81c",
    count: 126,
  },
  server: {
    snapshot: "dc9ad3ce9de7f9e7ccca56c581af53227dfaa70e6d8407243b749fca5bd19d73",
    lock: "d031502cf3ac6d4ea22e1b6b4b40f7f1521762e59f6372f1acd4abba32ff404b",
    count: 130,
  },
};
const cache = new Map();
async function registryIntegrity(name, version, resolved) {
  const key = name + "@" + version;
  if (!cache.has(key)) {
    const task = (async () => {
      const url = "https://registry.npmjs.org/" + encodeURIComponent(name) + "/" + encodeURIComponent(version);
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          const response = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(20000) });
          if (!response.ok) throw new Error("Registry status " + response.status);
          const manifest = await response.json();
          assert.equal(manifest.name, name);
          assert.equal(manifest.version, version);
          assert.equal(manifest.dist.tarball, resolved);
          assert.match(manifest.dist.integrity, /^sha512-[A-Za-z0-9+/]{86}==$/);
          return manifest.dist.integrity;
        } catch (error) {
          if (attempt === 2) throw new Error("Registry verification failed for " + key, { cause: error });
          await new Promise(r => setTimeout(r, 750 * (attempt + 1)));
        }
      }
    })();
    cache.set(key, task);
  }
  return cache.get(key);
}
const restored = {};
for (const area of ["client", "server"]) {
  const spec = expected[area];
  const raw = await readFile("scripts/source-transfer/" + area + "-lock-snapshot.json");
  assert.equal(hash(raw), spec.snapshot, "Snapshot hash mismatch: " + area);
  const { root, fields, values, rows } = JSON.parse(raw);
  assert.equal(rows.length, spec.count);
  const records = new Array(rows.length);
  let cursor = 0;
  await Promise.all(Array.from({ length: 8 }, async () => {
    for (;;) {
      const index = cursor++;
      if (index >= rows.length) break;
      const [path, version, pairs] = rows[index];
      const name = path.split("node_modules/").at(-1);
      assert.match(name, /^(?:@[a-z0-9_.-]+\/)?[a-z0-9_.-]+$/);
      assert.match(version, /^\d+\.\d+\.\d+(?:[-+][a-zA-Z0-9.-]+)?$/);
      const resolved = "https://registry.npmjs.org/" + name + "/-/" + name.split("/").at(-1) + "-" + version + ".tgz";
      const integrity = await registryIntegrity(name, version, resolved);
      const entry = { version, resolved, integrity };
      for (let i = 0; i < pairs.length; i += 2) entry[fields[pairs[i]]] = values[pairs[i + 1]];
      records[index] = ["node_modules/" + path, entry];
    }
  }));
  const lock = { name: root.name, version: root.version, lockfileVersion: 3, requires: true,
    packages: Object.fromEntries([["", root], ...records]) };
  const bytes = JSON.stringify(lock, null, 2) + "\n";
  assert.equal(hash(bytes), spec.lock, "Original lockfile hash mismatch: " + area);
  restored[area] = bytes;
  console.log("PASS exact original " + area + " lockfile SHA-256 " + spec.lock);
}
for (const area of ["client", "server"]) {
  await writeFile(area + "/package-lock.json", restored[area], { flag: "wx" });
}
