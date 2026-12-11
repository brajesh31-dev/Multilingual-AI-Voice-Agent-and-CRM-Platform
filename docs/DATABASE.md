# Database design and reservation reliability

Phase 7 retains the original Agent, Lead and Booking models and strengthens their schema contracts. No existing account or real customer data is accessed. The only supported connection is an explicitly requested disposable loopback MongoDB database named voxnexus_test; the public HTTP runtime remains offline. Production database configuration and migration remain disabled.

## Model contracts

| Model | Validation and indexes |
| --- | --- |
| Agent | Valid agent/service identifiers, unique agent key, integer service duration of 5–480 minutes, unique service keys, ordered business hours |
| Lead | Required call and agent keys, compound unique agent/call index, bounded contact and summary fields, language enum; transcript and recording references excluded from default query selection |
| Booking | Canonical UTC minute boundaries, exact occupied minute array, bounded interval, known service at service-layer boundary, explicit status, idempotency key and fingerprint |

Lead field selection is not authorization, encryption or a retention policy. Those are subsequent work.

## Atomic reservation algorithm

The reservation service validates the requested service against the original agent catalog and validates duration and the future booking window. The time interval is half-open [start,end). Every occupied UTC minute becomes one element of reservationMinutes; the maximum array length is 480. MongoDB's partial unique compound multikey index agent_minute_unique on (agentKey,reservationMinutes) applies only to confirmed bookings. One insert atomically acquires all minute keys; overlap with any confirmed interval for that agent causes duplicate-key rejection. There is no separate check-then-write as a confirmation mechanism.

A second unique index agent_request_unique on (agentKey,requestKey) makes a replay of the same request return the same record; changing the fingerprint with the same key is rejected. A cancelled request key remains reserved and reports cancelled, not a new confirmation. Cancellation atomically changes status and releases occupancy. Writes request majority acknowledgement and journaling. An ambiguous write failure is not a success response; retry with the same key.

Index creation and the legacy record gate run before initializing the service. A future production migration must validate and backfill all existing records and resolve conflicts before enabling the service. No migration is run against external databases.

## Scope boundaries

The current service stores synthetic reservation metadata, not actual prospects, and is not exposed through HTTP. Business-hour and calendar synchronization, explicit customer confirmation, authenticated booking/cancellation routes, lead synchronization and privacy controls are later phases. The older webhook and CRM modules remain unmounted. The legacy availability helper now rejects database outages and includes bookings spanning the beginning of a search window.

## Verification

GitHub Actions starts a fresh disposable MongoDB 8.0 container, installs the existing locked server dependencies, and runs node --test scripts/check-database.mjs with VOXNEXUS_DISPOSABLE_DB=1. The script refuses a nonempty reservation collection. Tests exercise schema validation, 12 concurrent overlapping requests, eight identical retries, adjacent/different-agent intervals, cancellation, legacy records, disconnection and reconnection. No live provider calls, external calendars or real contact records are used. Both [database verification run 48876513913](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/actions/runs/48876513913) and [full-stack run 48876513894](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/actions/runs/48876513894) succeeded at implementation commit e35dbad2686179f12831e674b96dd8ecc26be19e. Seven real disposable MongoDB tests passed with zero failures, alongside the 18 existing regression tests. The 12-request overlap test admitted one reservation; the eight-request retry test stored one record. This completes Phase 7 within its disposable database scope. No production database, backup, migration or external integration is claimed.
