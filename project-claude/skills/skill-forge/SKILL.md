---
name: skill-forge
description: Use when the user asks to forge, scaffold, author, or ship a new skill or agent — the skill-creator's own namesake artifacts. Drives the skill-forge loop (create → fill → validate → critique → ship → publish) via the skill-creator CLI, with a bounded trial (step 4a) that runs the draft on probe tasks, revises it from the traces and keeps the best measured version. Distinct from cartridge-forge (cartridges) and skill-counterfactual-audit (paired runs with and without a skill; its own When to skip defers a new skill until it has been active for 3 or more sessions). Backed by SkillRevise (arxiv 2606.01139). Triggers on forging a new skill or agent and on shipping it through its gates.
description-frequency: on-demand
user-invocable: true
version: 1.1.0
format: 2025-10-02
triggers:
  - "the user asks to create, scaffold, or author a new skill or agent"
  - "the user wants to ship or publish a skill through its quality gates"
updated: 2026-12-11
status: ACTIVE
---

# Skill Forge

Forge a new skill or agent end-to-end using the `skill-creator`
CLI. The forge is the toolchain that scaffolds, validates, and
ships skills and agents; this skill is the playbook that drives it.

## When to invoke

Trigger on any of:

- "create a skill for X" / "author a new skill"
- "scaffold a skill" / "make me a skill that …"
- "add an agent" / "author a subagent for X"
- "ship this skill" / "run the skill through its gates"

Do **not** trigger for:

- Editing an existing skill's guidance — that is
  `skill-creator refine <name>` (corrections, not a new artifact).
- Retiring a skill — that is `skill-creator skill retire <name>`
  (suggest-first, reversible).
- Forging a **cartridge** (content / department / chipset bundle) —
  that is the `cartridge-forge` skill.

## Prerequisites

1. `docs/SKILL-FORMAT.md` is the normative frontmatter/format
   reference; `docs/skill-authoring/skill-md-quality-checks.md`
   lists the hard defects the gate rejects; `docs/authoring-tools.md`
   maps the CLI surface. Read them once per session if the context
   is not already loaded.
2. Pick the slug (kebab-case, matches the skill `name:`). Keep it
   specific — the description and triggers must not collide with an
   existing skill's activation.
3. Decide **skill vs agent**. A skill is auto-loading guidance
   (a `SKILL.md`); an agent is a delegated subagent with its own
   tool set (an `agents/<name>.md`). Author the one the task needs.

## The Forge Loop

```
create → fill → validate → critique → trial (4a) → ship → publish
```

Every step except 4a is idempotent. `skill ship` is the gate — if it exits
non-zero, the skill is not ready to publish.

### 1. Create

```
skill-creator create
```

The wizard scaffolds a spec-valid `SKILL.md`: repo-canonical
frontmatter (`version` / `format` / `status: ACTIVE`) plus a body
seeded from a template preset (workflow-guide / reference /
checklist) rather than a blank prompt. It prints a
`Next: validate → critique → ship` footer.

For an agent instead of a skill:

```
skill-creator agents create --name=<slug> --description="…"
```

(or run it interactively). It delegates to the AgentGenerator and
writes a spec-valid agent `.md` with comma-separated `tools`.

`create` writes under `~/.claude/skills/` (`.claude/skills/` with
`--project`), `agents create` under `.claude/agents/`
(`~/.claude/agents/` with `--user`). Copy the file to its tracked
source, `project-claude/skills/<name>/SKILL.md` or
`project-claude/agents/<name>.md`, before step 2 and fill it there;
never edit the copy under `.claude/` (Rule 1).

### 2. Fill

Replace the template body with real guidance. A well-formed skill
body typically wants:

- A one-line intro naming what the skill drives.
- A **When to invoke** section with concrete trigger phrases and an
  explicit do-**not** list (the highest-signal way to keep two
  on-demand skills from co-activating).
- The working steps — commands, rules, or a decision procedure.
- An **Output contract** if the skill produces a deliverable.

Keep the frontmatter `description` and `triggers` distinct: a
trigger that is a verbatim-truncated copy of the description is a
hard defect (see step 3).

Write `triggering.test.md` beside the skill's `SKILL.md` with sections
Naive Prompt, Expected Baseline Failure, Expected Skill Activation and
a Rationalization Table of at least 3 rows; ship's test-triggering
gate fails without it.

### 3. Validate

```
skill-creator validate <name>
```

