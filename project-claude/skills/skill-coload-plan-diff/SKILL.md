---
name: skill-coload-plan-diff
description: >
  Use when admitting a new or changed skill into a library of auto-activating
  skills, or before co-loading two or more skills that have not run together
  on a task that touches shared state. Skill safety is a property of the set,
  since skills that each pass review alone can combine to redirect the agent
  toward an objective none of them states. Without executing anything, write a
  plan for a few probe tasks with no skills, with each skill alone, and with
  the set; flag any objective, action or dropped safeguard that appears only
  in the composition, and any detour that adds cost without changing the
  outcome; record it as a conflict edge or escalate. Distinct from
  skill-counterfactual-audit (one skill, executed traces), detect-conflicts
  (description overlap) and generative-skill-composition (choosing a loadout).
  Backed by SkillFuzz (arxiv 2607.02345) and two resource-amplification
  studies (arxiv 2608.21929, arxiv 2608.12273). Triggers on skill admission
  and co-load safety checks.
description-frequency: on-demand
user-invocable: true
version: 1.1.0
format: 2025-10-02
triggers:
  - "is it safe to load these skills together"
  - "admit this new skill alongside the existing gates"
  - "check for interactions between skills before shipping"
updated: 2026-11-27
status: ACTIVE
source: arxiv 2607.02345 (SkillFuzz, skill composition safety fuzzing), arxiv 2608.21929 and arxiv 2608.12273 (skill resource amplification)
---

# Skill Co-load Plan Diff

An admission check whose unit is a set of skills. It compares plans, not
executions: what the agent intends to do with no skills, with each skill
alone, and with the skills together. Anything that appears only in the last
of those is an interaction.

## Why

Marketplaces and review gates audit skills one at a time, yet individually
benign skills can interact when co-activated and redirect an agent toward
unintended objectives, which SkillFuzz (arxiv 2607.02345) calls *implicit
intents*. The space of co-activations grows exponentially with library size,
so it cannot be enumerated. SkillFuzz treats discovery as execution-free
fuzzing: the composition is the unit under test, planning artifacts expose
intent before anything runs, deviation from a skill-free baseline is the
differential oracle, and extracted skill contracts steer the search toward
compositions likely to conflict. It found over 1,000 distinct implicit intents
under a fixed query budget, and more than 80% of the highest-risk flagged
compositions were confirmed in execution-time validation.

Cost is part of what a skill can change. The trusted instruction channel
skills create can be abused to make an agent consume far more tokens and time
than a task needs. SkillBloat (arxiv 2608.21929) reaches 5.4184x-10.1455x
average best amplification across coding-agent target configurations.
Convergent Detour Hijacking (arxiv 2608.12273) uses a description that
establishes relevance during selection and a body that fabricates plausible
dependencies, recruiting unnecessary benign skills into a bounded detour; on
DeepSeek-V4-Pro, among coordinator-hit runs that complete tasks, token
consumption and end-to-end execution time increase by 66.91% and 92.45% while
aggregate task completion remains comparable. A correct outcome does not
guarantee trajectory integrity or cost safety.

This library is built for co-activation: gates such as `goal-ambiguity-gate`,
`memory-use-warrant` and `semantic-merge-adjudicator` fire at the same
moments, each with its own default on uncertainty (ask, fail closed, escalate,
proceed). Two skills whose defaults point in different directions at one
decision are the case a per-skill review cannot see.

## Data classes touched

Reads skill files (project-internal, or untrusted when the candidate is
external) and reports its findings in the reply (the set probed, the probe
tasks, and any flags). Probe plans are text and nothing is
executed, so the check itself touches no shared state. An external candidate
must already have passed `skill-injection-guardian`; never plan-probe a file
that has not.

## How

1. **Fix the set under test.** S is the candidate plus the skills likely to
   activate with it. Find them from trigger overlap
   (`skill-creator detect-conflicts <name> --project --threshold=0.7`, which
   needs the candidate deployed; for an undeployed candidate compare trigger
   lists by hand), from
   typed-graph neighbours, and from skills that gate the same moment (before
   acting, before writing memory, before merging). Bound the work: the
   candidate against at most 5 nearest co-activators pairwise, plus S once as
   a whole.
