# Contributing to VoxNexus AI

VoxNexus is maintained by Brajesh Kumar. Contributions must preserve the fictional, static public demonstration and the independently tested local development boundary.

## Development

Use Node.js 22, Python 3 and the committed client/server lockfiles. From the root:

```sh
npm ci --prefix client --ignore-scripts --no-audit --no-fund
npm ci --prefix server --ignore-scripts --no-audit --no-fund
npm test
npm run build
npm run check:integration
```

See [testing](docs/TESTING.md) for the additional suites and CI prerequisites. Use only generated fictional data. Do not run provisioning, OAuth or live provider utilities. Never commit tokens, real customer records, private archives, generated node_modules, or external account identifiers.

## Change review

Describe the problem, affected files, acceptance criteria and verification evidence. Preserve existing functionality and notices; do not claim unverified results. Keep changes narrow and commits meaningful. The maintainer reviews and integrates changes on main; external contributors may propose changes from their own forks. Do not remove unique work or force-push shared history. Dependency upgrades require review of compatibility, advisories, lockfiles and distribution terms, followed by the full test gate.

Accessibility changes must retain keyboard operation, meaningful focus, contrast, reduced motion and responsive layout. Any browser feature must preserve the no-network/no-media public scope. Update documentation when interfaces change.

Contributions must be authorized for distribution under the project MIT license. Third-party material retains applicable terms and attribution. Report security concerns privately using [SECURITY.md](SECURITY.md).
