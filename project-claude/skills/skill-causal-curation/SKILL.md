---
name: skill-causal-curation
description: >
  Use when deciding whether to KEEP, REPAIR, or RETIRE a skill in the library,
  or whether a skill should enter it, and you want causal evidence instead of
  aggregate success rate or usage counts. Runs each task with the skill present
  and held out (randomized masking) and labels each task type with a paired
  statistical test as helpful, no effect or harmful, surfacing skills that help
  some tasks while hurting others (contribution that cancels in the average).
  Distinct from skill-counterfactual-audit (the trace audit that explains a delta),
  skill-revocation-sweep (carrying out a retire), skill-injection-guardian
  (vetting the file, run first) and skill-coload-plan-diff (set safety without
  running). Backed by ASSAY (arxiv 2606.15390v1), HDSO (arxiv 2606.22330v1),
  SWE-Skills-Bench (arxiv 2603.15401), arxiv 2605.10999, arxiv 2604.17308,
  arxiv 2610.16238 and arxiv 2608.26606. Triggers on skill keep/retire
  decisions, library curation and measuring a skill's gain before installation.
description-frequency: on-demand
user-invocable: true
version: 1.2.0
format: 2025-10-02
triggers:
  - "should I keep or retire this skill"
  - "measure a skill's causal contribution before curating"
  - "curate the skill library with evidence"
  - "measure per task type whether a skill helps before installing it"
updated: 2026-12-12
status: ACTIVE
source: arxiv 2606.15390v1 (ASSAY), 2606.22330v1 (HDSO), 2603.15401 (SWE-Skills-Bench), 2605.10999 (SkillGen), 2604.17308 (SkillFlow), 2610.16238 (EmbodiedSkillBench), 2608.26606 (within-subject)
---

# Skill Causal Curation

Decide keep / repair / retire for a skill from its **causal contribution per
task type**, measured by randomized masking — not from an aggregate success
rate.

## Why

ASSAY's finding is *causal heterogeneity* — a
skill helps some task types and hurts others, and the two can cancel so the
aggregate looks neutral while the skill is actively wrong for a slice of work.
The fix is to separate *generation* from *curation* and measure contribution
causally, conditioned on task type.

In SWE-Skills-Bench (arxiv 2603.15401; setup under Confidence), 92 of 98
public SWE skills had no statistically significant effect,
and adding skills raised the average pass ratio only from 76.6% to 76.9%. The
few helpful skills supplied procedures the agent would otherwise omit (gains
of up to +17.7 points). Harmful skills anchored the agent on their own
templates and overrode the task's explicit instructions (losses of up to -17.0
points). So a keep needs a significant measured gain, and a loss
has a mechanism to look for (step 3a).

## How (evidence model)

