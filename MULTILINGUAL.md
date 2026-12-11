# Multilingual voice configuration

The integrated original agent catalog defines English, Hindi and Marathi greetings for eight agent personas. See `server/src/data/agents.js` and `client/src/lib/voiceConfig.js`.

The original provider-facing configuration is retained as source, with assistant identifiers unconfigured. The integration check validates the language keys and service counts without contacting any provider. Actual voice behavior, language transitions and provider compatibility remain Phase 10 work.

Public GitHub Pages demonstrations will use fictional data and simulated interactions. No real calls, recording, booking or external calendar operation is enabled by this source integration.
