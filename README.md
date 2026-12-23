# Fieldnote by BARROS

A browser-based study assistant that helps you explore subjects, check prerequisites and plan a course sequence. Try it before choosing a school or a degree.

<p align="center">
  <a href="docs/Start.md"><img src="docs/badges/start.svg" alt="Start Fieldnote locally"></a>
  <a href="docs/Dependency.md"><img src="docs/badges/design.svg" alt="Read the CognitionForge integration"></a>
  <a href="docs/Restore.md"><img src="docs/badges/restore.svg" alt="Restore and verify the application"></a>
</p>

[Live Fieldnote](https://barros-fieldnote.netlify.app/open.html) · [Live version](https://barros-fieldnote.netlify.app/version.json) · [CognitionForge 0.1.0-rc.7](https://github.com/Apotheosys1982/barros-cognitionforge/releases/tag/v0.1.0-rc.7)

## What’s new in Fieldnote 0.2.1-rc.15

- **Explore two real CS pathways.** Ask about UC San Diego, then ask about starting at San Diego Miramar College. Compare catalog requirements, check course groups and try a limited semester plan.
- **Inspect the evidence.** Each record links to its institution. Fieldnote distinguishes the Miramar AS-T from UCSD transfer preparation and flags the missing articulation agreement.
- **Keep working offline.** The reviewed edition travels with Fieldnote. Seven additional UCSD course headings can be checked online and reused locally. See [coverage and limitations](docs/Knowledge.md).
- **Review candidate only.** Live links still point to the earlier public build. The candidate uses CognitionForge 0.1.0-rc.8.

## What’s new in Fieldnote 0.2.1-rc.14

- **Share or save Fieldnote.** Shared links include a branded preview. Use Add to Home Screen for a green book icon that opens the study guide. This site update keeps the same application and runtime versions.

- **Ask about the app.** Ask what Fieldnote does or whether your chat is saved. Fieldnote checks its capabilities and current settings before deciding whether it needs the model.
- **Ask for another explanation.** A request for an analogy can send the recent conversation and relevant facts to the local model. The coordinator checks the draft before displaying it.
- **Return to your plan.** Leave a course plan to ask a different question, then change the credit limit. Fieldnote keeps the original objective.
- **See when a reply is pending.** Three dots light up in sequence beside **Thinking**. Reduced motion slows the sequence. Every reply, including restored messages, uses the Fieldnote name.

## Try it

[Open Fieldnote](https://barros-fieldnote.netlify.app/open.html) and acknowledge the welcome screen. Try these messages in the same chat.

1. “Plan DS310 at seven credits per term.”
2. “What does this app do?”
3. “Explain that with an analogy.”
4. “What if four credits per term?”

The sample schedule changes from four terms to five. You can also explore interests before enrolling. The Data Science and Visual Design catalog is fictional. Links to MIT OpenCourseWare point to independent study materials. Only an institution can confirm requirements or transfer credit.

## Run locally

Use Node.js 22.12 or newer and npm. The exact CognitionForge archive is already in `vendor/`.

```sh
git clone Fieldnote.bundle barros-fieldnote
cd barros-fieldnote
npm ci
npm run build
npm start
```

Open the printed loopback URL. [Setup and browser support](docs/Start.md) · [Runtime integration](docs/Dependency.md) · [Catalog provenance](knowledge/provenance.json)

## Device and privacy

The built-in guide works without a model. Supported browsers start downloading local AI automatically unless previously disabled. Allow about 753 MB for the Apple mobile profile or 986 MB for the desktop profile, plus working memory. Cancel setup on the welcome screen or turn it off in the status panel. The browser may evict cached assets.

Messages stay on the device unless exported. Remember is optional. Model and application hosts receive asset requests. Public lookups send only a course code and normal HTTP metadata. Predefined knowledge gaps stay local and Reset clears them. Avoid entering real student records.

## Previous public release and recovery

[Release notes and downloads](https://github.com/Apotheosys1982/barros-fieldnote/releases/tag/v0.2.1-rc.14) · [Public Git bundle](https://github.com/Apotheosys1982/barros-fieldnote/releases/download/v0.2.1-rc.14/Fieldnote.bundle) · [Source ZIP](https://github.com/Apotheosys1982/barros-fieldnote/releases/download/v0.2.1-rc.14/Fieldnote-v0.2.1-rc.14.zip) · [SHA-256 checksums](https://github.com/Apotheosys1982/barros-fieldnote/releases/download/v0.2.1-rc.14/SHA256SUMS)

Use the [recovery guide](docs/Restore.md) to restore this release in an empty directory. The bundle contains the public branches and tags. Model weights, personal chats, credentials and private development history are excluded.

## Verification

A controlled WebKit phone profile passed 23 conversation turns with inference disabled and 27 turns with the cached mobile model ready. Eleven worker requests occurred in the latter run. Chrome and WebKit passed the three-dot display and changed-settings checks. Physical iPhone acceptance remains open.

[Verification record](BLACKBOX.md) · [Changelog](CHANGELOG.md) · [Agent instructions](AGENTS.md) · [Rights and third-party notices](NOTICE.md)
