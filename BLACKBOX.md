## Production verification · v0.2.1-rc.20

[GitHub release](https://github.com/Apotheosys1982/barros-fieldnote/releases/tag/v0.2.1-rc.20) · [Open Fieldnote](https://barros-fieldnote.netlify.app/open.html) · [Live build](https://barros-fieldnote.netlify.app/version.json)

Release revision `2ce3bf18ab050c8954499cb89658e09f578551b8`. The deployment CLI returned HTTP 422. Netlify independently reported production deploy `6b307cfcaa8ae1b3bd7dd84b` published and ready on 2026-12-27 at 02:50 UTC. All 48 build files matched the site inventory by digest with case-normalized paths. Live open.js, sw.js and version.json matched byte for byte. The edge added its hosting comment and HUD script to open.html. Removing just those insertions reproduced the tagged HTML. Surface presentation validation passed.

- Restored the Git bundle, installed locked dependencies from the local npm cache and reproduced the production build. The downloaded GitHub bundle, inventory and source ZIP matched SHA256SUMS.
- The tagged local suite passed. On the live origin, verification/consent.mjs passed in fresh Chrome and WebKit phone profiles. No external or AI runtime requests appeared before opt-in. Grant, refusal, reconnect and cache-state checks used worker fixtures for the setup message. No model download or physical phone test was performed.
- Live verification/host-ui.mjs passed for offline guide answers, settings and plan continuity in both profiles. The deployed catalog function returned CSE 110 with HTTP 200 and rejected course 000 with HTTP 400.

## v0.2.1-rc.20 · Download consent

The previous online startup dispatched a download-enabled worker request before the welcome screen was dismissed. Fresh Chrome and mobile WebKit sessions now open the guide and settings with zero observed worker, WASM or third-party requests, including after an online event. Both explicit download controls dispatched one authorized setup each in the worker fixture. A partial cache and an old preference did not grant permission. A complete inventory dispatched cache-only setup and an explicit opt-out suppressed it.

Reproduce with `npm run test:local` and [the consent regression](verification/consent.mjs). Worker messages and saved storage metadata for the positive paths are simulated. No new weights, live generation or physical phone qualification are claimed. Earlier observations below apply to their original revisions.

## Verified Netlify deployment

The initial static upload omitted the existing catalog function. Publishing from the project with its function restored course lookup. All 43 application files remained byte-identical. Fresh desktop and mobile checks passed. CSE 110 returned 200 and the invalid 000 request returned 400.

## Fieldnote v0.2.1-rc.19 · Surface verification

[Open the verification record](docs/surface/BLACKBOX.json). Local browser layout and deterministic guide checks. Public smoke tests used the built-in guide with model acquisition disabled. Live model quality and installed iPhone sessions were outside this release check.

The earlier records below retain their original scope.

# Release verification · Fieldnote 0.2.1-rc.18 and CognitionForge 0.1.0-rc.10

## Public deployment receipt

[Fieldnote rc.18](https://github.com/Apotheosys1982/barros-fieldnote/tree/v0.2.1-rc.18) at `8d4bc6f` is deployed with [CognitionForge rc.10](https://github.com/Apotheosys1982/barros-cognitionforge/tree/v0.1.0-rc.10) at `5068c89`. Check the [live manifest](https://barros-fieldnote.netlify.app/version.json) against [the public snapshot](docs/deployed.json). The receipt on main was added after deployment. Build the release tag to reproduce its revision.

The public build matched ten static assets byte for byte and both HTML entry points after accounting for two verified Netlify additions. All seven supported UCSD lookups matched their reviewed hashes. Extra parameters, an unsupported course and POST were rejected. The hosted application then passed 10 offline turns with AI disabled and 14 with a simulated worker in each of Chrome and a WebKit phone profile. These 48 hosted turns did not download or run Qwen. The actual inference measurements below come from the local build.

The previous [rc.15 release](https://github.com/Apotheosys1982/barros-fieldnote/releases/tag/v0.2.1-rc.15) and [manifest](docs/previous-deployment.json) remain available. Both new Git bundles recovered cleanly. Anonymous downloads of all seven release assets matched the local files.

## Prepublication tests

The published runtime archive differs from the tested candidate only in README.md, QUICKSTART.md and RECOVERY.md. See [the package digest](docs/Dependency.md).

On 4053c79 with cba3248, one WebKit tab using iPhone 15 emulation passed the same ten offline turns with the cached Qwen2.5 1.5B model. Four calls included two classifications and two chat drafts. The two-word title was “Luminous Fox” and the corrected title was “Luminous Owl”. Both were accepted on the first attempt. The coordinator recalled the edit in 56 ms without generation, resumed the fictional DS310 plan at four credits per term and identified the sample sources. Zero observed external requests. No physical iPhone trial.

Separate simulated Chrome and WebKit workers tested a bad title followed by a valid rewrite, an execution claim, an unsupported academic claim and an unapproved chunk. The tests observed no rejected text on screen or in subsequent model packets. Also passed 23 model-disabled turns per browser, 315 scheduler combinations, the reviewer and catalog suites and 11 held-out questions. The live run did not exercise a second generation. The checks cannot establish general factual accuracy.

# Fieldnote 0.2.1-rc.17 with CognitionForge 0.1.0-rc.9 · Local candidate

Application 27ad434 and installed runtime 12d6380. The pinned archive and all 34 installed files matched the runtime checkout. See [dependency](docs/Dependency.md) and [reproduction](docs/Reviewer.md). The public versions at the time of this earlier test were rc.15 and rc.8.

One cached WebKit tab with iPhone 15 emulation completed the same 10 offline turns on the previous and revised pairs. On rc.16 with rc.8, the fox-to-owl correction went to an academic comparison, then recall returned AI courses. On the new pair, the three chat requests contained zero, one and two prior pairs. The assistant correctly recalled the original fox and its replacement, resumed DS310 at four credits per term and cited the fictional edition. Five Qwen calls included two interest classifications and three chat generations. The chat turns took 16.45, 9.42 and 6.89 seconds end to end on this Mac with other tests running. Zero external requests were observed. The initial title was one word instead of two. Later replies repeated themselves, miscounted words and ended mid-thought. This establishes continuity in the measured thread only. It does not establish reliable general chat, physical iPhone acceptance or a deployment.

The disabled suite passed 23 turns each in Chrome and WebKit. The local checks included 315 scheduling combinations, reviewer cases, 11 held-out questions, offline catalog use, evidence recovery, the cache guard and UI checks. No new model downloads or cold benchmarks.

# Fieldnote 0.2.1-rc.16 · Candidate verification

Tested application commit ae945b4 with CognitionForge 0.1.0-rc.8. The preview manifest and open.js SHA-256 matched the local build. No production change or physical iPhone acceptance.

- In Playwright WebKit with iPhone 15 emulation, one tab loaded the existing Qwen2.5 1.5B model in 4.744 s and reloaded it in 4.552 s. Both worker reports confirmed a warm cache and the pinned 752,880,160-byte model digest. The test blocked model downloads. All 11 offline turns completed, including three actual generations. No external requests were observed. The source, author and pilot answers used zero inference calls. Source follow-up identified the UCSD record. After unrelated turns, the assistant resumed the UCSD topic and subsequently recalculated the fictional schedule.
- The dinner suggestion and follow-up repeated the premise without concrete advice. They passed the topic checks but failed a usefulness review. General conversation quality remains open.
- The local suite passed including 315 scheduler combinations, 34 reviewer cases per configuration (disabled and simulated), and 40 offline reviewer UI turns. The disabled conversation suite passed 23 turns each on Chrome and WebKit after waiting for shell readiness. Both destructive benchmarks refused to start without authorization. No fresh download benchmark or desktop neural comparison was run.
- Run the [cached checks](docs/Restore.md) separately from the [reviewer fixtures](docs/Reviewer.md). The following receipts describe earlier releases.

# Fieldnote 0.2.1-rc.15 · FN-KNOWLEDGE-003 public prerelease

GitHub publication and Netlify deployment authorized. The licensed release archive replaces the candidate package metadata and documentation without changing the browser application logic. The previous production release used 9423e09 with runtime dd06953. The candidate code at e441817 uses the rc.8 runtime package from 5861d30. See [scope](docs/Knowledge.md), [implementation ledger](LEDGER.md) and [recovery](docs/Restore.md). Evidence was collected on macOS with Node 22.22.3, Chrome 159 and Playwright WebKit with an iPhone 15 profile. No physical iPhone or Safari acceptance.

## Netlify verification

The [live manifest](https://barros-fieldnote.netlify.app/version.json) matched [Fieldnote 25a9635](https://github.com/Apotheosys1982/barros-fieldnote/commit/25a96353f20b474b5f20e4125d95fc218d6354ba) with CognitionForge 0.1.0-rc.8. On Netlify, Chrome and an emulated iPhone WebKit profile each passed 17 turns with local AI off, including an offline reload. All seven supported UCSD course lookups matched their reviewed records. Physical iPhone acceptance remains open.

- Ran the catalog UI scenario against the preview and public HTTPS origins. Each browser resumed the planning objective after a joke, retrieved CSE 110 once, reused it offline, flagged an uncached lookup and handled the synthetic scheduling check. No HTTP requests were observed during the offline question sequence. No new neural benchmark was run on the public site.
- Checked the seven public responses against the catalog hashes. An extra parameter and unsupported course returned 400. POST returned 405.
- The first raw HTML comparison and network assertion failed on production. Netlify added a hosting comment and a toolbar tag. Chrome requested the toolbar, while the phone profile did not. After separately checking those additions, both HTML pages matched. Ten other assets matched byte for byte. The hosted test allowed only that optional toolbar path alongside the single required course request.

## Results and reproduction

| Check | Evidence |
| --- | --- |
| Real public sources | Five fresh HTTP downloads matched the recorded hashes. The reviewed edition includes 22 local records and seven separately pinned online headings. All seven matched on live retrieval via the local gateway handler. |
| Provider contract | CognitionForge increased from 28 to 32 passing tests, including freight, cache expiry, missing and conflicting evidence and gap resolution. All 84 prior comparison decisions were replayed. Independent inventory passed 500 checks, workshop 135 positive and 10 negative. |
| Academic domain | CHECK_LIVE=1 npm run knowledge passed all six groups. Includes AND/OR, grade handling, cap checks from 1 to 8, input limits, prompt injection, duplicate source records, expired data and invalid model proposals. |
| Held-out prompts | The first 10 scored 8 mechanically and 7 after manual review. Corrections and a stronger alternative-group assertion passed 10/10 on rerun. A second set of 11 turns in six conversations passed on first execution. Developer-authored, not independent human validation. |
| Operator conversation | All six turns passed in Chrome and WebKit with model disabled. Zero model calls, 24 local reads and zero gateway requests per conversation. Median submit-to-render was 48 ms and 78.5 ms respectively under reduced motion. The conditional example uses four two-course semesters for one AS-T major branch only. No credit given for unspecified prior work. No unsupported transfer equivalence observed. |
| Availability and integrity | npm run knowledge:ui verified retrieval, no offline HTTP on tested turns, offline cache reuse before and after reload, uncached refusal, injected disagreement, 92-day expiry, no forged content or fetch on import, local persistence and Reset. Two cache hits per disabled browser for one live lookup. |
| Established checks | Both parent and candidate passed the seven deterministic baseline suites. All 315 scheduler combinations passed, including 35 correctly blocked. Consumer, host identity, animated status, welcome, restoration and 23 fixed model-disabled dialogue turns passed. |
| Prior synthetic comparison | A pre-final integration build ran 291 fresh Chrome turns. Standalone Qwen3, guide, hybrid each ran 97. Calls were 97, 0 and 41. Median elapsed times were 4606, 10 and 12 ms. All original regression assertions including six procedures passed. This measures execution and invariants, not 291 correct academic answers. |
| Browser performance | Chrome Qwen3 1.7B, 986150347 model bytes. Cold setup 36565 ms, cached 3612 ms. Browser cache usage about 1056 MB for the test origin including shell. The offline probe returned 23 tokens with first output at 1031 ms and decode at 27.1 tokens/s. A separate intentional offline negative control failed as expected. |
| Match to final investigator | The conditional schedule ordering, CS deadline, concurrency note, matching refinements and runtime documentation changed after the comparison build. All 194 guide and hybrid outputs replayed identically with recorded worker responses on the final investigator. The replay checks text, route, decision and invocation count. This is not a second 291-turn inference run. |

The final source archive build passed the operator conversation with Qwen2.5 1.5B ready in WebKit emulation. The six turns made zero model calls and took a median 60.5 ms. The 752880160-byte model initialized cold in 24318 ms. An ambiguous question about approaching the major elicited a validated requirements proposal, one offline worker call, five output tokens, 7279 ms to first output and 7694 ms total. Earlier warm setup took 5444 ms. There was no observed HTTP during these offline turns.

The representative academic tests are narrow. The reviewed sources do not establish individual credit, enrollment or transfer. Disagreement tests used altered fixtures. The simulated WebKit profile cannot establish physical iPhone performance. The local gateway used public upstream documents. The separate Netlify checks above cover the deployed function. Remote source changes require human review. No conversational analytics or personal test record was exported.

# Fieldnote 0.2.1-rc.14 · Application knowledge

A controlled WebKit phone profile passed 23 conversation turns with inference disabled and 27 turns with the cached mobile model ready. Eleven worker requests occurred in the latter run. Chrome and WebKit passed the three-dot display and changed-settings checks. Physical iPhone acceptance remains open.

The initial public repository retains the release source and synthetic tests. Earlier revision identifiers below refer to engineering history.

The read-only host projection supplies released capabilities, catalog scope, local model status and selected current facts to CognitionForge 0.1.0-rc.7. Test coverage includes model-free disclosure, a changed Remember setting, direct replies while Qwen is ready, a reviewed analogy and an interrupted plan. Pixel sampling verifies three separate light states with and without reduced motion. The full model-backed test uses a disposable WebKit phone profile. Device acceptance and a new desktop neural comparison remain open. See docs/Restore.md for the checks. Earlier results below belong to earlier versions.

# Fieldnote 0.2.1-rc.10 · Conversation checks

[Open the conversation build](https://barros-fieldnote.netlify.app/chat.html) · [Check the public version](https://barros-fieldnote.netlify.app/version.json)

Fieldnote revision 68238d8 installs CognitionForge 0.1.0-rc.6 from a locked archive. Source tag v0.2.1-rc.10 identifies the application build. Use the previous public tag v0.2.1-rc.7 for rollback. The disclosure, automatic model startup, saved opt-out, progressive display and opt-in local history remain.

## Validation boundaries

Run the procedure, interest, intake and dialogue suites plus verification/threads.mjs. The local guide answered all five fixed conversations without inference. The same application and Chrome worker were exercised with Qwen3, including two paired histories with different names. WebKit on macOS ran the mobile Qwen2.5 profile, consecutive generations, offline reload and cache removal. The reviewer caught a false positive in a definition check. Both browser tests now distinguish a complete word from a substring. The mobile adapter can exclude irrelevant exchanges from a new standalone definition while keeping them in conversation state.

A separate model-authored challenge exposed repeated questions and incomplete career guidance. A third scenario contained only a single vague prompt and cannot qualify multi-turn continuity. The trial provides no general guarantee of factual correctness. Model output can still be wrong. Physical iPhone and Safari acceptance remain open.

## Previous public release

## Fieldnote 0.2.1-rc.7 · application receipt

[Open Fieldnote](https://barros-fieldnote.netlify.app/start.html) · [Public manifest](https://barros-fieldnote.netlify.app/version.json)

The deployed revision is `88d6afab03bf8a76827c91847dc6e59beb68588f`. The previous release `d9c08d8` remains available for rollback. The locked runtime is CognitionForge 0.1.0-rc.4. The published application script SHA-256 is `1130569a192e1e25c1f3e2335bb9db68f6ab809d1f37a232ee078d70eade1ef6`. A separate clone produced the same distribution. All 24 deployed files matched after accounting for the hosting comment and HUD addition in HTML. The client blocks the injected script. Source, environment and private verification probes returned 404.

## Checks against rc.6

- The guide and assisted desktop runs repeated 97 turns each. All 194 matched the previous release in answer, source, route, decision and invocation count. The 97 raw-model turns were retained as a control with unchanged model, browser, worker and fixture identities. Historical failures remain failures. The six procedure checks and 315 scheduler combinations passed, including 35 infeasible plans.
- Chrome with the model off exercised academic continuity and refusal offline at 390 and 1280 pixels. The desktop Qwen3 cold load took 21.98 seconds in the paired run. Reduced motion isolated the comparison from display timing.
- A mobile WebKit profile on the Mac exercised a 15-turn test with Qwen2.5 on CPU, with six completed generations or proposals, including two offline. Local setup took 25.07 seconds cold and 4.53 seconds after offline reload. The same 15-turn test passed against the public URL, with 21.92 seconds cold and 4.81 seconds warm. No chat HTTP requests were observed. Availability and invocation were counted separately.
- On the public site, WebKit with the model off blocked a programmatic submission before acknowledgment. Eight replies showed partial and final text, delayed citations, continued education planning and retained biology after an aside. Four Chromium layouts from 320 to 1280 pixels tested setup cancellation, acknowledgment and reduced motion. With a fixed device clock at 9:01 PM all four returned 9:01 PM.
- The local Surface Assistant and its recovery copy agreed on dialogue classification and progressive presentation. Fieldnote uses grapheme-based reveal after validation. First visible text can therefore lag the first model token. The host clock and reviewed resource selections make zero inference calls.

Physical iPhone acceptance of this build remains open. The cause of the earlier transient startup error is unknown. An ephemeral WebKit profile denied file storage during investigation. The phone model requires available origin-private file storage. The links listed in [the resource register](docs/Dependency.md) require a connection to visit. Their descriptions are available offline. There is no live registrar access. Free-form model text can still be inaccurate.

## Historical rc.5 receipt

The prior release used revision 7ed3eff97247c170c2887bcf4f3126d7572ddba1. CognitionForge 0.1.0-rc.4 installs as @barros/cooperative-runtime. Its tarball SHA-256 is a95b7519ba4406d21dc316688e6dfc6ad1cbb4bd15f0519fd70eed592fd05f22. The [public manifest](https://barros-fieldnote.netlify.app/version.json) includes the application script digest. The status panel displays both versions. The application commit is tagged separately from subsequent documentation.

## Test conditions and findings

Desktop Chrome, Apple A18 Pro, 8 GiB, synthetic academic records. The same browser at 390 pixels covered mobile layout and touch. Physical iPhone, Safari, sustained performance, official academic use and human acceptance remain open.

- The initial Qwen build 55fc5c7 ran 291 fresh browser turns. The final greeting correction reran the 97 guide and 97 assisted turns. All 194 matched the initial Qwen run on text, route, decision, citations and call count. The standalone control was reused after verifying identical worker, browser, model and fixture hashes. The final run did not repeat those 97 raw turns.
- The [cross-model comparison](verification/qwen-delta.json) retains each difference against a4757c4. The guide matched 97/97 with zero calls. Assisted mode used 41 calls. The 44 machine-graded academic items from the historical rubric scored 26 guide, 38 Gemma-assisted and 43 Qwen-assisted. No previously passing mechanical item failed. The guide still asked for clarification on n5, an indirect question about automation. Manual and unstructured answers have no aggregate grade. The generic mammal example failed. In three multi-part cases Qwen omitted an optional extra sequence while keeping the required prerequisite evidence.
- Both configurations preserved all ten procedural outcomes. The six procedures and 315 generated schedule combinations passed. Storage opt-in, replay from exported questions, reset, missing and contradictory evidence, refusal and model removal passed. No HTTP requests were observed during the measured chat phases. The first download does require connectivity.
- In the initial Qwen run the 986,150,347 bytes of pinned assets were ready in 19.60 seconds and the offline warm load took 2.75 seconds. The final paired rerun measured 38.42 and 2.81 seconds with other browser tests overlapping part of setup. These are individual observations. Storage and working memory are separate.
- Initial preview failed two ordinary salutations before any model call. Final live discovery matched local discovery across 25 turns, including AI interest discovery before enrollment, greetings and a joke with resumption in both modes. Three greetings had zero inference calls in each mode. The open conversation probe invoked Qwen once. An uncertain interest proposed DS220 for confirmation. The academic approval request remained denied. The catalog has no dedicated AI course.
- Twelve non-HTML files matched byte for byte. Raw HTML differs from the build by a Netlify hosting comment and public HUD tag. Removing these for comparison yielded the same markup. Source and private artifact probe URLs returned 404. Release evidence remains separate from the served application.

The operator requested an automatic Qwen start and conversational continuity. Codex implemented the worker, versioned integration and verification. The deployed worker uses the model template’s default system role and per-task instructions. Its academic authority rests in validated operations and fictional records. Free text can be inaccurate.

## Historical Gemma integration receipt

Two fresh runs on the same Mac compared a4757c4 with 7a2996d. Separate temporary browser profiles exercised 97 turns each for standalone Gemma, guide only and assisted guide. All 291 matched on answer, path, decision, citation string and inference count. This measures preservation. It does not score the answers as correct. The [comparison](verification/cf-comparison.json) includes both observation digests and both application hashes.

Chrome passed all six registered procedures, 315 scheduling combinations, local model integrity, cold setup, offline cached reload, storage export and recovery, confirmation follow-ups and removal. The original request assertions found no HTTP requests during the tested suites. Offline UI checks at 1280 and 390 also confirmed written credit limits, DS220 completion, source conflicts, missing records and refusal of an approval request. Mobile is emulated. Physical iPhone, Safari, institutional use, publication and human acceptance remain open.
