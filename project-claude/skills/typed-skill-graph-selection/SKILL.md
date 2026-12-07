---
name: typed-skill-graph-selection
description: >
  Use when selecting or wiring skills and a flat embedding-similarity match
  is not enough — you need the TYPED relationships between skills
  (depends-on, conflicts-with, specializes, duplicates). Maintains a directed
  typed skill graph and, at selection time, returns a skill's typed-edge
  neighbours plus conflict signals instead of a cosine ranking. Edges are
  execution-backed: a dependency confirmed by a real run is stronger than one
  inferred from text. Backed by SkillDAG (arxiv 2606.03056v2). Triggers on
  skill-conflict checks, skill-dependency questions, and structural (not
  similarity) skill retrieval.
description-frequency: on-demand
user-invocable: true
version: 1.0.0
format: 2025-10-02
triggers:
  - "which skills conflict with or depend on this one"
  - "build or query a typed skill graph"
  - "structural skill retrieval instead of embedding similarity"
updated: 2026-07-14
status: ACTIVE
source: arxiv 2606.03056v2 (SkillDAG — Self-Evolving Typed Skill Graphs)
---

# Typed Skill Graph Selection

Model the relationships between skills as a directed graph with **typed edges**
— `depends-on`, `conflicts-with`, `specializes`, `duplicates` — and query that
structure when selecting or wiring skills, rather than ranking skills by
embedding similarity alone.

## Why

At 34+ skills, embedding similarity answers "what looks related to this task"
but not the questions that actually govern a safe loadout:

- Does loading skill A **conflict** with skill B (contradictory guidance)?
- Does A **depend on** B's output (must load B first)?
- Does A **duplicate** B (drop one)?
- Does A **specialize** B (prefer A when its narrower trigger fires)?

Similarity is blind to all four. A typed graph makes them first-class.

## How

Expose the graph as an agent-callable lookup. For a candidate skill, return
(an illustrative record; the edges shown are not measured ones):

```json
{
  "skill": "generative-skill-composition",
  "depends_on": ["typed-skill-graph-selection"],
  "conflicts_with": [],
  "duplicates": [],
  "specializes": ["intent-router"],
  "edge_evidence": { "depends_on:typed-skill-graph-selection": "execution-backed" }
}
```

1. **Type each edge, don't just weight it.** An edge carries a relation type,
   not only a similarity score.
2. **Prefer execution-backed edges.** An edge confirmed by an observed run
   (skill A actually consumed skill B's output) outranks one inferred from
   descriptions. Mark each edge `execution-backed` or `text-inferred`.
3. **Evolve, don't freeze.** Add or upgrade edges from session observations
   in `.planning/patterns/`; the graph is self-updating, not authored once.

### Computational class

Graph lookup is deterministic and polynomial (neighbourhood query). Edge
*inference* from text is a heuristic LLM step and is fallible — hence the
`text-inferred` vs `execution-backed` label so consumers can discount the
former.

## Fallback

If no graph edge exists for a candidate (cold start), fall back to embedding
similarity and mark the result `text-inferred`. Never block selection on a
missing edge — degrade to similarity rather than returning nothing.

## When to skip

- The task loads exactly one skill — there is no relationship to resolve.
- You are inside `sc-learn`'s dependency-wirer, which already writes edges;
  consume its output rather than re-deriving here.

## Integration

- `generative-skill-composition` consumes this graph's `duplicates`/`depends_on`
  edges for its prune and order steps.
- `sc-learn` `wire-dependencies` and `dedup` stages are the write side; this
  skill is the query side over the same typed structure.
- `skill-counterfactual-audit` supplies the execution evidence that promotes an
  edge from `text-inferred` to `execution-backed`.
