---
name: skill-causal-curation
description: >
  Use when deciding whether to KEEP, REPAIR, or RETIRE a skill in the library,
  or whether a skill should enter it, and you want causal evidence instead of
  aggregate success rate or usage counts. Runs each task with the skill present
  and held out (randomized masking), labels each task type with a paired test
  as helpful, no effect or harmful at the attempt budget used, and surfaces
  skills that help some tasks and hurt others.
  Distinct from skill-counterfactual-audit (the trace audit that explains a delta),
  skill-revocation-sweep (carrying out a retire), skill-injection-guardian
  (vetting the file, run first) and skill-coload-plan-diff (set safety without
  running). Backed by ASSAY (arxiv 2606.15390v1), HDSO (arxiv 2606.22330v1),
  SWE-Skills-Bench (arxiv 2603.15401), arxiv 2605.10999, arxiv 2604.17308,
  arxiv 2610.16238, arxiv 2608.26606, arxiv 2610.27889 and arxiv 2505.22954.
  Triggers on skill keep/retire decisions, library curation and measuring a
  skill's gain before installation.
description-frequency: on-demand
user-invocable: true
version: 1.3.0
format: 2025-10-02
triggers:
  - "should I keep or retire this skill"
  - "measure a skill's causal contribution before curating"
  - "curate the skill library with evidence"
  - "measure per task type whether a skill helps before installing it"
updated: 2026-12-16
status: ACTIVE
source: arxiv 2606.15390v1, 2606.22330v1, 2603.15401, 2605.10999, 2604.17308, 2610.16238, 2608.26606, 2610.27889, 2505.22954
---

# Skill Causal Curation

## Why

ASSAY's finding is *causal heterogeneity* — a
skill helps some task types and hurts others, and the two can cancel so the
aggregate looks neutral. So separate *generation* from *curation*.

In SWE-Skills-Bench (arxiv 2603.15401), 92 of 98 public SWE skills had no
statistically significant effect, and adding skills raised the average pass
ratio only from 76.6% to 76.9%. The few helpful skills supplied procedures the
agent would otherwise omit. Harmful skills anchored the agent on their own
templates and overrode the task's explicit instructions (step 3a).

## How (evidence model)

1. **Pair by masking.** Across a set of tasks spanning the skill's claimed task
   types, run each task twice — once with the skill loaded (treatment), once
   with it held out (control). Randomize which tasks get probed to avoid
   selection bias.

   1a. **Pin everything but the skill.** Keep the repository commit, model
   configuration, prompt and environment the same in both arms; pair in each
   configuration the skill runs under. Split each task
   into requirements that each have an executable check (a test, a script, a
   command whose exit code decides), and record the paired delta per
   requirement (one pair each). A judged or eyeballed outcome is not a paired delta. Load the
   skill as it loads in use, with the agent's own tools and judgment intact: do
   not confine it to the skill's procedure or demand adherence normal use lacks,
   and never loosen the clone limits (Before installation) or normal permissions
   for the run. Name in the verdict anything normal use has that the arms lack,
   such as hooks. Keep treatment runs where the skill never activated; report
   how many each type had.

   1b. **Keep one arm from carrying into the other.** Two runs of one task
   resemble a two-period within-subject design (arxiv 2608.26606, an analogy),
   where pooling identifies the average effect only when the average carryover
   is the same in both orders. Make that true by construction: run each arm as
   its own CLI session in its own scratch clone, never as a subagent of this one
   (Before installation), so nothing one arm writes (a memory entry, a
   `.planning/patterns/` observation, a cache, a file) reaches the other. Never
   clear the operator's memory or shared files for this. Randomize which arm
   runs first, balanced within each type, and record it. Never decide whether to
   pair from a carryover test: in that paper, under mild conditions, it has
   strictly less power than the effect test on post-only data (here, each task's
   first arm alone), and pooling only after a nonrejected test typically gives
   undercovering confidence intervals. If some state stays shared, name it in
   the verdict and report how many discordant pairs would have to flip to change
   the label.
