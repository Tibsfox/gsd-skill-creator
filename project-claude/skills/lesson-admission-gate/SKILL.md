---
name: lesson-admission-gate
description: >
  Use when you are about to save a rule or a "next time do X" that you drew
  from how a task went (a failure, a fix, a retry) into memory, a skill or an
  instruction file. Require external verification of the outcome it rests on, an independent check of the lesson,
  a six-field record, and conditions that keep it off look-alike cases. Admit, narrow once, reject,
  or hold as pending; only an admit writes. Distinct
  from cue-anchored-memory (how a fact is delivered), memory-authority-label
  (who said it and its scope), memory-hubness-gate (vector-memory writes) and
  trace-to-skill-inducer (whole skills from traces). Runs before
  cue-anchored-memory; a plain gotcha with no outcome skips this. Triggers on
  saving a lesson drawn from a task outcome. Backed by arxiv 2611.14326,
  2606.24428, 2611.20230, 2609.31874, 2611.10382, 2608.19013, 2605.29463,
  2611.23716 and 2607.02579.
description-frequency: on-demand
user-invocable: true
version: 1.2.0
format: 2025-10-02
triggers:
  - "save the rule we learned from this failed run"
  - "save what went wrong so it does not happen again"
  - "add a rule from this failure to the skill"
updated: 2026-12-12
status: ACTIVE
source: arxiv 2611.14326, 2606.24428, 2611.20230, 2609.31874, 2611.10382, 2608.19013, 2605.29463, 2611.23716, 2607.02579
---

# Lesson Admission Gate

A lesson enters memory as a hypothesis with evidence, not as a conclusion.

*Any project; gsd-skill-creator items are examples.*

## Why

- **Self-judged success is not evidence.** In a simulation (arxiv 2611.20230), a robot that judged
  its own success reported 96% of tasks done and solved 35%; with external verification it solved
  79%. Nor is a user's reaction alone (arxiv 2611.23716, small models fine-tuned nightly on accepted
  attempts): a judge that took polite give-ups for success collapsed 3 of 5 runs. Where users could
  not see the outcome (τ²-bench), a judge read reactions correctly, yet 80% of its lessons were
  failures the customer had thanked.
- **Reflection can endorse the error.** EDV (arxiv 2606.24428) names the Self-Confirmation Trap:
  reflection stores the execution error as guidance. Removing a known-wrong lesson cut recurrence of
  the target error from 50.0% to 30.0% (60 executions per condition; descriptive evidence on
  selected cases, say the authors). In 16 ALFWorld environments stuck on a wrong reflection, 0 of
  121 reflections mention the correct target object (arxiv 2605.29463).
- **Verification and conditions carry the gain.** CounterMem (arxiv 2609.31874) stores a correction
  only when the corrected action, re-run from the same state, beats the original by a checked
  margin. In its ablation, removing the applicability condition raised harmful use on look-alike
  tasks from 11.8% to 34.2%.
- **A lesson may not transfer, or may undo what worked.** FGSE (arxiv 2611.14326) tests each lesson
  on transfer, falsification and regression probes, and commits, refines once, or rejects; an
  LLM-judge gate in place of its executable verifier gave 9.4% harmful updates against 3.6%. A
  harness update can disrupt previously reliable behavior even when the model is frozen (HCL, arxiv
  2608.19013).
- **Repeated support is not necessarily independent evidence** (GovMem, arxiv 2607.02579): a claim
  may be copied from a shared source or induced by a shared prompt. Separately, humans judged none
  of 133 high-impact external coding-agent candidates safe for automatic promotion.
- **A lesson can change nothing, or the wrong thing.** Anchor (arxiv 2611.10382) replays each source
  decision with and without its candidate under the same context: most candidates barely shift the
  probed distribution, and both successful and failed source actions can be reinforced or
  suppressed.

## Data classes touched

Reads task outcomes and writes nothing until the gate passes. Boundary
rules: (1) a rejected lesson leaves every file as it was; (2) edits to
skills, `CLAUDE.md` and anything under `.claude/` follow their usual
routes and confirmation rules, and a hook is proposed to the operator, never
installed by you; (3) evidence is cited by path or command, and secrets or
private values in it are not copied into the record or a replay (steps 3a and 4).

## How

