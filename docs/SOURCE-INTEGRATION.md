# Authorized source integration

The authorized 42-file staging archive is the reference for Phase 5. It is derived from the owner's supplied 40-file archive, with a license and source notice added. Staging archive SHA-256: `ea93f4e88499ad78bec460d91b3dd7581c6c68e413c6dd0d8f41f1b2a06253e2`.

## Disposition

- The 30 original application files (React, Vite, Express, Mongoose, agent definitions, service modules, provisioning utilities and sanitized configuration templates) and SOURCE-NOTICE.md have been imported and compared against their staging Git blob hashes.
- Both original dependency lockfiles are being restored without dependency upgrades. The restoration job reconstructs the exact bytes using the preserved package metadata and registry integrity values, then checks the original SHA-256 hashes. The independent build job uses npm ci.
- Root README.md, package.json, .gitignore and LICENSE are superseded by the maintained repository equivalents. The root package keeps foundation tests and provides frontend build and integration-check commands.
- SETUP.md and MULTILINGUAL.md from the source remain in the authorized staging archive. Current documentation supersedes their legacy deployment and provisioning guidance.
- The three legacy deployment configurations (vercel.json, client/vercel.json, server/render.yaml) remain in the staging archive and are not activated in the repository. The intended public demonstration is GitHub Pages only, with no live backend.
- The archive itself, installed dependencies, actual provider identifiers, tokens and private data are not committed.

## Build gate

Phase 5 remains incomplete until both lockfiles are committed to main, the original frontend builds, server syntax passes, and the credential-free health/catalog checks succeed. The integration test binds to loopback and checks eight agents, 32 services, three greeting languages and an empty assistant-ID map.

Do not run the original provisioning utilities or connect real accounts. Original implementation weaknesses are addressed in subsequent phases; source integration alone is not a security or production-readiness approval.
