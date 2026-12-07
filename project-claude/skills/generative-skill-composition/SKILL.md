---
name: generative-skill-composition
description: >
  Use when more than 3 candidate skills match a task and you must decide
  WHICH skills to load, HOW MANY, and IN WHAT ORDER as one joint decision
  rather than exposing every skill or retrieving-then-reranking each in
  isolation. Emits a composition envelope {skills, order, budget_tokens,
  proposals, dropped, rationale, confidence} within a token budget, with a
  fallback to one skill plus its required producers when confidence is low. Backed by Generative Skill Composition
  for LLM Agents (arxiv 2606.32025v1), which argues the three dimensions are
  coupled and should not be optimized independently. Shortlist by applicability,
  not similarity alone; each candidate states what it would do here and what it
  needs (arxiv 2610.09401). Distinct from typed-skill-graph-selection (stores
  the depends/duplicates edges this reads) and intent-router (picks a
  retrieval strategy, not a skill set). Triggers on skill-set
  selection, skill loadout planning, and skill-budget pressure.
description-frequency: on-demand
user-invocable: true
version: 1.1.0
format: 2025-10-02
triggers:
  - "which skills should I load for this task"
  - "compose a skill loadout under a token budget"
  - "too many candidate skills matched — pick a set and order"
updated: 2026-12-07
status: ACTIVE
source: arxiv 2606.32025v1 (Generative Skill Composition for LLM Agents), arxiv 2610.09401 (self-advertised method selection)
---

# Generative Skill Composition

Decide a skill *loadout* for a task as a single joint choice over three
coupled dimensions — **which** skills, **how many**, and **in what order** —
instead of exposing all skills or scoring each candidate independently.

## Why

A system with dozens of skills (this repository has dozens) cannot load all of
them: context is finite and unrelated skills degrade activation precision.
The naive fixes each fail:

