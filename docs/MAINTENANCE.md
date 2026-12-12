# Maintenance policy

The maintainer is Brajesh Kumar. Use the [phase tracker](PHASES.md) for milestone gates and the [release checklist](RELEASE-CHECKLIST.md) before distribution.

For dependencies, inspect the actual advisory, proposed version, peer compatibility and lockfile changes. Prefer a supported compatible fix; do not automatically merge major upgrades or use a forced audit fix. Run the complete application, browser, accessibility and disposable database suites on the selected revision. Retain applicable notices and unique branch work. Review inactive provider dependencies before distributing any build.

For incidents, stop publishing affected artifacts, document the exact revision and isolate the issue with fictional tests. Do not activate a live backend as a workaround. For regressions, fix the root cause and repeat the original assertion. Keep historical evidence separate from current status. Revert only the affected change when necessary; do not rewrite shared history.

Manual review of security alerts, dependency terms, accessibility limitations and repository metadata is separate from automated pass results. No unattended production operation is promised.
