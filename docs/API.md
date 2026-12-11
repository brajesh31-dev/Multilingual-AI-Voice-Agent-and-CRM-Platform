# Local fictional HTTP API

This API is a separate development environment, not a service used by the static website. It binds to loopback and accepts no real customer information. The default offline mode requires no credentials and exposes liveness and the reviewed catalog. Explicit local fixture mode enables fictional operations with temporary role credentials. Never expose the listener publicly or configure actual provider credentials.

## Public offline endpoints

| Method and path | Result |
| --- | --- |
| GET / | Service identifier and offline mode |
| GET /health or /api/health | Process liveness |
| GET /api/ready | 503; real integrations are disabled |
| GET /api/agents | Eight fictional agents, 32 services and reviewed greetings; assistant IDs null |

The default offline mode returns 503 for sensitive route families. The readiness failure is intentional, not proof that the static website is broken.

## Restricted fixture endpoints

The reader role covers viewer, operator and admin; the writer role covers operator and admin. All successful fixture results use an envelope with mode: fixture, fictional: true, and data. The browser demonstration uses the same shared business logic in a separate in-memory instance and does not invoke these endpoints.

| Method and path | Role | Accepted JSON fields |
| --- | --- | --- |
| GET /api/leads | Reader | None |
| POST /api/leads | Writer | agentKey, serviceKey |
| PATCH /api/leads/:id | Writer | status, revision |
| GET /api/bookings | Reader | None |
| GET /api/appointments | Reader | None |
| POST /api/appointments/availability | Reader | agentKey, serviceKey, from, to, optional limit |
| POST /api/appointments | Writer | agentKey, serviceKey, requestKey, startDateTime, endDateTime, optional language/leadId, explicitConfirmation |
| PATCH /api/appointments/reschedule | Writer | agentKey, requestKey, revision, startDateTime, endDateTime, explicitConfirmation |
| PATCH /api/appointments/cancel | Admin | agentKey, requestKey, revision, explicitConfirmation |
| GET /api/stats | Reader | None |
| GET /api/access | Admin | None |
| GET /api/leads/export | Admin | None |
| POST /api/vapi/webhook | Independent local webhook credential | fixture: true, message: {type: "fixture-ping"} |

The webhook is an inert fixture protocol, not a provider-compatible endpoint. It returns sideEffects: false. Use the current unified appointment cancellation route; the obsolete separate booking cancellation path is not mounted.

## Input contract

Only catalog agent/service identifiers and synthetic records are accepted. Required timestamps use canonical UTC ISO strings with minute precision, with service-specific duration and IST business hours. Availability is a snapshot; explicitConfirmation must be boolean true for a mutation. Requests include an idempotency key for creation and the current revision for changes. Lead status is constrained by the transition policy; booked is derived from active appointments. See [appointments](APPOINTMENTS.md) and [CRM](CRM.md).

## Error contract

| Status | Meaning |
| --- | --- |
| 400 | Invalid JSON, invalid or unexpected fixture fields, or scheduling validation failure |
| 401 | Missing or invalid local credentials |
| 403 | Insufficient role or denied browser origin |
| 404 | Unknown resource or unsupported route |
| 409 | Conflict, stale revision, invalid transition or incompatible idempotency key |
| 413 | Request exceeds JSON body limit |
| 429 | Local request budget exhausted; Retry-After indicates retry delay |
| 503 | Disabled integration or exhausted fixture capacity |

Errors expose a stable error identifier and requestId rather than raw stack traces. Request limits and CORS do not replace authentication. No real tokens or request traces are provided here. Tests generate temporary fictional credentials in memory. Use [authentication](AUTHENTICATION.md) and the checked-in access tests as the executable reference.

## Verification

Run the backend and access regression suites using locked server dependencies. The disposable MongoDB service has separate tests; its durable reservations are not mounted in the fictional HTTP server. The deployed static build must contain no API calls to these routes. See [testing](TESTING.md).
