---
name: lesson-admission-gate
description: >
  Use when you are about to save a rule or a "next time do X" that you drew
  from how a task went (a failure, a fix, a retry) into memory, a skill or an
  instruction file. Require external verification of the outcome it rests on (your own
  judgment of success is not evidence), an independent check of the lesson,
  a record (situation, original and corrected action, evidence, conditions
  of use), and conditions that keep it off look-alike cases. Admit, narrow once, reject,
  or hold as pending; only an admit writes. Distinct
  from cue-anchored-memory (how a fact is delivered), memory-authority-label
  (who said it and its scope), memory-hubness-gate (vector-memory writes) and
  trace-to-skill-inducer (whole skills from traces). Runs before
  cue-anchored-memory; a plain gotcha with no outcome behind it skips this. Triggers on
  saving a lesson drawn from a task outcome. Backed by FGSE
  (arxiv 2611.14326), EDV (arxiv 2606.24428), verified episodic memory (arxiv
  2611.20230) and CounterMem (arxiv 2609.31874).
description-frequency: on-demand
user-invocable: true
version: 1.0.0
format: 2025-10-02
triggers:
  - "save the rule we learned from this failed run"
  - "save what went wrong so it does not happen again"
  - "add a rule from this failure to the skill"
updated: 2026-12-09
status: ACTIVE
source: arxiv 2611.14326 (FGSE, falsification-gated self-evolution); arxiv 2606.24428 (EDV, Self-Confirmation Trap); arxiv 2611.20230 (externally verified episodic memory); arxiv 2609.31874 (CounterMem, verified counterfactual corrections)
---

# Lesson Admission Gate

A lesson enters memory as a hypothesis with evidence, not as a conclusion.
The gate decides whether it is admitted, narrowed once, or rejected.

*Scope: this skill applies in any project. Items marked gsd-skill-creator are examples from the repository it was written in; elsewhere, use your project's equivalents.*

## Why

A lesson saved after a task is read by every later session as a rule. If the
outcome it rests on was misjudged, or the lesson is broader than the case
that produced it, the rule spreads the error.

- **Self-judged success is not evidence.** In a simulation study (arxiv
  2611.20230), a robot that judged its own success and stopped when it
  believed it was done reported 96% of its tasks as done and solved 35%;
  with external verification it solved 79%. There, only a check, a test, a
  tool result or a person verifies an outcome; a model's statement never
  does, and a reply that says "done" over a failed tool call is recorded as
  the failure it was.
- **Reflection can endorse the error.** EDV (arxiv 2606.24428) names the
  Self-Confirmation Trap: the agent's reflection stores its execution error
  as guidance (in its example, a forbidden payment method is blamed on step
  order, and the stored lesson still recommends it). With a distiller that
  did not run the task and unanimous review by the executors, its trap rate
  on annotated Retail lessons was 5.0%, against 11.0% for RB-MaTTS and 22.0%
  for direct self-reflection.
  On one fixed candidate pool, the lessons unanimity kept had 96.5%
  precision, against 80.0% for keeping every candidate, at 82.0% recall of
  the correct ones. In its
  paired test (60 executions per condition), removing a known-wrong lesson
  cut recurrence of the target error from 50.0% to 30.0%, and correcting it
  to 20.0%. The authors call this descriptive evidence on selected cases.
- **Verification and conditions carry the gain.** CounterMem (arxiv
  2609.31874) stores a correction only when the corrected action, re-run
  from the same state, beats the original by a checked margin. Its record
  holds the situation, the original action, the improved action, the check
  evidence and the applicability conditions. In its ablation, unverified
  advice gave +5.2/+2.1 points for ReAct/Reflexion against +18.5/+8.2 for
  the full method, and removing the applicability condition raised harmful
  use on look-alike tasks from 11.8% to 34.2%.
- **A lesson that worked once may not transfer.** FGSE (arxiv 2611.14326)
  treats each lesson as a hypothesis (precondition, behaviour change,
  expected effect, verifier), tests it on transfer, falsification and
  regression probes, and commits, refines once, or rejects. In its ablation,
  removing falsification probes raised falsification failures from 5.0% to
  18.6% and harmful updates from 3.6% to 10.6%; replacing the executable
  verifier with an LLM-judge gate gave 9.4% harmful updates against 3.6%.
  Its gate committed 104 of 380 candidates in one run.

