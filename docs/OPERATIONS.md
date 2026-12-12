# Development, build and release operations

## Environment boundaries

| Environment | Purpose | Allowed data and integrations |
| --- | --- | --- |
| Static browser preview | Nine-view project demonstration | Generated sample data in memory; no backend, credentials, live service traffic or media capture |
| Default local HTTP | Liveness and catalog development | Loopback, no provider credentials |
| Opt-in local fixture HTTP | Role-protected fictional API testing | Temporary local-only tokens and synthetic records; no live provider or calendar |
| Disposable MongoDB CI | Schema and atomic reservation regression tests | Fresh loopback test database, synthetic records only |
| Verified GitHub Pages | Reviewed static artifact | Same static fictional boundary; no server or provider credentials |

Use Node.js 22 and the committed lockfiles. The public build is intentionally separate from the server source and tests. Do not run the original OAuth/provisioning utilities or activate external integrations.

## Static build and preview

From the root, run npm ci --prefix client --ignore-scripts --no-audit --no-fund, then npm run build. Run npm --prefix client run preview -- --host 127.0.0.1 and open the printed local URL. No environment file or backend is needed. The browser resets fictional state on reload; local JSON export is an explicit download only.

## Troubleshooting

| Symptom | Safe resolution |
| --- | --- |
| No sample slots | Select a valid service and future IST window; the interval must fit the business hours |
| Stale revision | Refresh the visible fictional record and explicitly retry |
| Reservation conflict | Select another sample slot; do not assume confirmation |
| 503 readiness response | Expected in the offline backend; live integration readiness remains disabled |
| Local fixture 401/403 | Check the documented role configuration without sharing credentials |
| Missing provider voice | Not a public-demo feature; use the scripted transcript |
| Unexpected browser network or media request | Stop the release; inspect the import graph and browser test evidence |
| CI failure | Inspect the exact revision and failed step; fix and rerun without weakening the assertions |

The existing [v1.0.0 release](RELEASE-v1.0.0.md) and verified live site remain pinned to the released commit. Documentation-only closeout does not redeploy or retag.

## Future release gate sequence

1. Complete documentation, repository support files and metadata.
2. Review dependencies, notices, static artifact composition and defensive controls.
3. Verify regression and browser checks on the exact reviewed main revision.
4. Build and deploy only the reviewed static artifact through GitHub Actions. No backend or external service activation.
5. Inspect the live static entry point and navigation, network/media boundaries and accessibility.
6. Review automated dependency PRs for compatibility and security. Preserve unique work. Finalize main-only branch state before release.
7. Publish release notes and only the cleared static artifact/source scope after all gates pass.

The project is not a production voice or customer management service. Do not represent CI, static preview or simulated events as real operations. No live release has been authorized beyond the static fictional scope.
