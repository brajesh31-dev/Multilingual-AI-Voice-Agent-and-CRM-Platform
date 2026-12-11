# Static website workspace

The application uses seven hash-based views so static hosts need no server-side rewrite. The homepage is the original agent gallery; Demos, Catalog, CRM, Calendar, Analytics, Guide and Privacy remain available in the same navigation. Invalid hashes fall back to Demos. The React workspace keeps fictional state across view changes; a document reload resets it.

| View | Function |
| --- | --- |
| Demos | Eight original personas; three-language scripted text conversation |
| Catalog | All 32 service definitions with industry filter |
| CRM | Five-stage pipeline and appointment mutations |
| Calendar | Read-only, filtered appointment projection in IST |
| Analytics | Four scenario outcomes and filtered history |
| Guide | Project architecture and links to internal views |
| Privacy | Static-only and fictional-data boundaries |

The original automatic intro has been removed from the runtime to make the primary entry immediate; its source remains available. The public conversation UI is text-only. No speech synthesis or recognition, microphone, audio recording or SDK connection is invoked. The previously tested local speech adapter remains inactive development source. No external calendar, provider, backend or credential is required by the website.

The Chromium scenario in scripts/check-crm-browser.mjs verifies the actual built homepage, all seven views, service filtering, shared calendar projection, browser history, hash navigation, Hindi text dialogue and absence of the former playback control. It also checks mobile document width and unexpected network requests. Accessibility and final deployment reviews remain separate gates.
