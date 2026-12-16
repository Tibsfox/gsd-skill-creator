---
name: skill-forge
description: Use when the user asks to forge, scaffold, author, or ship a new skill or agent. Drives the skill-creator CLI loop (create, fill, validate, critique, ship, publish) with a bounded probe trial (step 4a) that keeps the best measured version. Distinct from cartridge-forge and skill-counterfactual-audit (with/without runs on a skill active 3+ sessions). Backed by arxiv 2606.01139, 2610.25114, 2605.10500, 2611.32480, 2610.35434, 2611.38501 and 2610.14662. Triggers on forging and shipping a skill or agent.
description-frequency: on-demand
user-invocable: true
version: 1.3.0
format: 2025-10-02
triggers:
  - "the user asks to create, scaffold, or author a new skill or agent"
  - "the user wants to ship or publish a skill through its quality gates"
updated: 2026-12-16
status: ACTIVE
---

# Skill Forge

Forge a new skill or agent end-to-end with the `skill-creator`
CLI.

## When to invoke

- "create a skill for X" / "author a new skill"
- "scaffold a skill" / "make me a skill that …"
- "add an agent" / "author a subagent for X"
- "ship this skill" / "run the skill through its gates"

Do **not** trigger for:

- Editing an existing skill's guidance — `skill-creator refine <name>`.
- Retiring a skill — `skill-creator skill retire <name>`.
- Forging a **cartridge** — the `cartridge-forge` skill.

## Prerequisites

1. `docs/SKILL-FORMAT.md` is the normative frontmatter/format
   reference; `docs/skill-authoring/skill-md-quality-checks.md`
   lists the hard defects the gate rejects; `docs/authoring-tools.md`
   maps the CLI surface. Read them once per session if not in
   context.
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

