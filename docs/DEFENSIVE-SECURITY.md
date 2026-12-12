# Defensive security and dependency verification

## Boundary

The released design is static, fictional and text-only. Phase 21 replaces dormant executable OAuth, assistant provisioning, Google Calendar and legacy unauthenticated CRM/webhook adapters with fail-closed implementations. Their original source remains in Git history, including pre-change main 7e5670c23251de7bfb1e3dfba69476b9b63f427e. No provider call, account operation, real customer record or calendar event was performed. Tests mount the disabled legacy routes directly and verify 503, test disabled calendar functions, and execute the disabled scripts with an isolated environment. The protected local fixture API and disposable MongoDB service remain separate.

The Vite production build excludes backend routes, persistence and provider/media adapters by module graph. Its CSP denies connect-src, media-src, object-src, worker-src, frame-src and form-action. The browser test verifies a harmless same-origin request is blocked before network traffic. Static scripts are local; inline CSS is permitted for React styling. Meta-delivered CSP has limitations (e.g. it cannot enforce frame-ancestors or disable getUserMedia by itself); the text-only UI and browser tests separately verify no microphone or speech API calls. The development server remains loopback-only. No production service or security certification is claimed.

## Dependency review

| Stage | Client affected packages | Server affected packages | Result |
| --- | ---: | ---: | --- |
| Original audit (48906998589) | 7 | 9 | Failed |
| Vite 7.3.8 first candidate (48906998649) | 5 | Not tested | Browser passed; audit failed |
| Compatible lockfile-only fixes (48907491029) | 0 | 4 | Backend residual findings |
| Full candidate (48907732557) | 0 | 0 | All audits and regression checks passed |
| Promoted main 31e795c | 0 | 0 | All main workflows passed |

The proposed Dependabot PR #1 changes Vite to 8.4.2 without its lockfile or React plugin compatibility update. The current React plugin 4.7.0 supports Vite majors 4–7. The reviewed alternative uses Vite 7.3.8, Express 5.3.0, Mongoose 9.13.4 and MongoDB driver 7.9.1. The candidate removed unused @vapi-ai/web, googleapis and node-fetch only after a source reference check, then applied non-forced advisory fixes. No forced audit fix was used. The entire static browser, accessibility, model/API and disposable database suite passed on the candidate. The workflow retained five checksummed dependency/notice inputs as five bot-authored commits on review/dependencies-48907732557, head 31e795c3cb68ed8600181e7147f109c250508d94. The comparison against main 4e13c9df9eb4fa7e88f4d68e7aa9cb16a034d8dc showed only the two manifests, two lockfiles and regenerated notice inventory, with no diverging main changes. Main was fast-forwarded without force; no Dependabot merge or branch deletion. The dependency inventory now covers 207 locked entries, down from 256, and preserves the prior notice prose and historical provenance.

## Static distribution and license review

Build inspection lists framer-motion 11.18.2 (MIT), lucide-react 0.453.0 (ISC), motion-dom 11.18.1 (MIT), motion-utils 11.18.1 (MIT), react-dom and react 18.3.1 (MIT), scheduler 0.23.2 (MIT) and Vite 7.3.8 (MIT, build helper). The build copies the actual installed license/notice files for the package graph and Vite helper into THIRD-PARTY-NOTICES.txt, and preserves the original project LICENSE.txt and SOURCE-NOTICE.txt. The seven-file static output passes an allowlist and local asset/CSP/notice validation. This review applies to the inspected static output, not redistribution of node_modules or a production backend. Final Pages-base staging and live verification repeated the inspection successfully at the v1.0.0 checkpoint.

## Exact evidence

At 0215663172d956686e0fa6beca50ac749b3091a3:
- [Full-stack CI 48908530603](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/actions/runs/48908530603): passed, including 51 non-database Node tests, two Chromium journeys, 14 axe scans, CSP and static artifact checks.
- [Disposable MongoDB 48908530556](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/actions/runs/48908530556): 12 tests passed.
- [Defensive security 48908530557](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/actions/runs/48908530557): zero CodeQL SARIF results for JavaScript/TypeScript and Actions, zero npm audit findings in both lockfiles, 116 tracked text files passed the high-confidence credential signature check.
- [Candidate workflow 48907732557](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/actions/runs/48907732557): compatible audited dependency candidate and original browser journeys passed.

The initial accessibility test after CSP introduction failed because keyboard assertions ran before React mount; the test now waits for the skip control to exist without changing the keyboard expectation. Axe is injected through the local test harness without relaxing CSP. The initial strict SARIF verification failed because it assumed a checkout-relative output directory; the corrected workflow reads the CodeQL action's actual output path. Neither failure was suppressed.

The credential scanner is limited to high-confidence signatures in the current tracked tree. It does not establish a clean full Git history, native GitHub secret-scanning dashboard, or universal security. At the v1.0.0 closeout the maintainer confirmed zero open native code scanning, Dependabot and secret scanning findings; the dashboard itself is not available to this connector. Exact staged/live artifact verification passed. The maintainer confirmed the homepage setting. These findings do not certify full Git history or production security.

## Post-remediation PR status

Dependabot closed PR #1 without merging on 2026-12-12 at 00:47:47 UTC, with a bot comment that the proposal was no longer needed. The original one-file proposal commit ad05826703d9c357727e60f6dde0b2b56409ac65 was fetched successfully after closure. Zero open PRs were observed. The automated branch is no longer listed; no branch deletion was initiated by this assistant. The separately tested review branch contained five commits incorporated into main. It was subsequently removed; only main and zero open PRs were independently observed at closeout. See [release evidence](RELEASE-v1.0.0.md).
