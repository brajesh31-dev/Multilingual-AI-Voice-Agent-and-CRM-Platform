# Fictional CRM and sales pipeline

## Architecture

The reviewed eight-agent catalog seeds eight fictional leads, one per industry. The shared src/crm.js state model uses the appointment adapter as its single booking source. In the opt-in local HTTP API it is instantiated per server; in the browser it is instantiated in memory with the application workspace. These are separate demo instances, not synchronized stores. Neither accepts real contact information or uses an external database, calendar, provider or credentials in the browser.

The original five stages are retained: new, qualified, callback, booked, not_fit. Valid manual moves are new to qualified/callback/not_fit; qualified to callback/not_fit; callback to qualified/not_fit; not_fit to new. Booked is derived only from a confirmed linked fictional appointment. Manual changes require the current revision. A linked lead cannot be moved manually while an appointment is active. Cancellation restores the underlying qualified stage, and the lead and appointment histories record the corresponding actions. Rescheduling preserves the appointment identity and changes only the selected interval. Standalone fictional appointments generate a matching lead only after successful reservation; retries do not create additional leads. CRM totals and per-agent conversion are derived from the same state. Conversion means current booked fictional leads divided by all fictional leads, not real sales performance.

The shared model caps leads at 250 and appointments at 200; activity histories retain 20 changes. Export returns copies of the fictional records and contains no credential or real contact fields. This is not a permanent audit trail or production CRM.

## User-facing workspace

Open the built application, choose CRM in the navigation, add a sample lead using a catalog agent and service, search/filter/sort the pipeline, move the sample lead to Qualified, select an available sample time, and explicitly confirm the simulation. The Appointments view supports rescheduling and cancellation. The pipeline and metrics update from the same store. Export fictional JSON creates a local browser file only. Navigating between workspace views retains state; reloading discards it. No operator credentials are required or collected by this browser-only demo. All actions are fictional; server-side authorization is separate.

The original agent gallery now uses the reviewed local catalog rather than fetching an API, and remote font links have been removed. These changes support verification of the built homepage and CRM without external requests. The reviewed fictional static workspace was subsequently published with v1.0.0. See the [live deployment evidence](PAGES.md#published-live-checkpoint) and the [fictional lead and booking walkthrough](DEMO-WALKTHROUGH.md). The restricted loopback API remains separate and is not deployed with the site.

## Protected local API

Viewer can read leads, bookings, stats and availability. Operator and admin may add sample leads, change allowed stages with revision and book/reschedule. Admin alone can cancel and export. POST /api/leads accepts only agentKey and serviceKey; PATCH /api/leads/:id accepts status and revision. POST /api/appointments accepts an optional leadId. /api/bookings and /api/appointments read the same linked appointment store. The previous independent sample booking and its separate cancel route have been removed; use PATCH /api/appointments/cancel with the current appointment revision and explicit confirmation. No real PII fields are accepted.

## Verification

Run node --test scripts/check-crm.mjs and node --test scripts/check-access.mjs after installing locked server dependencies. The CRM suite covers catalog, manual stages, revision checks, linked booking/cancellation, conflict rollback and export. The browser test scripts/check-crm-browser.mjs opens the Vite production preview via Chromium, tests the actual navigation and CRM controls, and fails on page errors, unexpected network requests or mobile document overflow. Browser tooling is installed in an isolated temporary CI directory rather than altering app dependencies. No backend is started for the browser test.

## Verified implementation

At commit `4d44ff04ddeb528f042033b599ebb8661801316a`, [full-stack CI 48891042886](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/actions/runs/48891042886) and [disposable MongoDB CI 48891042869](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/actions/runs/48891042869) passed. All 44 non-database Node tests and 12 disposable MongoDB tests passed. Chromium passed actual static homepage navigation, lead creation, filtering, qualification, booking, rescheduling, cancellation, export, mobile document width and absence of API/external requests during the tested journey. The preceding browser run 48890822528 failed because the slot selector matched two elements; the locator was scoped to the scheduling dialog and rerun without dropping assertions. This verifies Phase 12 in its fictional scope; no production CRM, live providers or public deployment is claimed.
