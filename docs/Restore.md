# Recover Fieldnote 0.2.1-rc.20

The [GitHub prerelease](https://github.com/Apotheosys1982/barros-fieldnote/releases/tag/v0.2.1-rc.20) includes a Git bundle with public history and a separate source ZIP. The locked dependency is in vendor. Read the [CognitionForge terms](../vendor/CognitionForge-LICENSE.txt) before installation or use. The steps below are for authorized users.

## Restore from a bundle

Download the named release files to the same folder. Use Node.js 22.12 or newer and npm.

```sh
shasum -a 256 -c SHA256SUMS
git clone Fieldnote.bundle barros-fieldnote
cd barros-fieldnote
git bundle verify ../Fieldnote.bundle
git switch --detach v0.2.1-rc.20
npm ci
npm run build
npm run knowledge
npm start
```

The ZIP works from the installation step onward. A ZIP build displays archive instead of a Git revision. Use npm ci --offline only if the package cache has been populated. The printed local URL supports open.html and the restricted UCSD function. Serve the complete project for live lookup support.

## Verification

Run CHECK_LIVE=1 npm run knowledge to include all seven permitted UCSD heading checks. Use Chrome and Playwright WebKit for npm run knowledge:ui. Install the test browser with npx playwright-core install webkit if needed. The live checks need internet access. For rc.18 use `npm run test:local` for the non-downloading checks. A simulated worker does not establish inference quality.

Run `npm run reviewer:live -- --interactive` with an existing WebKit test cache. It checks the pinned file on the fixed loopback origin (default port 51577), loads Qwen, reloads the same tab, verifies both warm starts and runs the offline conversation. Continue in that tab with synthetic questions. Use /clear to reset the conversation or /quit to close it. An empty or incomplete cache stops this test. FIELD_MODEL_PORT is only for selecting an already populated test origin. Keep it stable. The browser profile, hostname, protocol and port matter. Changing sites can trigger a separate download in normal browsing.

The original full `npm test` includes the destructive desktop benchmark. The phone cold benchmark is separate. Each requires explicit approval, a separate fixed FIELD_PORT, and FIELD_COLD_TEST set to allow-download-and-removal. Never use a personal profile or the warm cache for those benchmarks. These controls apply to verification. The public app and manual npm start server retain normal startup behavior. See [the receipt](../BLACKBOX.md) for the distinction between fresh trials and replays.

Compare dist/version.json with the [live manifest](https://barros-fieldnote.netlify.app/version.json) and the [production snapshot](https://github.com/Apotheosys1982/barros-fieldnote/blob/main/docs/deployed.json). Build from the release tag to reproduce the exact source revision. For production metadata, use `BARROS_PUBLIC=1 npm run build`. The preceding deployment used commit 967447c6ef714e3933fe754999a8763d47e9fe5d after v0.2.1-rc.19. That tag and its earlier downloads remain available for rollback. Publication of this source does not deploy the application.
