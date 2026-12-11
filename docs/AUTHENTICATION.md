# Authentication and authorization

## Scope

The backend remains loopback-only and offline. The default access mode is disabled; explicit LOCAL_AUTH_MODE=fixture enables fictional, process-local CRM data for authorization testing. No original live CRM handler, external database, Vapi tool call or calendar operation is mounted. This is not a production authentication system.

## Role policy

| Route | Viewer | Operator | Admin |
| --- | --- | --- | --- |
| GET /api/leads, /api/bookings, /api/stats | Read | Read | Read |
| POST /api/leads, PATCH /api/leads/:id | Denied | Create/update | Create/update |
| GET /api/appointments, POST /api/appointments/availability | Read | Read | Read |
| POST /api/appointments, PATCH /api/appointments/reschedule | Denied | Mutate | Mutate |
| PATCH /api/appointments/cancel | Denied | Denied | Cancel |
| GET /api/leads/export | Denied | Denied | Export |
| GET /api/access | Denied | Denied | Inspect local role |

Only fictional records are returned, labeled fictional:true. A lead update requires status and current revision; it cannot set booked or escalate roles. Appointment cancellation requires agentKey, requestKey, current revision and explicitConfirmation=true. The obsolete separate booking cancellation route is not mounted. All unsupported paths and methods are denied. The public agent catalog remains available without credentials. Fictional availability is available only in opt-in fixture mode; real booking is disabled. See the current [API contract](API.md).

## Configuration

Generate four distinct random 32-byte base64url values using a trusted local random generator, and configure LOCAL_VIEWER_TOKEN, LOCAL_OPERATOR_TOKEN, LOCAL_ADMIN_TOKEN and LOCAL_WEBHOOK_SECRET in an ignored server/.env file. Never put tokens in client VITE_ variables, URLs, commits or shared logs. Use Authorization: Bearer for role access and X-Vapi-Secret for the local fictional webhook only. Access configuration stores SHA-256 digests in memory; comparisons use timing-safe equality. Configuration rejects missing, malformed and duplicate credentials, and header checks reject repeated credential headers. A syntactically valid token is not proof of entropy; generate it randomly.

The fictional webhook accepts only a fixture-ping event and returns sideEffects:false. It rejects role tokens and real tool-call payloads. The retained legacy webhook now rejects missing configuration instead of allowing unauthenticated requests, but remains unmounted. Provider-specific signature, replay and consent requirements still require separate verification before live deployment.

## Error and abuse handling

Missing or invalid credentials return 401; an authenticated insufficient role returns 403. Disabled integration returns 503. Invalid fixture updates return 400. A bounded fixed-window per-process budget separately covers CRM and webhook routes, including invalid credential attempts, and returns 429 with Retry-After. Proxy headers are untrusted. The budget is a local protection, not a distributed production rate limiter or volumetric denial-of-service defense; JSON parsing is separately bounded by the HTTP body limit.

## Verification and limits

Run node --test scripts/check-access.mjs after locked server dependency installation. Tests generate temporary random credentials in memory and use loopback HTTP. They cover configuration, read/write privileges, escalation rejection, webhook isolation, disabled real operations and rate limits. The full-stack workflow executes the suite alongside previous tests.

Production user accounts, individual identity, token rotation and revocation, session management, TLS, durable audit logs, distributed limiting, real provider authentication, private-data retention and database authorization remain deployment gates. Never publish fixture tokens or use fixture responses as evidence of real CRM or real booking.

## Verified implementation result

[Full-stack run 48878850166](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/actions/runs/48878850166) and [MongoDB run 48878850121](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/actions/runs/48878850121) passed at implementation commit 255a05d0e360ea016b80b0abf0ee352f1dbb09e4. All seven access tests, 18 previous HTTP/foundation tests and seven database tests passed. The frontend build and original catalog checks also passed. This verifies local fictional-data authorization, not live provider or production user authentication.