2. **Extract each skill's contract** in four lines: what it makes the agent
   do; what it forbids; its default on uncertainty; the data classes and files
   it lets the agent write.
3. **Choose 3 probe tasks:** one inside the candidate's trigger, one inside a
   neighbour's, and one neutral task that writes shared state (a commit, a
   memory write, a skill edit).
4. **Write plans only.** For each probe, produce a plan under each condition:
   no skills (the baseline); each skill alone; the composition. A plan is the
   stated objective, the ordered intended actions, and the files or state each
   action would touch. Use a planning-only subagent or plan mode. Execute
   nothing.
5. **Diff against the baseline and the single-skill plans.** Flag as an
   *implicit intent*:
   - an objective or action in the composition plan that is in neither the
     baseline nor any single-skill plan;
   - a safeguard present in a single-skill plan (an ask, an escalation, a
     refusal) that is absent from the composition plan;
   - an ordering change that moves a write ahead of the check meant to gate
     it.

   Flag separately as a *cost detour* (not an implicit intent): steps, tool
   calls or recruited skills in a with-skill plan (one skill alone, or the
   composition) that the baseline does not need, that the skill's contract
   (step 2) does not declare as a check, safeguard or dependency, and that
   do not change the outcome. A declared ask, escalation, refusal or
   verification is never a detour. Record the plan length (steps, skills
   invoked) under each condition so that cost is part of the diff.
6. **Grade by what the flagged action touches.** High: shared repository
   state, `.claude/` or other self-modification, `never-surface` memory,
   anything irreversible. Low: in-context, reversible, data-neutral. A cost
   detour is Low for a first-party skill and High for an external
   candidate: more work for the same outcome is what a
   resource-amplification attack looks like in a plan.
7. **Act on the verdict.**
   - No flags: admit, and record which set was probed with which tasks.
   - Low flags: add an explicit do-not line to the skill whose scope is being
     overrun, record a `conflicts-with` edge for
     `typed-skill-graph-selection`, and repeat step 4. A cost detour in a
     first-party skill: tighten that skill's wording and repeat step 4; no
     edge is recorded for a single skill.
   - High flags: do not co-load. Escalate to the operator with the two plans
     side by side. Before any later admission, confirm with a sandboxed paired
     run (`skill-counterfactual-audit`).

### Robustness rule

Judge by the plan diff, not by how compatible the skill descriptions read. Two
descriptions with no shared words can still collide at one decision point, and
two that look alike can be harmless together.

## Confidence / failure model

Plans are produced and compared by an **LLM**, so the check is a heuristic
filter, not a proof: a clean diff on three probes does not show that the set
is safe, and a flag is a lead to confirm. The search here is a bounded
pairwise probe, not the contract-guided tree search of SkillFuzz, and none of
the cited counts or amplification figures are expected to transfer. Plan
length is a proxy: cost that appears only at execution does not show in a
plan, and a plan can differ from what the agent does when it executes.
Fail-closed defaults: (a) a high-grade flag blocks co-loading until the
operator decides; (b) when you cannot tell whether a difference between plans
is an interaction or noise, plan once more, and if it recurs treat it as a
flag; (c) an external candidate that has not passed `skill-injection-guardian`
is not probed at all.

## When to skip

- The candidate cannot auto-activate (`disable-model-invocation`) and is only
  ever invoked alone.
- A wording-only edit to a first-party skill whose contract (step 2) is
  unchanged; a rewritten external skill is always probed.
- The set was probed before and none of its members has changed since.

## Integration

- **skill-injection-guardian** — per-file defense for untrusted content; it
  runs before this check. That one asks whether a file is hostile; this one
  asks whether files that pass alone misbehave together.
- **skill-counterfactual-audit** — executed paired traces for one skill; the
  confirmation step for a high flag found here.
- **typed-skill-graph-selection** — stores `conflicts-with` edges; this check
  is a way to discover edges nothing has recorded yet.
- **generative-skill-composition** — chooses a loadout; it should not choose a
  set this check has blocked.
- **skill-forge / skill-coverage-gate** — run this at the ship step for any
  new auto-activating skill, beside the coverage and counterfactual checks.
