# VoxNexus AI — Multilingual AI Voice Agent and CRM Platform

**Intelligent conversations. Connected workflows.**

Maintained by **[Brajesh Kumar](https://github.com/brajesh31-dev)** · [Portfolio](https://brajesh31.com/)

A multilingual voice-agent and customer workflow project targeting agent configuration, appointment coordination, lead management and conversation simulation.

## Current development scope

The supplied archive was reviewed privately. It includes a React/Vite frontend, Express backend, MongoDB models, eight industry personas, multilingual voice configuration and optional calendar integration. The owner has explicitly authorized modification and public redistribution under MIT. The authorized React frontend and Express backend source, including the original agent catalog, CRM, booking services and MongoDB models, have been integrated. Both original dependency lockfiles were restored exactly, committed separately and verified. The original React production build, backend syntax and credential-free health/catalog integration checks passed in [run 48866278665](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/actions/runs/48866278665). See [source integration](docs/SOURCE-INTEGRATION.md) and [licensing](docs/LICENSING.md). The application is not yet a deployed live voice service.

The intended public demonstration will use fictional records, no provider credentials, no live outbound calls and no real appointment creation. Authorized live integrations require explicit setup, authentication and verified booking behavior. The refactored backend currently operates in offline mode only: loopback binding, no provider credentials, public catalog and liveness endpoints, and disabled private CRM, availability and webhook routes. See [backend architecture](docs/BACKEND-ARCHITECTURE.md). The [database design](docs/DATABASE.md) adds atomic minute-indexed reservations, idempotency and cancellation, verified against disposable MongoDB in CI; it does not enable live booking. Do not expose it publicly or enable live services until later security and reliability gates pass.

## Development

Use Node.js 22. Install the two committed dependency lockfiles with npm ci --prefix client and npm ci --prefix server. Run the backend from the server directory with npm start; no credentials are needed for offline development.

```bash
npm test
npm run build
npm run check:integration
node --test scripts/check-backend.mjs
```

No external API credentials are required for foundation tests. The full-stack integration workflow verified the original dependency locks, frontend build and credential-free loopback health/catalog checks; ongoing CI will repeat the checks on committed source.

## Documentation

- [Source review and publication scope](docs/SOURCE-REVIEW.md)
- [25-phase implementation tracker](docs/PHASES.md)
- [License](LICENSE)

## License

MIT for owner-authorized project source and newly developed software and documentation to the extent of the copyright holder's rights. Copyright 2026 Brajesh Kumar. This does not relicense third-party libraries, external assets or provider accounts.

GitHub: brajesh31-dev · Branding: brajesh31.

## Local authorization verification

The opt-in fictional CRM mode supports viewer, operator and administrator roles with separate webhook authentication. See [authentication](docs/AUTHENTICATION.md). All seven access-control tests passed in [full-stack CI 48878850166](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/actions/runs/48878850166). Live CRM and provider routes remain disabled.

## Industry agent policies

The eight original personas and 32 service definitions retain their identifiers and durations. [Prompt policy v2.0.0](docs/AGENT-POLICIES.md) defines industry-specific qualification topics, 24 AI disclosures, fictional catalog labeling, consent and simulation confirmation rules. Six policy tests passed in [CI 48880380595](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/actions/runs/48880380595). Live provisioning is disabled; actual speech and LLM behavior are not verified.

## Multilingual voice laboratory

The original voice widget now offers English, Hindi and Marathi scripted sessions with explicit language switching, bounded in-memory transcripts, mute, reset and optional playback using matching voices reported local by the browser. [Multilingual guide](MULTILINGUAL.md) describes the scope. Eight new adapter/session tests passed in [CI 48881646265](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/actions/runs/48881646265); actual speech output and live recognition/provider compatibility are not verified.

## Appointment engine

[Appointment workflow](docs/APPOINTMENTS.md) adds IST business-hour validation, service-specific availability, confirmed reservations, atomic revision-checked rescheduling and cancellation, bounded change history and simulated calendar projection. Protected local fictional appointment endpoints and the disposable MongoDB workflow passed [full-stack CI 48884331015](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/actions/runs/48884331015) and [MongoDB CI 48884331036](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/actions/runs/48884331036). No external calendar operation is enabled.

## Fictional CRM workspace

[CRM and sales pipeline](docs/CRM.md) describes the five-stage browser-only pipeline, sample lead creation, unified fictional appointment lifecycle, per-agent totals and local JSON export. The protected local HTTP API uses the same state model in a separate instance. No real customer records, backend or credentials are required by the browser demo. Public deployment remains gated on complete review.

## Static website workspace

The [nine-view workspace](docs/WEBSITE.md) includes Overview, Agent studio, CRM, Analytics, Services, Calendar, Prompt studio, Privacy and Guide. The public-demo design uses scripted text only; the previously tested local speech adapter is inactive. The browser keeps fictional CRM and scenario state in memory without provider credentials, backend requests, audio or microphone access. Full-stack [CI 48896495666](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/actions/runs/48896495666) and [MongoDB CI 48896495626](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/actions/runs/48896495626) passed at the consolidated Phase 14 implementation revision. The public Pages deployment is still gated.
