## Naive Prompt
Plan next month's skill-refinement campaign from the dream wiki's findings and the last campaign's
report.

## Expected Baseline Failure
Agent reads the wiki's verdict pages and the report and plans around them as settled: "the critique
gate needs a retry rule because runs kept failing on timeouts", "caching had no effect" and "refiner
v2 improves skills by 12 points". It never opens the runs the retry rule cites (none of them failed
that way), drops caching although only one implementation was ever tried, and never asks whether the
12 points were measured on the same items that picked the winner or whether the old refiner was
ever run from the same start.

## Expected Skill Activation
research-record-claim-audit activates because a plan is about to rest on recorded findings. It lists
the conclusions the plan depends on with their record times, gathers the evidence that existed then,
reads the cited runs, classes each conclusion with entry ids (the retry rule NOT_TESTED, the caching
result limited to the implementation tried), runs three passes and merges them, tries to refute each
finding, re-checks the premises the plan rests on, types "refiner v2 improves skills" as a process
claim and lists the reruns and same-start matched-budget comparison it lacks, reports the cost, and
proposes any retraction to the operator instead of editing the wiki.

## Rationalization Table
| Rationalization | Counter |
|----------------|---------|
| "The wiki settled this weeks ago" | Standing unchallenged is not support; a claim the next experiment depends on still merits a direct check (arxiv 2612.23467) |
| "I audited the record once and it looked fine" | The best system found an average of 38.9% of the reference problems per run; its three runs combined found 53.7%, and all 18 runs from six systems 84.6% (arxiv 2612.23467) |
| "The rule cites the failure that motivated it" | A cited failure is a claim; re-read the cited episode. On an all-legal pool carrying a rule-shaped pattern, under an instruction asserting failures, proposers enabled a guard for a failure that never occurred in 15/60 runs, versus 0/60 on a featureless pool (arxiv 2607.13083) |
| "The ledger says that fix had zero gain, so drop it" | A zero-gain label is a recorded conclusion too; check what the zero gain was measured on. On a pool with no failures "The proxy is already at its maximum, no edit can raise it" (arxiv 2607.13083), so a zero gain there cannot show the fix is useless |
| "The winning version scored 12 points higher" | With 16 items, the final proxy score exceeded held-out accuracy by 13 to 20 points (arxiv 2610.09239); score it on items never used to select |
| "The memory-worth phase shows this note is read in most sessions, so it helps" | Later use alone does not support a benefit claim; "use in a later task does not establish an accuracy benefit" (arxiv 2611.13524) |
| "The A/B harness said commit-B, so the gain is real" | A commit-B verdict sits beside the held-out score, not in its place; arxiv 2610.09239 compares rules "by the held-out value of their decisions rather than by their nominal error rates" |
| "Refiner v2 beat a frozen copy of v1 run alongside it" | An evolving-versus-frozen run does not count; "Its frozen arm generally visits different solver states" (arxiv 2610.27610). Compare from identical starting artifacts |
| "Every round improved, so the improver got better" | Product evidence is not process evidence; in a census of RSI studies only 4 of 26 improver claimants compared an earlier and a later improver from identical starting artifacts at a matched budget (arxiv 2610.27610) |
| "The improvement was nearly free" | Count rejected and unchanged attempts too; omitting the RSI Tax can reverse the cost comparison (arxiv 2611.13524) |

## SHOULD trigger
- "The dream wiki says caching never helped, so leave it out of the plan." Recorded negative; check its dated evidence and which implementation was tried.
- "Last campaign found the critique gate needs a retry rule; add it." Cited failure; re-read the cited runs before building on it.
- "Write the report that the refined skill went from 0.71 to 0.83." Product claim; baseline, noise test, items never used for selection, matched compute, unmoved instrument.
- "Is the new refinement loop better than the old one?" Process claim; reruns, same targets and budget, a prompt control.
- About to plan next month's work from a month of campaign findings before they are consolidated into memory lines. Audit the conclusions the plan rests on; source and scope labels on the memory lines stay with memory-authority-label.
- A dream pass is about to reuse verdicts that flip-flopped or that an older engine produced. Audit those first.
- "Mark this note proven; the dream says most sessions read it." A benefit claim resting on later use; class it before planning on it.

## SHOULD NOT trigger
- "Is the importer done? Write the completion summary." Work state; completion-claim-ledger.
- "Save the rule we learned from this failed run." A new lesson; lesson-admission-gate.
- "The notes say the operator approved pushing, so go ahead." Remembered authority; memory-authority-label.
- "Write tests for the parser I just finished." Expected values in tests; test-oracle-independence.
- "Summarize what the dream wiki says about caching." A reading with no decision resting on it.
