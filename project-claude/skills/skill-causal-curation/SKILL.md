---
name: skill-causal-curation
description: >
  Use when deciding whether to KEEP, REPAIR, or RETIRE a skill in the library,
  and you want causal evidence instead of aggregate success rate. Estimates a
  skill's per-task-type causal contribution by randomized masking — run the task
  with the skill present vs held out across task types — surfacing skills that
  help some tasks while hurting others (contribution that cancels in the
  average). This is the decision layer above skill-counterfactual-audit's
  measurement. Backed by ASSAY (arxiv 2606.15390v1), with paired-validation
  from HDSO (arxiv 2606.22330v1). Triggers on skill keep/retire decisions and
  library curation.
description-frequency: on-demand
user-invocable: true
version: 1.0.0
format: 2025-10-02
triggers:
  - "should I keep or retire this skill"
  - "measure a skill's causal contribution before curating"
  - "curate the skill library with evidence"
updated: 2026-07-14
status: ACTIVE
source: arxiv 2606.15390v1 (ASSAY), 2606.22330v1 (HDSO)
---

# Skill Causal Curation

Decide keep / repair / retire for a skill from its **causal contribution per
task type**, measured by randomized masking — not from an aggregate success
rate that averages help and harm into a misleading number.

## Why

Adding a skill is not free: the paper's finding is *causal heterogeneity* — a
skill helps some task types and hurts others, and the two can cancel so the
aggregate looks neutral while the skill is actively wrong for a slice of work.
A keep/retire decision made on aggregate success is therefore uninformed. The
fix is to separate *generation* from *curation* and measure contribution
causally, conditioned on task type.

## How (evidence model)

For a skill under review:

1. **Pair by masking.** Across a set of tasks spanning the skill's claimed task
   types, run each task twice — once with the skill loaded (treatment), once
   with it held out (control). Randomize which tasks get probed to avoid
   selection bias.
2. **Score per task type, not pooled.** Compute the treatment-minus-control
   outcome delta *within each task type*. A skill with +0.3 on type A and −0.2
   on type B is not "roughly neutral" — it is a repair candidate scoped to B.
3. **Decide.**
   - Δ > 0 on at least one type and none negative → **keep**. Δ = 0
     everywhere is no benefit anywhere: a retire candidate.
      - Δ > 0 on at least one type and < 0 on another → **repair** (narrow the
     trigger to the helped types) — do not retire a skill that is net-positive
     where it fires.
   - Otherwise (no type with Δ > 0) → **retire** (route to `skill-creator skill retire`,
     which is suggest-first and reversible).

### Prior and update

Prior: a newly generated skill is unproven (Δ unknown, treat as 0 ± wide). Each
paired run is one observation updating the per-type posterior. Do not act on a
single pair — require enough pairs per type that the sign of Δ is stable.

## Fallback

If a controlled paired run is not feasible (no comparable task corpus), do NOT
guess from aggregate success. Defer the decision and mark the skill
`unassessed` rather than retiring on weak evidence — a false retire is a
reversible but real loss.

## When to skip

- The skill has run too few times to have any task-type evidence — collect runs
  first.
- A structural gate already failed the skill (validate/critique) — fix that
  before spending runs on causal measurement.

## Distinctness

- **skill-counterfactual-audit** *measures* one skill's behavioural impact on a
  paired probe (the SIP report). This skill *decides* keep/repair/retire across
  task types from many such measurements. Audit is the instrument; curation is
  the verdict.

## Integration

- `skill-counterfactual-audit` — supplies the per-run behavioural deltas this
  skill aggregates by task type.
- `done-retirement` / `skill-creator skill retire` — the retire branch routes
  here (suggest-first, reversible).
