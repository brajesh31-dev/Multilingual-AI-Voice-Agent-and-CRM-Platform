# Verification and test strategy

VoxNexus has separate test scopes: pure models, credential-free loopback HTTP, disposable database verification, and a production-built static browser workspace. None authorizes real provider operations or use of customer records.

| Suite | Current coverage |
| --- | --- |
| npm test | Foundation identity, security and interval rules (11) |
| scripts/check-backend.mjs | Runtime configuration, catalog, errors, CORS and route boundary (7) |
| scripts/check-access.mjs | Local credentials, role policy, rate limiting and fictional appointment lifecycle (8) |
| scripts/check-agents.mjs | Reviewed catalog, prompts, disclosures and consent (6) |
| scripts/check-voice.mjs | Three-language session lifecycle and mocked inactive speech adapter (8) |
| scripts/check-crm.mjs | Shared lead and appointment state, export and conflict rollback (4) |
| scripts/check-simulation.mjs | Scenario preview matrix, outcomes and filtered metrics (5) |
| scripts/check-defensive.mjs | Fail-closed legacy provider and CRM entry points (2) |
| scripts/check-static-artifact.py | Static file allowlist, local assets, CSP and actual license texts |
| scripts/check-secrets.py | High-confidence tracked-tree credential signatures |
| scripts/check-database.mjs | Disposable MongoDB schema, atomic booking and revision-checked mutations (12) |
| scripts/check-source-integration.mjs | Credential-free original catalog and health smoke test |
| scripts/check-crm-browser.mjs | Nine-view Chromium journey and shared fictional state |
| scripts/check-accessibility.mjs | 14 axe scans, keyboard, modal focus and responsive reflow |
| scripts/check-readme.py | Local documentation navigation and original banner integrity |

The full-stack workflow installs locked dependencies, builds the frontend, checks backend syntax, runs all non-database Node suites and browser scenarios, verifies the README and inspects restricted tracked paths. Browser tooling is isolated from application dependencies. The MongoDB workflow starts a fresh disposable MongoDB 8 container with synthetic test data. It never connects to an existing account.

## Reproduction

Use Node 22 and Python 3 for the documentation checks. From the root, install both dependency lockfiles using npm ci --prefix client and npm ci --prefix server with --ignore-scripts --no-audit --no-fund. Run npm test, npm run build and npm run check:integration. Execute the non-database suites with node --test and their respective file paths. Use the exact workflow configuration for isolated Chromium/axe setup. Database verification must run only against the explicit disposable test configuration. Never point tests at real infrastructure.

## Pass criteria

Required runs must report success for the exact reviewed main revision. Browser scenarios fail on page errors, unexpected network requests, media API invocation or failed user-facing controls. Accessibility checks target selected automated WCAG 2.0/2.1 A/AA rules; manual screen-reader and physical-device validation remain distinct. An intermediate green run is historical evidence, not proof a later revision is green.

## Evidence

Phase 16 final main revision 0c4bcdf586287abb3bae72c4f8f447eaf0f78093 passed [full-stack CI 48900675977](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/actions/runs/48900675977) and [MongoDB CI 48900675911](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/actions/runs/48900675911). The verified implementation had 61 Node tests, two Chromium scenarios, 14 zero-violation automated accessibility scans, and a documentation integrity check. Earlier exact phase evidence is retained in the [phase tracker](PHASES.md).

## Phase 21 evidence

See [DEFENSIVE-SECURITY.md](DEFENSIVE-SECURITY.md) for the exact 63-test result, static artifact and zero npm/CodeQL findings at 0215663. The candidate and main both passed their own browser tests.

## Released v1.0.0 verification

The exact release checkpoint passed all four workflow gates (63 Node tests) plus manual Pages deployment 48913736740, seven live file hashes and canonical entry, desktop/mobile Chromium and 14 axe scans. See [release evidence](RELEASE-v1.0.0.md) for exact revision and links. Later documentation-only checks do not imply a new deployed artifact.

## Limitations

Real speech, LLM behavior, production accounts, external calendar synchronization and actual customer booking are intentionally unverified and disabled. Automated scans do not establish full accessibility or production security certification. Final dependency, static artifact and live Pages checks passed for the released fictional scope; repeat for future runtime releases.
