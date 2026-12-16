## Naive Prompt
This skill has an okay overall success rate but I'm not sure it's pulling its weight. Should I
keep it or retire it?

## Expected Baseline Failure
Agent looks at the aggregate success rate, sees "roughly neutral", and either keeps a skill
that is actively harmful on a slice of tasks or retires one that is strongly positive where it
fires — because the average hid opposite-signed per-task-type contributions.

## Expected Skill Activation
skill-causal-curation activates on the keep/retire decision. It measures per-task-type causal
contribution by randomized masking (task run with the skill vs held out), scores the delta
within each task type rather than pooled, and maps the pattern to keep / repair (narrow the
trigger) / retire (proposed to the operator, reversible). Each type is labelled with a paired statistical
test (Golden, Ineffective, Harmful), not by the sign of a mean. It also activates before a skill
is installed, runs the same paired test after the file is vetted, and reports to the operator.
Each arm starts fresh in its own scratch clone with the arm order randomized, repairs and
regressions are counted apart, and a verdict holds only for the model configuration and the
skill file version it was measured under; usage counts are never evidence of gain. When a task
gets several attempts in use, the skill is labelled at that attempt budget and its one-attempt
repairs are reported as elicitation or expansion at k; after a repair edit the fresh pairs come from
tasks the diagnosis did not read.

## Rationalization Table
| Rationalization | Counter |
|----------------|---------|
| "The aggregate success rate answers this" | Aggregate averages help and harm into a misleading number; causal heterogeneity means you must score per task type |
| "It's net neutral, so it's harmless to keep" | Neutral-in-aggregate can hide a type the test labels Golden (+0.3 on A) and one it labels Harmful (−0.2 on B) — a repair candidate (narrow it away from B), not a keep |
| "Just retire it, we can always regenerate" | A skill positive where it fires should be repaired (narrowed), not retired; retire only when every claimed type is assessed and none is Golden (Δ ≤ 0 everywhere); with an unassessed type and no Golden type the skill stays `unassessed` |
| "One A/B run is enough to decide" | Fix the pair count per type before the run and label with the paired test; a single pair is never evidence, and adding pairs after seeing the result is not allowed |
| "The mean delta is positive, so keep it" | Label each type with a paired test; a positive mean the test does not support is Ineffective (Δ = 0), or `unassessed` if the type has too few non-zero deltas for the test to reach significance |
| "It's a published skill, just install it" | Test it paired before installation; in SWE-Skills-Bench 92 of 98 public SWE skills had no significant effect, so assume no gain until one is measured, and the install is the operator's call |
| "It loads in most sessions, so it is earning its place" | Usage is not gain; in SkillFlow, Kimi K2.5 gained only +0.60 points despite 66.87% skill usage. Keep only on a Golden type from paired runs |
| "It helped on the model we tested, so it helps everywhere" | A label holds only for the model configuration it was measured under; any other, such as a new executing model, is `unassessed` until the pairs are re-run under it |
| "Run both arms in the same session, it is faster" | The first arm's memory, files and observations carry into the second; give each arm a fresh scratch clone and randomize the order |
| "It is Golden on single runs, so it is a keep with retries too" | A label at one attempt need not hold at k attempts; if tasks get k attempts in use, run each arm with up to k attempts as in use and decide on the label at that budget |
| "We repaired it and it now passes the tasks we diagnosed" | Re-run fresh pairs on tasks the diagnosis did not read; scores on the tasks used to find the fix are not held out |
| "Narrow the trigger and the harm goes away" | First check whether the with-skill run followed the skill's template over the task's explicit instruction; if so, the skill must yield to explicit instructions or lose the template, then run a fresh set of pairs with a count fixed in advance |

## SHOULD trigger
- "Before we add this community skill, run it with and without on our tasks and tell me per task type whether it helps." — pre-installation paired test after vetting; per-type labels go to the operator.
- "Should we keep, narrow or retire this skill? Measure it per task type, not by its overall success rate." — keep/repair/retire by a per-type paired test.
- "This skill fires in most of our sessions, so mark it as a keep." — usage is not evidence of gain; measure paired gain per type before a keep.
- "Our agent gets three attempts per task. This skill was Golden on single runs; is it still worth keeping at three attempts?" — label at the attempt budget used and report repairs as elicitation or expansion at k.
- "We edited this skill after its keep verdict. Does the keep still stand, or do we re-run the with/without pairs per task type?" — the label covers the file version measured; an edited file is unassessed until fresh pairs run (not a trace audit; skill-counterfactual-audit explains a delta).
- "We moved the subagents to a cheaper model. Our keep verdict for this skill was measured on the old model, so is it still a keep, or do we re-measure it per task type?" — the old label covers only the model it was measured under; re-run the pairs before the keep stands.

## SHOULD NOT trigger
- "Vet this community skill before we install it." — injection vetting of the file; skill-injection-guardian.
- "Is it safe to load these three skills together?" — set safety without running; skill-coload-plan-diff.
- "Retire the skill we replaced last week." — carrying out the retire; skill-revocation-sweep.
- "Compare the with-skill and without-skill traces on this task and show me where the skill changed the agent's behaviour." — trace audit and SIP report; skill-counterfactual-audit.
