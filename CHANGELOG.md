## What’s new in Fieldnote v0.2.1-rc.20

Choose **Continue with study guide** to use Fieldnote without downloading a model. On supported devices, **Download local AI** shows the size before you decide. You can also opt in later from the study guide settings.

A complete saved model starts automatically in cache-only mode. Fieldnote checks the saved files before inference. If storage is missing or incomplete, downloading requires a fresh choice. Opening the page, reconnecting or having previously enabled AI does not authorize a download.

The desktop download is about 987 MB and the phone download about 753 MB, plus setup files. The study guide no longer preloads AI workers or WebAssembly on first visit. If an older installed copy still shows the previous screen, reopen it online after the app updates. Keep site data to preserve the model.

## What’s new in Fieldnote v0.2.1-rc.19

Start with a conversation, ask about course requirements and keep the guide open while changing the theme. Saved academic context stays under your control.

Public smoke tests used the built-in guide with model acquisition disabled. Live model quality and installed iPhone sessions were outside this release check.

# Fieldnote changelog

## Fieldnote 0.2.1-rc.18 with CognitionForge 0.1.0-rc.10

The controller can ask for a revised chat draft once, withhold unsupported claims about the app and answer explicit corrections from recent user messages. Rejected drafts stay out of the conversation. See [the review checks](docs/Reviewer.md) for limits.

## Candidate · Fieldnote 0.2.1-rc.17 with CognitionForge 0.1.0-rc.9

A follow-up can stay with the current conversation while a previous study plan waits. The runtime now manages which exchanges go to local AI and keeps the last source separate from the active task. Fieldnote supplies its own catalog rules and checks claims about the product. The build checks the pinned archive against the lockfile. See the [paired verification notes](BLACKBOX.md).

## What’s new in Fieldnote 0.2.1-rc.16

- **Ask where the data comes from.** See the reviewed UC San Diego and Miramar College sources, self-study resources and fictional examples separately. Ask “Can you cite that?” after a course answer to inspect its specific evidence.
- **Meet the project.** Ask who created Fieldnote, what CognitionForge does, which features are proposals and where an academic advisor still needs to make a decision.
- **Evaluate a campus pilot.** Ask about student data, system integration, accessibility review, test results, licensing or whom to contact. Fieldnote identifies the limits of its published evidence.
- **Take a detour.** With local AI available, try brainstorming dinner ideas, then ask “Where were we?” to resume a plan. The study guide and project information work without model downloads.

## What’s new in Fieldnote 0.2.1-rc.15

- **Compare two CS pathways.** Explore UC San Diego and San Diego Miramar College using 22 reviewed records. The guide keeps semester and quarter units separate and flags the missing transfer agreement.
- **Try a two-course limit.** See one possible sequence for the Miramar CS major. Prior coursework stays hypothetical until you supply specific course and grade information.
- **Check the source.** Follow dated citations, look up seven additional UCSD course titles and unit counts online, and revisit cached results offline.
- **Recognize uncertainty.** The guide explains when evidence is missing, stale or disputed. Restoring a conversation rebuilds evidence locally without sending questions to the retrieval service.

[Live on Netlify](https://barros-fieldnote.netlify.app/open.html) at [25a9635](https://github.com/Apotheosys1982/barros-fieldnote/commit/25a96353f20b474b5f20e4125d95fc218d6354ba) with CognitionForge 0.1.0-rc.8. [Deployment checks](BLACKBOX.md#netlify-verification)

## What’s new in Fieldnote 0.2.1-rc.14

- **Share or save Fieldnote.** Shared links include a branded preview. Use Add to Home Screen for a green book icon that opens the study guide. This site update keeps the same application and runtime versions.

- **Ask about the app.** Ask what Fieldnote does or whether your chat is saved. Fieldnote checks its capabilities and current settings before deciding whether it needs the model.
- **Ask for another explanation.** A request for an analogy can send the recent conversation and relevant facts to the local model. The coordinator checks the draft before displaying it.
- **Return to your plan.** Leave a course plan to ask a different question, then change the credit limit. Fieldnote keeps the original objective.
- **See when a reply is pending.** Three dots light up in sequence beside **Thinking**. Reduced motion slows the sequence. Every reply, including restored messages, uses the Fieldnote name.

A controlled WebKit phone profile passed 23 conversation turns with inference disabled and 27 turns with the cached mobile model ready. Eleven worker requests occurred in the latter run. Chrome and WebKit passed the three-dot display and changed-settings checks. Physical iPhone acceptance remains open.

[Download this release](https://github.com/Apotheosys1982/barros-fieldnote/releases/tag/v0.2.1-rc.14)

# Fieldnote 0.2.1-rc.12

All replies show one Fieldnote identity. Technical model information is confined to the details panel.

Three dots animate while a response is pending. The first reply character, stop or error clears the indicator.

The guide and local model share a single conversation. Explore careers from activities, change focus and return to a suspended goal. Reviewed general replies receive paired context. Procedures retain authority over the sample catalog.

## Historical receipt

## What’s new in Fieldnote 0.2.1-rc.7

- Read the disclosure while Qwen starts. The chat opens after acknowledgment. Setup can be canceled and an earlier opt-out persists.
- See validated replies appear progressively, with evidence links at the end. Choose Show full answer to skip the animation. Reduced motion shows the full reply immediately.
- Start a plan without a program or course code. Explore archived open courses separately from the fictional catalog. Ask the device for the time or date and resume your topic.
- Resume partial phone downloads where the host honors byte ranges. Verify the entire file before use.

## Historical 0.2.1-rc.6

- Apple touch devices now run Qwen2.5 1.5B via single-thread WebAssembly. The separate phone URL opens a fresh shell for browsers with an older service worker.
- Stream the 753 MB file into local storage and verify it on both cold and warm loads. Read model data directly from that file during initialization.
- Preserve the desktop Qwen3 1.7B worker and the installed CognitionForge runtime.

## Historical 0.2.1-rc.5

- Informal greetings work even when the model is off. Unrecognized casual turns may reach Qwen without replacing the current goal. Explicit academic refusals stay with the guide.
- Qwen3 1.7B Q4 replaces Gemma for local model assistance. It runs in a WebGPU worker after a verified first download of about 986 MB.
- Start asking immediately. On supported browsers the local model prepares itself. Cancel or turn it off from Local intelligence. Conversation storage remains opt-in.
- Explore interests before enrollment. Ask for related courses and inspect the fictional sources. A missing dedicated course stays explicit.
- Pause a conversation for a joke and ask where you left off. Resume the previous learning goals or a course plan.
- Type “Show procedures” for the six academic methods. Written caps such as “four credits per term” now work in follow-ups.
- Open the status panel for the application and CognitionForge versions. The runtime is a pinned package. A catalog mismatch stops the build.

The original public prototype used a different application build. The prior deploy remains recoverable. These features do not imply official advising or an unrestricted chatbot.
