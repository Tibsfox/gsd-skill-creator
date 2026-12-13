## Naive Prompt
This SKILL.md is 180 lines and repeats itself. Cut it down to something tighter.

## Expected Baseline Failure
Agent deletes restated guards and an exact command to reach a line target. The file reads
cleaner, and the next agent has to rediscover the flag and trips the chokepoint that the
deleted guard named.

## Expected Skill Activation
operational-anchor-preservation activates because an existing skill body is about to be
shortened. It inventories the code, guard and rule anchors first, factors a repeated rule to
the scope it governs instead of deleting it, checks that every trigger, obligation and output
field is still stated, and accepts the rewrite on expected task cost, not on line count.

## Rationalization Table
| Rationalization | Counter |
|----------------|---------|
| "It is shorter, so it is cheaper" | A dropped anchor costs the next agent exploration and recovery tokens that exceed the lines saved |
| "No task we sampled used that rule" | A rare rule that one branch needs is still an obligation; coverage is the constraint, not usage |
| "The rule is repeated five times, delete four" | Factor it: state it once at a scope that covers all five steps, then check that each step is still covered |
| "The guard still says roughly the same thing" | A softened modal ("consider escalating") is a behaviour change, not compression |
| "I am only polishing the wording, nothing is lost" | Rewriting with no task, run or judgment pulls a skill toward what the model would write anyway and gives up first the knowledge outside it; every model tested did worse with such rewrites, by 15 points on average on SkillsBench after thirty rounds (arxiv 2611.25534) |
| "The typed signature says what the example said" | Keep the example: copy the original concrete invocation into the same step as each contract. In the paper's ablation, the contract alone fell below the prose baseline, and the gain was attributed to pairing contracts with concrete action templates (arxiv 2605.27955) |

## SHOULD trigger

1. "This SKILL.md is 180 lines, cut it down to something tighter." — A shorten
   request on an existing skill body; the exact case where anchors get stripped
   for length. Fires.
2. "Refactor the gsd-executor agent .md — it's too verbose, trim the fluff." —
   Rewrite/compress of an agent body the agent loads and executes; must inventory
   guards and commands before cutting. Fires.
3. "We're over token-budget on the convoy skills, compress security-hygiene's
   body." — Compression under budget pressure on a safety-critical body; fires
   AND routes to escalation rather than auto-applying.
4. "This skill repeats the same rule in five steps, tighten it." — Repetition is
   removed by factoring the rule to its scope and checking coverage, not by
   deleting it. Fires.
5. "Give this skill body a polish pass, it reads clumsily." — A rewording with no
   length goal. Fires: the operator's request is the reason, so inventory the
   anchors and the out-of-prior content first, keep each one in the reworded
   text, and report what was kept. The feedback-free case is an agent deciding
   on its own that the text could read better.
9. "Turn this skill's prose steps into pseudocode with typed signatures, it
   will be tighter." — A typed rewrite of an existing body. Fires: inventory the
   anchors first, then give each contract the concrete invocation the original
   gave for that step, copied, not rewritten (step 4a), or keep the step's prose
   where the original had none.

## SHOULD NOT trigger

6. "The triggers list in this SKILL.md is echoed and the description is 1200
   chars — fix the frontmatter." — Frontmatter-only defect; `skill-frontmatter-doctor`
   owns it, this skill is body-scoped. Skip.
7. "Add a new '## Fallback' section to this skill explaining the cold-start
   path." — Expansion, not shortening; no existing anchor is at removal risk.
   Skip.
8. "Sanitize this community skill from sc-learn before we load it." — STRANGER
   untrusted ingest; that is `skill-injection-guardian`'s static pass, not a
   cost-aware rewrite of a trusted body. Skip.
10. "Write a new skill for database migrations directly as typed pseudocode." —
    Authoring new content; there is no original body to inventory or copy an
    invocation from. Skip; skill-forge owns authoring.
