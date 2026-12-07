---
name: generative-skill-composition
description: >
  Use when more than 3 candidate skills match a task and you must decide
  WHICH skills to load, HOW MANY, and IN WHAT ORDER as one joint decision
  rather than exposing every skill or retrieving-then-reranking each in
  isolation. Emits a composition envelope {skills, order, budget, rationale,
  confidence} bounded by a token budget, with a graceful single-skill
  fallback when confidence is low. Backed by Generative Skill Composition
  for LLM Agents (arxiv 2606.32025v1), which shows the three dimensions are
  coupled and cannot be optimized independently. Triggers on skill-set
  selection, skill loadout planning, and skill-budget pressure.
description-frequency: on-demand
user-invocable: true
version: 1.0.0
format: 2025-10-02
triggers:
  - "which skills should I load for this task"
  - "compose a skill loadout under a token budget"
  - "too many candidate skills matched — pick a set and order"
updated: 2026-07-14
status: ACTIVE
source: arxiv 2606.32025v1 (Generative Skill Composition for LLM Agents)
---

# Generative Skill Composition

Decide a skill *loadout* for a task as a single joint choice over three
coupled dimensions — **which** skills, **how many**, and **in what order** —
instead of exposing all skills or scoring each candidate independently.

## Why

A system with dozens of skills (this repo carries 34+) cannot load all of
them: context is finite and unrelated skills degrade activation precision.
The naive fixes each fail:

- **Expose everything** — burns budget and raises co-activation noise.
- **Retrieve-then-rerank each skill independently** — ignores that skills
  interact. Loading skill A can make skill B redundant (duplicate coverage)
  or necessary (A depends on B's output).

The paper's claim is that *which / how-many / order* are **coupled**: the
marginal value of adding a skill depends on the set already chosen and the
budget remaining. So compose the set jointly, not one skill at a time.

## How

Before loading skills for a multi-step task, run one composition pass that
returns:

```json
{
  "skills": ["skill-a", "skill-b"],
  "order": ["skill-b", "skill-a"],
  "budget_tokens": 4000,
  "dropped": ["skill-c (duplicate coverage of skill-a)"],
  "rationale": "b establishes the typed graph a consumes; c adds no coverage",
  "confidence": 0.0
}
```

Procedure:

1. **Gather candidates.** Take every skill whose description/triggers match
   the task (embedding or trigger match). Only compose when the candidate
   count is > 3; at ≤ 3 the joint decision cannot change the outcome — load
   all of them.
2. **Prune by coverage.** Drop a candidate if another already-selected skill
   covers the same task facet; record it under `dropped` with the reason.
3. **Order by data dependency.** Place a skill that produces an artifact
   (a typed graph, a plan, a classification) before the skill that consumes
   it. Absent a dependency, order by descending task relevance.
4. **Bound by budget.** Stop adding skills when the running token estimate
   reaches `budget_tokens` (default 4000; caller may override). Keep the
   highest-relevance prefix.

### Decision class

This is a heuristic LLM selection, **not** a proved-optimal set — it returns
a good loadout, not the argmax over all subsets and orderings. Treat
`confidence` as a self-report, not a calibrated probability.

## Fallback

If `confidence` < 0.6, do **not** emit a multi-skill set. Load only the single
highest-relevance skill and proceed — degrading to one correct skill beats
loading a wrong set. This mirrors intent-router's `global` fallback.

## When to skip

- ≤ 3 candidate skills match — load them; composition adds only overhead.
- A typed pipeline has already fixed its skill set (e.g. a wrap:execute step
  whose skills are pinned by phase frontmatter).
- The task is a single-step lookup where no skill sequencing is possible.

## Distinctness

- **intent-router** routes one *query* to one retrieval/reasoning *strategy*.
  This composes a *set of skills* for a *task*. Route first (pick strategy),
  then compose (pick the skill loadout) — they stack, they do not overlap.
- **typed-skill-graph-selection** supplies the depends/duplicates edges this
  skill reads in steps 2–3; if that graph exists, consume it instead of
  re-deriving coverage and dependency by inspection.

## Integration

- `wrap:execute` — run after intent-router, before loading phase skills.
- `sc-learn` skill generation — the composition envelope is the shape a
  future selector in `src/` would emit; this skill is the policy on top.