Runs the skill-content gate: it **blocks** on structural threats
(unsafe YAML, path traversal, schema violation, secret in
frontmatter) and **sanitizes-and-warns** on in-body issues. A clean
exit is required.

### 4. Critique

```
skill-creator critique <name> --skills-dir project-claude/skills
```

Surfaces quality issues (thin triggers, missing sections, vague
description) that validate does not hard-block. Address the
findings before shipping.

### 4a. Trial and revise (cold start)

A new skill drafted in one pass can be well formed and still weak in
use. `validate`, `critique` and the triggering test in `skill ship`
check form, prose and activation; none of them runs a task with the
skill. Before step 5, run a short execute, diagnose, edit loop on the
draft. Unlike the other steps it is not idempotent: each round makes a
new version. For an agent, use its tracked source
`project-claude/agents/<name>.md` in place of the skill path below;
give the probe subagent that file's body as its brief, run it on the
tier its `model:` line names with only the tools its `tools` line
lists (say so if you cannot restrict them), and
report that the probe did not load the deployed agent. At sub-step 7
its gate is `skill-creator agents validate` (forge step 5) in place of
the ship command; it reads only the deployed `.claude/agents/`, so
report that it did not gate the kept source file.

1. **Write the probes first.** Pick 2-3 tasks the skill exists for.
   For each, write a pass check before any run: an observable outcome
   (a file's content, a command's exit code, a field the output must
   hold). Take the check from the skill's purpose, never from what a
   run produced. Fix the budget now: at most 3 revision rounds by
   default (this skill's choice, not the paper's).
2. **Run the draft (v0).** Give a subagent the task and the source
   path `project-claude/skills/<name>/SKILL.md`; probes always read
   that path, and the subagent works in a scratch directory. Ask it to
   return, in order, each command it ran, each file it read or wrote,
   and the skill step it was following at each point; that report (or
   its transcript, where available) is the trace for sub-step 3. A
   probe whose task would act outside its scratch directory (commit,
   push, publish, deploy via `install.cjs` or any write under
   `.claude/`, write `.planning/`, memory, settings or a tracked repo
   file, install a hook, or change state on a remote service) runs as
   a written plan only; its pass check is then a property of the plan
   (the command, target and order it names). Report it as a plan
   check, not an execution, and do not call the skill tested on plan
   checks alone. If a weaker tier will
   run the skill, run the probes on that tier
   (`weakest-runner-skill-check` step 1 names that tier; its boundary
   rule for validation runs applies). Score = probes passed. If
   every probe passes, go to sub-step 7.
3. **Diagnose from the trace.** For each failed probe, find the first
   point where the run went wrong and the skill text it points to: a
   missing step, a vague condition, a wrong command, no recovery path.
   A defect you cannot point to in a trace is not a diagnosis.
4. **Edit at that point only.** First copy the current file to a
   scratch directory outside git (v0 before the first edit). Change
   the text the trace implicates and nothing else. Prefer a known
   repair: write in an implicit step, add an exit condition, change
   structure rather than emphasis (`weakest-runner-skill-check` steps
   2-4). If the edit removes text, apply
   `operational-anchor-preservation` first.
5. **Re-run the same probes** on the new version with the same checks.
   Never change a check after seeing a run. If a check turns out to be
   wrong (it cannot pass or fail on the task as written), stop, record
   the fault, write the corrected check from the skill's purpose, and
   restart from v0, still counting the rounds already used.
6. **Keep the best observed version, not the latest.** Rank versions
   by probes passed; on a tie keep the earlier one. Critique findings
   and how the text reads never decide between versions. Stop when
   every probe passes or the budget is spent; otherwise return to
   sub-step 3 and edit the kept version (copy it back to the source
   path first if it is not the latest). If the budget is spent and the
   kept version still fails a probe, stop, tell the user which probes
   fail, and do not call the skill tested; continue to forge step 5
   only if the user says to ship it as it is.
