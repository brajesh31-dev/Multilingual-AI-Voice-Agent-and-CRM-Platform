# Release checklist

No item is complete merely because a plan or configuration exists. Record exact revisions and workflow evidence in the tracker.

## Before public deployment

- [ ] Review dependency advisories, compatibility, lockfile changes and third-party notices, including Dependabot PR #1.
- [ ] Verify authorized source and preserved required notices.
- [ ] Inspect tracked paths and built artifact for credentials, private material and external service activation.
- [ ] Build only the reviewed client static artifact; exclude backend, environment files, private archives, tests and node_modules.
- [ ] Test the exact staged artifact under the repository Pages base path: all nine routes, CRM and scenario lifecycle, responsive widths, keyboard and accessibility.
- [ ] Verify no external service traffic, microphone, speech synthesis, real bookings or real customer records.
- [ ] Verify exact main full-stack and disposable MongoDB checks, and defensive security results.

## Deployment and release

- [ ] Deploy the reviewed artifact through the manual GitHub Actions Pages gate only; see [PAGES.md](PAGES.md).
- [ ] Verify actual live URL, asset paths, hash navigation, fictional state, browser errors, network/media boundaries and representative accessibility checks.
- [ ] Review automated PR changes before applying a tested compatible fix; close only after resolving the relevant issue. Preserve unique work.
- [ ] Confirm one main branch, zero open PRs, final security checks and exact final main workflow results.
- [ ] Verify deployed revision/artifact corresponds to final main, rerunning deployment if required.
- [ ] Review native GitHub Dependabot, code scanning and secret scanning alert state; record actual access limitations.
- [ ] Audit exact final source ZIP and TAR archives separately from the staged Pages artifact, verifying restricted paths, secrets, private records and required notices.
- [ ] Publish an accurate release with scoped notes and cleared assets only.
- [ ] Verify release tag, target commit, release URL and live site.

Do not publish a release if a blocker remains. The release must be explicitly described as static and fictional; no live voice or production service claims.
