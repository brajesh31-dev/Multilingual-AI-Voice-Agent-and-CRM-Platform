# Static website workspace

The application uses nine hash-based views so static hosts need no server-side rewrite. The homepage is the overview, with the original agent gallery accessible from Agent studio. Invalid hashes fall back to Overview. Existing #guide and #privacy links are retained, and #docs and #integrations resolve to those views. One fictional CRM and scenario state is shared across view changes; document reload resets it.

| View | Function |
| --- | --- |
| Overview | Workspace entry, sample metrics, module shortcuts |
| Agent studio | Eight original personas; three-language scripted text conversation |
| Services | All 32 service definitions with industry filter |
| CRM | Five-stage pipeline and appointment mutations |
| Calendar | Read-only, filtered appointment projection in IST |
| Analytics | Four scripted outcomes and filtered history |
| Prompt studio | Read-only reviewed policies for eight agents |
| Guide | Project architecture and internal navigation |
| Privacy | Fictional-data boundaries and disabled integration status |

The original automatic intro is no longer required to enter the workspace. An optional replay preserves the original motion presentation with fictional-only copy. The public conversation UI is text-only. No speech synthesis or recognition, microphone, audio recording or SDK connection is invoked. The previously tested local speech adapter remains inactive development source. No external calendar, provider, backend or credential is required by the website.

The consolidated Chromium scenario in scripts/check-crm-browser.mjs checks the actual built homepage, all nine views, service and calendar filtering, prompt inspection, shared CRM and analytics state, browser history, hash navigation, Hindi text dialogue and absence of the former playback control. It also checks mobile document width and unexpected network requests. Phase 15 subsequently completed the scoped automated accessibility and responsive UX review; see [ACCESSIBILITY.md](ACCESSIBILITY.md). Final deployment review remains separate.

Phase 14 passed at implementation commit `a82c5e192c32d3ea44ae70e6ed401d140cd02838`: [full-stack CI 48896495666](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/actions/runs/48896495666) and [disposable MongoDB CI 48896495626](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/actions/runs/48896495626). All 61 Node tests and the consolidated nine-view Chromium journey passed. Concurrent workspace edits were reconciled without deleting the filtered catalog, calendar, guide or privacy modules. The verified static preview did not start a backend, invoke speech or microphone APIs in the tested journey, or make unexpected network requests. This is historical Phase 14 evidence. Phase 15 accessibility verification is documented separately; defensive security and public deployment remain gated.
