# Walk through a fictional lead and booking

Use the [published static workspace](https://brajesh31-dev.github.io/Multilingual-AI-Voice-Agent-and-CRM-Platform/) or the [local static quickstart](../README.md#static-workspace-recommended). This exercise does not need an account, microphone, calendar, database, API key, or local backend. The fictional business and slot labels illustrate UI behavior, not current availability. Do not paste names, phone numbers or other information about real people.

## Run the demonstration

| Step | What to do | What to watch |
| --- | --- | --- |
| Preview a conversation | Open Analytics, choose a scenario and one of the three languages, then preview without confirming. To read an interactive scripted conversation instead, use Agent studio. | Preview is read-only. A scripted transcript can be reviewed without making a call or adding a CRM lead. |
| Make a fictional lead | Open CRM and create a sample lead from the provided agent and service catalog. Then move it to Qualified. | Qualification is not a booking and does not reserve a slot. |
| Reserve a sample time | Choose an available sample slot for that lead and explicitly confirm. | The linked appointment appears in Appointments and the lead now displays Booked. |
| Try two changes | Reschedule the same booking, then cancel it. | Rescheduling preserves the booking identity; cancellation releases the slot and restores Qualified. |
| Check data handling | Export fictional JSON, then reload. | The export is a local file. Reload returns the workspace to its starting fixture state; the exported file does not restore it. |

```mermaid
flowchart LR
    Preview[Read-only scripted preview] -->|User chooses to create a sample lead| New[New fictional lead]
    New --> Qualified[Qualified]
    Qualified -->|Confirm an available sample slot| Booked[Booked: derived from an active appointment]
    Booked -->|Reschedule| Booked
    Booked -->|Cancel and release slot| Qualified
```

## Avoid three misleading conclusions

- **A transcript is not a voice integration.** The public route renders approved scripted text. It does not play synthesized speech, ask for the microphone, or contact a provider.
- **A CRM stage is not an independent calendar flag.** Booked is derived from the active linked appointment. Changing an auxiliary field is not how this workspace books or cancels.
- **Counts describe the current fictional workspace.** Current bookings and historical scenario outcomes answer different questions. They are not real customer activity or measures of an agent's production accuracy.

## If a step looks wrong

Use the expected result above to isolate the difference. Reproduce it in a fresh workspace, note the view and the fictional agent/service, and include the release or commit and browser version. For a slot conflict, say whether a selection became unavailable before or after confirmation. For a language mismatch, quote only the short built-in line that helps reproduce it. Never include credentials, imported CRM exports or screenshots containing real records.

See [the CRM state contract](CRM.md), [appointment rules](APPOINTMENTS.md), [agent policies](AGENT-POLICIES.md), and [the testing strategy](TESTING.md).
