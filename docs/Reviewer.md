# A campus review of Fieldnote

John P. Barros III directed the product and architecture for BARROS. Codex assisted with implementation and automated tests. Fieldnote explores what students can check on their own before an advising appointment. The pilot below is a proposal. References to a school identify sources and do not imply affiliation.

## Try a small evaluation

1. Choose a path with an advisor and save the dated public requirements. Use hypothetical records only.
2. Ask “Where do you get your data from?” before naming a college. Compare the catalog links with “What does UCSD CSE 12 require?” followed by “Can you cite that?”
3. Ask about starting at Miramar. Check that an unverified transfer relationship stays unresolved. Try a different course limit.
4. With local AI available, ask an unrelated question and return to the plan. Repeat with the model off. Record missed questions, false claims, exact calculations and handoffs separately.
5. Before testing with students, review privacy, hosting, accessibility and security with campus staff. These tests do not establish a compliance certification, a student outcome or institutional acceptance.

## What the guide can establish

| Concern | Evidence and limit |
| --- | --- |
| Curriculum | [Source scope](Knowledge.md) and [catalog manifest](../knowledge/sandiego/catalog.json). A heading lookup establishes a title and units only. |
| Data flows | [Browser implementation](../src/app.js) and [public lookup](../netlify/functions/ucsd-cse.mjs). No transcript connection. Only a permitted public course code is sent for that lookup. Hosts and model distributors see normal request metadata. |
| Integration | [Runtime boundary](Dependency.md). No SIS or LMS connector is shipped. Another catalog requires permission, mapping, review and qualification. |
| Evidence | [Verification](../BLACKBOX.md) separates replayed replies, simulated workers, fresh inference and physical device tests. |
| Permission | [Runtime terms](../vendor/CognitionForge-LICENSE.txt). Public inspection does not confer permission to integrate the software. |
| Direction | Reviewing additional records, qualifying dated transfer agreements and testing on physical devices are potential next steps. No delivery dates, customers or prices are inferred. |

For a demo inquiry use the [public project tracker](https://github.com/Apotheosys1982/barros-fieldnote/issues/new). Keep private student and institutional information out of it.

## Engineering contract

The host supplies a [reviewed product profile](../src/product.js) through CognitionForge’s existing application hook. The coordinator can return supported product facts before any model call. The profile separates the question’s subject, evidence owner and requested facts. Its links come from a fixed registry, never from generated URLs. The renderer keeps source types separate. The topic reference contains only an owner and fact keys. It does not replace the academic objective.

The general conversation and study workers share a short description of real and fictional coverage. A generated draft cannot register a product fact or source. English intent patterns and draft screening are bounded heuristics and can miss unfamiliar phrasings. An open-ended answer is not reviewed evidence. The controller can keep the last exchanges in view while omitting the academic task reminder for a detour. It does not provide a general web browser or arbitrary tool access.

Run `npm run build` and `npm run reviewer` in an authorized checkout. This covers cold and contextual questions, contradictory draft fixtures, role construction and offline browser checks. The simulated worker exercises message transport only. Use a fresh device trial for actual generation quality. Keep the profile, supporting documents, dated records and tests aligned whenever capabilities change.

## Paired conversation test

Use a previously populated WebKit test profile and the same local origin. Run `npm run reviewer:live -- --continuity`. This checks a greeting, a prospective student's AI interests, a fictional plan, a creative interruption, a correction, recall, a revised constraint and provenance. The model runs offline after cached initialization and reload. A missing model stops the run. Add `--interactive` to continue in that tab. Review the actual answers as well as the assertions. The history counters measure prior pairs sent in each request. They do not establish that a model used those pairs correctly. A title can be topical but fail the requested format.

## Draft review

Fieldnote waits for the coordinator to return a complete decision before revealing an answer. In rc.18, the host opts into at most one chat rewrite for eligible quality failures. The worker receives a format or repair instruction derived by the runtime. A failed authority check is terminal. When a single recent change is explicit in the user's own words, the controller can recall it with no generation. The correction test now requires zero calls on this turn, checks the requested length of both titles and verifies the return to the sample schedule. A separate third open turn checks receipt of two prior pairs in the simulated suite.

The browser fixture injects a rejected title, an unapproved chunk, a false execution claim and a false academic claim. It checks that these remain outside the visible exchange and subsequent model context. The real cached Qwen test is independent. Inspect the content for relevance and accuracy. A successful review cannot certify an unrelated general fact.
