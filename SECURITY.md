# Security policy

## Supported scope

VoxNexus is an unreleased development project. The public-demo design is static, text-only and fictional. No production voice, booking, customer database or external calendar service is supported. The local fixture API is loopback-only and not a production authentication system.

## Reporting

Report suspected vulnerabilities through GitHub's private vulnerability reporting feature if it is enabled for this repository. Otherwise use a private contact channel listed on [the maintainer profile](https://github.com/brajesh31-dev). Do not post credentials, personal data, exploit payloads or sensitive logs in public issues.

Include the affected commit, component, impact, reproduction using fictional data, and any suggested remediation. Do not test against real customers, provider accounts or third-party infrastructure. There is no guaranteed response SLA or bounty.

## Defensive verification

The project uses bounded fictional state, restricted local routes, separate role and webhook credentials, revision-checked mutations and disposable database tests. Browser verification rejects unexpected service traffic and media API calls. These controls do not establish production security. Dependency advisories, secret inspection, static artifact review, and final CI evidence must be reviewed before release.

See [operations](docs/OPERATIONS.md), [API contract](docs/API.md) and [release checklist](docs/RELEASE-CHECKLIST.md). Third-party terms and notices remain in force.
