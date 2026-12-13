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
  coupled and should not be optimized independently; also arxiv 2604.24594 and
  arxiv 2603.22455. Shortlist by applicability,
  not similarity alone; each candidate states what it would do here and what it
  needs (arxiv 2610.09401). Distinct from typed-skill-graph-selection (stores
  the depends/duplicates edges this reads) and intent-router (picks a
  retrieval strategy, not a skill set). Triggers on skill-set
  selection, skill loadout planning, and skill-budget pressure.
description-frequency: on-demand
user-invocable: true
version: 1.2.0
format: 2025-10-02
triggers:
  - "which skills should I load for this task"
  - "compose a skill loadout under a token budget"
  - "too many candidate skills matched — pick a set and order"
updated: 2026-12-12
status: ACTIVE
source: arxiv 2606.32025v1 (Generative Skill Composition for LLM Agents), arxiv 2610.09401 (self-advertised method selection), arxiv 2604.24594 (Skill Retrieval Augmentation, SRA-Bench), arxiv 2603.22455 (SkillRouter, body-aware skill routing)
---

# Generative Skill Composition

Decide a skill *loadout* for a task as a single joint choice over three
coupled dimensions — **which** skills, **how many**, and **in what order** —
instead of exposing all skills or scoring each candidate independently.

## Why

A system with dozens of skills cannot load all of them: context is finite and unrelated skills degrade activation precision.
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

Loading is a separate decision from finding. On SRA-Bench (5,400
capability-intensive test instances; 636 manually constructed gold skills
mixed with web-collected distractors into a corpus of 26,262 skills), current
LLM agents tend to load skills at similar rates, regardless of whether a gold
skill is retrieved or whether the task actually requires external
capabilities (arxiv 2604.24594). Step 2b therefore asks whether the task
needs a candidate at all, and an empty loadout is a valid answer.

Descriptions alone can also hide what makes a skill fit. On a
SkillsBench-derived benchmark with approximately 80K candidate skills and
heavy overlap, hiding the skill body caused a 37-44 percentage point drop in
routing accuracy across representative dense and reranking baselines, and
body-distilled descriptions remained 7-21 points below direct all-field
routing (arxiv 2603.22455). Steps 1a and 2a bring the body into gathering
and into each candidate's line.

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
   count is > 3, counted after the step-1a body search; at ≤ 3 the joint
   decision rarely pays for itself — run the step-2b need check and load what
   it keeps, in dependency order (step 5).
   1a. **Search bodies too.** A description can leave out what makes a skill
   fit. Also search the installed skill bodies for the task's distinctive
   terms (a file, tool, command or error it names) with a search that prints
   file names only, searching the term as a fixed string, for example
   `rg -l -i -F -- '<term>' .claude/skills/*/SKILL.md ~/.claude/skills/*/SKILL.md`,
   counting a skill found in both places once.
   Add a skill matched only in its body as a candidate, and count it toward
   the > 3 rule above. A term that matches more than about five skills is not
   distinctive; replace it once, and if no term is distinctive, skip the body
   search.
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
   to 5 and the Fallback use this ranking. If this step drops every candidate,
   stop: the Fallback says what loads, whatever the confidence.
   2a. **Write the line from the body.** Base each step-2 line on what the
   candidate's body says, not on its description alone: print only the lines
   that touch the task (`rg -n -i -F -- '<term>' <its SKILL.md>`) or read its
   procedure section. Reading a whole body costs about what loading it costs (the step-4
   estimate), so read one whole only when two candidates cannot be told apart
   otherwise. Mark a line written from the description alone
   `(description-only)` in `proposals`; step 6 counts it as uncertain. Step 3
   then judges duplicate coverage from these body-based lines.
   2b. **Check need, not only fit.** For each candidate still kept, name what
   this task would lack without it: a procedure, a project convention or a
   check that the request, the files this task already has you read and the always-loaded
   instructions (CLAUDE.md, MEMORY.md) do not already give. Drop a candidate
   that adds nothing the task lacks, under `dropped` as "not needed", even when
   its line is concrete; steps 3 to 5 and the Fallback rank only what is left.
   A skill that guards an action the task includes (a commit, an edit to a
   skill, a destructive or shared-state action) counts as needed, and so does
   a producer that a kept candidate requires (step 4). When unsure
   whether a candidate is needed, keep it and count its line as uncertain in
   step 6. If candidates reached this check and none is left, the result is
   `skills: []` with the reason in `rationale` and `confidence` as your judgment that none is needed: an empty
   loadout is a valid answer, and the Fallback does not load a skill in its
   place. At ≤ 3 candidates (step 1), run this check on each candidate
   directly (it needs no step-2 line or step-6 score), keep any whose need you
   are unsure of, and load only what it keeps.
   This pass governs only its own choice: a skill pinned by a pipeline, or one
   that guards an action the task includes, loads as it otherwise would,
   whatever steps 2 to 5 or the Fallback drop.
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
   that needs no producer, alone, or, if every candidate needs one, the
   highest-ranked with its producers; note the overrun in `rationale`.
5. **Order by data dependency.** Place a skill that produces an artifact
   (a typed graph, a plan, a classification) before the skill that consumes
   it, reading depends edges from the typed skill graph when one exists.
   Absent a dependency, keep ranking order.
6. **Set `confidence`** (0 to 1) as your judgment that this set and order
   fit the task: 0.8 or more when every selected skill has a concrete step-2
   line written from its body (step 2a) whose conditions hold, none was kept
   only because its need was unsure (step 2b), and no dependency is
   unresolved; 0.6 up to 0.8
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

Step 2b rests on SRA-Bench, whose abstract reports no test of a need check or an
empty loadout; those, and counting a guard on an included action as needed, are
this skill's procedure. Steps 1a and 2a rest on SkillRouter (about 80K
overlapping skills); searching bodies with `rg` in a library of dozens is this
skill's extension, so the effect size here is unknown.

## Fallback

If `confidence` < 0.6, load at most one skill plus the producers it requires:
take the highest-ranked skill (step 2) whose required producers are available
and fit the budget alongside it (if none fits, keep step 4's over-budget
choice), and if you load more than one skill, say why in `rationale`. The two
empty-set rules apply whatever the confidence. If step 2 dropped every candidate
as "no concrete proposal", so that none reached step 2b, load nothing from this
pass and use the ordinary trigger-based activation. If any candidate reached
step 2b and it left none, the empty loadout stands: do not load the candidates
dropped as "not needed" or as "no concrete proposal", except a pinned or guard
skill (step 2b). Degrading to one correct skill beats loading a wrong set. This
mirrors intent-router's `global` fallback.

## When to skip

- ≤ 3 candidate skills match (step 1), counted after the step-1a body search;
  run only step 2b's need check before loading them.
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