1. **Pair by masking.** Across a set of tasks spanning the skill's claimed task
   types, run each task twice — once with the skill loaded (treatment), once
   with it held out (control). Randomize which tasks get probed to avoid
   selection bias.

   1a. **Pin everything but the skill.** Keep the repository commit, model
   configuration, prompt and environment the same in both arms. Split each
   task into requirements that each have an executable check (a test, a
   script, a command whose exit code decides), and record the paired delta per
   requirement: with-skill outcome minus without-skill outcome. A judged or
   eyeballed outcome is not a paired delta. If the skill will run under more
   than one model configuration, pair within each one. Load the skill as it
   loads in use, with the agent's own tools and judgment intact: do not confine
   it to the skill's procedure or demand adherence normal use lacks, and never
   loosen the clone limits (Before installation) or normal permissions for the
   run. Name in the verdict anything normal use has that the arms lack, such
   as hooks. Keep treatment runs where the skill never activated; report how
   many each type had.

   1b. **Keep one arm from carrying into the other.** Two runs of one task
   resemble a two-period within-subject design (arxiv 2608.26606, an analogy),
   where pooling identifies the average effect only when the average carryover
   is the same in both orders. Make that true by construction: run each arm
   as its own CLI session in its own scratch clone at the pinned commit, never
   as a subagent of this one (see Before installation), so nothing one arm
   writes (a memory entry, a `.planning/patterns/` observation, a cache, a
   file) reaches the other. Never clear the operator's memory or shared files
   for this. Randomize which arm runs first, balanced within each type, and
   record it. Never decide whether to pair from a carryover test: in that paper,
   under mild conditions, it has strictly less power than the effect test on
   post-only data (here, each task's first arm alone), and pooling only after
   a nonrejected test gives confidence intervals that typically undercover.
   If some state stays shared, name it in the verdict and report how many
   discordant pairs would have to flip to change the label.
2. **Score per task type, not pooled.** Compute the treatment-minus-control
   outcome delta *within each task type*. A skill whose test (step 2a) labels
   type A Golden (+0.3) and type B Harmful (−0.2) is not "roughly neutral" — it
   is a repair candidate: narrow it away from B.

   2a. **Label each type with a paired test, not by sign.** Within each task
   type, apply a paired statistical test to the per-requirement deltas, at a
   significance level fixed before the run. This skill's default
   (SWE-Skills-Bench's abstract names no test) is an exact sign test on the non-zero
   deltas (McNemar's test when outcomes are pass or fail). Label the type
   **Golden** (significantly helpful), **Ineffective** (no significant
   effect) or **Harmful** (significantly detrimental). Fix the number of pairs
   per type before every run, fresh runs included, and never add pairs after seeing the result to
   push a type over the line. Tied pairs drop out of the test, so a type whose
   non-zero deltas (discordant pairs, under McNemar's test) are too few for the
   test to reach the fixed level even if all of them shared one sign (fewer
   than 6 for a two-sided exact sign test at 0.05) is `unassessed`, not
   Ineffective. When most pairs are expected to tie, fix a pair count well
   above 6. Assess an unassessed type with one fresh run with a larger pair
   count, not by appending pairs to this one; if it is
   still unassessed, report it to the operator as `unassessed` with its tie
   count. A type with at least that many non-zero deltas that does not reach
   significance is Ineffective.

   2b. **Count repairs and regressions apart.** Per type, report the number of
   repairs (requirements that failed without the skill and pass with it) and
   regressions (requirements that passed without it and fail with it) beside
   the label. In every type, check each regression's with-skill trace for step
   3a's template override and record the mechanism; step 3a's edit and re-run
   stay with a Harmful type. If a type's regressions cluster on a feature its
   repairs lack (a file type, requirement kind or task phase), it may mix two
   task types: propose narrower ones named by that feature to the operator and
   label them only in a fresh run; until then its label stands for step 3. An
   even split alone is what no effect produces, not a mix.
3. **Decide.** Read Δ > 0 as Golden, Δ < 0 as Harmful and Δ = 0 as
   Ineffective (step 2a). A raw mean the test does not support counts as Δ = 0.
   Decide on assessed types only. A retire needs every claimed task type
   assessed: if any claimed type is unassessed and no type is Golden, the
   skill stays `unassessed` (Fallback), not a retire.
   - Δ > 0 on at least one type and none negative → **keep**.
   - Δ > 0 on at least one type and < 0 on another → **repair** (narrow the
     trigger to the helped types) — do not retire a skill that is net-positive
     where it fires.
   - Otherwise (no type with Δ > 0) → **retire**: propose it to the operator,
     and run `skill-creator skill retire <name>` only on their go (see
     Integration).

   3a. **Find the mechanism before you choose the repair.**
   - On a Harmful type, check the with-skill trace for the failure
     SWE-Skills-Bench names: the agent followed the skill's own template and
     overrode an explicit instruction in the task. The `template-copy` and
     `surface-anchoring` labels from `skill-counterfactual-audit` are the
     evidence to read. On the repair branch, if that is the cause, narrowing
     the trigger leaves the same override wherever the skill still fires. Also
     propose, with the verdict, that the skill say the task's explicit
     instructions win over its template, or that the template be cut. Once
     that edit is applied, run a fresh set of pairs over every task type the
     skill still claims and return to step 3
     once. If a type is still Harmful with the same override, step 3 decides
     without another deference round: record that the repair did not hold;
     further rounds are the operator's call. With no Golden type (retire, or
     `unassessed`), only record the mechanism in the verdict.
   - On a Golden type, name the step the with-skill run took that the
     without-skill run left out. That procedure is what the skill is for.
     Record it in the verdict; a later repair or shortening keeps it
     (`operational-anchor-preservation`). If no such step can be found, say so
     in the verdict.

   3b. **Scope the verdict and keep usage out of it.** A label holds only for
   the model configuration it was measured under: name it in the verdict; any
   other, such as a new executing model, is `unassessed` until the pairs are
   re-run under it. Decide per configuration
   with step 3. While any configuration the skill runs under is unassessed,
   report each verdict for its own configuration only and give none for the
   skill; once all are assessed, combine: a verdict all share stands (a repair,
   if its helped types match); keep when one has a Golden type and none a
   Harmful one; retire when none has a Golden type; take any other mix to the
   operator with the per-configuration labels. A usage count (how often the skill loads or
   is followed) is not evidence of gain; never keep or install on one. Record
   tokens and wall-clock time per run and report the paired deltas with the
   verdict; they inform the operator and never turn an Ineffective type into a
   keep.

### Prior and update

Prior: a skill not yet measured (newly generated, untested in the library, or
public) is unproven (Δ unknown, treat as 0 ± wide): assume no gain, require
enough pairs per type that the sign of Δ is stable (never a single pair), and
recommend a keep or an install only on a Golden type, not on a
plausible story.

## Before installation

Run the same paired test on a skill before it enters the library: a public or
community skill, or a newly written one.

- Run it only after the file has passed `skill-name-provenance-check` (when it
  was found by name) and `skill-injection-guardian`. A paired run loads the
  skill, so an unvetted file never reaches the treatment arm.
- Do not install it into the shared library (`.claude/skills/`) or the
  user-level `~/.claude/skills/` to test it. Each arm's scratch clone is a
  clean checkout of the pinned commit, with no `.claude/` (gitignored here): copy its `project-claude/skills/` into its own `.claude/skills/`,
  with the skill under review in the treatment copy only, and record what each
  arm loaded. Give no clone a push remote or the repository's secrets (such as
  `.env`).
- Report the per-type labels and the verdict to the operator with the install
  proposal. Ineffective everywhere is a reason not to add it, since a skill
  with no measured gain still costs context each time it loads (report a net
  token saving from step 3b, not as a keep). The operator decides the install.

## Fallback

If a controlled paired run is not feasible (no comparable task corpus, or no
executable check for the skill's effect), do NOT guess from aggregate success
or a usage count. Defer the decision to the operator and mark the skill
`unassessed` rather than retiring on weak evidence — a false retire is a
reversible but real loss.

## Confidence / failure model

What SWE-Skills-Bench (arxiv 2603.15401) measured: 98 public SWE skills, each
paired with a GitHub repository pinned at a fixed commit; ten
repository-specific requirements per skill, with executable verifiers; every
task run once with and once without the skill under each of four agent-model
configurations (3,920 paired evaluations); and a per-skill statistical test
over the paired deltas (Golden, Ineffective, Harmful).

SkillGen (arxiv 2605.10999) compared outcomes on the same instances with and
without a skill, counting repairs and regressions (step 2b). SkillFlow (arxiv
2604.17308), under lifelong skill evolution: Claude Opus 4.6 rose from 62.65%
to 71.08% task success, Kimi K2.5 gained only +0.60 points despite 66.87% skill
usage, and Qwen-Coder-Next still regressed relative to the vanilla setting
(step 3b).
EmbodiedSkillBench (arxiv 2610.16238), on 100 perturbed LIBERO-Pro robot tasks:
skill-only execution dropped GPT-6-Astra from 92% under native control to 61%;
keeping native control and calling skills selectively recovered it to 85% with
14.1% fewer tokens and 11.9% less time (steps 1a, 3b). arxiv 2608.26606
(within-subject designs in political science): see step 1b. SWE-Skills-Bench's
and EmbodiedSkillBench's results may not hold for other kinds of skill, such as
the process skills in this library.

This skill's own procedure, which none of the papers in this section tested,
is every rule here not attributed to one, including the per-type split
(ASSAY's; SWE-Skills-Bench labels per skill), the label-to-verdict mapping,
the default test and pair count, what steps 1a, 2b, 3a and 3b and Before
installation add to the findings they cite, the within-subject reading (an analogy)
and the discordant-pair count standing in for 2608.26606's sensitivity
analysis. The test is a judgment on a small sample: a non-significant result is
no evidence of an effect, not proof of none.

## When to skip

- The skill has run too few times to have any task-type evidence — collect runs
  first. Before installation, the paired runs of step 1a are that evidence.
- A structural gate already failed the skill (validate/critique) — fix that
  before spending runs on causal measurement.

## Integration

- `skill-creator skill retire <name>` — moves the skill out of the auto-load
  path at once (`--dry-run` or `--suggest` changes nothing); reversible with
  `skill-creator skill restore <name>`. For a durable removal,
  `skill-revocation-sweep` then clears the other surfaces that carry the
  skill, including a bundled skill's `project-claude/` source that
  `node project-claude/install.cjs` would reinstall.
