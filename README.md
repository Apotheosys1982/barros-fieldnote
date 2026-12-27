# Fieldnote by BARROS

[![Fieldnote v0.2.1-rc.20](docs/surface/release.svg)](https://github.com/Apotheosys1982/barros-fieldnote/releases/tag/v0.2.1-rc.20) · [**Open the live workspace**](https://barros-fieldnote.netlify.app/open.html) · [Mobile view](docs/surface/mobile.webp) · [Verification](docs/surface/BLACKBOX.json)

Choose **Continue with study guide** to use Fieldnote without downloading a model. On supported devices, **Download local AI** shows the size before you decide. You can also opt in later from the study guide settings.

![Fieldnote public view](docs/surface/desktop.webp)

A complete saved model starts automatically in cache-only mode. Fieldnote checks the saved files before inference. If storage is missing or incomplete, downloading requires a fresh choice. Opening the page, reconnecting or having previously enabled AI does not authorize a download. [See the mobile view](docs/surface/mobile.webp).

Explore a computer science pathway, check what a course requires and build a semester plan. Fieldnote works in your browser with a built-in guide and optional on-device AI.

**Latest prerelease · [0.2.1-rc.20](https://github.com/Apotheosys1982/barros-fieldnote/releases/tag/v0.2.1-rc.20)** · [CognitionForge 0.1.0-rc.10](https://github.com/Apotheosys1982/barros-cognitionforge/releases/tag/v0.1.0-rc.10) · [Changelog](CHANGELOG.md)

[Open Fieldnote on Netlify](https://barros-fieldnote.netlify.app/open.html) · [Check the live version](https://barros-fieldnote.netlify.app/version.json)

The hosted demo runs **0.2.1-rc.20** with CognitionForge **0.1.0-rc.10**. You can try the San Diego catalog features directly in your browser.

<p align="center">
  <a href="docs/Start.md"><img src="docs/badges/start.svg" alt="Start Fieldnote locally"></a>
  <a href="docs/Dependency.md"><img src="docs/badges/design.svg" alt="Read the CognitionForge integration"></a>
  <a href="docs/Restore.md"><img src="docs/badges/restore.svg" alt="Restore and verify the application"></a>
</p>

## Previous release · 0.2.1-rc.18

- **Check where an answer came from.** Ask about Fieldnote’s data, then request a citation after a particular course answer. The app distinguishes reviewed records, self-study resources and fictional examples.
- **Return to a plan after a detour.** A side conversation can keep its own context while the original academic objective waits.
- **Review before display.** CognitionForge checks drafts, can ask for one rewrite and can recall an explicit correction without another model call.
- **Evaluate a campus pilot.** Ask about authorship, privacy, evidence, limitations and how to contact the developer.

[Agent instructions](AGENTS.md) · [Follow a conversation through the code](docs/Reviewer.md) · [Verify the runtime](docs/Dependency.md)

## Previous release · 0.2.1-rc.15

- **Compare two CS pathways.** Explore UC San Diego and San Diego Miramar College using 22 reviewed records. The guide keeps semester and quarter units separate and flags the missing transfer agreement.
- **Try a two-course limit.** See one possible sequence for the Miramar CS major. Prior coursework stays hypothetical until you supply specific course and grade information.
- **Check the source.** Follow dated citations, look up seven additional UCSD course titles and unit counts online, and revisit cached results offline.
- **Recognize uncertainty.** The guide explains when evidence is missing, stale or disputed. Restoring a conversation rebuilds evidence locally without sending questions to the retrieval service.

## Try a conversation

Start with “I’m thinking about computer science at UCSD.” Then ask the following in the same chat.

1. “What if I start at Miramar College?”
2. “What classes would I need?”
3. “Can I take two courses per semester?”
4. “Where did you get that information?”

The example covers major coursework only. It assumes placement and passing grades. It excludes general education and live seat availability. Miramar’s AS-T is a CSU pathway. No Miramar-to-UCSD course equivalency has been verified. Check the relevant year on [ASSIST](https://assist.org/).

[UCSD catalog](https://catalog.ucsd.edu/curric/CSE-ug.html) · [UCSD transfer preparation](https://admissions.ucsd.edu/transfer/transfer-major-preparation.html) · [Miramar catalog](https://www.sdccd.edu/docs/ISPT/instsrv/Catalogs/MetaFiles/2026_2027/Miramar2026_2027.pdf) · [Coverage and evidence](docs/Knowledge.md)

The separate Data Science and Visual Design examples remain fictional. For a sample calculation, try “Plan DS310 at seven credits per term” and then “What if four credits per term?”

## Run and verify

[Setup](docs/Start.md) · [Runtime integration](docs/Dependency.md) · [Recovery instructions](docs/Restore.md) · [Agent instructions](AGENTS.md)

Fieldnote includes the proprietary CognitionForge runtime. Public inspection does not grant a license to use that runtime. Read the [runtime terms](vendor/CognitionForge-LICENSE.txt) and [notices](NOTICE.md) before installing. Authorized users can start with Node.js 22.12 or newer and npm.

```sh
git clone --branch v0.2.1-rc.18 https://github.com/Apotheosys1982/barros-fieldnote.git
cd barros-fieldnote
npm ci
npm run build
npm start
```

Open the printed local URL. The server includes the restricted UCSD lookup. A static-only upload cannot provide that function.

## Privacy and device support

Messages stay on the device unless exported. Remember is optional. The gateway receives only a public course code and ordinary HTTP metadata. Reset clears saved conversations, the local gap registry, cached public lookups and downloaded models.

Allow about 987 MB for the desktop model or 753 MB for the mobile model, plus setup files and working memory. Cancel setup to use the built-in guide alone. Browser storage can be evicted. Avoid entering private student records.

## Verification and downloads

The cached Qwen test completed ten offline turns in a WebKit phone profile. It made four local inference calls with no observed external requests. The model-disabled test passed 23 turns each in Chrome and WebKit. All 315 scheduler cases passed. Physical iPhone acceptance remains open. Free-form answers can still be wrong.

[Verification record](BLACKBOX.md) · [Engineering ledger](LEDGER.md) · [Source ZIP](https://github.com/Apotheosys1982/barros-fieldnote/releases/download/v0.2.1-rc.18/Fieldnote-v0.2.1-rc.18.zip) · [Git bundle](https://github.com/Apotheosys1982/barros-fieldnote/releases/download/v0.2.1-rc.18/Fieldnote.bundle) · [SHA-256 checksums](https://github.com/Apotheosys1982/barros-fieldnote/releases/download/v0.2.1-rc.18/SHA256SUMS)

## Public presentation

[Open Fieldnote](https://barros-fieldnote.netlify.app/open.html) · [Install identity and release notes](presentation/RELEASE.md)

[![Public preview for Fieldnote](presentation/files/barros-card-7f614d8a03.jpg)](https://barros-fieldnote.netlify.app/open.html)
