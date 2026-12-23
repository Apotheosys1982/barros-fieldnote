# San Diego computer science guide

Fieldnote 0.2.1-rc.15 uses CognitionForge 0.1.0-rc.8. Ask “Show catalog coverage”, “What does CSE 12 require at UCSD?”, “What if I start at Miramar?” or “Where did that come from?” No search toggle is required.

## What the guide can establish

The [package](../knowledge/sandiego/catalog.json) uses selected 2026–27 records. The UCSD edition is a fall interim catalog. The admissions page has no verified catalog year. Each answer links to the appropriate source and shows a retrieval date. A catalog entry does not demonstrate current enrollment availability.

| Source and scope | Projection |
| --- | --- |
| [UCSD edition](https://catalog.ucsd.edu/) and [CS BS catalog](https://catalog.ucsd.edu/curric/CSE-ug.html) | Major totals, selected requirement groups and the concurrent CSE 20 exception |
| [UCSD CSE catalog](https://catalog.ucsd.edu/courses/CSE.html) | Eight local entries and seven additional title and unit lookups |
| [UCSD preparation](https://admissions.ucsd.edu/transfer/transfer-major-preparation.html) | Computer science transfer preparation and timing, without a dated course agreement |
| [Miramar 2026–27 catalog](https://www.sdccd.edu/docs/ISPT/instsrv/Catalogs/MetaFiles/2026_2027/Miramar2026_2027.pdf) | CS AS-T on PDF pages 231–232. Course rules on pages 426–428, 500 and 525 |

The AS-T is a CSU pathway. Its semester units are separate from UCSD quarter units. Fieldnote has no approved mapping from Miramar courses to UCSD course requirements. Use [ASSIST](https://assist.org/) to review the exact institutions and agreement year. The ASSIST portal is a referral, never an implied source of equivalence. [College Scorecard](https://collegescorecard.ed.gov/data/) does not supply the course agreement for this comparison. No private portal or undocumented API is accessed.

The processor evaluates eight Miramar major groups including AND within OR, separately from GE, GPA and award totals. It accepts one explicit Miramar course and grade at a time as a hypothetical assumption. Vague prior study requires clarification. The example schedule chooses Java and physics where alternatives exist, assumes M60 placement, checks prerequisite readiness at the start of each semester and respects the course cap. It does not convert units, guarantee an offering, optimize all paths, validate a transcript or calculate admission eligibility. UCSD coverage is a partial outline, not a degree audit.

## Architectural ownership

The existing conversation controller handles asides and task resumption. The Fieldnote domain identifies a school, objective, catalog or course, keeps hypothetical information separate from fictional coursework and selects finite provider keys. The registered graph reads records, evaluates requirements and optionally orders classes. A local model can classify an ambiguous institutional request using a short list of operations. The runtime admits only a single allowed ID. Generated prose cannot insert courses, change grades, set URLs or decide equivalence.

CognitionForge owns provider discovery, bounded acquisition, provenance checks, stale handling, conflict detection and boundary assessment. The [adapter](../src/sandiego/provider.js) owns academic validation and [the planner](../src/sandiego/plan.js) owns the program calculation. See the runtime archive's docs/Knowledge.md. A domain revision can close a registered gap only with a new validated observation of the same scope.

The service worker stores the compiled edition with the app. The remote cache stores only public, reviewed projections. At 90 days the remote adapter attempts an authorized refresh when online. A stale package requires review and rebuild. A changed remote heading or edition produces a conflict. Compiled data stays usable when offline. A local storage entry per predefined coverage category retains state, revision and dates, never message text or grades. This is separate from Remember. Reset removes both categories of data and the local model. Import replays questions locally without gateway calls or new gap observations.

## Bounded lookup

The Netlify function and the local server use the same GET handler at /.netlify/functions/ucsd-cse. The only parameter is course, one of 100, 101, 110, 120, 130, 150A or 150B. Browser requests omit cookies, history and referrer. Hosting still sees ordinary request metadata and a public code. The function fetches only the registered UCSD edition and CSE page, using a shared 5.5 second deadline, no redirects and a 300,000 byte ceiling per response. It discards document prose and verifies the single normalized heading against a reviewed SHA-256 before returning a record. The browser verifies again. A failed transport can retry once. Responses contain no raw HTML. Use the source checkout with the function for a future Netlify review. Uploading dist alone supports only local records.

## Review a new edition

1. Read the listed catalog sources and admissions entry listed above, including exceptions and effective dates. Obtain permitted copies for review outside Git. Preserve retrieval timestamps. Use home for the UCSD catalog root, mir.pdf for the district catalog and the original filenames CSE-ug.html, CSE.html and transfer-major-preparation.html for the three detail pages.
2. In a separate Python environment install the versions in knowledge/sandiego/review-requirements.txt. Run python knowledge/sandiego/review.py /path/to/review. The human-reviewed rules are explicit. Text checks do not certify that changed prose still means the same thing.
3. Inspect source hashes, group logic, dates and record differences. Record unknown publication dates as null. Bump the edition revision and gateway checks after review. Rerun offline and live tests. Do not republish source documents, browser caches or model weights.

A changed course or missing source must never be repaired by substituting fictional records. Keep the existing production site and previous bundles until release acceptance.
