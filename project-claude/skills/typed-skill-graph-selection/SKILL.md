---
name: typed-skill-graph-selection
description: >
  Use when selecting or wiring skills and a flat embedding-similarity match
  is not enough — you need the TYPED relationships between skills
  (depends-on, conflicts-with, specializes, duplicates). Owns a directed typed
  skill graph kept in a project-local edge file. It records edges that other
  checks find and, at selection time, returns a skill's typed-edge neighbours
  plus conflict signals, with a similarity ranking only as a marked fallback,
  and when no caller decides, applies the edges to pick a safe loadout.
  Edges carry evidence, and one confirmed by a real run outranks one inferred
  from text. Stores and answers; skill-coload-plan-diff finds conflicts and
  skill-counterfactual-audit supplies run evidence. Backed by SkillDAG (arxiv
  2606.03056v2). Triggers on
  skill-conflict checks, skill-dependency questions, and structural (not
  similarity) skill retrieval.
description-frequency: on-demand
user-invocable: true
version: 1.1.0
format: 2025-10-02
triggers:
  - "which skills conflict with or depend on this one"
  - "build or query a typed skill graph"
  - "structural skill retrieval instead of embedding similarity"
updated: 2026-12-07
status: ACTIVE
source: arxiv 2606.03056v2 (SkillDAG — Self-Evolving Typed Skill Graphs)
---

# Typed Skill Graph Selection

Model the relationships between skills as a directed graph with **typed edges**
— `depends-on`, `conflicts-with`, `specializes`, `duplicates` — and query that
structure when selecting or wiring skills, rather than ranking skills by
embedding similarity alone.

## Why

Once a project has dozens of skills, embedding similarity answers "what looks
related to this task" but not the questions that govern a safe loadout:

- Does loading skill A **conflict** with skill B (contradictory guidance)?
- Does A **depend on** B's output (must load B first)?
- Does A **duplicate** B (drop one)?
- Does A **specialize** B (prefer A when its narrower trigger fires)?

Similarity is blind to all four. A typed graph makes them first-class. The
typed graph with execution-backed edges is SkillDAG's idea (arxiv
2606.03056v2); the edge file, its schema, the `retracted` value and the
precedence and selection rules below are this skill's design.

## Where the graph lives

One edge file per project, one JSON object per line, at
`.planning/skill-graph/edges.jsonl` under the project root unless the project
names another place (in gsd-skill-creator it stays uncommitted like the rest
of `.planning/`):

```json
{"from": "skill-a", "type": "conflicts-with", "to": "skill-b", "evidence": "text-inferred", "source": "skill-coload-plan-diff", "date": "2026-12-07"}
```

- `type`: `depends-on` and `specializes` are directed (`from` depends on or
  specializes `to`); `conflicts-with` and `duplicates` are symmetric.
- `evidence`: `execution-backed` only when a run showed the relation
  (`skill-counterfactual-audit`, or an observed session in which A consumed B's
  output or the pair misbehaved together); `text-inferred` otherwise;
  `retracted` withdraws the edge.
- `source`: the check or session that found it.

Edge identity: a directed edge is its `from`/`type`/`to`; a symmetric edge is
its `type` and the unordered pair, so `A conflicts-with B` and
`B conflicts-with A` are one edge. Record fields map from types as
`depends-on` → `depends_on`/`needed_by`, `specializes` →
`specializes`/`specialized_by`, `conflicts-with` → `conflicts_with`,
`duplicates` → `duplicates`.

If the file does not exist the graph is empty (see Fallback); create it on
the first recorded edge.

**File rule.** Append only: never edit or remove a line, except that
`skill-revocation-sweep` rewrites the file without the lines naming a
withdrawn skill. Corrections and upgrades are new lines.

## Record an edge

This skill records only what a check, a comparison or a session shows.

