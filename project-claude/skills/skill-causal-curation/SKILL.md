---
name: skill-causal-curation
description: >
  Use when deciding whether to KEEP, REPAIR, or RETIRE a skill in the library,
  or whether a skill should enter it, and you want causal evidence instead of
  aggregate success rate. Estimates a skill's per-task-type causal contribution
  by randomized masking — run the task with the skill present vs held out across
  task types — and labels each type with a paired statistical test as helpful,
  no effect or harmful, surfacing skills that help some tasks while hurting
  others (contribution that cancels in the average). Distinct from
  skill-counterfactual-audit (the trace audit that explains a delta),
  skill-revocation-sweep (carrying out a retire), skill-injection-guardian
  (vetting the file, run first) and skill-coload-plan-diff (set safety without
  running). Backed by ASSAY (arxiv 2606.15390v1), with paired-validation from
  HDSO (arxiv 2606.22330v1), and by SWE-Skills-Bench (arxiv 2603.15401).
  Triggers on skill keep/retire decisions, library curation and measuring a
  skill's gain before installation.
description-frequency: on-demand
user-invocable: true
version: 1.1.0
format: 2025-10-02
triggers:
  - "should I keep or retire this skill"
  - "measure a skill's causal contribution before curating"
  - "curate the skill library with evidence"
  - "measure per task type whether a skill helps before installing it"
updated: 2026-12-11
status: ACTIVE
source: arxiv 2606.15390v1 (ASSAY), 2606.22330v1 (HDSO), arxiv 2603.15401 (SWE-Skills-Bench)
---

# Skill Causal Curation

Decide keep / repair / retire for a skill from its **causal contribution per
task type**, measured by randomized masking — not from an aggregate success
rate that averages help and harm into a misleading number. Run the same test
on a skill before it enters the library (see Before installation).

## Why

Adding a skill is not free: ASSAY's finding is *causal heterogeneity* — a
skill helps some task types and hurts others, and the two can cancel so the
aggregate looks neutral while the skill is actively wrong for a slice of work.
A keep/retire decision made on aggregate success is therefore uninformed. The
fix is to separate *generation* from *curation* and measure contribution
causally, conditioned on task type.

Most public SWE skills showed no significant effect in SWE-Skills-Bench
(arxiv 2603.15401). It ran 98 public software-engineering skills once with
and once without the skill under each of four agent-model configurations
(3,920 paired evaluations): 92 of 98 had no statistically
significant effect, and adding skills raised the average pass ratio only from
76.6% to 76.9%. The few helpful skills supplied procedures the agent would
otherwise omit (gains of up to +17.7 points). Harmful skills anchored the agent
on their own templates and overrode the task's explicit instructions (losses of
up to -17.0 points). So a keep needs a significant measured gain, and a loss
has a mechanism to look for (step 3a).

## How (evidence model)

For a skill under review:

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
   than one model configuration, pair within each one.
2. **Score per task type, not pooled.** Compute the treatment-minus-control
   outcome delta *within each task type*. A skill whose test (step 2a) labels
   type A Golden (+0.3) and type B Harmful (−0.2) is not "roughly neutral" — it
   is a repair candidate: narrow it away from B.

   2a. **Label each type with a paired test, not by sign.** Within each task
   type, apply a paired statistical test to the per-requirement deltas, at a
   significance level fixed before the run. SWE-Skills-Bench's abstract does
   not name its test; this skill's default is an exact sign test on the non-zero
   deltas (McNemar's test when outcomes are pass or fail). Label the type
   **Golden** (significantly helpful), **Ineffective** (no significant
   effect) or **Harmful** (significantly detrimental). Fix the number of pairs
   per type before running, and never add pairs after seeing the result to
   push a type over the line. Tied pairs drop out of the test, so a type whose
   non-zero deltas (discordant pairs, under McNemar's test) are too few for the
   test to reach the fixed level even if all of them shared one sign (fewer
   than 6 for a two-sided exact sign test at 0.05) is `unassessed`, not
   Ineffective. When most pairs are expected to tie, fix a pair count well
   above 6. Assess an unassessed type with one fresh run whose larger pair
   count is fixed in advance, not by appending pairs to this one; if it is
   still unassessed, report it to the operator as `unassessed` with its tie
   count. A type with at least that many non-zero deltas that does not reach
   significance is Ineffective.
3. **Decide.** Read Δ > 0 as Golden, Δ < 0 as Harmful and Δ = 0 as
   Ineffective (step 2a). A raw mean the test does not support counts as Δ = 0.
   Decide on assessed types only. A retire needs every claimed task type
   assessed: if any claimed type is unassessed and no type is Golden, the
   skill stays `unassessed` (Fallback), not a retire.
   - Δ > 0 on at least one type and none negative → **keep**. Δ = 0
     everywhere is no benefit anywhere: a retire candidate.
   - Δ > 0 on at least one type and < 0 on another → **repair** (narrow the
     trigger to the helped types) — do not retire a skill that is net-positive
     where it fires.
   - Otherwise (no type with Δ > 0) → **retire** (route to `skill-creator skill
     retire`, which is suggest-first and reversible).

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
     skill still claims, with a count fixed in advance, and return to step 3
     once. If a type is still Harmful with the same override, step 3 decides
     without another deference round: record that the repair did not hold;
     further rounds are the operator's call. With no Golden type (retire, or
     `unassessed`), only record the mechanism in the verdict.
   - On a Golden type, name the step the with-skill run took that the
     without-skill run left out. That procedure is what the skill is for.
     Record it in the verdict; a later repair or shortening keeps it
     (`operational-anchor-preservation`). If no such step can be found, say so
     in the verdict.

### Prior and update

Prior: a newly generated skill is unproven (Δ unknown, treat as 0 ± wide). Each
paired run is one observation updating the per-type posterior. Do not act on a
single pair — require enough pairs per type that the sign of Δ is stable.
The same prior holds for an untested skill already in the library and for a
public skill: assume no gain until one is measured (among public SWE skills,
SWE-Skills-Bench found 92 of 98 with no significant effect; that rate may not
carry over to process skills), so recommend a keep or an install only on a
Golden type, not on a plausible story. A skill that cannot be measured with
executable checks goes to the operator labelled `unassessed` (Fallback), and
the operator decides.

## Before installation

Run the same paired test on a skill before it enters the library: a public or
community skill, or a newly written one. SWE-Skills-Bench notes that no
standard procedure tests an individual skill before installation.

- Run it only after the file has passed `skill-name-provenance-check` (when it
  was found by name) and `skill-injection-guardian`. A paired run loads the
  skill, so an unvetted file never reaches the treatment arm.
- Do not install it into the shared library (`.claude/skills/`) or the
  user-level `~/.claude/skills/` to test it. Run both arms in a scratch clone:
  load the skill into the clone's own `.claude/skills/` for the treatment arm
  only, start each arm from a clean checkout of the pinned commit, and keep
  the clone with no push remote and without the repository's secrets (such
  as `.env`), so neither arm can push from it or read those secrets in it.
