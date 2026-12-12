# Pages staging, manual publication and live verification

## Verified Phase 22 implementation

The production build was generated with Vite's explicit base /Multilingual-AI-Voice-Agent-and-CRM-Platform/. The staging workflow copied only client/dist to a read-only test target served by Python's loopback static HTTP server at that exact subpath. No application backend, SPA rewrite, provider credentials or real customer data were used.

At commit c5ef2f71407ecd10d5fde0cd28b51eee92f1f23c, all four required workflows passed:

- [Full-stack CI 48911044548](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/actions/runs/48911044548)
- [Defensive security 48911044552](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/actions/runs/48911044552)
- [Disposable MongoDB 48911044497](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/actions/runs/48911044497)
- [Pages staged verification 48911044540](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/actions/runs/48911044540)

The staging run verified seven allowlisted distribution files and emitted a per-file SHA-256/size manifest with the exact commit and Pages base. The immutable reviewed-pages artifact ID was 16587753360, ZIP digest sha256:65866ecaa1ccec88059c7700741bc7d16b3a12eea21d4136b48c9a2d722ce7f9, size 125501 bytes. This is historical implementation evidence, not permission to deploy an older revision. Each later main revision must pass its own four workflows and supply its own artifact.

The desktop (1440px) and mobile touch viewport (390px) full Chromium journeys exercised all nine views, fictional CRM creation, qualification, booking, rescheduling, cancellation, JSON export, analytics, multilingual scripted text, direct hash routes and navigation. Exported leads and appointments were asserted fictional; reload resets the model to eight leads and zero bookings. Local and session storage and cookies were empty in the test context. The accessibility journey reported zero violations in 14 selected automated axe scans and all nine views reflowed at 320, 390 and 768 CSS pixels. This is emulated Chromium testing, not physical-device or full accessibility certification.

The test harness permits only GET requests to manifest-listed assets at the approved static target, checks response hashes, blocks service workers and WebSockets, counts attempted media/speech APIs across navigation, and fails on unexpected requests or page errors. The no-network CSP is independently probed. The production artifact includes the original MIT and provenance notices and installed bundled-package license texts.

## Manual deployment workflow

Use GitHub Actions → VoxNexus manually gated Pages deployment → Run workflow on main. Supply the exact current main SHA, the successful Pages staged verification run ID for that SHA, and select PUBLISH_REVIEWED_STATIC_SITE. The default confirmation is DO_NOT_DEPLOY. No push trigger publishes a website.

The review job requires the latest successful main run of ci.yml, security.yml, database.yml and pages-stage.yml at the supplied SHA. It checks the current branch and exact SHA, HTTPS and Actions-only Pages configuration, the unique unexpired staging artifact, all file hashes, static allowlist, CSP and notices. It uploads only the reviewed site directory using the Pages artifact action, without rebuilding. The deploy job checks main again after environment approval. The live verification job downloads the reviewed manifest and bytes, checks the canonical HTTPS entry and each of the seven live files, runs the same desktop, mobile and accessibility journeys against live Pages, then repeats the hash check and verifies main has not moved. A failed live check blocks release even if the deployment itself succeeds. No live provider or backend is activated.

## Published live checkpoint

[Pages run 48913736740](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/actions/runs/48913736740) passed review, deploy and verify-live for e55ec1805d9c802412440582faff6cf27db9e18b. It reused staged run 48911269744, artifact 16588458795, without rebuilding. Seven live file hashes and canonical entry matched before and after desktop/mobile Chromium and accessibility checks. [Live site](https://brajesh31-dev.github.io/Multilingual-AI-Voice-Agent-and-CRM-Platform/). The maintainer confirmed the homepage was saved in About after verification. The existing published [v1.0.0](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/releases/tag/v1.0.0) points to the same revision. See [release closeout](RELEASE-v1.0.0.md) for artifact digests and exact evidence. No new deployment is requested by the documentation closeout.

## Release gate for future runtime releases

Before any release, verify the live deployment job and native GitHub security alerts, inspect the exact tag-target source ZIP and TAR archives for restricted paths, secrets, private records and applicable notices, verify branch ancestry and retain unique commits, then require main only and zero open PRs. Do not treat the static artifact review as the source archive audit. No release is created by either Pages workflow.
