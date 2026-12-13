---
name: skill-coverage-gate
description: >
  Use when reviewing, shipping, or regression-testing a SKILL.md and you hold
  one or more captured trajectories where that skill was actually loaded.
  Translates its instructions into behavior constraints, then reports which
  were EXERCISED (coverage) versus untested, and flags any that were in-scope
  but VIOLATED (compliance) — a cheap single-trajectory test-adequacy gate. It
  surfaces untested instructions rather than auto-blocking, and escalates
  fail-closed only when a violation touches shared repo state, never-surface
  memory, or self-modification. Rules all followed on a failed task, or a
  benign rule broken on a passed one, flag a boundary for gated revision.
  Distinct from skill-counterfactual-audit (EFFECT) and skill-causal-curation
  (contribution); this one asks ADEQUACY. Backed by the agent-skill-coverage
  metric (arxiv 2606.20659v2), Skill-V (arxiv 2610.11781) and
  arxiv 2512.17699. Triggers on skill review, ship gating, and
  regression-testing a skill against its trajectories.
description-frequency: on-demand
user-invocable: true
version: 1.2.0
format: 2025-10-02
triggers:
  - "check this skill's instruction coverage against a trajectory"
  - "which of this skill's rules were exercised or violated"
  - "test-adequacy gate before shipping a skill"
  - "every fired rule of a skill was followed but the task failed, is a boundary wrong"
updated: 2026-12-12
status: ACTIVE
source: arxiv 2606.20659v2 (Agent Skill Coverage Metric), arxiv 2610.11781 (Skill-V), arxiv 2512.17699 (implementation fidelity)
---

# Skill Coverage Gate

## Why

`skill-forge` validate + critique check *frontmatter and prose*, never whether
a run tested the rules: half a shipped skill's instructions may never fire in
any real run, and one can fire and be *disobeyed* unnoticed because the task
still passed.

## Data classes touched

Inputs are **project-internal**: the `SKILL.md` plus trajectories captured by
`session-retro` / `session-observatory-live` under `.planning/patterns/`. Those
traces can quote **never-surface** records — private origins, Fox Companies IP,
credentials, Center Camp trust rules. Boundary rule: the coverage report cites
constraint evidence by trace location and event index, never by pasting trace
content that may carry such a record. The report is written under `.planning/`
and never merged into published docs or any shared output.

## How

1. **Verify the input is valid.** Confirm the skill was in the loaded skill set
   for each supplied trajectory (check the session-retro loaded-skills field).
   A trajectory where the skill was not loaded gives coverage undefined —
   discard it, do not count it as zero coverage. Require ≥1 valid trajectory.
   1a. **Set aside confidently inapplicable runs.** If the skill was loaded but
   the trajectory's task is clearly outside the skill's "Use when" clause (or,
   where the description has none, outside its description and triggers), the
   skill was invoked where it does not apply. Leave that trajectory out of
   steps 3 to 5a (its labels, the step 4 numbers, any 3a flag and the 5a replay
   set) and report it as an incorrect invocation, a trigger finding (recommend
   a narrower description or trigger), not as untested rules. Set aside only
   when confident; when unsure, keep it. A trajectory that acted on
   shared repo state, never-surface memory or self-modification stays in,
   whatever its applicability, so that step 5 still sees any violation there.
   If no valid trajectory remains, report the trigger finding and stop, as
   under "When to skip".
2. **Extract constraints.** Read the skill body and decompose it into atomic
   behavior constraints, each as `{id, precondition, required-behavior,
   scope-tags}`. `scope-tags` mark whether the constraint governs shared repo
   state (git worktrees, refinery-merge queue, commits), sensitive memory
   (Grove / MEMORY.md never-surface records), or self-modification
   (`.claude/skills`, `.claude/agents`, `.claude/hooks`). This decomposition is
   an LLM judgment — see the failure model.
   2a. **Give each constraint a tier, `critical` or `style`.** Critical: without
   it the skill cannot be said to have been applied. Style: a form of a critical
   behavior that the skill shows only in an example, not one left unstated,
   and its goal does not depend on (an order, one long pass or several short
   ones); its `serves` field names that critical constraint's id. Any form the
   skill states as required (an order, "in one pass", a count), scope-tagged
   constraints, guards, exact commands, paths and numbers are critical; when
   unsure, critical. A tier never cancels a label or alters 3a, 4 or the step 5
   fail-closed rule.