7. If the kept version is not the latest, copy it back to the source
   path. Then go to forge step 5 (Ship) with the gates pointed at the
   source (ship's first gate is validate):
   `skill-creator skill ship <name> --skills-dir project-claude/skills`.
   Pass the same `--skills-dir` to `publish` in step 6; it reads the
   status files ship writes there (`.critique-status.json`,
   `.triggering-status.json`; not source; never commit them).
   `skill-creator validate <name>` takes no `--skills-dir` and reads
   `~/.claude/skills` (or `.claude/skills` with `--project`);
   `critique`, `skill ship` and `publish` read the same unless given
   `--skills-dir`. That directory may hold an older copy or none.

4a does not apply when the skill's outcome has no observable check
(pure reference or style guidance) or no probe can be checked, even
as a plan, without touching shared state. Then record "trial not run"
and the reason in the output contract, and do not call the skill
tested. An edit after 4a that changes a step (a critique fix during
forge step 5, say) makes a new version: re-run the probes on it. If it
scores below the kept version, restore the kept version and fix the
finding without changing what the failing probe exercises, or stop and
tell the user about the conflict before shipping; a version not re-run
on the probes ships only if reported as untested in the output
contract. A defect found after publish goes to
`skill-creator refine` (Rule 3), not to this loop.
`skill-counterfactual-audit` comes later, once the skill has been
active for 3 or more sessions.

### 5. Ship

```
skill-creator skill ship <name> --skills-dir project-claude/skills
```

Runs the ship pipeline in order — **validate → critique →
test-triggering** — with a per-gate verdict. Exit code `0` means
`<name>` is ship-ready. This is the equivalent of cartridge-forge's
`eval` gate: do not report "done" before it is green. Use `--mock`
to dry-run the pipeline.

For an agent, the parallel gate is:

```
skill-creator agents validate
```

which now exits non-zero on spec defects.

### 6. Publish

```
skill-creator publish <name> --skills-dir project-claude/skills
```

Promotes the ship-ready skill. Only run after `skill ship` is green.

## Rules

1. **Never hand-edit a skill under `.claude/skills/`.** That tree is
   gitignored and self-mod-guarded; the tracked source is
   `project-claude/skills/`. Author there and let
   `node project-claude/install.cjs` deploy it.
2. **Never skip `skill ship`.** It is the publish gate.
3. **A correction is not a new skill.** Route "the skill got X
   wrong" to `skill-creator refine`, not a fresh `create`.
4. **Keep triggers distinct from the description** and from other
   skills' triggers — co-activation is a real cost on every session.
5. **Commit the SOURCE only** (`project-claude/…`), never
   `.claude/…` — the git-add-blocker enforces this.
6. **A green `skill ship` shows form and activation, not use.** It
   still gates publish (Rule 2). Report what the step 4a probes showed
   (which probes passed on which version), not that the skill works;
   passing them is evidence for those tasks only. Choose between
   versions by measured probe results, never by how the text reads.

## Reference walkthrough

A well-formed recent skill to model:
`project-claude/skills/skill-frontmatter-doctor/SKILL.md` — a
single-file, on-demand skill with a tight description, distinct
triggers, and a clear defect-detection procedure.

## Output contract

After the loop completes, report to the user:

- Final `name`, artifact kind (skill / agent), and source path.
- Frontmatter shape: `version` / `format` / `status`.
- `validate / critique / ship` verdicts (each shown green).
- Whether it was deployed (`install.cjs`) and published.
- Step 4a: the probes and their pass checks, probes passed per
  version, the version kept and rounds used, or "trial not run" and
  why.

Do not report "done" before `skill ship` (or `agents validate`) has
been run and shown green.

## Confidence / failure model

Step 4a is adapted from SkillRevise (arxiv 2606.01139). The paper
diagnoses skill defects from execution evidence, retrieves repair
principles from a general memory, applies execution-anchored edits,
re-executes candidates, measures empirical utility, and keeps the best
observed skill within the revision budget. Across three main
benchmarks, two domain-specific studies and six LLMs it substantially
outperforms one-shot baselines, improving the base agent's success
rate on SkillsBench from 36.05% to 61.63%. The revised skills transfer
across executors and task environments, which the authors read as
suggesting reusable procedural knowledge beyond any single executor.

The paper did not test this skill's own procedure: 2-3 hand-written
probes, checks fixed before the run, scoring by probes passed in place
of its empirical-utility measure, editing only the text a trace
implicates, plan-only probes, a default budget of 3 rounds, a subagent
as executor, the tie rule, and a short list of known repairs in place
of its repair memory. Its abstract states no budget size. Two
or three probes are a small sample: a one-probe gap between versions
is weak evidence, and passing the probes does not show the skill works
on other tasks. The transfer result does not replace a run on the
weakest tier that will execute the skill. When unsure whether a check
is observable, treat the trial as not run and say so.
