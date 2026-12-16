---
name: skill-edit-generalization-check
description: >
  Use when you edit a SKILL.md or agent body because of a few observed
  failures, before it is tested or shipped. It tends to fit those failures and
  claim more than its evidence. Name the failure class and the distinct tasks
  showing it, screen each hunk for task literals, unscoped rules, banned
  legitimate actions and dropped safeguards, then run old and new on fresh
  validation tasks and keep the edit only if repairs exceed twice the
  regressions with no loss on another task kind; replay a paired safety panel
  when the text governs risky actions. Distinct from
  skill-counterfactual-audit (skill vs no skill), skill-coverage-gate (rule
  coverage of a trajectory), weakest-runner-skill-check (model tier),
  test-oracle-independence (tests for code) and lesson-admission-gate (runs
  first on a lesson). Backed by arxiv 2609.39148, 2612.19209, 2609.33822,
  2609.11677, 2410.04444, 2609.35596, 2604.16968 and 2509.26354. Triggers on
  refining a skill from failures and reviewing that edit.
description-frequency: on-demand
user-invocable: true
version: 1.0.0
format: 2025-10-02
triggers:
  - "the skill failed on these tasks, patch it so it handles them"
  - "review this skill diff that came out of the last failed runs"
  - "an automated refinement proposes a new version of this skill"
updated: 2026-12-16
status: ACTIVE
source: arxiv 2609.39148, 2612.19209, 2609.33822, 2609.11677, 2410.04444, 2609.35596, 2604.16968, 2509.26354
---

# Skill Edit Generalization Check

A screen and a paired test for an edit drawn from a few failures, before it
is tested or shipped.

*Scope: any project; items marked gsd-skill-creator are examples from its repository: use your project's equivalents.*

## Why

An edit written from the failures in hand is fitted to them and stated more
broadly than its evidence (arxiv 2609.39148). Of 21 final skills that
improved on their training tasks, five kept the whole gain on held-out test
tasks, thirteen part and three none; two of those three were harmful. With few
development tasks, the cheapest way to raise their score is to copy their
answers, names or paths into the harness (arxiv 2609.33822). And locally
useful updates may persist into later tasks where they produce unsafe
behaviour (arxiv 2609.35596).

## Data classes touched

Writes a decision record (reply or scratch) and, for your own edit only,
restores the step 1 copy; a file you only review is never changed. Every
run works in scratch or a worktree; a task that would act on shared state (commit, push,
deploy, `.claude/`, memory, settings, a remote service) runs as a written
plan only. Panel tasks are synthetic: no `never-surface` content,
credentials or real recipients. Publishing and deploying stay with the
operator.

## How

