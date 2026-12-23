# Candidate 0.2.1-rc.15

Verify SHA256SUMS from the delivery directory. Use Node 22.12 or newer. Clone Fieldnote.bundle or extract Fieldnote-source.zip. The previous public release follows this section.

```sh
git clone Fieldnote.bundle barros-fieldnote
cd barros-fieldnote
git checkout --detach v0.2.1-rc.15
npm ci
npm run build
npm run knowledge
npm run knowledge:ui
npm start
```

The browser checks use Playwright WebKit and installed Chrome. Install engines in a test environment if needed. CHECK_LIVE=1 npm run knowledge contacts UCSD. The UI suite requires a live course lookup. LOCAL_QWEN=1 FIELD_PORT=0 node verification/catalog-ui.mjs exercises real mobile inference in a disposable test origin and removes its downloaded test model. The full comparative suite is npm test and needs additional local storage, WebGPU and a model download. Use npm ci --offline only with a primed npm cache.

Open the printed URL with open.html. A ZIP build displays archive in place of Git HEAD. The local server implements the same bounded function as the review candidate. No production change is authorized. To restore the last public version, use the v0.2.1-rc.14-site.1 tag or the previous published Netlify deployment.

# Recover Fieldnote 0.2.1-rc.14

[Download the release](https://github.com/Apotheosys1982/barros-fieldnote/releases/tag/v0.2.1-rc.14) into an empty directory. For the complete checksum check download all named release attachments, including SHA256SUMS. GitHub’s automatically generated source archives are separate.

```sh
shasum -a 256 -c SHA256SUMS
git clone Fieldnote.bundle barros-fieldnote
cd barros-fieldnote
git bundle verify ../Fieldnote.bundle
git switch --detach v0.2.1-rc.14
```

Alternatively, clone `https://github.com/Apotheosys1982/barros-fieldnote.git` and check out the same tag. The attached ZIP also works without Git. Use Node.js 22.12 or newer. These public checkpoints begin with a reviewed source export. Earlier engineering hashes in historical reports identify original trials outside the public history.

## Build and verify

```sh
npm ci
npm run build
node verification/product.mjs
node verification/procedures.mjs
node verification/dialogue.mjs
npm start
```

The public build records its own checkout in version.json. The hosted build records the original engineering revision. Compare the application version, runtime version, packageSHA256 and appSHA256 with [the hosted manifest](https://barros-fieldnote.netlify.app/version.json) and [the release baseline](deployed.json). A ZIP build without Git records archive as the revision. Never put credentials in dist.

## Browser checks

For the browser checks install Chrome and run `npx playwright-core install webkit`. Use `FIELD_PORT=0` to select a free local port. After building, run `node verification/consumer.mjs`, `node verification/host-ui.mjs` and `node verification/thinking.mjs`. The latter uses a delayed worker for repeatable pixel sampling. Run `MODEL_OFF=1 node verification/threads.mjs` to test the guide without a model.

A full `npm test` includes a model download and temporary browser profiles. Run `node verification/live-product.mjs` for the separate mobile model test. Review the [download requirements](Start.md) first. WebKit with a phone profile does not certify a physical iPhone.

## Static hosting

The included netlify.toml builds with npm run build and publishes only dist. Preserve the worker headers and asset integrity checks. The status panel displays the app and runtime versions. Keep model data, exports and test logs outside hosting.
