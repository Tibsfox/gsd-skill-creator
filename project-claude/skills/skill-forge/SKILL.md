---
name: skill-forge
description: Use when the user asks to forge, scaffold, author, or ship a new skill or agent. Drives the skill-forge loop (create → fill → validate → critique → ship → publish) via the skill-creator CLI, with a bounded trial (step 4a) that runs the draft on probe tasks, revises it from the traces and keeps the best measured version. Distinct from cartridge-forge (cartridges) and skill-counterfactual-audit (paired runs with and without a skill, once it has been active for 3 or more sessions). Backed by SkillRevise (arxiv 2606.01139), arxiv 2610.25114 and arxiv 2605.10500. Triggers on forging a new skill or agent and on shipping it through its gates.
description-frequency: on-demand
user-invocable: true
version: 1.2.0
format: 2025-10-02
triggers:
  - "the user asks to create, scaffold, or author a new skill or agent"
  - "the user wants to ship or publish a skill through its quality gates"
updated: 2026-12-12
status: ACTIVE
---

# Skill Forge

Forge a new skill or agent end-to-end with the `skill-creator`
CLI.

## When to invoke

Trigger on any of:

- "create a skill for X" / "author a new skill"
- "scaffold a skill" / "make me a skill that …"
- "add an agent" / "author a subagent for X"
- "ship this skill" / "run the skill through its gates"

Do **not** trigger for:

- Editing an existing skill's guidance — that is
  `skill-creator refine <name>`.
- Retiring a skill — that is `skill-creator skill retire <name>`.
- Forging a **cartridge** — that is the `cartridge-forge` skill.

## Prerequisites

1. `docs/SKILL-FORMAT.md` is the normative frontmatter/format
   reference; `docs/skill-authoring/skill-md-quality-checks.md`
   lists the hard defects the gate rejects; `docs/authoring-tools.md`
   maps the CLI surface. Read them once per session unless already
   in context.
2. Pick the slug (kebab-case, matches the skill `name:`). Keep it
   specific (Rule 4).
3. Decide **skill vs agent**. A skill is auto-loading guidance
   (a `SKILL.md`); an agent is a delegated subagent with its own
   tool set (an `agents/<name>.md`).

## The Forge Loop

```
create → fill → validate → critique → trial (4a) → ship → publish
```

Every step except 4a is idempotent.

### 1. Create

```
skill-creator create
```

The wizard scaffolds a spec-valid `SKILL.md`: repo-canonical
frontmatter (`version` / `format` / `status: ACTIVE`) plus a body
from a template preset (workflow-guide / reference /
checklist).

For an agent instead of a skill:

```
skill-creator agents create --name=<slug> --description="…"
```

(or run it interactively). It writes a spec-valid agent `.md` with
comma-separated `tools`.

`create` writes under `~/.claude/skills/` (`.claude/skills/` with
`--project`), `agents create` under `.claude/agents/`
(`~/.claude/agents/` with `--user`). Copy the file to its tracked
source, `project-claude/skills/<name>/SKILL.md` or
`project-claude/agents/<name>.md`, before step 2 and fill it there;
never edit the copy under `.claude/` (Rule 1).

### 2. Fill

Replace the template body with real guidance, including:

- A **When to invoke** section with concrete trigger phrases and an
  explicit do-**not** list.
- The working steps: commands, rules or a decision procedure.
- An **Output contract** if the skill produces a deliverable.

A trigger that is a verbatim-truncated copy of the description is a
hard defect (step 3; Rule 4).

Write `triggering.test.md` beside the skill's `SKILL.md` with sections
Naive Prompt, Expected Baseline Failure, Expected Skill Activation and
a Rationalization Table of at least 3 rows; ship's test-triggering
gate fails without it.

### 3. Validate

```
skill-creator skill ship <name> --skills-dir project-claude/skills --mock
```