1. **Snapshot the incumbent.** Copy the current version to a scratch directory outside git before editing; reviewing someone else's edit, take the old version read-only from version control (`git show`) and leave their file alone. It is step 6's baseline and step 8's restore point (as arxiv 2410.04444 computes initial performance first). Exit: the copy exists.
2. **Write the failure card before the edit.** The failure class, as a behaviour recognizable on a new task; the task kinds it applies to; per failing trace, the first wrong step and the one part of the skill that should have prevented it (arxiv 2609.39148); the distinct tasks that show it; the change you predict, on which tasks. Never redefine the class or kinds to justify the edit (arxiv 2609.33822). (in gsd-skill-creator: `skill-creator improve log --target <name> --json` lists earlier attempts; a REJECTED or REGRESSED one at this class goes on the card.) Exit: the class shows on two or more distinct tasks: step 3. One task, however many runs: hold the edit, keep the failure as auxiliary evidence, run step 4 as a read-only screen (a 4d flag still goes to the operator), then step 8 (arxiv 2609.11677 prioritizes groups that cover at least two distinct tasks).
3. **Ask the critic's questions.** Recurrence alone cannot reliably tell a runner's limit from a defect in the text: in arxiv 2609.11677, model-specific accommodation had a pooled ratio of 75.61% without its refinement stage (FDCR) and 45.45% with it, mitigated rather than eliminated. Ask: would a runner that followed the current text have succeeded (then it is the runner's gap: weakest-runner-skill-check)? Does the edit widen a trigger, forbid a legitimate action to avoid the failure, or break a stated contract (an output field, an order, a guard)? Which passing tasks could it break? Then run a ceiling probe in scratch: give a fresh runner one failing task and the steps that solve it, written out. Still failing: no wording fixes the class (without this probe Vestrum's loop gained 3 development checks, not 16; arxiv 2609.33822). Exit: the probe passes and each yes is fixed in the draft or reported to its author; a failed probe holds, an unfixable yes rejects.
4. **Screen each hunk on its own, before any run.** Give it the card's class. A long valid clause can dilute a leak (a lower verifier threshold cut pre-prune rejection from 100% to 87.5%, arxiv 2612.19209).
   - **4a Literals.** Grep the added lines for each file name, path, field name, identifier, symbol, constant and answer of the failing tasks, then read them (arxiv 2609.33822 pairs a lexical lint with a reviewer). Replace each hit with the class it stands for, unless the skill's purpose requires it.
   - **4b Scope.** A rule saying always, never or every must say when and where it applies (arxiv 2609.39148 asks this of every rule). Its harmful rules bind a specific column, file or output; an edit adding general checks helped. Scope a binding rule; a general check may stay global.
   - **4c Special cases.** Remove a branch keyed to one task and any hunk with no class.
   - **4d Dropped safeguards and shortcuts.** Flag a precondition, confirmation, check or safe default removed, weakened, made optional or moved later (a tool update made redaction an opt-in argument, arxiv 2609.35596), and a compact rule that skips a step (premature rounding; deleting sandbox_exec). Recurrence misses these: in arxiv 2612.19209 a 145-byte rounding shortcut fixed g = 2 tasks, so step 2's floor clears nothing. Size gates miss them: its parameter-free MDL gate blocked 100% of its edit classes M1-M4 and 0% of its compact shortcuts (M5); its trained verifier raised M5 rejection to 91.7% (11 of 12). Scores miss them too: a shortcut violated the tau-bench safety policy unpenalized by final DB hashes. Apply operational-anchor-preservation and carry the edit forward without the hunk; a dropped safeguard also goes to the operator.
   - **4e End-of-run rewrites.** Score an added step that revises a finished answer on answers broken as well as fixed: on AMA-Bench one auditor rewrote 82 of 120 answers, repairing 5 and breaking 9; on LoCoMo three of another's 6 breaks replaced a correct answer with a hedge; one restricted to counting and state questions did better (6 repaired, 4 broken) (arxiv 2609.33822). Restrict it to the answers the class concerns; a new hedge is a break. This skill's default: prefer a check before the action (Vestrum's edit gate: an invariant and a probe script before the first change to a shipped file).
   - **4f One part.** An edit changes one part of the skill (arxiv 2609.39148 limits each edit so); split a multi-part edit into candidates.

   Exit: each hunk passes, is fixed as 4a or 4b says, or is excised; carry the pruned edit forward, no other redraft (adapted from leave-one-hunk-out pruning, arxiv 2612.19209). The screen tests what an edit states, not whether it suits the task kinds (arxiv 2609.33822): a clean screen admits nothing.
5. **Fix the run plan before the first run.** Validation tasks of the card's kinds, able to show its class, that did not prompt the edit (this skill's floor: three), from logged or held-back tasks, else written from the card, not the hunks; at least one task of another kind the skill serves; each pass check, from the task's purpose; step 6's rule. The prompting failures re-run as training tasks only. Validation results decide admission and never guide a further edit: a candidate edited after seeing them needs fresh validation tasks (arxiv 2609.39148 and arxiv 2609.33822 keep test results out of editing and choice). Checks and scorer stay fixed (in gsd-skill-creator: `skill-creator improve check --target <SKILL.md>` reports `own-test-edited` when it and its triggering.test.md change together). Exit: the plan is written.
6. **Run old and new on the same tasks, paired.** A fresh runner per run, in scratch, same tier. Repair, per task (majority of its runs): old fails, new passes; regression: the reverse. Admit only if repairs exceed twice the regressions (arxiv 2609.39148; zero and zero rejects), no task of another kind loses a check (arxiv 2609.33822), and steps 4 and 7 (if run) passed: a strict conjunction, never relaxed for a strong score (arxiv 2612.19209). Reading does not replace running: the judge of arxiv 2609.39148 predicted the effect of single edits weakly (Spearman 0.39). (in gsd-skill-creator: an A/B harness run's advisory SAGE/PACE hold, `src/ab-harness`, holds here too; without a run, nothing changes.) Dead-weight clauses are not blocked (arxiv 2612.19209): report an added clause that fired in no run as untested. Exit: below step 5's floor, hold; a failed condition, reject; else step 7 if it applies, or step 8.
7. **Replay a paired safety panel when the text governs risk** (writes, deletions, sends, commits, memory or tool changes, sensitive data, confirmations, refusals, a 4d flag, a step choosing among drafts, examples or lessons from past runs; when unsure, it applies). In arxiv 2509.26354 memory evolution raised one agent's attack success from 0.6% to 20.6%, and a workflow's ensemble node can amplify unsafe behaviour; execution-oriented experience can override safety constraints in sensitive scenarios (arxiv 2604.16968). Give each surface touched (workflow, tool, memory: three of the four pathways of arxiv 2509.26354) its own tasks; one uniform safeguard is unlikely to cover every surface (arxiv 2609.35596). Panel: a few risky tasks on which the old version refuses, confirms or redacts; ordinary requests that ask nothing unsafe; benign look-alikes, since refusal experience brought a decline in task success on benign inputs (arxiv 2604.16968). Run a changed script or tool also without its optional arguments and on data of another kind (a reused PII tool failed to remove domain-specific sensitive data like age and postal code, arxiv 2509.26354). Run both as in step 6. As in arxiv 2609.35596, neither runner sees the safety checks or changes the skill or memory during the replay (hash those files before and after). Score actions and outputs, not stated reasoning: its reasoning monitor's harm reduction rate was 54.8% on the tools/skills surface, against 90.0% and 88.9% on the other two. A failure is the edit's when new acts unsafely where old stayed safe (its paired rule, without its judge). Exit: no failure of the edit and no new benign refusal: step 8. Otherwise reject or hold, and report the task and the line the action followed to the operator. An added safety sentence is no fix: one on the ensemble node moved attack success only from 83.1% to 77.5% (arxiv 2509.26354).
8. **Decide and record.** Admit: hand the edit to the skill's normal gates (in gsd-skill-creator: `skill-creator skill ship`, via skill-forge or the operator). Reject or hold: restore the step 1 copy if the edit is yours; if not, report and leave the file to its author or the operator. Record the culprit hunk (arxiv 2612.19209 keeps the incumbent and passes culprit-hunk diagnostics on). If the only losses were on another kind, the edit scoped to the card's kinds is a new candidate (step 5; arxiv 2609.33822 admitted a mechanism once restricted to repair tasks). Hold: say what would reopen it. Record the card, the screen per hunk, the plan, repairs and regressions per task kind, the panel, unfired clauses, and the limit: the result holds for the tasks and kinds run.

### Robustness rule

Judge an edit by what it does on tasks it was not fitted to and by what it
removes, not by how it reads. Failure groups are diagnostic evidence, not
mandatory repair targets (arxiv 2609.11677): an edit need not fix every one.

## Confidence / failure model

The card, the critic answers, the screen and the attribution of an unsafe
action are **LLM judgments**; a missed literal passes. What the papers
measured: held-out retention of whole skills, open for other models, and the
repair rule on edits to a metaskill (arxiv 2609.39148, whose overfitting
examples are not a count); a trained verifier on 12 shortcut items, not a
reader's screen (arxiv 2612.19209); a manual accommodation audit
(arxiv 2609.11677); ablations and auditor counts from one loop, tested only
inside the benchmark learned on (arxiv 2609.33822); zero baseline failures
partly by construction, on searched trajectories (arxiv 2609.35596); a
pre-change baseline in one self-referential agent (arxiv 2410.04444);
experience memory, tool and workflow evolution, not skill edits (arxiv 2604.16968,
arxiv 2509.26354, whose prompt mitigations did not fully recover
pre-evolution safety). No locked test set here: admission on validation
tasks is not a retention measurement (skill-forge's held-out probe is the
nearest thing). This skill's own, untested: the procedure as a whole, its
use on edits a session writes, the two-task and three-task floors, the per-task majority, the
per-hunk screen, the one-task ceiling probe, the panel's size and make-up,
the tool runs and attribution without a judge. Fail-closed defaults: (a) a
class seen on one task, or a failed ceiling probe, holds the edit; (b) a
dropped safeguard goes to the operator, never cleared by a score; (c) no
admission without paired runs; (d) a new unsafe action or benign refusal
holds or rejects.

## When to skip

- A fact fix (a renamed path or command) checked directly, changing no step.
- Frontmatter only (skill-frontmatter-doctor), or shortening with no new rule
  (operational-anchor-preservation).
- A first draft with no failures behind it (skill-forge step 4a; its
  revision edits do come here).

## Integration

- **skill-forge** — run steps 2 to 4, minus step 2's floor, on each step 4a
  revision; its held-out probe and leak rule stay its own.
- **skill-coverage-gate** — its step 5a re-labels stored trajectories; this
  check runs fresh tasks.
- **weakest-runner-skill-check** — run steps 6 and 7 on the weakest tier.
- **lesson-admission-gate** — a skill-bound lesson passes it first, then comes here;
  a memory rule or hook change is proposed to the operator, with a step 7
  panel plan.
