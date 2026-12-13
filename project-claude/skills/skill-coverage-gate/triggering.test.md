## Naive Prompt
Before shipping the new refinery-merge skill, check it against the last three sessions that
loaded it.

## Expected Baseline Failure
Agent sees that all three sessions finished their tasks and reports the skill as verified.
Half of the skill's rules never fired in any of the runs, and one session ignored the
escalate-on-conflict rule, which nobody noticed because the task still passed.

## Expected Skill Activation
skill-coverage-gate activates on the review with captured trajectories. It confirms the skill
was loaded in each trajectory, decomposes the body into behaviour constraints with scope tags
and a critical or style tier,
labels each one exercised, untested, violated or ambiguous, computes coverage and compliance, and blocks
the ship with an escalation because the violated rule governs shared repo state. The report
cites trace locations, not trace content.

## Rationalization Table
| Rationalization | Counter |
|----------------|---------|
| "The tasks passed, so the skill works" | Pass rate says nothing about which rules were exercised or disobeyed |
| "The trace quotes the rule, so it was followed" | Judge by the effect of what the agent did, not vocabulary match with the skill |
| "The skill was not loaded in that run, so count it as zero coverage" | A trajectory without the skill loaded gives coverage undefined; discard it |
| "The violation was minor, ship anyway" | A violated rule on shared repo state, never-surface memory or self-modification fails closed |
| "The task passed, so the rule it broke must be wrong" | That flags the rule's boundary for review on benign scope only; a violated scope-tagged rule still fails closed, and any revision must keep protected constraints and not regress on the stored trajectories |
| "The session did not use the form in the skill's example, so it broke the rule" | Form the skill shows only in an example and its goal does not depend on is style (step 2a): the critical behaviour done another way is exercised, and the style constraint is still `violated`, a non-blocking compliance gap with a recommendation that the skill name the goal, not the form; a guard, scope-tagged rule, exact command, path, number, required order or form the skill states as required is always critical, and when unsure a constraint is critical |

## SHOULD trigger

- "Before shipping the new refinery-merge skill, check which of its rules the last three sessions actually exercised." — skill review + captured trajectories + adequacy question = exact fit.
- "This skill loaded during yesterday's convoy run but did it ever follow its own escalate-on-conflict rule?" — asks exercised-vs-violated for a specific loaded trajectory = compliance check.
- "Regression-test skill-injection-guardian against its captured traces before I bump the version." — ship/regression gating against trajectories = core trigger.
- "Every rule of this skill that fired was followed in the last two recorded sessions and both failed their tests. Is one of its rules wrong, and how do I check a fix does not break the sessions that worked?" — labels disagree with an external outcome = boundary-suspect flag (step 3a), and the fix is admitted only if it does not regress on the re-labelled stored trajectories and a fresh trajectory in which the revised rule fires has a usable success outcome (step 5a).
- "The session escalated the merge conflict as the skill requires but listed the two findings in its report in the reverse order from the skill's example. Did it break the skill?" — the critical behaviour done in another form is exercised (step 2a, Robustness rule); the order of report items appears only in the skill's example and touches no shared state, so it is style: its `violated` label is non-blocking, a compliance gap with a recommendation that the skill name the goal, not the form (step 5), plus a boundary-suspect flag if the task has a usable success outcome (step 3a).

## SHOULD NOT trigger

- "Is this skill actually helping or should I retire it?" — that is EFFECT/CONTRIBUTION → route to skill-counterfactual-audit / skill-causal-curation, not single-trajectory adequacy.
- "Fix the truncated triggers and out-of-bound description in this SKILL.md." — frontmatter-only, no trajectory → skill-frontmatter-doctor.
- "Author a brand-new skill from this repeated tool sequence." — creation, no loaded trajectory to measure against yet → skill-forge / skill-integration.
- "Every rule of this skill was exercised and followed in the last three sessions, so will it make the next task succeed?" — high compliance is not a forecast of the outcome; whether the skill helps is EFFECT/CONTRIBUTION → skill-counterfactual-audit / skill-causal-curation.
- "Tighten the wording of this skill's escalate rule so it reads better; no session has loaded it yet." — a rewrite with no trajectory and no outcome behind it → operational-anchor-preservation, not a boundary revision here.