- Report the per-type labels and the verdict to the operator with the install
  proposal. Ineffective everywhere is a reason not to add it, since a skill
  with no measured gain still costs context each time it loads. The operator
  decides the install.

## Fallback

If a controlled paired run is not feasible (no comparable task corpus, or no
executable check for the skill's effect), do NOT guess from aggregate success.
Defer the decision and mark the skill `unassessed` rather than retiring on weak
evidence — a false retire is a reversible but real loss.

## Confidence / failure model

What SWE-Skills-Bench (arxiv 2603.15401) measured: 98 public SWE skills, each
paired with a real GitHub repository pinned at a fixed commit; ten
repository-specific requirements per skill, with executable verifiers; every
task run once with and once without the skill under each of four agent-model
configurations (3,920 paired evaluations); and a statistical test over the
per-requirement paired deltas that labels each skill Golden, Ineffective or
Harmful. Its base rate and its two mechanisms come from those SWE skills and
may not hold for other kinds, such as the process skills in this library.

This skill's own procedure, which SWE-Skills-Bench did not test: the
per-task-type split (it labels per skill; the split comes from ASSAY), the
mapping of the three labels onto keep, repair and retire, the default test and
the fixed pair count, the template-deference repair and its re-run, naming and
recording the omitted step of a Golden type, the vetting order and the
scratch-clone arms before installation, and the pre-installation report to the
operator. The test is a judgment on a small sample: a non-significant result
is no evidence of an effect, not proof of none, so an under-sampled type stays
`unassessed`.

## When to skip

- The skill has run too few times to have any task-type evidence — collect runs
  first. Before installation, the paired runs of step 1a are that evidence.
- A structural gate already failed the skill (validate/critique) — fix that
  before spending runs on causal measurement.

## Distinctness

- **skill-counterfactual-audit** *measures* one skill's behavioural impact on a
  paired probe (the SIP report). This skill *decides* keep/repair/retire across
  task types from the executable paired deltas of step 1a, and reads the SIP
  report to explain a delta (step 3a). Audit explains; curation is the verdict.
- **skill-revocation-sweep** carries out a retire across every surface that
  holds the skill. This skill decides whether to retire.
- **skill-coload-plan-diff** checks at admission, without running anything,
  whether a skill is safe together with the set. Before installation, this
  skill asks whether it helps, by running it.

## Integration

- `skill-counterfactual-audit` — its SIP labels (`template-copy`,
  `surface-anchoring`) explain a measured delta in step 3a; the delta itself
  comes from the executable checks of step 1a.
- `skill-creator skill retire` — the retire branch routes here (suggest-first,
  reversible with `skill-creator skill restore`). For a durable removal,
  `skill-revocation-sweep` then clears the other surfaces that carry the
  skill, including a bundled skill's `project-claude/` source that
  `node project-claude/install.cjs` would reinstall.
- `skill-name-provenance-check`, `skill-injection-guardian` — clear a file
  before its pre-installation paired run.
- `operational-anchor-preservation` — keeps the procedure a Golden type
  depends on when the skill is later shortened.