- **Expose everything** — burns budget and raises co-activation noise.
- **Retrieve-then-rerank each skill independently** — ignores that skills
  interact. Loading skill A can make skill B redundant (duplicate coverage)
  or necessary (A depends on B's output).

The paper's claim is that *which / how-many / order* are **coupled**: the
marginal value of adding a skill depends on the set already chosen and the
budget remaining. So compose the set jointly, not one skill at a time.

Relevance alone is also not enough to rank. In formal proving, methods that look
equally related to a theorem can differ in whether they offer a plausible next
step, because a method has prerequisites, a target, an intended action and
obligations it leaves behind (arxiv 2610.09401). Having a model write, for
each candidate, a problem-specific proposal (what part of the goal it targets,
what action it would take, what conditions that action requires) and demoting
vague or unsupported proposals reached 95.0% hit@5 on Putnam 2015-2025 against
84.2% for the strongest reranker, and 91.7%
against 88.3% on IMO ProofBench, measured as coverage of annotated methods in
the retrieved shortlist. This skill assumes that a skill is a method
in this sense.

## How

Before loading skills for a multi-step task, run one composition pass that
returns the envelope below. `skills` is the selected set and `order` is the
same skills in load order.

```json
{
  "skills": ["skill-a", "skill-b"],
  "order": ["skill-b", "skill-a"],
  "budget_tokens": 4000,
  "proposals": {
    "skill-a": "checks the merged config against the schema; needs the typed graph from skill-b",
    "skill-b": "builds the typed graph of the changed modules; needs the diff"
  },
  "dropped": ["skill-c (duplicate coverage of skill-a)", "skill-d (no concrete proposal)"],
  "rationale": "b establishes the typed graph a consumes; c adds no coverage",
  "confidence": 0.85
}
```

Procedure:

1. **Gather candidates.** Take every skill whose description/triggers match
   the task (embedding or trigger match). Only compose when the candidate
   count is > 3; at ≤ 3 the joint decision rarely pays for itself — load all
   of them, in dependency order (step 5).
2. **Make each candidate state its use.** For every candidate write one line:
   which part of this task it would handle, what it would have you do, and what
   must be true for that to work (an input that must exist, a state the repo
   must be in). Record the line under `proposals`. Drop a candidate whose line
   is vague ("helps with quality") or whose condition does not hold here, and
   list it under `dropped` as "no concrete proposal"; a condition that a kept
   candidate would satisfy by producing an artifact counts as holding, and the
   pair is checked again in step 4; a candidate matched by its trigger words
   alone is not yet relevant. Rank the rest by **applicability**: how much of
   the task its line covers, with step-1 match strength breaking ties. Steps 3
   to 5 and the Fallback use this ranking.
3. **Prune by coverage.** Go down the ranking. Drop a candidate when a
   higher-ranked kept candidate already handles the same part of the task
   (the same sub-goal named in the step-2 lines); record it under `dropped`
   with the reason. If a typed skill graph exists
   (`typed-skill-graph-selection`), read its duplicates edges instead of
   judging coverage by inspection.
4. **Bound by budget.** Go down the ranking and add each kept candidate,
   together with any producer it depends on (step 5), when the total stays
   within `budget_tokens` (default 4000; caller may override); otherwise skip
   it and go on to the next. Estimate a skill's cost as its SKILL.md length in
   characters divided by 4. Never keep a consumer without its producer: a
   consumer whose producer is not kept, or does not fit, is dropped. Read the
   depends edges first, from the typed skill graph when one exists (the same
   edges step 5 orders by), and recheck here each step-2 condition that a kept
   producer was to satisfy. If nothing fits, load the highest-ranked candidate
   that needs no producer, alone, and note the overrun in `rationale`.
5. **Order by data dependency.** Place a skill that produces an artifact
   (a typed graph, a plan, a classification) before the skill that consumes
   it, reading depends edges from the typed skill graph when one exists.
   Absent a dependency, keep ranking order.
6. **Set `confidence`** (0 to 1) as your judgment that this set and order
   fit the task: 0.8 or more when every selected skill has a concrete step-2
   line whose conditions hold and no dependency is unresolved; 0.6 up to 0.8
   when one or two lines are uncertain; below 0.6 when more are uncertain,
   the set rests on trigger matches, or a dependency is unresolved.

### Decision class

This is a heuristic LLM selection, **not** a proved-optimal set — it returns a
good loadout, not the argmax over all subsets and orderings. Treat `confidence`
as a self-report, not a calibrated probability. The figures for step 2 are for
82 proof methods organized as method contracts, each with a checked example or
scaffold; applying the same self-advertisement to skills, whose descriptions
are not checked against an example, is this skill's extension. Dropping, rather
than demoting, a candidate with a vague or unsupported line, and ranking the
rest by task coverage, are this skill's choices; the paper demotes such
proposals within a ranked shortlist.

## Fallback

If `confidence` < 0.6, load at most one skill plus the producers it requires:
take the highest-ranked skill (step 2) whose required producers are available
and fit the budget alongside it, and if you load more than one skill, say why
in `rationale`. If step 2 kept no candidate, load nothing from this pass and
use the ordinary trigger-based activation. Degrading to one correct skill
beats loading a wrong set. This mirrors intent-router's `global` fallback.

## When to skip

- ≤ 3 candidate skills match (step 1).
- A typed pipeline has already fixed its skill set (e.g. a wrap:execute step
  whose skills are pinned by phase frontmatter).
- The task is a single-step lookup where no skill sequencing is possible.

## Distinctness

- **intent-router** routes one *query* to one retrieval/reasoning *strategy*.
  This composes a *set of skills* for a *task*. Route first (pick strategy),
  then compose (pick the skill loadout) — they stack, they do not overlap.
- **typed-skill-graph-selection** supplies the depends/duplicates edges this
  skill reads in steps 3, 4 and 5; if that graph exists, consume it instead of
  re-deriving coverage and dependency by inspection.

## Integration

- `wrap:execute` — intended to run after intent-router and before loading
  phase skills when the phase does not pin its skills; not yet invoked by
  `project-claude/commands/wrap/execute.md`.