## Data classes touched

Reads task outcomes (tool results, test output, command exit codes, the
operator's messages) and writes nothing until the gate passes. Boundary
rules: (1) a rejected lesson leaves every file as it was; (2) edits to
skills, `CLAUDE.md` and anything under `.claude/` follow their usual
routes and confirmation rules, and a hook is proposed to the operator, never
installed by you; (3) evidence is cited by path or command, and secrets or
private values in it are not copied into the record.

## How

1. **Write the candidate as a record** before judging it. Six fields:
   - *situation*: what was being done, in terms a later session can
     recognise (path, command, tool, task type);
   - *original action*: what was done;
   - *corrected action*: what to do instead, one change, not a rewrite;
   - *evidence*: the check that shows the corrected action works and the
     original did not (step 2);
   - *applies when*: a checkable condition that can be false on a
     look-alike case (step 4);
   - *source*: session or date, and who verified the outcome.
   If situation, original action or corrected action is empty, reject
   (step 6) and report which field. The exception is a plain fact with no
   outcome behind it (see When to skip), which goes to cue-anchored-memory
   instead. Advice such as "be careful with X" is not a plain fact and is
   rejected. An empty evidence or applies-when field is decided by steps 2
   and 4.
2. **Check the outcome evidence.** Name the external check behind each
   outcome the lesson rests on: a test run, a tool result, a command exit
   code, a hook decision, a file state you read, or the operator's statement.
   None of these count: your own "that worked", a reflection, a subagent's
   report that it is done (it is descriptive until re-checked), or a reply
   that said done over a failed call. Read the result itself, not a summary
   of it. If the failure or the fix has no external check (either one
   missing is enough), the lesson is not admitted (step 6); say which is
   missing in the report.
   2a. **Re-run the corrected action when you can.** Where the action is
   cheap and safe to repeat (a read-only command, a test, a dry run), run
   the original and the corrected action from the same starting state and
   record both results. That is the strongest evidence this gate accepts.
3. **Look for the Self-Confirmation Trap.** Ask whether the corrected
   action repeats the failed action, only reordered, retried or reworded,
   while the cause of the failure is still present. A retry is a correction
   only when the evidence shows the failure was transient (the same action
   on the same input succeeded with nothing else changed). Otherwise compare it with the written rules for the task (the brief, the
   skill, `CLAUDE.md`, the tool's documentation). A lesson that recommends
   or justifies the error is rejected. An accurate record of a failure, or
   advice that corrects it, is not a trap.
4. **Write the reuse conditions.** State when the lesson applies, and name
   one look-alike case where it must not (a boundary case: same command,
   different flag; same file type, different directory; "at least" versus
   "strictly above"). If you cannot name a case where the condition is
   false, or the condition as written is true on the look-alike case you
   named, it is too broad. Then read the existing lessons and rules in the
   target file: if the new one would change behaviour in a case they already
   handle correctly, or contradicts one, record that ("too broad", or
   "conflicts with rule X"). Do not narrow here: a too-broad or conflicting
   condition goes to step 6 *Narrow*, the only place narrowing happens,
   before step 5.
5. **Get an independent check of the lesson.** The author of the failing
   action is the weakest reviewer of the lesson drawn from it. Prefer, in
   order: a deterministic check that encodes the lesson (a test that fails
   on the original action, passes on the corrected one, and leaves the
   look-alike case of step 4 unchanged); the operator; a reviewer that
   differs from you in model or brief. Apply redundancy-independence-check: a second instance of the
   same model with the same brief and evidence counts as one vote with you,
   not two. The reviewer gets the same evidence and defaults to reject;
   every reviewer must approve, and one rejection rejects the lesson. A
   malformed reply, or a reply without an explicit approval, is a reject;
   no reply yet means pending.
   If none of these is available, the lesson is not admitted now: report it
   to the operator as pending, with the check it needs.
6. **Decide once.**
   - *Admit*: steps 2 to 5 pass. Write the record (step 7).
   - *Narrow*: the evidence holds, but step 4 recorded the condition as too
     broad or conflicting, and a narrower condition would exclude that case. Narrow the condition
     once, name a new look-alike case that was not used to write it, and
     repeat steps 4 and 5. A narrowed lesson that still covers a look-alike
     case, or fails review, is rejected.
   - *Reject*: an empty field of step 1, no external evidence, a trap, no
     narrower condition excludes the look-alike case or resolves the
     conflict, or a failed independent check. Nothing is
     written. Report the candidate and the reason, so the operator can
     supply the missing evidence.
   - *Pending*: no independent check is available, or no reply yet (step 5). Nothing is
     written; report the candidate with the check it needs.
7. **Write it with its record.** Keep the six fields, and the look-alike
   case(s) of step 4 (what would show the lesson wrong; for a narrowed
   lesson, both the original and the new one), in the topic file or skill source that holds the rule.
   An always-loaded file (`MEMORY.md`, `CLAUDE.md`) gets only the rule and
   a pointer to the record. Then hand delivery to cue-anchored-memory
   (trigger cue, enforcement level, reason) and the source label to
   memory-authority-label, so a later session can retire it.
8. **Watch it after admission.** When an admitted lesson is followed and the
   task fails in a way the lesson caused, or the lesson fires on a case its
   condition should have excluded, record the violation beside it and report the
   first one to the operator. A lesson with a second recorded violation, or
   whose evidence no longer holds (tool, schema or rule changed), is retracted through memory-retraction-sweep, not left in
   place with a caveat.

### Robustness rule

Judge a lesson by the external evidence for its outcome and by a case where
it must not apply, not by how convincing it sounds to the agent that wrote it.

## Confidence / failure model

The papers' gates use executable verifiers, probe sets of fixed size and
tuned thresholds (FGSE's defaults are a 0.03 gain floor, a 5% falsification
ceiling and a 1% regression ceiling, tuned on a development split). A
session writing a gotcha into a Markdown file has none of these, so steps 3,
4 and 6 are **LLM judgments**. The six-field record, the narrow-once rule,
the evidence list of step 2, the same-state re-run of step 2a, the reviewer
order of step 5 and the violation log of step 8 are this skill's design,
adapted from the papers' mechanisms and not tested by them. In EDV the
executors themselves review, and only the distiller is a separate model; the
preference here for a reviewer that differs from the author is this skill's
choice. The cited numbers come from the papers' own settings:
a simulation (arxiv 2611.20230), selected Retail cases (arxiv 2606.24428),
specific benchmarks and backbones (arxiv 2609.31874, 2611.14326); none was
measured on this repository. EDV notes that unanimity does not guarantee
correctness, loses some correct lessons, and that reviewers sharing a model
can share errors. CounterMem notes that a passed test supports the
correction only in the setting tested and that records go stale. Fail-closed
defaults: (a) missing external evidence means reject, not "save with a
caveat"; (b) a lesson with no falsifiable condition is narrowed or
rejected; (c) a malformed reviewer reply, or one without explicit approval, is a
reject (step 5); (d) no independent check available, or no reply yet, means
not admitted, reported as pending.

## When to skip

- A plain fact with no outcome behind it (a path, a port, a name): that is
  cue-anchored-memory, with its reason.
- A preference or instruction the operator stated: record it with
  memory-authority-label; the operator is the evidence.
- A whole reusable procedure induced from many traces: trace-to-skill-inducer.

## Integration

- **cue-anchored-memory** — how an admitted lesson is delivered; this gate
  runs first and decides whether there is a lesson to deliver.
- **memory-authority-label** — who said it and with what scope; the source
  field of step 1 feeds it.
- **redundancy-independence-check** — counts reviewers in step 5.
- **memory-hubness-gate** — guards writes to vector memory; a lesson bound
  for an embedding store passes both gates.
- **trace-to-skill-inducer** — induces skills from many traces; a single
  correction belongs here.
- **memory-retraction-sweep** — retires a lesson in step 8.
- **completion-claim-ledger** — a "done" claim is descriptive until checked,
  the same rule step 2 applies to outcomes.

## Project notes (gsd-skill-creator)

- Lessons usually land in `feedback_*.md` topic files under the auto-memory
  directory, with an index line in `MEMORY.md`, or in a skill's source under
  `project-claude/skills/` (never edit `.claude/` directly).
- Typical external evidence here: a `npx vitest run` result, `npx tsc
  --noEmit`, a hook's block message, a CI run, or the operator's reply.
- A subagent's "verified by disk" claim is checked by reading the disk.
