# Release v1.0.0 — closeout evidence

Published release: [v1.0.0](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/releases/tag/v1.0.0). Release tag target: [e55ec1805d9c802412440582faff6cf27db9e18b](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/commit/e55ec1805d9c802412440582faff6cf27db9e18b). Verified live demonstration: [VoxNexus AI](https://brajesh31-dev.github.io/Multilingual-AI-Voice-Agent-and-CRM-Platform/).

The released website is strictly static, fictional and text-only. It includes eight agents, 32 services, three languages and nine views. No public backend, live calls, speech playback, microphone, external calendar, provider credentials, real bookings or customer records are supported. The local Express fixture API is a separate loopback-only development/test environment; disposable MongoDB is used only for isolated verification. The browser uses independent in-memory fixtures that reset on reload.

## Exact release checkpoint

| Gate | Evidence |
| --- | --- |
| Full-stack CI | [48911269625](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/actions/runs/48911269625) — passed |
| Defensive security | [48911269699](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/actions/runs/48911269699) — passed |
| Disposable MongoDB | [48911269709](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/actions/runs/48911269709) — passed |
| Pages staging | [48911269744](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/actions/runs/48911269744) — passed |
| Manual deployment and live verification | [48913736740](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/actions/runs/48913736740) — review, deploy and verify-live all passed |

The review job used staged artifact 16588458795 (125500 bytes; SHA-256 49999ba6feb91aca2bdbbbcf150faa0b16e55b492f8d20c20ef990959cdd3f52). The deployment artifact was 16590221365 (123631 bytes; SHA-256 ed4d454a01083e2fb35826fc779d0ac71cade38e18afba84fac5c7f74f6eb3eb). Live verification compared all seven files and the canonical entry against the staged manifest before and after full desktop and mobile Chromium journeys. All nine views, 14 automated axe scans, 320/390/768px reflow, fictional export/reset, keyboard focus and no unexpected network/media requests passed. These are scoped automated results, not production security or accessibility certification.

## Final release review

- The tag target and main-only branch state were independently confirmed through the GitHub connector at closeout; zero open PRs. Dependabot PR #1 closed unmerged after the compatible replacement was integrated. The reviewed dependency branch was already incorporated into main before removal.
- The verified Pages URL saved in About was independently confirmed by [read-only metadata rerun 48904418700](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/actions/runs/48904418700) (job 150447192554). The maintainer reports the published release, zero open native code scanning, Dependabot and secret scanning findings, and completed source ZIP/TAR comparison against all 123 Git blobs including the license and required notices. The current connector does not expose the release listing, native alert dashboards or source archive audit results, so these are maintainer-confirmed release checks, not a newly repeated audit.
- Source archives: [ZIP](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/archive/refs/tags/v1.0.0.zip) and [TAR.GZ](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/archive/refs/tags/v1.0.0.tar.gz). The reported archive comparison applies to the tag target, not to a later documentation commit. It is separate from the seven-file static Pages artifact.

## Post-release documentation boundary

This closeout updates Markdown documentation on main only. The release tag, live artifact and runtime/source files are unchanged. Main may therefore advance beyond the immutable release checkpoint; normal CI on documentation commits does not imply a new deployment or release. Preserve the tag and existing live site. No second release, redeployment, runtime changes or branch mutations are part of this closeout.

See [Pages](PAGES.md), [release checklist](RELEASE-CHECKLIST.md), [security evidence](DEFENSIVE-SECURITY.md) and [phase tracker](PHASES.md).
