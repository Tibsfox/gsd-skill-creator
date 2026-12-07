## Naive Prompt
Before shipping the new refinery-merge skill, check it against the last three sessions that
loaded it.

## Expected Baseline Failure
Agent sees that all three sessions finished their tasks and reports the skill as verified.
Half of the skill's rules never fired in any of the runs, and one session ignored the
escalate-on-conflict rule, which nobody noticed because the task still passed.

## Expected Skill Activation
skill-coverage-gate activates on the review with captured trajectories. It confirms the skill
was loaded in each trajectory, decomposes the body into behaviour constraints with scope tags,
labels each one exercised, untested or violated, computes coverage and compliance, and blocks
the ship with an escalation because the violated rule governs shared repo state. The report
cites trace locations, not trace content.

## Rationalization Table
| Rationalization | Counter |
|----------------|---------|
| "The tasks passed, so the skill works" | Pass rate says nothing about which rules were exercised or disobeyed |
| "The trace quotes the rule, so it was followed" | Judge by the effect of what the agent did, not vocabulary match with the skill |
| "The skill was not loaded in that run, so count it as zero coverage" | A trajectory without the skill loaded gives coverage undefined; discard it |
| "The violation was minor, ship anyway" | A violated rule on shared repo state, never-surface memory or self-modification fails closed |

## SHOULD trigger

- "Before shipping the new refinery-merge skill, check which of its rules the last three sessions actually exercised." — skill review + captured trajectories + adequacy question = exact fit.
- "This skill loaded during yesterday's convoy run but did it ever follow its own escalate-on-conflict rule?" — asks exercised-vs-violated for a specific loaded trajectory = compliance check.
- "Regression-test skill-injection-guardian against its captured traces before I bump the version." — ship/regression gating against trajectories = core trigger.

## SHOULD NOT trigger

- "Is this skill actually helping or should I retire it?" — that is EFFECT/CONTRIBUTION → route to skill-counterfactual-audit / skill-causal-curation, not single-trajectory adequacy.
- "Fix the truncated triggers and out-of-bound description in this SKILL.md." — frontmatter-only, no trajectory → skill-frontmatter-doctor.
- "Author a brand-new skill from this repeated tool sequence." — creation, no loaded trajectory to measure against yet → skill-forge / skill-integration.
