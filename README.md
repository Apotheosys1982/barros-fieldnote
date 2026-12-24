# Fieldnote by BARROS

Explore a computer science pathway, check what a course requires and build a semester plan. Fieldnote works in your browser with a built-in guide and optional on-device AI.

**Published baseline · [0.2.1-rc.15](https://github.com/Apotheosys1982/barros-fieldnote/releases/tag/v0.2.1-rc.15)** · [CognitionForge 0.1.0-rc.8](https://github.com/Apotheosys1982/barros-cognitionforge/releases/tag/v0.1.0-rc.8) · [Changelog](CHANGELOG.md)

[Open Fieldnote on Netlify](https://barros-fieldnote.netlify.app/open.html) · [Check the live version](https://barros-fieldnote.netlify.app/version.json)

The hosted demo runs **0.2.1-rc.15** with CognitionForge **0.1.0-rc.8**. You can try the San Diego catalog features directly in your browser.

<p align="center">
  <a href="docs/Start.md"><img src="docs/badges/start.svg" alt="Start Fieldnote locally"></a>
  <a href="docs/Dependency.md"><img src="docs/badges/design.svg" alt="Read the CognitionForge integration"></a>
  <a href="docs/Restore.md"><img src="docs/badges/restore.svg" alt="Restore and verify the application"></a>
</p>

## Candidate · Fieldnote 0.2.1-rc.18 with CognitionForge 0.1.0-rc.10

The controller can ask for a revised chat draft once, withhold unsupported claims about the app and answer explicit corrections from recent user messages. Rejected drafts stay out of the conversation. See [the review checks](docs/Reviewer.md) for limits. This is a local candidate.

## Candidate · Fieldnote 0.2.1-rc.17 with CognitionForge 0.1.0-rc.9

A follow-up can stay with the current conversation while a previous study plan waits. The runtime now manages which exchanges go to local AI and keeps the last source separate from the active task. Fieldnote supplies its own catalog rules and checks claims about the product. The build checks the pinned archive against the lockfile. See the [paired verification notes](BLACKBOX.md). This is a local candidate.

## What’s new in Fieldnote 0.2.1-rc.16

- **Ask where the data comes from.** See the reviewed UC San Diego and Miramar College sources, self-study resources and fictional examples separately. Ask “Can you cite that?” after a course answer to inspect its specific evidence.
- **Meet the project.** Ask who created Fieldnote, what CognitionForge does, which features are proposals and where an academic advisor still needs to make a decision.
- **Evaluate a campus pilot.** Ask about student data, system integration, accessibility review, test results, licensing or whom to contact. Fieldnote identifies the limits of its published evidence.
- **Take a detour.** With local AI available, try brainstorming dinner ideas, then ask “Where were we?” to resume a plan. The study guide and project information work without model downloads.

[Campus review guide](docs/Reviewer.md) · [Verification scope](BLACKBOX.md)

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
git clone --branch v0.2.1-rc.15 https://github.com/Apotheosys1982/barros-fieldnote.git
cd barros-fieldnote
npm ci
npm run build
npm start
```

Open the printed local URL. The server includes the restricted UCSD lookup. A static-only upload cannot provide that function.

## Privacy and device support

Messages stay on the device unless exported. Remember is optional. The gateway receives only a public course code and ordinary HTTP metadata. Reset clears saved conversations, the local gap registry, cached public lookups and downloaded models.

Supported browsers automatically begin local AI setup. Allow about 986 MB for the desktop model or 753 MB for the mobile model, plus working memory. Cancel setup to use the built-in guide alone. Browser storage can be evicted. Avoid entering private student records.

## Published rc.15 results and downloads

The six-turn planning conversation passed in Chrome and a WebKit phone profile. All 315 scheduler checks passed. The first held-out review scored 7/10, the corrected rerun 10/10 and a separate set 11/11. On Netlify, Chrome and an emulated iPhone WebKit profile each passed 17 turns with local AI off, including an offline reload. All seven supported UCSD course lookups matched their reviewed records. Physical iPhone acceptance remains open.

[Verification record](BLACKBOX.md) · [Engineering ledger](LEDGER.md) · [Source ZIP](https://github.com/Apotheosys1982/barros-fieldnote/releases/download/v0.2.1-rc.15/Fieldnote-v0.2.1-rc.15.zip) · [Git bundle](https://github.com/Apotheosys1982/barros-fieldnote/releases/download/v0.2.1-rc.15/Fieldnote.bundle) · [SHA-256 checksums](https://github.com/Apotheosys1982/barros-fieldnote/releases/download/v0.2.1-rc.15/SHA256SUMS)
