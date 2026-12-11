# Authorized source integration

The authorized 42-file staging archive is the reference for Phase 5. It is derived from the owner's supplied 40-file archive, with a license and source notice added. Staging archive SHA-256: `ea93f4e88499ad78bec460d91b3dd7581c6c68e413c6dd0d8f41f1b2a06253e2`.

## Disposition

- The 30 original application files (React, Vite, Express, Mongoose, agent definitions, service modules, provisioning utilities and sanitized configuration templates) and SOURCE-NOTICE.md have been imported and compared against their staging Git blob hashes.
- Both original dependency lockfiles were restored without dependency upgrades. The restoration job reconstructed the exact bytes using the preserved package metadata and registry integrity values, then checked the original SHA-256 hashes. The independent build job used npm ci.
- Root README.md, package.json, .gitignore and LICENSE are superseded by the maintained repository equivalents. The root package keeps foundation tests and provides frontend build and integration-check commands.
- SETUP.md and MULTILINGUAL.md from the source remain in the authorized staging archive. Current documentation supersedes their legacy deployment and provisioning guidance.
- The three legacy deployment configurations (vercel.json, client/vercel.json, server/render.yaml) remain in the staging archive and are not activated in the repository. The intended public demonstration is GitHub Pages only, with no live backend.
- The archive itself, installed dependencies, actual provider identifiers, tokens and private data are not committed.

## Build gate

Phase 5 passed all four gates in [run 48866278665](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/actions/runs/48866278665). Both lockfiles were committed to main, the React production build succeeded, server syntax passed, and the credential-free health/catalog checks succeeded. The 11 foundation tests passed. The integration test binds to loopback and checks eight agents, 32 services, three greeting languages and an empty assistant-ID map.

Do not run the original provisioning utilities or connect real accounts. Original implementation weaknesses are addressed in subsequent phases; source integration alone is not a security or production-readiness approval.

## Exact lockfile evidence

| File | SHA-256 | Commit |
| --- | --- | --- |
| client/package-lock.json | bd676689370b50e9e555d009aa5a10b9ed1379d3ce857dd636ebb95e611fe81c | f789bf30f51287e6cdb273a851c65106bde1b40e |
| server/package-lock.json | d031502cf3ac6d4ea22e1b6b4b40f7f1521762e59f6372f1acd4abba32ff404b | ba7fe5336e0e036c3fa7462c10551afab028dcd2 |

The one-time restoration workflow used GitHub's standard automation identity for the two lockfile commits. The temporary reconstruction files are retired after successful transfer; historical verification remains in the recorded run. The original authorized ZIP remains unchanged. This is a source/build milestone, not a live service validation.
