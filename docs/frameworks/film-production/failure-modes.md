# Film-production failure modes

A register of failure modes found when real productions were mined, kept so the cheap check runs before the cost is incurred. Entries are generic: characters, shots, models and prices stay in the project's retrospective. Evidence base: the EP01 audit (143 findings) and the EP02 retrospective (71 findings: 62 mined from the session timeline with its independent reviewer notes and tool-error log, 9 from the review pages, spend ledger, tool inventory and closing export work). Counts below are findings in that register, not occurrences.

Before the EP02 fixes, 26 of the 71 findings broke a rule or skill line that already existed, 26 were only partly covered, 18 were not covered and 1 was covered and followed. The lesson is about where a check is enforced, not how long the guidance is: each entry names the decision point where it now sits.

| ID | Failure mode | Findings | Earliest cheap catch | Enforced in |
|---|---|---|---|---|
| FM01 | Identity-critical art (print, screen, plate) drawn by the model, then repaired in post | 3 | Storyboard: declare art slots, generate the surface blank, composite the exact layer at first frame | `film-source-fidelity`, `film-storyboard`, `film-shot-plan` |
| FM02 | Route limits found by paid retries; prompt-only retries; attempts past plan | 5 | After the first confirmed route property: change route or control; attempt counter in receipts | `film-generation-spend`, `film-provider-preflight`, `film-motion-coverage`, receipt template |
| FM03 | Sampling where a per-frame measure exists (listener's mouth, overlay fit, grasp) | 6 | Coverage recorded on every motion review; per-frame classes measured on every frame | `film-regression-review`, `film-review-gate`, validator (`per_frame`) |
| FM04 | Cross-shot and cross-episode continuity checked after generation | 6 | Side-by-side out/in frames and previous-episode closing frames before first frames are shown | `film-continuity`, `film-storyboard` |
| FM05 | Shots the hands, route or storyboard cannot deliver; undefined mechanics; payload not on screen | 3 | Boarding: hands needed vs available, pre-contact start, arrival mechanism, payload legible in its own shot | `film-continuity`, `film-shot-plan`, `film-storyboard` |
| FM06 | Character design rules never became checklist classes; hand design found at lock prep | 3 | Continuity pack: each design rule becomes a checklist class the day it is written | `film-continuity-pack`, `film-regression-review` |
| FM07 | Defects recorded only at lock prep; reviewer severity lowered by the author | 2 | Register when found; a lowered severity needs a basis and a second reader or the user | `film-regression-review`, `film-review-gate` |
| FM08 | Verification, provenance, rationale and date claims outran the records | 4 | Derive from manifests and the clock; a reader other than the author checks claims | `film-evidence-claims`, `film-qc-reviewer` |
| FM09 | Records mis-routed, stale or duplicated; raw file registered for the reviewed derivative | 3 | Register the reviewed file; generate restated facts; re-read authority after a reset | `film-state-authority` |
| FM10 | A bespoke script per record, page or correction | 2 | One manifest-driven recorder; generate handoffs from state | `film-state-authority` |
| FM11 | Sound and music direction learned by rejection after full builds | 2 | Direction in the brief; three or four short auditions in one round; derive only for the pick | `film-performance`, `film-performance-sound`, brief template |
| FM12 | Sound route order, placement and limits | 7 | One cheap generated proof before hand-placed stand-ins; measured picture events; limits fixed at scope | `film-performance`, `film-performance-sound` |
| FM13 | Ledger scope, authority and asking at the wrong time | 3 | Name every route in the ledger before its first call; price options in the first report | `film-generation-spend`, `film-producer` |
| FM14 | Bespoke repair tooling with no priced alternative and no iteration cap | 5 | Price attempt, route, design-out and native tool; cap at three iterations; post passes after acceptance | `film-source-fidelity`, `film-producer` |
| FM15 | Pages shown too early; blank cards; bare CHANGE; forced A/B counted as CHANGE | 4 | Pre-review checks listed on the page; verdict controls only on decisions; a CHANGE needs a note | `film-revision-rounds` |
| FM16 | Destination limits, loudness range, encode determinism and the deliver gate found at delivery | 5 | Read the destination's published limits at intake and export; simulate loudness; rebuild twice; `cut` status | `film-delivery-boundary`, `film-delivery`, `film-intake`, validator |
| FM17 | Dead time unmeasured before the lock | 1 | Measure dead time per shot at the first reel | `film-edit-conform` |
| FM18 | Dependent calls batched, concurrency, polling, edits from memory, tools that overwrite input | 7 | Create then read in separate steps; cap concurrency; refuse-overwrite tools | quickref operating discipline |

## What each looked like (EP02 evidence, counted)

- **FM01.** 17 of the 33 still-image generations in the first working period were reruns trying to make the model draw a print correctly; a compositor that treated every green pixel as hand put the old art back and a review page had to be withdrawn; the exact-portrait pass grew to ~800 lines across ten shots.
- **FM02.** 19 paid clip attempts produced 10 accepted clips; the 9 rejected cost $6.70 of $14.85. Two shots took five and four attempts against a plan of two; the route that finally worked was a different model and mode, and the first failure had already shown the limit.
- **FM03.** A listening character's mouth was open in 47 of 144 frames and passed as closed on a 12-frame contact sheet, through two approvals. Sampled grids also missed a fist-grip on a small print and a dim overlay.
- **FM04.** Laptop screen and desk order differed across three first frames (two CHANGE verdicts); a phone cable ended in the wrong object (user-found, then ~300 lines of repair); a receiver was held by different hands in adjacent shots and a floating receiver shipped as an accepted exception.
- **FM05.** A shot needed three hands; a hatch had no stated arrival mechanism; the number the whole beat turns on appeared only after a cut, until a review note.
- **FM06.** A design rule (smooth fingertips, no nails) lived in the character sheet; two shots shipped with thumb plates that read as nails after nine reviewers found them at lock prep.
- **FM07.** All 33 defect records in the state were first written at lock prep. Three defects rated major by the reviewers were recorded as minor by the integrator.
- **FM08.** 11 published statements were corrected afterwards: 9 found by an independent reader, 1 by the user, 1 by the agent; one wrong approval statement sat in six places (README, generator, two handoffs, brief, chat). Classes: verification overclaim (4), provenance (2), wrong rationale (2), tool bug (1), date (1), stale hash (1).
- **FM09.** Raw takes were registered as accepted while the user had approved the processed ones; planning records were written outside the artifact root; stale pointers were repaired after the fact.
- **FM10.** 42 bookkeeping scripts (~4,000 lines): 21 recorders/registrars, 17 page builders, 4 correction scripts; one review round spent 38 of ~330 calls on records.
- **FM11.** 18 of 42 rejected assets were sound or music; each rejection had spawned four to nine derived stems, mixes and previews. Direction ("magical but relatable, not fairy tale") arrived only through three CHANGE verdicts.
- **FM12.** 94 calls hand-placing recorded stand-ins were superseded by a $0.16 generated test the ledger already allowed; contact timings were labelled measured but were an even cadence; an audio limit was redefined after five elements failed it; a batch of eight music takes shared one fade-out defect.
- **FM13.** Eight music takes ran outside the ledger scope; a retry within authority ($0.67) was withheld while an 848-line repair was built.
- **FM14.** 21 compensation scripts, 3,974 lines; the worst case (five attempts, four stills edits, three post versions) still shipped the defect as an accepted exception.
- **FM15.** 17 pages for a 44 s film; 26 CHANGE of 141 answered cards, 9 of them (35%) catchable beforehand; 5 were forced A/B picks; 9 verdict cards came back blank.
- **FM16.** The destination's documented size limit conflicted with the confirmed target and surfaced after the locks; a linear-mode loudness normaliser silently turned dynamic on every mix; the first derivative encode was not byte-reproducible (default encoder threading); the deliver gate could not represent a shot cut from the timeline.
- **FM17.** After the animatic was locked the user asked for a faster pace; two retimed sets were built and one was never used.
- **FM18.** 143 reads of freshly written images failed (142 were issued in the same call batch as the command that wrote the file); six concurrent image jobs disconnected; one review tool overwrote its own input spec.

## What worked (keep)

Verifying every pasted hash prefix against the manifest and the file before recording a verdict; recorders that refuse to run twice and leave the state byte-identical when they fail; the coverage lock held until the final animatic; one probe shot before a batch; free deterministic post work first with a zero-change-outside-mask assertion; append-only correction records that leave published pages untouched; spend scopes with a required scope argument; a delivery simulation before the delivery; lock evidence prepared on a scratch copy with negative controls; rebuilding the whole chain from specs to prove reproducibility.

## Maintaining

Add an entry only with a count, the earliest cheap catch and the file that now enforces it. Prefer moving a check to the step where the cost is incurred over adding sentences to a rule. Keep project names, characters, models and prices out of this file; record them in the project's retrospective. Re-measure the follow-up metrics in [the tracking catalog](https://github.com/jmagly/aiwg/blob/main/agentic/code/frameworks/film-production/metrics/tracking-catalog.md) on the next production and retire entries that stop recurring.
