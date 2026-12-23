# Recover Fieldnote 0.2.1-rc.15

The [GitHub prerelease](https://github.com/Apotheosys1982/barros-fieldnote/releases/tag/v0.2.1-rc.15) includes a Git bundle with public history and a separate source ZIP. The locked dependency is in vendor. Read the [CognitionForge terms](../vendor/CognitionForge-LICENSE.txt) before installation or use. The steps below are for authorized users.

## Restore from a bundle

Download the named release files to the same folder. Use Node.js 22.12 or newer and npm.

```sh
shasum -a 256 -c SHA256SUMS
git clone Fieldnote.bundle barros-fieldnote
cd barros-fieldnote
git bundle verify ../Fieldnote.bundle
git switch --detach v0.2.1-rc.15
npm ci
npm run build
npm run knowledge
npm start
```

The ZIP works from the installation step onward. A ZIP build displays archive instead of a Git revision. Use npm ci --offline only if the package cache has been populated. The printed local URL supports open.html and the restricted UCSD function. Serve the complete project for live lookup support.

## Verification

Run CHECK_LIVE=1 npm run knowledge to include all seven permitted UCSD heading checks. Use Chrome and Playwright WebKit for npm run knowledge:ui. Install the test browser with npx playwright-core install webkit if needed. The live checks need internet access. Use disposable profiles with adequate storage. LOCAL_QWEN=1 FIELD_PORT=0 node verification/catalog-ui.mjs downloads and exercises the mobile model. The full npm test comparison also requires WebGPU and the desktop model. See [the receipt](../BLACKBOX.md) for the distinction between fresh trials and replays.

Compare dist/version.json with the [live manifest](https://barros-fieldnote.netlify.app/version.json) and the [production snapshot](deployed.json). Build from the release tag to reproduce the exact source revision. The previous deployment used v0.2.1-rc.14-site.1. That tag and its earlier downloads remain available for rollback. Publication of this source does not deploy the application.