Its validate gate checks the source: it **blocks** on structural threats
(unsafe YAML, path traversal, schema violation, secret in
frontmatter) and **sanitizes-and-warns** on in-body issues. A clean
exit is required (`--mock`: no model call, no status recorded).
`skill-creator validate <name>` takes no `--skills-dir` and reads
`~/.claude/skills` (`.claude/skills` with `--project`), as `critique`,
`skill ship` and `publish` do without it; that copy may be the
scaffold, older or missing, so bare validate does not count.

### 4. Critique

```
skill-creator critique <name> --skills-dir project-claude/skills
```

Address its findings (issues validate does not hard-block) before
shipping.

### 4a. Trial and revise (cold start)

`validate`, `critique` and ship's triggering test never run a task
with the skill, so before step 5 run a short execute, diagnose, edit
loop on the draft. For an agent, use its tracked
source `project-claude/agents/<name>.md` in place of the skill path below;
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
   run produced. Set one more aside the same way as a held-out probe;
   nothing uses it before sub-step 6a. Fix the budget now: at most 3
   revision rounds by default (this skill's choice; no cited abstract
   sets one).
2. **Run the draft (v0).** Give a fresh subagent (no earlier run,
   trace, check or diagnosis in its brief) the task and the source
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
   rule for validation runs applies). Score = probes passed. If a
   runner never read the skill (pass or fail, held-out included), fix
   the brief and re-run that probe once on the same version (no round
   used); if it still does not read the skill, stop and tell the user.
   A pass whose trace shows no step of the skill followed is then a
   bypass: score it as failed and correct the probe as a wrong check
   (sub-step 5). If every probe passes, go to sub-step 6a.
3. **Diagnose from the trace.** For each failed probe (not a bypass),
   find the first point where the run went wrong and the skill text it
   points to: a missing step, a vague condition, a wrong command, no
   recovery path.
   A defect you cannot point to in a trace is not a diagnosis.
4. **Edit at that point only.** First copy the current file to a
   scratch directory outside git (v0 before the first edit). Change
   the text the trace implicates and nothing else; never redraft
   from scratch or re-run `create`. Never write what only a probe has
   (its file names, inputs, the literal answer its check expects) into
   the skill; that leaks the check. What the skill's purpose requires
   may appear even if a check observes it.
   Prefer a known repair: write in an implicit step, add an exit
   condition, change structure rather than emphasis
   (`weakest-runner-skill-check` steps 2-4). If the edit removes text,
   apply `operational-anchor-preservation` first.
5. **Re-run the same probes** on the new version, as in sub-step 2,
   with the same checks. Never change a check after seeing a run. If a check turns out to be
   wrong (it cannot pass or fail on the task as written, or it passed a
   bypass, sub-step 2), stop, record the fault, write the corrected task
   and check from the skill's purpose, and restart from v0, still
   counting the rounds already used.
6. **Keep the best observed version, not the latest.** Rank versions
   by probes passed; on a tie keep the earlier one. Critique findings
   and how the text reads never decide between versions. Before any
   later step, copy the kept version back to the source path if it is
   not the latest. Stop when every probe passes (then 6a) or the budget
   is spent; otherwise return to sub-step 3 and edit the kept version.
   If the budget is spent and the
   kept version still fails a probe, stop, tell the user which probes
   fail, and do not call the skill tested; continue to forge step 5
   only if the user says to ship it as it is.

   6a. **When every probe passes, run the held-out probe once** on the
   kept version (at the source path), as in sub-step 2. If it passes,
   go to sub-step 7; if it fails, stop and tell the user (sub-step 6)
   and revise only if they say to, from sub-step 3 with the rounds left
   or extra ones the user grants, with it as an ordinary probe (report
   no held-out check).
7. Go to forge steps 5 (Ship) and 6 (Publish), both with
   `--skills-dir project-claude/skills` (step 3); publish reads the
   status files ship writes there (`.critique-status.json`,
   `.triggering-status.json`; not source; never commit them).

