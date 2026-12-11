# Appointment engine

## Scheduling policy

The original eight-agent catalog and service durations are retained. The appointment layer validates canonical UTC minute boundaries, service identity, duration and future time, and requires the complete interval to fit 10:00–19:00 Asia/Kolkata daily. Slot suggestions are aligned to 15-minute local boundaries; search windows are at most seven days within a 30-day horizon. Suggestions are snapshots, not reservations. No holiday or external resource availability is asserted.

## Durable disposable database workflow

server/src/services/appointmentEngine.js wraps the Phase 7 reservation service. Explicit affirmative confirmation is required. The existing unique occupancy index protects against overlap. Rescheduling uses one atomic compare-and-set write matching the current revision and confirmed status, updating interval, occupied minutes and bounded history together. A conflict leaves the old reservation unchanged. Cancellation updates status and history atomically, releasing occupancy. A stale revision is rejected; refresh the record before retrying. Original booking idempotency keys are preserved even after rescheduling. An ambiguous database error must not be described as successful. History retains the last 20 changes, not a complete audit log.

The calendar projection is derived from the reservation record and retains a stable fictional calendar identifier across changes. It never calls Google Calendar, sends mail or represents an external event. No actual database migration or production integration is enabled.

## Local fictional HTTP API

Only the opt-in fixture mode mounts the following routes. The process-local store holds at most 200 records, with no persistence or personal contact fields. It uses the same scheduling policy and explicit confirmation, but is independent of the disposable MongoDB service; its CRM and appointment projections share one store.

| Method and route | Role |
| --- | --- |
| GET /api/appointments | Viewer, operator, admin |
| POST /api/appointments/availability | Viewer, operator, admin |
| POST /api/appointments | Operator, admin |
| PATCH /api/appointments/reschedule | Operator, admin |
| PATCH /api/appointments/cancel | Admin |

Mutations require explicitConfirmation=true; rescheduling and cancellation require the current revision. Unknown fields are rejected. Responses are fictional and calendar.externalSync is false. Default offline mode disables this route family. Original live routes remain unmounted. Phase 12 unified the CRM and appointment store, and Phase 14 verified the browser calendar and shared state. See [API.md](API.md) and [WEBSITE.md](WEBSITE.md).

## Verification

The durable appointment suite adds five tests covering IST boundaries, explicit confirmation, available slots, conflicts, atomic rescheduling, concurrent revisions, history, cancellation and disconnection. The local access suite adds an HTTP appointment lifecycle test with authorization checks. Database implementation commit fa0380f52eec6e53d569680e022b0261ac8c0126 passed full-stack run 48884141971 and MongoDB run 48884142015 (12 database tests, 39 other tests). Final integrated HTTP implementation commit c0614f48e1825504b1c08ea4d2e46e35d0c8c349 passed [full-stack run 48884331015](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/actions/runs/48884331015) and [MongoDB run 48884331036](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/actions/runs/48884331036). All 52 tests passed: 40 foundation/backend/access/agent/voice and 12 disposable MongoDB tests. This completes Phase 11 within the fictional appointment and disposable database scope. No live appointment, provider operation, or real customer record is involved.

## Phase 12 integration update

The fictional HTTP appointment and CRM booking views now share one state model. The browser has a separate in-memory instance of the same model and scheduling rules. See [CRM.md](CRM.md). The previous standalone sample booking and legacy fixture cancellation route are superseded by the unified revision-checked appointment cancellation route. The durable disposable database verification is unchanged in scope.
