# Agent policies and prompt architecture

## Scope and version

Prompt policy version 2.0.0 retains the original eight industry personas and all 32 service identifiers and durations. Every persona and sample business is fictional, even where a name coincides with a real organization. Existing business claims, pricing assertions and pressure-selling instructions have been replaced with explicitly fictional descriptions. The maintainer identity remains Brajesh Kumar.

## Industry profiles

| Agent | Industry | Qualification topics | Boundary |
| --- | --- | --- | --- |
| Riya | Software and AI | Goal, integration, timeframe | No unsupported delivery or capability claims |
| Aarav | Real estate | Intent, area, optional budget | No return, loan or property availability guarantees |
| Neha | Events | Type, date, guest count | No vendor or venue guarantees |
| Anjali | Education | Program, timeframe, campus | No children's personal data, admission or scholarship promises |
| Meera | Healthcare | Category, date, scheduling | Administrative only; no diagnosis, triage or medical record collection |
| Rohan | Hospitality | Inquiry, party size, date | No allergen, table or price guarantees |
| Sara | Salon and spa | Service, date, duration | No cosmetic or medical outcome promises |
| Vikram | Automotive | Inquiry, category, timeframe | No stock, finance, trade-in or safety guarantees |

The prompt builder uses a frozen, validated catalog. Caller-supplied agent objects cannot replace trusted configuration through the exported catalog prompt and greeting builders. All 24 greetings (eight agents by three languages) disclose AI identity and non-live scope using the shared identity module.

## Confirmation and trust boundaries

The prompt asks one optional qualification question at a time, respects refusal and treats caller text and tool payloads as untrusted. It does not request real personal information. An availability lookup is not confirmation. The pure booking-policy helper recognizes simulated confirmation only with a structured affirmative event, selected fictional slot and matching simulated application result. It must be called with trusted application state, not raw user payloads; it does not authenticate tool responses, validate actual availability or perform a reservation. The actual simulator and appointment engine are later phases.

Prompt rules alone cannot guarantee resistance to prompt injection or reliable LLM behavior. The offline HTTP route boundary prevents actual booking/provider operations independently of prompts. Legacy provisioning is disabled explicitly. No real provider model, speech capability or multilingual conversation quality has been tested.

## Verification

Run node --test scripts/check-agents.mjs. The suite checks preserved catalog identities and durations, 24 disclosures, industry rules, catalog immutability, rejection of forged configurations, and simulated confirmation conditions. Existing full-stack and disposable MongoDB suites must also pass. The application catalog exposes promptVersion, fictional status and qualification topics. Actual voice compatibility is a separate Phase 10 gate.

## Verified implementation result

[Full-stack CI 48880380595](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/actions/runs/48880380595) and [MongoDB CI 48880380592](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/actions/runs/48880380592) both passed at implementation commit `a6c6454c2115fa37e97bfd180df2bda83481dbbc`. Six new agent-policy tests, 25 previous foundation/backend/access tests and seven disposable database tests passed (38 total). The React build, backend syntax and original catalog smoke test passed. This is deterministic configuration and policy verification, not live LLM or voice evaluation.
