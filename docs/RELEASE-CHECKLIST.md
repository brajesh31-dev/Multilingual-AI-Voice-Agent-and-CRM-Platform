# Release checklist — v1.0.0 completed

Completed historical checklist for [v1.0.0](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/releases/tag/v1.0.0), target `e55ec1805d9c802412440582faff6cf27db9e18b`. Evidence and provenance: [release closeout](RELEASE-v1.0.0.md). Native alert and source archive results are maintainer-confirmed; tag, deployment logs and branch/PR state were independently checked. This checklist does not authorize a new release.

## Before public deployment

- [x] Review dependency advisories, compatibility, lockfile changes and third-party notices, including Dependabot PR #1.
- [x] Verify authorized source and preserved required notices.
- [x] Inspect tracked paths and built artifact for credentials, private material and external service activation.
- [x] Build only the reviewed client static artifact; exclude backend, environment files, private archives, tests and node_modules.
- [x] Test the exact staged artifact under the repository Pages base path: all nine routes, CRM and scenario lifecycle, responsive widths, keyboard and accessibility.
- [x] Verify no external service traffic, microphone, speech synthesis, real bookings or real customer records.
- [x] Verify exact main full-stack and disposable MongoDB checks, and defensive security results.

## Deployment and release

- [x] Deploy the reviewed artifact through the manual GitHub Actions Pages gate only; see [PAGES.md](PAGES.md).
- [x] Verify actual live URL, asset paths, hash navigation, fictional state, browser errors, network/media boundaries and representative accessibility checks.
- [x] Review automated PR changes before applying a tested compatible fix; close only after resolving the relevant issue. Preserve unique work.
- [x] Confirm one main branch, zero open PRs, final security checks and exact final main workflow results.
- [x] Verify deployed revision/artifact corresponds to the immutable v1.0.0 release target; later documentation-only commits do not require redeployment.
- [x] Review native GitHub Dependabot, code scanning and secret scanning alert state — maintainer confirmed zero open findings; dashboard not independently accessible in this closeout.
- [x] Audit exact release source ZIP and TAR separately from staged Pages artifact — maintainer confirmed match to all 123 Git blobs and license/notices.
- [x] Publish an accurate release with scoped notes and cleared assets only.
- [x] Verify release tag, target commit, release URL and live site.

For future releases, do not publish if a blocker remains. The release must be explicitly described as static and fictional; no live voice or production service claims.