4a does not apply when the skill's outcome has no observable check
(pure reference or style guidance) or no probe can be checked, even
as a plan, without touching shared state. Then record "trial not run"
and the reason in the output contract, and do not call the skill
tested. An edit after 4a that changes a step makes a new version:
re-run the ordinary probes on it. If it scores below the kept version, restore the kept version and fix the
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
`<name>` is ship-ready. Use `--mock`
to dry-run the pipeline.

For an agent, the parallel gate is:

```
skill-creator agents validate
```

which exits non-zero on spec defects.

### 6. Publish

```
skill-creator publish <name> --skills-dir project-claude/skills
```

Only run after `skill ship` is green.

## Rules

1. **Never hand-edit a skill under `.claude/skills/`.** That tree is
   gitignored and self-mod-guarded; the tracked source is
   `project-claude/skills/`. Author there and let
   `node project-claude/install.cjs` deploy it.
2. **Never skip `skill ship`.** It is the publish gate.
3. **A correction is not a new skill.** Route "the skill got X
   wrong" to `skill-creator refine`, not a fresh `create`.
4. **Keep triggers distinct from the description**, and both from
   other skills' activation.
5. **Commit the SOURCE only** (`project-claude/…`), never
   `.claude/…` — the git-add-blocker enforces this.
6. **A green `skill ship` shows form and activation, not use.** Report
   what the step 4a probes showed, not that the skill works;
   passing them is evidence for those tasks only. Never state a
   failure rate, or that the skill never fails, from probe passes.

## Reference walkthrough

Model: `project-claude/skills/skill-frontmatter-doctor/SKILL.md`.

## Output contract

After the loop, report to the user:

- Final `name`, artifact kind (skill / agent), and source path.
- Frontmatter shape: `version` / `format` / `status`.
- `validate / critique / ship` verdicts (each shown green).
- Whether it was deployed (`install.cjs`) and published.
- That runtime invocation was not tested (ship's triggering test asks
  a router once).
- Step 4a: the probes and their pass checks, probes passed per
  version, bypasses, the held-out result and the version it ran on (or why
  not run), the version kept and rounds used, or "trial not run" and why.

Do not report "done" before `skill ship` (or `agents validate`) has
been run and shown green.

## Confidence / failure model

Step 4a is adapted from SkillRevise (arxiv 2606.01139), which
diagnoses skill defects from execution evidence, retrieves repair
principles from a general memory, applies execution-anchored edits,
re-executes candidates, measures empirical utility, and keeps the best
observed skill within the revision budget. Across three main
benchmarks, two domain-specific studies and six LLMs it substantially
outperforms one-shot baselines, improving the base agent's success
rate on SkillsBench from 36.05% to 61.63%.

Skill-RSI (arxiv 2610.25114) backs the no-redraft rule, 6a and Rule 6's
last sentence. On hidden layouts,
repair that inherits the previous version beat from-scratch rewriting
in 8 of 8 controlled campaigns; a 100-episode exam bounds an abort rate only to 3.6%.
SkillEvolver (arxiv 2605.10500) backs the separate runner (it learns
from another agent's failures), the bypass and leakage rules. Its
fresh-agent overfit audit catches possible leakage and the
silent-bypass mode (a skill that appears valid in content but is never
invoked at runtime). SkillEvolver's 56.8% accuracy on 83
SkillsBench tasks (curated human skills 43.6%) does not isolate the audit.

No paper tested this skill's own procedure. Against SkillRevise: 2-3
hand-written probes, checks fixed before the run, scoring by probes
passed in place of its empirical-utility measure, editing only the text
a trace implicates, plan-only probes, a default budget of 3 rounds, a
subagent as executor, the tie rule, and a short list of known repairs
in place of its repair memory. Against the other two: a held-out probe
the author has seen, a fresh runner in place of a fresh-agent auditor,
a bypass read from the report of a runner handed the file (runtime
invocation goes untested), a leakage rule (sub-step 4) in place of an
audit, and inheriting edits on prose skills (Skill-RSI's are frozen
manipulation code). Two or three
probes are a small sample: a one-probe gap between versions is weak evidence. When unsure
whether a check is observable, treat the trial as not run and say so.