For an agent the loop is create → fill → trial (4a) → step 5's
`agents validate`: steps 3, 4 and 6 and step 2's
`triggering.test.md` apply to skills only. `agents validate` reads
only the deployed `.claude/agents/`, so deploy the source first
(`node project-claude/install.cjs --only .claude/agents/<name>.md --force`,
on the user's go) or report that the gate did not check the source.

### 1. Create

```
skill-creator create
```

The wizard scaffolds a spec-valid `SKILL.md`: frontmatter
(`version` / `format` / `status: ACTIVE`), preset body
(workflow-guide / reference / checklist).

For an agent:

```
skill-creator agents create --name=<slug> --description="…"
```

(or interactively); it writes a spec-valid agent `.md` with
comma-separated `tools`.

`create` writes under `~/.claude/skills/` (`.claude/skills/` with
`--project`), `agents create` under `.claude/agents/`
(`~/.claude/agents/` with `--user`). Copy the file to its tracked
source, `project-claude/skills/<name>/SKILL.md` or
`project-claude/agents/<name>.md`, before step 2 and fill it there;
never edit the copy under `.claude/` (Rule 1).

### 2. Fill

Replace the template with real guidance, including:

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

Its validate gate **blocks** on structural threats
(unsafe YAML, path traversal, schema violation, secret in
frontmatter) and **sanitizes-and-warns** on in-body issues. A clean
exit is required (`--mock`: no model call, no status recorded).
`skill-creator validate <name>` without `--skills-dir` reads
`~/.claude/skills` (`.claude/skills` with `--project`), as `critique`,
`skill ship` and `publish` do without it; that copy may be the
scaffold, older or missing, so it does not count, nor does validate on
an older CLI, which ignores `--skills-dir` there.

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
report that the probe did not load the deployed agent.

1. **Write the probes first.** Pick 2-3 tasks the skill exists for.
   For each, write a pass check before any run: an observable outcome
   (a file's content, a command's exit code, a field the output must
   hold). Take the check from the skill's purpose, never from what a
   run produced. Set one more aside the same way as a held-out probe;
   nothing uses it before sub-step 6a. Fix the budget now: at most 3
   revision rounds by default.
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
   A defect you cannot point to in a trace is not a diagnosis. If no
   failed probe yields one, stop as for a spent budget (sub-step 6).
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
   with the same checks. Record each edit's target probe repaired or
   not; per round, other failing probes fixed, passing probes broken. Never change
   a check after seeing a run. If a check turns out to be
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
7. Go to forge step 5 (Rule 7 first), then 6 on the user's go, both with
   `--skills-dir project-claude/skills` (step 3; an agent: `agents validate`
   only); publish reads the status files ship writes there
   (`.critique-status.json`, `.triggering-status.json`; not source; never commit them).

4a does not apply when the skill's outcome has no observable check
(pure reference or style guidance) or no probe can be checked, even
as a plan, without touching shared state. Then record "trial not run"
and the reason in the output contract, and do not call the skill
tested. If it drives a script or CLI with readable source, check the
commands, flags and conditions in its steps against that source
(file:line), edit only the SKILL.md and report a source check. An
edit after 4a that changes a step makes a new version: re-run the
ordinary probes on it. If it scores below the kept version, restore the kept version and fix the
finding without changing what the failing probe exercises, or stop and
tell the user about the conflict before shipping; a version not re-run
on the probes ships only if reported as untested in the output
contract. A defect found after publish goes to
`skill-creator refine` (Rule 3), not to this loop.
`skill-counterfactual-audit` comes later (3+ active sessions).

### 5. Ship

```
skill-creator skill ship <name> --skills-dir project-claude/skills
```

Runs the ship pipeline in order — **validate → critique →
test-triggering** — with a per-gate verdict. Exit code `0` means
`<name>` is ship-ready.

For an agent, the gate is:

```
skill-creator agents validate
```

which exits non-zero on spec defects.

### 6. Publish

```
skill-creator publish <name> --skills-dir project-claude/skills
```

Only run after `skill ship` is green, on the user's go.

## Rules

1. **Never hand-edit a skill under `.claude/skills/`.** That tree is
   gitignored and self-mod-guarded; the tracked source is
   `project-claude/skills/`. Author there; `node project-claude/install.cjs`
   deploys it on the user's go.
2. **Never skip `skill ship`** (an agent: `agents validate`). It is the publish gate.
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
7. **Leave the gates alone.** Gate code, critique, test-triggering,
   validation, hooks and settings change only by proposal to the operator.
   Before step 5 run `skill-creator improve check --paths <a,b>` (your
   changed files, repo-relative); on protected-path-touched in its output
   stop and tell the user; no "This is a report" line: report it not run.

## Reference walkthrough

Model: `project-claude/skills/skill-frontmatter-doctor/SKILL.md`.

## Output contract

After the loop, report to the user:

- Final `name`, artifact kind (skill / agent), and source path.
- Frontmatter shape: `version` / `format` / `status`.
- `validate / critique / ship` verdicts, each shown green (an agent:
  `agents validate`).
- Whether it was deployed (`install.cjs`) and published.
- That runtime invocation was not tested (ship's triggering test asks
  a router once).
- Step 4a: the probes and their pass checks, which probes passed per
  version, sub-step 5 records, bypasses, the held-out result and the
  version it ran on (or why not run), the version kept and rounds used,
  or "trial not run", why, and any source check.

Do not report "done" before `skill ship` (or `agents validate`) has
been run and shown green.

## Confidence / failure model

Step 4a adapts SkillRevise (arxiv 2606.01139): base-agent success rate
on SkillsBench rose from 36.05% to 61.63%. Skill-RSI (arxiv 2610.25114)
backs the no-redraft rule, 6a and Rule 6's last sentence: on hidden
layouts, inheriting repair beat from-scratch rewriting in 8 of 8
controlled campaigns; a 100-episode exam bounds an abort rate only to
3.6%. SkillEvolver (arxiv 2605.10500) backs the separate runner and the bypass and leakage rules
(its fresh-agent overfit audit).

VISE (arxiv 2611.32480) informs the source check: revising guidance
against tool implementations, scripts fixed, raised overall average task
success by 9.14-13.35% over No-verifier across four methods. Rule 7
follows Skill∞ (arxiv 2610.35434: scoring lies beyond the reach of
self-improvement) and arxiv 2611.38501 (only the human applies an
approved proposal). arxiv 2610.14662 backs the sub-step 5 records: in one real system,
12 of 145 eligible modifications repaired their target where 16.4 were
expected under the null.

No paper tested this skill's own procedure: every 4a sub-step, the
source check and Rule 7 are its choices. Two or three probes are a small
sample: when the kept version beats another by one probe, say so in the
report. When unsure whether a check is observable, treat the trial as
not run and say so.
