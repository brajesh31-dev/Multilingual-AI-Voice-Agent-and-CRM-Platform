# Fictional analytics and conversation simulation

The browser workspace holds one CRM and one scenario engine for the lifetime of the page. Navigating between the agent gallery, CRM and analytics preserves sample state. Reloading discards it. There is no analytics tracker, network transport, storage of real customer records, live model or calendar connection.

## Scenario laboratory

Eight agents, three languages and four scripted scenarios produce 96 agent-language-scenario combinations. Service choices are validated against the original catalog. Each preview consists of a disclosed AI greeting, fixed fictional visitor question and scripted reply. The preview has no side effects. Confirm and run explicitly to record the scenario.

| Scenario | Recorded outcome | CRM effect |
| --- | --- | --- |
| Service inquiry | Qualified | Creates and qualifies one sample lead |
| Callback preference | Callback | Creates a fictional callback-stage lead; no communication |
| Decline | Declined | No lead or appointment created |
| Sample appointment | Booked | Requires selected slot and explicit confirmation; shared CRM creates linked simulated reservation |

A failed or conflicting booking adds neither a lead nor a recorded scenario. The history is capped at 100 runs. Transcript content comes from fixed scripts rather than user text. History copies cannot mutate internal records.

## Metrics

The analytics panel derives session count, outcome counts, language distribution and counts by agent from recorded scenarios. Agent and language filters are intersected. Historical booking rate is booked outcomes divided by matching recorded scenarios, rounded to an integer percentage (zero when no matching records). Cancellation does not rewrite historical outcomes. The separate current CRM bookings KPI is explicitly unfiltered and reflects actual current fictional reservation state.

## Verification

The Node suite in scripts/check-simulation.mjs covers the complete 96-combination preview matrix, all four outcomes, linkage, history, filtering, consent and conflicts. The Chromium production-preview test extends the existing actual-entry CRM journey with scenario execution, filtering, cross-view state and network checks. The browser never starts the local HTTP backend. Physical speech and real provider behavior are out of scope.

## Verified result

Implementation commit `952168dcce30dc355b23b4b1e4e8b52f7f3b6cd9` passed [full-stack CI 48895597177](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/actions/runs/48895597177) and [MongoDB CI 48895597258](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/actions/runs/48895597258). All 49 non-database tests and 12 disposable database tests passed. Chromium exercised the actual static homepage, CRM and analytics scenario lifecycle, filters, shared state, export, mobile document width and zero unexpected network requests. Earlier run 48895393113 detected mobile overflow; the expanded navigation and analytics layout were corrected, and the original width assertion passed on rerun. No live speech, provider or production operation is claimed.
