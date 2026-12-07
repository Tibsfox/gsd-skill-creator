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
trigger) / retire (suggest-first, reversible).

## Rationalization Table
| Rationalization | Counter |
|----------------|---------|
| "The aggregate success rate answers this" | Aggregate averages help and harm into a misleading number; causal heterogeneity means you must score per task type |
| "It's net neutral, so it's harmless to keep" | Neutral-in-aggregate can be +0.3 on A and −0.2 on B — a repair candidate scoped to B, not a keep |
| "Just retire it, we can always regenerate" | A skill positive where it fires should be repaired (narrowed), not retired; retire only when Δ ≤ 0 across all types |
| "One A/B run is enough to decide" | Require enough paired runs per type that the sign of Δ is stable; a single pair is not evidence |