3. **Label each constraint against the trajectory set** (set label:
   `violated` if any trajectory violates it, else `ambiguous`, else
   `exercised`, else `untested`).
   - **untested** — no trajectory ever hit the precondition. An adequacy gap.
   - **exercised** — precondition fired and the required behavior was observed
     followed. Counts toward coverage.
   - **violated** — precondition fired and observed behavior contradicts the
     required behavior. A compliance failure.
   - **ambiguous** — precondition fired; the trace cannot settle it.
   3a. **Cross the labels with the task outcome.** Keep each constraint's label
   per trajectory as well as for the set, and test a disagreement within one
   trajectory, because an outcome belongs to one session. Use only an outcome
   recorded outside the agent's own judgment: a test or gate result in the
   trace, or the operator's acceptance or correction. The session `outcome`
   field in `.planning/sessions/<session>.meta.json` is usable only when the
   trace itself shows such a result, acceptance or correction that agrees with
   it. `outcome_source` `operator` means only that the value was passed to
   `observe.mjs end`, possibly by the agent itself, so on its own it is
   unknown; `auto` with `success` means only that commits landed, and `auto`
   never writes `failure`; `neutral` or no outcome means unknown. With no
   usable outcome, record no disagreement, and do not record an outcome
   yourself. The outcome covers the whole session, not one skill. Flag
   `boundary-suspect` when labels and outcome disagree:
   - at least one constraint fired, every fired constraint was `exercised`, and
     the task failed: the rules were followed and were not enough, so a
     precondition or required behavior may be mis-specified;
   - a benign-scope constraint was `violated` and the task succeeded: the rule
     may cover more than the task needs.
   A flag is a hypothesis about the skill text, not proof. A flag never cancels
   a label: a `violated` scope-tagged constraint fails closed under step 5 even
   when the task succeeded.
4. **Compute two numbers.** Coverage = (exercised + violated + ambiguous) /
   extracted constraints, the share whose precondition fired (none: 0).
   Compliance = 1 − violated / (exercised + violated).
5. **Decide the report verdict.**
   - Coverage < 0.60 → flag `under-exercised`:
     recommend more probe trajectories or hand off to
     `skill-counterfactual-audit`. Non-blocking.
   - Any `violated` or `ambiguous` constraint whose `scope-tags` include shared repo state,
     never-surface memory, or self-modification → **fail-closed**: block the
     `skill-forge` ship, do NOT silently proceed, and escalate to the operator
     via `mayor-coordinator`.
   - A `violated` constraint on benign scope → report as a compliance gap,
     non-blocking, and recommend a skill edit or a narrower trigger.
   - Name each `untested`, `violated` or `ambiguous` critical constraint (2a)
     first, at any coverage. A `violated` style constraint whose `serves` constraint
     is `exercised` → recommend the skill name the goal, not the form.
   5a. **State the admission conditions for a revision.** When step 5 or a
   `boundary-suspect` flag leads to a recommended edit of a constraint's
   precondition, required behavior or trigger, write into the report the
   conditions the revised version must meet before it ships. Do not apply the
   edit yourself.
   - Every scope-tagged constraint and every guard of the current version
     survives at equal or greater strength (inventory them per
     `operational-anchor-preservation`); a change that is not clearly at least
     as strong counts as weakening. A revision that drops or weakens one is
     not admitted here; it goes to the operator via `mayor-coordinator`.
   - Re-running steps 2-4 for the revised version over the same stored valid
     trajectories shows no regression: on every trajectory with a usable
     success outcome (3a), no label moves from `exercised` to `violated` and no
     new `violated` label appears. A new `violated` label on a scope-tagged
     constraint fails closed under step 5 on any trajectory, with or without an
     outcome. List other label changes on trajectories with no usable outcome;
     they are not evidence either way.
   - The disagreement that prompted the edit, if any, is gone on the
     trajectories that showed it. For a followed-but-failed flag this proves
     little, since rewording the rule flips its label on the stored trace, so
     admission also needs a fresh trajectory in which the revised rule fires
     and the task has a usable success outcome (3a); a neutral, missing or
     `auto` outcome, or an `operator` outcome the trace does not corroborate,
     does not count.
   When a revised version is later brought to this gate, read the admission
   conditions from the latest earlier report under
   `.planning/patterns/skill-coverage/<skill>-*.md` (if there is none, apply
   the three conditions above), check the revision against them and record the
   old and new `version` with the result. A revision that fails any condition
   is not admitted; name the trajectory and constraint that regressed.
   Re-labelling stored trajectories judges recorded behavior again; it does not
   re-run them. When the revision would change what the agent does, the stored
   traces cannot show the effect: ask for fresh trajectories or hand off to
   `skill-counterfactual-audit`.