1. Take the edge from its source:
   - `skill-coload-plan-diff` → `conflicts-with`.
   - `skill-counterfactual-audit` → an upgrade of a recorded edge to
     `execution-backed`, or a `retracted` line when the audit shows the
     relation does not hold.
   - A comparison of two skills' triggers and descriptions (a
     description-overlap check that flags pairs to compare, in
     gsd-skill-creator `skill-creator detect-conflicts`, or this skill's own
     comparison when asked) → `text-inferred`: same goal and scope → `duplicates`; A's trigger
     a strict narrowing of B's → `A specializes B`.
   - The project's session transcripts or logs, where they show what each
     skill produced → `execution-backed`: A used B's output →
     `A depends-on B`; the user or a check had to undo what one skill's
     guidance did because the other's said otherwise → `A conflicts-with B`.
     Anything less specific records nothing. (In gsd-skill-creator,
     `.planning/patterns/sessions.jsonl` lists only each session's
     `activeSkills`: that shows two skills loaded together, not that one used
     the other, so it records no edge on its own.)
2. Check that both skills exist in the project's skill sources, that `type` and
   `evidence` are among the values above, and choose `evidence` by the rule
   above, whatever evidence the source states. Refuse a line that fails any check.
3. Append it. To withdraw a wrong edge, append the same `from`/`type`/`to`
   with `evidence: "retracted"`.

## Answer a lookup

1. Read every line naming the candidate. For each edge (identity above) keep
   the latest line, except that a `text-inferred` line never replaces a
   run-backed line (`execution-backed`, or `retracted` with
   `skill-counterfactual-audit` as source); drop
   edges whose kept line is `retracted`. A candidate left with no edge is a
   cold start (Fallback).
2. Return the record below (illustrative; the edges shown are not measured
   ones). Directed types keep their direction: `depends_on` lists what the
   candidate needs, `needed_by` what needs it; `specializes` and
   `specialized_by` likewise. Symmetric types list the other skill whichever
   side it was recorded on. `edge_evidence` has one entry per listed
   neighbour, keyed `<field>:<other-skill>`.

```json
{
  "skill": "generative-skill-composition",
  "mode": "graph",
  "depends_on": ["typed-skill-graph-selection"],
  "needed_by": [],
  "conflicts_with": [],
  "duplicates": [],
  "specializes": ["intent-router"],
  "specialized_by": [],
  "edge_evidence": {
    "depends_on:typed-skill-graph-selection": "execution-backed",
    "specializes:intent-router": "text-inferred"
  }
}
```

3. When this skill makes the selection itself rather than handing the record
   to a caller such as `generative-skill-composition`: a skill that another
   selected skill depends on is never dropped as a duplicate or replaced by a
   specialist; when that leaves a conflict, ask the user. Look up each
   `depends_on` target in turn and apply these rules to the whole set; load
   each target before the skill that needs it, and on a cycle, or a target that is
   not in the project's skill sources, stop and report to the user (a target
   with no edges of its own is not missing; load it normally). Never co-load a `conflicts_with` pair,
   whatever the edge's evidence, without the user's choice or a precedence one
   of the two skills states; for a `text-inferred` conflict, tell the user it
   is unconfirmed when you ask. Keep one of a `duplicates` pair (the one whose
   trigger or description is narrower; ask the user when neither is). When a
   specialist's trigger fires, load it instead of the skill it specializes.

## Fallback

If the graph holds no edge for a candidate (cold start), return the typed
fields empty plus `"mode": "similarity-fallback"` (otherwise `"graph"`) and
`similar`, a ranked list of skill names by description similarity. Similarity hits are not
edges and are never written to the edge file. Never block selection on a
missing edge — degrade to similarity rather than returning nothing.

## When to skip

- The task loads exactly one skill and the graph holds no edge for it
  other than `needed_by`.

## Integration

- `generative-skill-composition` reads the `duplicates` and `depends_on`
  edges for its prune and order steps; it does not write.
- `skill-coload-plan-diff` hands over `conflicts-with` edges it discovers.
- `skill-counterfactual-audit` supplies the run evidence that upgrades an
  edge to `execution-backed`.
- `skill-revocation-sweep` removes a withdrawn skill's lines (the one rewrite
  the file rule allows).
- In gsd-skill-creator, `sc-learn`'s dependency wirer links mathematical
  primitives, not skills; it is not a source of edges for this graph.
