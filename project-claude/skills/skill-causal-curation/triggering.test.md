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
trigger) / retire (suggest-first, reversible). Each type is labelled with a paired statistical
test (Golden, Ineffective, Harmful), not by the sign of a mean. It also activates before a skill
is installed, runs the same paired test after the file is vetted, and reports to the operator.

## Rationalization Table
| Rationalization | Counter |
|----------------|---------|
| "The aggregate success rate answers this" | Aggregate averages help and harm into a misleading number; causal heterogeneity means you must score per task type |
| "It's net neutral, so it's harmless to keep" | Neutral-in-aggregate can hide a type the test labels Golden (+0.3 on A) and one it labels Harmful (−0.2 on B) — a repair candidate (narrow it away from B), not a keep |
| "Just retire it, we can always regenerate" | A skill positive where it fires should be repaired (narrowed), not retired; retire only when Δ ≤ 0 across all types |
| "One A/B run is enough to decide" | Require enough paired runs per type that the sign of Δ is stable; a single pair is not evidence |
| "The mean delta is positive, so keep it" | Label each type with a paired test; a positive mean the test does not support is Ineffective (Δ = 0), or `unassessed` if the type has too few non-zero deltas for the test to reach significance |
| "It's a published skill, just install it" | Test it paired before installation; in SWE-Skills-Bench 92 of 98 public SWE skills had no significant effect, so assume no gain until one is measured, and the install is the operator's call |
| "Narrow the trigger and the harm goes away" | First check whether the with-skill run followed the skill's template over the task's explicit instruction; if so, the skill must yield to explicit instructions or lose the template, then run a fresh set of pairs with a count fixed in advance |

## SHOULD trigger
- "Before we add this community skill, run it with and without on our tasks and tell me per task type whether it helps." — pre-installation paired test after vetting; per-type labels go to the operator.
- "Should we keep, narrow or retire this skill? Measure it per task type, not by its overall success rate." — keep/repair/retire by a per-type paired test.

## SHOULD NOT trigger
- "Vet this community skill before we install it." — injection vetting of the file; skill-injection-guardian.
- "Is it safe to load these three skills together?" — set safety without running; skill-coload-plan-diff.
- "Retire the skill we replaced last week." — carrying out the retire; skill-revocation-sweep.
- "Compare the with-skill and without-skill traces on this task and show me where the skill changed the agent's behaviour." — trace audit and SIP report; skill-counterfactual-audit.
