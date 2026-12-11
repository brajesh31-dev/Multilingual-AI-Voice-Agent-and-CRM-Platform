# Backend architecture

## Current execution boundary

The original React/Express/MongoDB architecture remains in the repository. Phase 6 establishes the offline HTTP composition boundary before database and authentication work. The application factory imports no database connection or provider initialization. The executable server binds only to loopback, rejects live mode and configured provider credentials, and sets explicit request/header/keep-alive timeouts. The legacy API adapter is retained as source, not deployed.

## Modules

| Module | Responsibility |
| --- | --- |
| server/src/config/runtime.js | Validate mode, port, bind address, local origins and absence of provider credentials |
| server/src/app.js | Compose Express middleware, health endpoints and offline router |
| server/src/middleware/http.js | Request correlation and bounded, sanitized error responses |
| server/src/routes/offline.js | Serve original public catalog; deny sensitive route families |
| server/src/index.js | Local process lifecycle, listener and graceful shutdown |
| server/src/data/agents.js | Original eight personas and 32 service definitions |
| server/src/routes/agents.js | Original catalog/CRM route implementation, retained but not mounted |
| server/src/routes/vapiWebhook.js | Original webhook implementation, retained but not mounted |
| server/src/config/db.js | Original database connector, retained for Phase 7 |
| server/src/services/booking.js | Original appointment service, retained for Phase 7 and 11 |

## Endpoint behavior

GET /health and /api/health report process liveness. GET /api/ready returns 503 because live integrations are not released. GET /api/agents returns eight original catalog entries with null assistant IDs and offline mode. CRM, availability and webhook route families return 503 without database or provider operations. Unrecognized routes return 404. Malformed JSON returns 400; oversized JSON returns 413. Disallowed cross-origin browser requests return 403. Responses contain no-store headers and request correlation IDs.

The origin allowlist is not authentication. Phase 8 must add actual operator authorization before CRM routes can be mounted. The disabled route boundary is temporary and does not implement live booking or a production authorization system.

## Verification

Run npm ci separately in client and server, npm test from root, npm run build, npm run check:integration, and node --test scripts/check-backend.mjs. GitHub CI repeats these checks without credentials. Do not run provisioning or OAuth utilities. Original business claims, prompts and provider integrations still need their respective review phases.