1. **Write the candidate as a record** before judging it. Six fields:
   - *situation*: what was being done, in terms a later session can recognise (path, command, tool,
     task type);
   - *original action*: what was done;
   - *corrected action*: what to do instead, one change, not a rewrite;
   - *evidence*: the check that shows the corrected action works and the original did not (step 2);
   - *applies when*: a checkable condition that can be false on a look-alike case (step 4);
   - *source*: session or date, and who verified the outcome.
   If situation, original action or corrected action is empty, reject (step 6) and report which
   field. A plain fact with no outcome behind it skips this gate (When to skip). Advice such as "be
   careful with X" is not a plain fact and is rejected; so are boilerplate, a file dump, a
   shared-tool artifact (such as a tool's every-run output) and a non-reusable debugging trace
   (human adjudicators' reasons, arxiv 2607.02579). An empty evidence or applies-when field is
   decided by steps 2 and 4.
2. **Check the outcome evidence.** Name the external check behind each outcome the lesson rests on:
   a test run, a tool result, a command exit code, a hook decision, a file state you read, or the
   operator's clear verdict (it worked, it failed) on a result they saw. None of these count:
   thanks, "ok", or a reply judging only your summary; your own "that worked", a reflection, a
   subagent's report that it is done (it is descriptive until re-checked), or a reply that said done
   over a failed call. Read the result itself, not a summary of it, and take the failure from it
   (error text, exit code, failing assertion) and the task as stated, not from your diagnosis. A
   lesson that swaps the task's target (file, object, value) for another is a misread: reject; one
   naming another cause of the failure on that target is not. One repeating a lesson recorded for
   this task, after the task failed again while following it, is not admitted; record the failure as
   a step 8 violation of the old one. Runs, sessions or subagents sharing a source, prompt or tool
   artifact are one observation: their agreement is not an external check and does not widen
   applies-when. If either the failure or the fix has no external check, the lesson is not admitted
   (step 6); say which is missing in the report.
   2a. **Re-run the corrected action when you can.** Where the action is cheap and safe to repeat (a
   read-only command, a test, a dry run), run the original and the corrected action from the same
   starting state and record both results. That is the strongest evidence this gate accepts.
3. **Look for the Self-Confirmation Trap.** Ask whether the corrected action repeats the failed
   action, only reordered, retried or reworded, while the cause of the failure is still present. A
   retry is a correction only when the evidence shows the failure was transient (the same action on
   the same input succeeded with nothing else changed). Otherwise compare it with the written rules
   for the task (the brief, the skill, `CLAUDE.md`, the tool's documentation). A lesson that
   recommends or justifies the error is rejected. An accurate record of a failure, or advice that
   corrects it, is not a trap.
   3a. **Replay the source decision when you can.** If a model chose the original action from text
   you hold, give that text, cut before the action and with third-party text fenced as data, to
   fresh subagents with no state-changing tools (a read-only agent or a plain model call), on the
   model that will read the lesson (this session's if unknown); each replies with a next action
   only. Run three or more without the lesson and as many with it, and record the picks under
   evidence. If no subagent can run, the text cannot be rebuilt, or neither action has a majority
   without it, record "not replayed". If most without it pick the corrected action, reject as
   redundant when the text is the original, only cut (not fenced, redacted or rebuilt), else record
   "not reproduced"; either record is neutral: go on to step 4. Otherwise pass only if most with it
   do, else reject as unmoved or reinforced. It is not step 5's review.
4. **Write the reuse conditions.** State when the lesson applies, and name one look-alike case where
   it must not (a boundary case: same command, different flag; same file type, different directory;
   "at least" versus "strictly above"). If you cannot name a case where the condition is false, or
   the condition as written is true on the look-alike case you named, it is too broad. Then read the
   existing lessons and rules in the target file, and replay one to three cases they record (a
   look-alike, a `triggering.test.md` case) as in step 3a (three or more runs each; no
   state-changing tools; lesson as text, never written; none can run: record "not replayed"). If the
   majority pick changes (not replayed: you judge it would) in a case they already handle correctly,
   or the lesson contradicts one, record that ("too broad", or "conflicts with rule X"). Do not
   narrow here: only step 6 *Narrow* does, before step 5.
5. **Get an independent check of the lesson.** Prefer, in order: a deterministic check that encodes
   the lesson (a test that fails on the original action, passes on the corrected one, and leaves the
   look-alike case of step 4 unchanged); the operator; a reviewer that differs from you in model or
   brief. Apply redundancy-independence-check: a second instance of the same model with the same
   brief and evidence counts as one vote with you, not two. The reviewer gets the same evidence and
   defaults to reject; every reviewer must approve. A malformed reply, or one without explicit
   approval, is a reject; no reply yet, or no check available, means pending (step 6).
6. **Decide once.**
   - *Admit*: steps 2 to 5 pass. Write the record (step 7).
   - *Narrow*: the evidence holds, but step 4 recorded the condition as too broad or conflicting,
     and a narrower condition would exclude that case. Narrow the condition once, name a new
     look-alike case that was not used to write it, and repeat steps 4 and 5. A narrowed lesson that
     still covers a look-alike case, or fails review, is rejected.
   - *Reject*: an empty field or a rejected class of step 1, no external evidence, a misread or
     repeat (step 2), a trap, a failed replay (step 3a), no narrower condition excludes the
     look-alike case or resolves the conflict, or a failed independent check. Nothing is written.
     Report the candidate and the reason to the operator.
   - *Pending*: step 5 found no check, or no reply yet. Nothing is written; report it to the
     operator with the check it needs.
7. **Write it with its record.** Keep the six fields, and the look-alike case(s) of step 4 (what
   would show the lesson wrong; for a narrowed lesson, both the original and the new one), in the
   topic file or skill source that holds the rule. An always-loaded file (`MEMORY.md`, `CLAUDE.md`)
   gets only the rule and a pointer to the record. Then hand delivery to cue-anchored-memory
   (trigger cue, enforcement level, reason) and the source label to memory-authority-label, so a
   later session can retire it.
8. **Watch it after admission.** When an admitted lesson is followed and the task fails in a way the
   lesson caused, or the lesson fires on a case its condition should have excluded, record the
   violation beside it and report the first one to the operator. A lesson with a second recorded
   violation, or whose evidence no longer holds (tool, schema or rule changed), is retracted through
   memory-retraction-sweep, not left in place with a caveat.

### Robustness rule

Judge a lesson by the external evidence for its outcome and by a case where
it must not apply, not by how convincing it sounds to the agent that wrote it.

## Confidence / failure model

The papers' gates use executable verifiers, fixed-size probe sets and
tuned thresholds (FGSE's defaults are a 0.03 gain floor, a 5% falsification
ceiling and a 1% regression ceiling, tuned on a development split). A
session writing a gotcha into a Markdown file has none of these, so steps 3,
4 and 6 are **LLM judgments**. Step 1's six-field record and reject classes, the narrow-once rule, step 2's evidence list and rules, step 2a's
same-state re-run, step 4's replay of recorded cases, step 5's reviewer order (EDV's reviewers
are its executors) and step 8's violation log are this skill's design,
adapted from the papers' mechanisms and not tested by them. The numbers come from the papers' settings:
a simulation (arxiv 2611.20230), selected Retail cases (2606.24428),
specific benchmarks and backbones (2609.31874, 2611.14326, 2611.10382,
2611.23716), ALFWorld (2605.29463) and a human adjudication (2607.02579; its
authors call GovMem a diagnostic governance design point,
not a generally validated or efficient automatic memory writer); none was measured on this repository. HCL
measured harness-level forgetting in controlled retention sweeps. Step 3a's sampled picks and majority
rule are this skill's stand-in for Anchor's shift-magnitude and
source-role-alignment tests; altered text may miss the cause. EDV notes that unanimity does not guarantee
correctness, loses some correct lessons, and that reviewers sharing a model
can share errors. CounterMem notes that a passed test supports the
correction only in the setting tested and that records go stale. Fail-closed
defaults: missing external evidence (step 2), no falsifiable condition
(steps 4 and 6), and a reply that is not an explicit approval or no check at
all (step 5) never admit; nothing is saved "with a caveat".

## When to skip

- A plain fact with no outcome behind it (a path, a port, a name): that is
  cue-anchored-memory, with its reason.
- A preference or instruction the operator stated: record it with
  memory-authority-label; the operator is the evidence.
- A whole reusable procedure induced from many traces: trace-to-skill-inducer.

## Integration

A lesson bound for an embedding store also passes memory-hubness-gate. completion-claim-ledger treats a "done"
report as step 2 does.

## Project notes (gsd-skill-creator)

- Lessons usually land in `feedback_*.md` topic files under the auto-memory
  directory, with an index line in `MEMORY.md`, or in a skill's source under
  `project-claude/skills/` (never edit `.claude/` directly).
- Typical external evidence here: a `npx vitest run` result, `npx tsc
  --noEmit`, a hook's block message, a CI run, or the operator's verdict.
- A subagent's "verified by disk" claim is checked by reading the disk.
