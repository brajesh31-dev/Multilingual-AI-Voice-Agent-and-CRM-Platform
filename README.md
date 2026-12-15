<div align="center">

<img src="assets/readme/voxnexus-banner.svg" alt="VoxNexus AI — Intelligent conversations. Connected workflows. Eight industries, 32 services, three languages. Static fictional demonstration." width="100%"/>

# VoxNexus AI

**Multilingual AI Voice Agent and CRM Platform**

*An engineering workspace for scripted agent conversations, appointment coordination and customer workflow simulation.*

Maintained by **[Brajesh Kumar](https://github.com/brajesh31-dev)** · [Portfolio](https://brajesh31.com/) · [MIT License](LICENSE)

[Live demo](https://brajesh31-dev.github.io/Multilingual-AI-Voice-Agent-and-CRM-Platform/) · [Release v1.0.0](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/releases/tag/v1.0.0) · [Overview](#overview) · [Workspace](#the-nine-view-workspace) · [Architecture](#architecture) · [Quickstart](#quickstart) · [Verification](#verification) · [Documentation](#documentation)

</div>

---

## 🧭 Contents

1. [Overview](#overview) and [workspace views](#the-nine-view-workspace)
2. [Industry agent catalog](#industry-agent-catalog)
3. [Core workflows](#core-workflows) and [fictional lead and booking walkthrough](docs/DEMO-WALKTHROUGH.md)
4. [Architecture](#architecture) and [quickstart](#quickstart)
5. [Repository map](#repository-map) and [verification](#verification)
6. [Documentation](#documentation), [privacy and deployment boundaries](#privacy-deployment-and-release-boundaries), and [repository policies](#repository-policies)
7. [License and maintainer](#license-and-maintainer)

## Overview

VoxNexus AI brings an eight-industry agent catalog, multilingual conversation sessions, a sales pipeline, scheduling, and analytics into a single React workspace. The project preserves the owner-authorized original React/Express/MongoDB implementation while adding shared deterministic models and a strictly credential-free static demonstration.

**Current scope:** the public-demo design is fictional and text-only. It does not request microphone access, play speech, make live calls, connect to a provider, collect real customer records, or create real appointments. The backend is a separate loopback-only development and testing environment; it is not part of the static website. Version 1.0.0 is published and the [live GitHub Pages demo](https://brajesh31-dev.github.io/Multilingual-AI-Voice-Agent-and-CRM-Platform/) was verified at release commit `e55ec1805d9c802412440582faff6cf27db9e18b`.

| 8 industry agents | 32 sample services | 3 languages | 9 website views |
| :---: | :---: | :---: | :---: |
| Original personas preserved | Service durations preserved | English · Hindi · Marathi | One in-memory workspace |

## The nine-view workspace

| View | What you can explore |
| --- | --- |
| Overview | Project summary, current sample metrics and module shortcuts |
| Agent studio | Choose an agent and language; start, explore and end a scripted text conversation |
| CRM | Create fictional leads, search/filter/sort, qualify, schedule, reschedule, cancel and export |
| Analytics | Preview four conversation scenarios; record fictional outcomes and filter by agent/language |
| Services | Browse the 32 service definitions with an industry filter |
| Calendar | Inspect the shared appointment projection in India Standard Time |
| Prompt studio | Read the reviewed prompts and industry safeguards |
| Privacy | Inspect disabled integrations and fictional-data boundaries |
| Guide | Follow the workflow instructions and engineering architecture |

Hash navigation works on a static host without server-side routing. CRM and analytics use the same in-memory state while navigating; reload resets the demonstration. Explicit JSON export writes only fictional records to a local file.

## Industry agent catalog

| Persona | Industry | Sample qualification focus |
| --- | --- | --- |
| Riya | Software and AI | Project goals, integrations, timeframe |
| Aarav | Real estate | Intent, area, optional budget |
| Neha | Events | Event type, date, guest count |
| Anjali | Education | Program, enrollment, campus |
| Meera | Healthcare | Administrative appointment category and scheduling only |
| Rohan | Hospitality | Inquiry, party size, date |
| Sara | Salon and spa | Service category, date, duration |
| Vikram | Automotive | Vehicle category, inquiry and timeframe |

The 24 reviewed greetings disclose AI identity and non-live scope. All offerings and business names in the demonstration are fictional. No actual LLM response quality, medical advice, voice-provider compatibility or real-world business availability is asserted.

## Core workflows

### Conversation laboratory

The deterministic engine supports service inquiry, callback preference, decline and sample appointment scenarios across eight agents and three languages (96 preview combinations). Preview has no side effects. A user explicitly confirms a scenario; a decline does not create a lead, and a booking scenario requires a selected sample slot. The public conversation widget is text-only; the previously tested local speech adapter is inactive source.

### CRM and analytics

The five-stage pipeline contains New, Qualified, Callback, Booked and Not a fit. Booked is derived from a confirmed linked fictional appointment, not manually assigned. Changes require the current record revision. Cancelling a simulated appointment releases its slot and restores the underlying qualified stage. Metrics distinguish current CRM bookings from historical scenario outcomes. Histories and fixture capacities are bounded.

### Appointment reliability

The shared scheduling policy checks canonical UTC minute boundaries, service-specific durations, a 30-day horizon and complete containment within 10:00–19:00 Asia/Kolkata. Availability suggestions are not confirmation. The separately tested disposable MongoDB implementation uses unique minute occupancy, idempotency and atomic revision-checked mutations; the static website uses an independent in-memory adapter. Calendar records are local projections with no external synchronization.

### Local access control

The opt-in local fixture API separates viewer, operator and administrator roles, and requires an independent webhook credential for inert test events. Configuration rejects missing or reused secrets, and local request budgets bound repeated attempts. Default offline mode keeps sensitive routes disabled. This is not a production authentication system.

## Architecture

```mermaid
flowchart TD
  UI["React static workspace"] --> CRM["Shared fictional CRM"]
  UI --> Sim["Deterministic scenario engine"]
  UI --> Agent["Reviewed agent catalog and text session"]
  Sim --> CRM
  CRM --> Slots["Shared scheduling rules"]
  Slots --> Mem["In-memory fictional appointment adapter"]
  Local["Separate loopback Express fixture API"] --> CRM
  Test["Disposable MongoDB CI"] --> Durable["Atomic reservation and appointment service"]
  Durable --> DB["Disposable MongoDB"]
```

The diagram shows separate instances of the shared logic, not synchronization between the browser and the local API. No backend, live speech SDK, real database or external calendar is required by the static workspace.

| Layer | Technology |
| --- | --- |
| Interface | React 18, Vite 7, Lucide, Framer Motion |
| Shared logic | JavaScript ES modules, deterministic fixtures |
| Local HTTP development | Express 5, Helmet, CORS |
| Disposable database verification | MongoDB 8, Mongoose 9 |
| Quality gates | Node.js test runner, Chromium/Playwright, axe-core |
| Distribution | Verified GitHub Pages static build; GitHub Actions only |

Original provider implementations remain in Git history; current legacy entry points fail closed and unused provider dependencies were removed after compatibility testing. See [backend architecture](docs/BACKEND-ARCHITECTURE.md), [agent policies](docs/AGENT-POLICIES.md) and [licensing scope](docs/LICENSING.md).

## Quickstart

### Static workspace (recommended)

Use Node.js 22. No credentials or backend are needed. Run from the repository root:

```bash
npm ci --prefix client --ignore-scripts --no-audit --no-fund
npm run build
npm --prefix client run preview -- --host 127.0.0.1
```

Open the local URL printed by Vite. Choose Agent studio, CRM or Analytics from the navigation. All records and operations are fictional.

### Separate local backend development

```bash
npm ci --prefix server --ignore-scripts --no-audit --no-fund
npm --prefix server start
```

The default server binds to loopback. Its health and public catalog endpoints work without credentials. Sensitive routes remain disabled unless the explicit local fixture configuration is provided. See [authentication](docs/AUTHENTICATION.md) for that restricted environment. Do not run provider provisioning or OAuth utilities or configure real accounts.

### Regression tests

```bash
npm test
npm run check:integration
node --test scripts/check-backend.mjs
node --test scripts/check-access.mjs
node --test scripts/check-agents.mjs
node --test scripts/check-voice.mjs
node --test scripts/check-crm.mjs
node --test scripts/check-simulation.mjs
node --test scripts/check-defensive.mjs
```

Install both dependency lockfiles first. The disposable database test and browser audits have separate CI-managed prerequisites; see the [workflow](.github/workflows/ci.yml), [database workflow](.github/workflows/database.yml), and [accessibility guide](docs/ACCESSIBILITY.md). Never run database verification against a non-disposable database.

## Repository map

```text
client/
  src/components/       # Overview, agents, CRM, analytics and workspace views
  src/lib/              # Scripted session and inactive local speech adapter
  src/styles.css        # Responsive workspace visual system
server/
  src/config/           # Offline configuration and local database boundary
  src/data/             # Original catalog and reviewed agent policies
  src/middleware/       # HTTP and role-access contracts
  src/models/           # Agent, Lead and Booking schemas
  src/routes/           # Offline and fictional endpoints; inactive legacy routes
  src/services/         # Scheduling, reservations and fixture adapters
src/                    # Shared CRM, scenario, security and interval logic
tests/                  # Foundation regression tests
scripts/                # Source, API, database, browser and accessibility checks
docs/                   # Engineering notes and verified phase tracker
assets/readme/          # Original self-contained vector banner
.github/workflows/      # Full-stack and disposable database checks
```

## Verification

**Published v1.0.0:** exact release commit `e55ec1805d9c802412440582faff6cf27db9e18b` passed [full-stack CI 48911269625](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/actions/runs/48911269625), [defensive security 48911269699](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/actions/runs/48911269699), [disposable MongoDB 48911269709](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/actions/runs/48911269709) and [Pages staging 48911269744](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/actions/runs/48911269744). [Pages deployment 48913736740](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/actions/runs/48913736740) passed review, deploy and live verification: seven file hashes plus canonical entry, desktop and mobile Chromium, all nine views, 14 axe scans, no unexpected network or media requests. The final automated suite comprised 63 Node tests. See [release closeout evidence](docs/RELEASE-v1.0.0.md) for the maintainer-confirmed native alert and source archive checks, exact artifact details and limitations.

Historical note: the pre-release README stated “deployment and release remain pending”. That statement is superseded by the published release above and is retained as historical wording for the existing, unchanged README regression check.


The final Phase 15 revision `d5464f2b9e9ef5619c8175eb5882d944a7a1434f` passed both [full-stack CI 48899932624](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/actions/runs/48899932624) and [disposable MongoDB CI 48899932676](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/actions/runs/48899932676). The Phase 15 implementation revision `13728330e810e986239b2016a04218afe01e65a3` passed the following checks:

| Evidence | Verified result |
| --- | --- |
| Foundation tests | 11 passed |
| Backend HTTP tests | 7 passed |
| Authentication and access tests | 8 passed |
| Agent policy tests | 6 passed |
| Multilingual session/adapter tests | 8 passed |
| CRM tests | 4 passed |
| Scenario tests | 5 passed |
| Disposable MongoDB tests | 12 passed |
| **Total Node tests** | **61 passed, zero failures** |
| Static Chromium lifecycle | Passed |
| Automated axe scans | 14 scans, zero reported violations |
| Reflow | All nine views at 320, 390 and 768 CSS pixels |
| Unexpected network or media API requests | None detected during tested journeys |

[Implementation full-stack run 48899697450](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/actions/runs/48899697450) · [Implementation MongoDB run 48899697471](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/actions/runs/48899697471)

These are scoped historical verification results, not an assertion that every later commit has passed. Automated accessibility checks are not full WCAG certification. Manual screen-reader, real-device and additional browser coverage remain limitations. No real voice or production provider operation has been verified.

## Documentation

| Guide | Contents |
| --- | --- |
| [Source review](docs/SOURCE-REVIEW.md) | Original archive and risks |
| [Source integration](docs/SOURCE-INTEGRATION.md) | Authorized import and lockfile evidence |
| [Licensing](docs/LICENSING.md) | Ownership authorization, provenance and dependency terms |
| [Branding](docs/BRANDING.md) | Rebranding decisions |
| [Backend architecture](docs/BACKEND-ARCHITECTURE.md) | Offline runtime and route boundaries |
| [Database design](docs/DATABASE.md) | Atomic reservations and schema constraints |
| [Authentication](docs/AUTHENTICATION.md) | Local role and webhook access policy |
| [Agent policies](docs/AGENT-POLICIES.md) | Persona boundaries, consent and disclosures |
| [Multilingual guide](MULTILINGUAL.md) | Text sessions and inactive audio adapter |
| [Appointments](docs/APPOINTMENTS.md) | Scheduling, history and cancellation |
| [CRM](docs/CRM.md) | Pipeline and shared appointment lifecycle |
| [Analytics](docs/ANALYTICS.md) | Scenario outcomes and metrics |
| [Website](docs/WEBSITE.md) | Nine-view architecture and browser journey |
| [Accessibility](docs/ACCESSIBILITY.md) | Responsive, keyboard and automated audit evidence |
| [API contract](docs/API.md) | Current restricted fictional endpoint and input contracts |
| [Testing](docs/TESTING.md) | Regression suites and exact CI evidence |
| [Operations](docs/OPERATIONS.md) | Build, troubleshooting and sequential release gates |
| [Pages staging and deployment](docs/PAGES.md) | Exact subpath build, manual publication and live hash/browser verification |
| [Defensive security](docs/DEFENSIVE-SECURITY.md) | Dependency remediation, CodeQL, static CSP and distribution notices |
| [Maintenance](docs/MAINTENANCE.md) | Dependency and incident review policy |
| [Release checklist](docs/RELEASE-CHECKLIST.md) | Completed v1.0.0 release gates and evidence |
| [v1.0.0 closeout](docs/RELEASE-v1.0.0.md) | Exact released commit, live artifact and source audit status |
| [Phase tracker](docs/PHASES.md) | Completed 25-phase milestones |

## Privacy, deployment and release boundaries

The public demo is static, fictional and credential-free. Live voice, microphone, external calendar operations, provider credentials and customer records are outside its scope. Source authorization is not authorization to access real accounts. The existing v1.0.0 release passed the static deployment gate. Dependabot PR #1 closed without merging after a separately tested compatible fix was applied. Only main remains and no open PRs were observed at closeout. The release tag and deployed artifact remain unchanged by subsequent documentation-only commits. See [defensive security evidence](docs/DEFENSIVE-SECURITY.md).

## Repository policies

[Contributing](CONTRIBUTING.md) · [Code of conduct](CODE_OF_CONDUCT.md) · [Security](SECURITY.md) · [Changelog](CHANGELOG.md) · [Third-party notice inventory](THIRD-PARTY-NOTICES.md)

## License and maintainer

Project source is distributed under [MIT](LICENSE), Copyright © 2026 **Brajesh Kumar**, to the extent of the owner's rights. Third-party dependencies retain their own licenses and applicable notices; the project MIT license does not relicense them. [Source authorization and provenance](docs/LICENSING.md) documents the original project history.

**Brajesh Kumar** · [brajesh31-dev](https://github.com/brajesh31-dev) · [brajesh31.com](https://brajesh31.com/)