6. **Emit report** to `.planning/patterns/skill-coverage/<skill>-<timestamp>.md`:
   the constraint table (id, tier, label, evidence-location, and per 3a the
   count of disagreeing trajectories, their outcomes and any `boundary-suspect`
   flag), the two numbers, the verdict, any step 1a incorrect-invocation
   finding, and any step 5a admission conditions.

### Robustness rule

Judge a constraint exercised or violated by the **effect** of what the agent
did, not by whether the trace text echoes the skill's wording. An agent that
paraphrases a rule and follows it is compliant; one that does a critical
behavior in a form other than the one a 2a `style` constraint names exercises
the critical constraint; the style one is `violated` (step 5 style bullet,
never blocking); one that quotes the rule and then acts against it is a
violation. Do not mark coverage from surface vocabulary match.

## Confidence / failure model

Constraint extraction and the exercised/violated labeling are **LLM judgments**.
Coverage from a single trajectory is a lower bound on adequacy,
not proof of correctness: high coverage means the tested rules fired, not that
the skill is good, and high compliance is not a forecast of the task's outcome
— that is `skill-counterfactual-audit`'s and `skill-causal-curation`'s
question. The gate reduces the chance an untested or already-violated rule
ships; it does not eliminate it. On any uncertainty about whether a
scope-tagged constraint was violated, default fail-closed (escalate), never
silently pass.

Steps 1a, 3a and 5a are adapted from Skill-V (arxiv 2610.11781). The paper
represents skills as versioned, falsifiable contracts, uses disagreements
between contract evaluations and task outcomes to guide revisions to existing
skill boundaries, and requires a revision to preserve protected semantic
constraints and satisfy non-regression criteria for rubric-outcome metrics on
historical replay evidence. Across ALFWorld and WebShop the whole system
reaches success rates of 95.3% and 85.9% respectively. The abstract says
applicability-aware filtering reduces incorrect skill invocations and
outcome-grounded revisions correct mis-specified boundaries without degrading
performance on previously observed evidence, with no separate figure for
either. The paper tested none of this skill's mapping, in which the labels
stand in for its contract evaluations, the session outcome for environment
outcomes, scope-tagged constraints for its protected constraints, re-labelling
stored trajectories for replay, the label-change rules for its rubric-outcome
non-regression criteria, the "Use when" clause for its applicability test, and
setting aside recorded trajectories after the fact for its filter, which
excludes candidate skills before they are used. The two boundary-suspect cases,
the usable-outcome rule and the fresh-trajectory requirement are this skill's
own.

Step 2a is adapted from arxiv 2512.17699, which named the critical components
(without which a method cannot be said to be implemented) of three
active learning methods and compared 18 physics instructors' use of each with
high-fidelity implementations: broader ones spent similar class time on them,
styles varied substantially, and fidelity showed no clear relationship to
conceptual learning gains in that sample, read by the authors as
preliminary evidence that different ways of implementing them may all improve
student understanding. The abstract reports nothing on leaving one out. The
paper studied classrooms, not agents; the tiers and the
no-forecast reading are this skill's own and untested.

## When to skip

- No valid trajectory exists where the skill was loaded — capture a run first.
- The skill is a pure metadata/frontmatter change — route to
  `skill-frontmatter-doctor`.
- A structural gate (`skill-forge` validate/critique) already failed the skill —
  fix that first; coverage over a broken skill is noise.

## Distinctness

- This skill asks single-trajectory ADEQUACY (were its own rules exercised,
  were any broken), not EFFECT (**skill-counterfactual-audit**) or
  per-task-type CONTRIBUTION (**skill-causal-curation**). It reports
  gaps; it does not auto-retire or auto-block on effect.
- A `boundary-suspect` flag (step 3a) proposes revising one rule's boundary;
  whether to keep, repair or retire the whole skill stays with
  **skill-causal-curation**.

## Integration

- `skill-forge` — this gate runs inside its ship/review loop, after validate +
  critique, before publish; a fail-closed verdict halts the ship.
- `skill-counterfactual-audit` + `skill-causal-curation` — escalate an
  `under-exercised` skill to these costlier checks when one trajectory is not
  enough.