2. **Score per task type, not pooled.** Compute the treatment-minus-control
   outcome delta *within each task type*. A Golden type (+0.3) beside a Harmful one
   (−0.2) is not "roughly neutral" but a repair candidate (step 3).

   2a. **Label each type with a paired test, not by sign.** Within each task
   type, apply a paired statistical test to the per-requirement deltas, at a
   significance level fixed before the run. This skill's default is a two-sided
   exact sign test at 0.05 on the non-zero deltas (McNemar's test when outcomes are pass or
   fail). Label the type **Golden** (significantly helpful), **Ineffective** (no
   significant effect) or **Harmful** (significantly detrimental). Fix the
   number of pairs per type before every run, fresh runs included, state it in
   the verdict, and never add pairs after seeing the result to push a type over the line. Tied pairs drop
   out of the test, so a type whose non-zero deltas (discordant pairs, under
   McNemar's test) are too few for the test to reach the fixed level even if all
   shared one sign (fewer than 6 under the default) is `unassessed`, not Ineffective. When most pairs are expected to tie,
   fix a pair count well above 6. Assess an unassessed type with one fresh run
   with a larger pair count; if it is still unassessed, report it to the
   operator as `unassessed` with its tie count. A type with at least that many
   non-zero deltas that does not reach significance is Ineffective.

   2b. **Count repairs and regressions apart.** Per type, report the number of
   repairs (requirements that failed without the skill and pass with it) and
   regressions (requirements that passed without it and fail with it) beside the
   label. In every type, check each regression's with-skill trace for step 3a's
   template override and record the mechanism; step 3a's edit stays
   with a Harmful type. If a type's regressions cluster on a feature its repairs
   lack (a file type, requirement kind or task phase), it may mix two task
   types: propose narrower ones named by that feature to the operator and label
   them only in a fresh run; until then its label stands for step 3. An even
   split alone is what no effect produces, not a mix.

   2c. **Measure at the attempt budget used.** If tasks get up to k > 1 attempts
   in use, run both arms so, with use's stop rule and feedback (step 1's run is
   attempt 1; a clone per independent sample), and score each requirement on the
   attempt use keeps (the last run, or the selector's pick); step 3 decides on
   the label at k (in arxiv 2610.27889 a harness's 25.14 pp pass@1 gain over its
   baseline on LawBench fell to 3.00 pp at pass@64). Report each one-attempt
   repair as elicitation (the control passed in some attempt) or expansion at k
   (in none), which at a small k does not show the skill is needed to solve it.
3. **Decide.** Read Δ > 0 as Golden, Δ < 0 as Harmful and Δ = 0 as
   Ineffective (step 2a). A raw mean the test does not support counts as Δ = 0.
   Decide on assessed types only. A retire needs every claimed task type
   assessed: if any claimed type is unassessed and no type is Golden, the
   skill stays `unassessed` (Fallback), not a retire.
   - Δ > 0 on at least one type and none negative → **keep**.
   - Δ > 0 on at least one type and < 0 on another → **repair** (narrow the
     trigger to the helped types, on the operator's go like 3a's edit) — do not
     retire a skill that is net-positive where it fires.
   - Otherwise (no type with Δ > 0) → **retire**: propose it to the operator,
     and run `skill-creator skill retire <name>` only on their go (Integration).

   3a. **Find the mechanism before you choose the repair.**
   - On a Harmful type, check the with-skill trace for the failure
     SWE-Skills-Bench names: the agent followed the skill's own template and
     overrode an explicit instruction in the task. The `template-copy` and
     `surface-anchoring` labels from `skill-counterfactual-audit` are the
     evidence to read. On the repair branch, if that is the cause, also propose
     with the verdict (narrowing alone keeps the override) that the skill say
     the task's explicit instructions win over its template, or that the
     template be cut. Once that edit is applied (on the operator's go; if
     declined, report the repair as proposed, not applied), re-run as 3b says;
     if a type is still Harmful with the same override, record that the repair
     did not hold. With no Golden type (retire, or `unassessed`), only record
     the mechanism in the verdict.
   - On a Golden type, name the step the with-skill run took that the
     without-skill run left out and record it in the verdict; a later repair or
     shortening keeps it (`operational-anchor-preservation`). If none can be
     found, say so.

   3b. **Scope the verdict and keep usage out of it.** A label holds only for
   the model configuration and skill version (sha256 of SKILL.md and each
   file it loads) it was measured under: name both in the verdict; any other, such as a
   new executing model or an edited file, is `unassessed` until the pairs are
   re-run under it. After a repair edit (narrowing, 3a's edit or both), run one
   fresh set of pairs on tasks the diagnosis did not read, over every type still
   claimed, and return to step 3 once; further rounds are the operator's call.
   Decide per configuration with step 3. While any configuration the skill runs
   under is unassessed (unmeasured, or its step 3 verdict is `unassessed`),
   report each verdict for its own configuration only and give none for the
   skill; once all are assessed, combine: a verdict all share stands (a repair,
   if its helped types match); keep when one has a Golden type and none a
   Harmful one; retire when none has a Golden type; take any other mix to the
   operator with the per-configuration labels. A usage count (how often the
   skill loads or is followed) is not evidence of gain; never keep or install on
   one. Record tokens and wall-clock time per run and report the paired deltas
   with the verdict; they inform the operator and never turn an Ineffective type
   into a keep.

### Prior

A skill not yet measured is unproven: assume no gain, never decide on a single
pair (step 2a), and recommend a keep or an install only on a Golden type, not on a plausible
story.

## Before installation

Run the same paired test on a skill before it enters the library: a public or
community skill, or a newly written one.

- Run it only after the file has passed `skill-name-provenance-check` (when it
  was found by name) and `skill-injection-guardian`. A paired run loads the
  skill, so an unvetted file never reaches the treatment arm.
- Do not install it into the shared library (`.claude/skills/`) or the
  user-level `~/.claude/skills/` to test it. Each arm's scratch clone is a
  clean checkout of the pinned commit, with no `.claude/` (gitignored here): copy its `project-claude/skills/` into its own `.claude/skills/`,
  with the skill under review in the treatment copy only (delete it from the
  control copy), and record what each arm loaded. Give no clone a push remote or the repository's secrets (such as
  `.env`).
- Report the per-type labels and the verdict to the operator with the install
  proposal. Ineffective everywhere is a reason not to add it, since a skill
  with no measured gain still costs context each time it loads. The operator
  decides the install.

## Fallback

If a controlled paired run is not feasible (no comparable task corpus, or no
executable check for the skill's effect), do NOT guess from aggregate success
or a usage count. Defer the decision to the operator and mark the skill
`unassessed` rather than retiring on weak evidence.

## Confidence / failure model

What SWE-Skills-Bench (arxiv 2603.15401) measured: 98 public SWE skills, each
with a GitHub repository pinned at a fixed commit and ten repository-specific
requirements with executable verifiers; every task run once with and once
without the skill under each of four agent-model configurations (3,920 paired
evaluations); a per-skill statistical test over the paired deltas (Golden,
Ineffective, Harmful).

SkillGen (arxiv 2605.10999) compared outcomes on the same instances with and
without a skill, counting repairs and regressions (step 2b). SkillFlow (arxiv
2604.17308), under lifelong skill evolution: Claude Opus 4.6 rose 62.65% to
71.08%, Kimi K2.5 gained only +0.60 points despite 66.87% skill usage, and
Qwen-Coder-Next regressed (step 3b). EmbodiedSkillBench (arxiv 2610.16238), on
100 perturbed LIBERO-Pro robot tasks: skill-only execution dropped GPT-6-Astra
from 92% under native control to 61%; native control with selective skill calls
recovered 85% with 14.1% fewer tokens and 11.9% less time (steps 1a, 3b). arxiv
2608.26606 (within-subject designs in political science): see step 1b. These
results may not hold for other kinds of skill, such as this library's process
skills. Neither arxiv 2610.27889 (harnesses, model fixed; step 2c) nor DGM
(arxiv 2505.22954, self-editing coding agents) measured skills. In DGM two
implementations of one feature scored 23.3% and 40.5% on SWE-bench, and only
its transfer tests were held out from the search (step 3b).

This skill's own procedure, which none of the papers in this section tested, is
every rule here not attributed to one, including the per-type split (ASSAY's;
SWE-Skills-Bench labels per skill), the label-to-verdict mapping, the default
test and pair count, what each step and Before installation add to the findings
they cite, the within-subject reading, the discordant-pair count standing in for
2608.26606's sensitivity analysis, and applying 2610.27889 and DGM to skills.
The test is a judgment on a small sample: a non-significant result is no
evidence of an effect, not proof of none.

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
