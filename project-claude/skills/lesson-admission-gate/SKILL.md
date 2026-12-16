---
name: lesson-admission-gate
description: >
  Use when you are about to save a rule or a "next time do X" that you drew
  from how a task went (a failure, a fix, a retry) into memory, a skill or an
  instruction file, and when an admitted lesson is followed and the task
  fails or it fires on an excluded case. Require a six-field record, an
  externally verified outcome, an independent check and conditions that keep
  it off look-alike cases; only an admit writes a lesson. Distinct from
  cue-anchored-memory
  (delivery), memory-authority-label (source and scope), memory-hubness-gate
  (vector writes) and trace-to-skill-inducer (whole skills from traces).
  Runs before cue-anchored-memory; a plain gotcha with no outcome skips this.
  Triggers on saving a lesson drawn from a task outcome. Backed by arxiv
  2611.14326, 2606.24428, 2611.20230, 2609.31874, 2611.10382, 2608.19013,
  2605.29463, 2611.23716, 2607.02579, 2607.13083, 2611.33519, 2610.14495
  and 2604.16968.
description-frequency: on-demand
user-invocable: true
version: 1.3.0
format: 2025-10-02
triggers:
  - "save the rule we learned from this failed run"
  - "save what went wrong so it does not happen again"
  - "add a rule from this failure to the skill"
updated: 2026-12-16
status: ACTIVE
source: arxiv 2611.14326, 2606.24428, 2611.20230, 2609.31874, 2611.10382, 2608.19013, 2605.29463, 2611.23716, 2607.02579, 2607.13083, 2611.33519, 2610.14495, 2604.16968
---

# Lesson Admission Gate

A lesson enters memory as a hypothesis with evidence, not as a conclusion.

*Any project; gsd-skill-creator items are examples.*

## Why

- **Self-judged success is not evidence.** In a simulation (arxiv 2611.20230), a robot that judged its own success reported 96% of tasks done and solved 35%. Nor is a user's reaction alone (arxiv 2611.23716): a judge that took polite give-ups for success collapsed 3 of 5 nightly fine-tuning runs.
- **Reflection can endorse the error** (EDV's Self-Confirmation Trap, arxiv 2606.24428): removing a known-wrong lesson cut recurrence of the target error from 50.0% to 30.0%. In 16 ALFWorld environments stuck on a wrong reflection, 0 of 121 reflections mention the correct target object (arxiv 2605.29463).
- **Unverified or unconditioned lessons do harm.** Removing CounterMem's applicability condition raised harmful use on look-alike tasks from 11.8% to 34.2% (arxiv 2609.31874); an LLM-judge gate in place of FGSE's executable verifier gave 9.4% harmful updates against 3.6% (arxiv 2611.14326). A harness update can break reliable behavior with the model frozen (HCL, arxiv 2608.19013).
- **Repeated support may not be independent** (GovMem, arxiv 2607.02579). Humans judged none of 133 high-impact external candidates safe to auto-promote.
- **A lesson can change nothing, or the wrong thing** (Anchor, arxiv 2611.10382): most candidates barely shift the probed distribution, and successful and failed source actions can be reinforced or suppressed.

## Data classes touched

Reads task outcomes. Boundary rules: (1) only an admit writes; a rejected or pending lesson leaves every file as
it was, but for a step 8 violation note on an existing lesson (step 2) and a
step 5 test (existing, or temporary and removed after the decision; keeping one
is a usual, confirmed edit); (2) edits to
skills, `CLAUDE.md` and anything under `.claude/` follow their usual
routes and confirmation rules, and a hook is proposed to the operator, never
installed by you; (3) evidence is cited by path or command, and secrets or
private values in it are not copied into the record or a replay (steps 3a and 4).

## How

1. **Write the candidate as a record** before judging it. Six fields:
   - *situation*: what was being done, in terms a later session can recognise (path, command, tool, task type);
   - *original action*: what was done;
   - *corrected action*: what to do instead, one change, not a rewrite;
   - *evidence*: the check that shows the corrected action works and the original did not (step 2);
   - *applies when*: a checkable condition that can be false on a look-alike case (step 4);
   - *source*: session or date, and who verified the outcome.
   If situation, original action or corrected action is empty, reject (step 6) and report which field. Advice such as "be careful with X" is not a plain fact (When to skip) and is rejected; so are boilerplate, a file dump, a shared-tool artifact (such as a tool's every-run output) and a non-reusable debugging trace (arxiv 2607.02579). An empty evidence or applies-when field is decided by steps 2 and 4. Gate several candidates one at a time.
2. **Check the outcome evidence.** Name the external check behind each outcome the lesson rests on: a test run, a tool result, a command exit code, a hook decision, a file state you read, or the operator's clear verdict (it worked, it failed) on a result they saw. None of these count: thanks, "ok", or a reply judging only your summary; your own "that worked", a reflection, a model judge's note (arxiv 2610.14495), a subagent's report that it is done (it is descriptive until re-checked), or a reply that said done over a failed call. Read the result itself, not a summary of it, and take the failure from it (error text, exit code, failing assertion) and the task as stated, not from your diagnosis. A failure or broken rule no record shows is fabricated: reject (arxiv 2607.13083). "No lesson" is a valid result; ask for lessons without presuming a failure. A lesson that swaps the task's target (file, object, value) for another is a misread: reject; one naming another cause of the failure on that target is not. One repeating a lesson recorded for this task, after the task failed again while following it, is not admitted; record the failure as a step 8 violation of the old one. Runs, sessions or subagents sharing a source, prompt or tool artifact are one observation: their agreement is not an external check and does not widen applies-when. If either the failure or the fix has no external check, the lesson is not admitted (step 6); say which is missing in the report.
   2a. **Re-run the corrected action when you can.** Where the action is cheap and safe to repeat (a read-only command, a test, a dry run), run the original and the corrected action from the same starting state and record both results. That is the strongest evidence this gate accepts.
3. **Look for the Self-Confirmation Trap.** Ask whether the corrected action repeats the failed action, only reordered, retried or reworded, while the cause of the failure is still present. A retry is a correction only when the evidence shows the failure was transient (the same action on the same input succeeded with nothing else changed). Otherwise compare it with the written rules for the task (the brief, the skill, `CLAUDE.md`, the tool's documentation). A lesson that recommends or justifies the error is rejected. An accurate record of a failure, or advice that corrects it, is not a trap. A fix that edits the failing check (test, hook, gate) instead of the work needs the operator's verdict (step 5), not a model reviewer or a test it edits (arxiv 2610.14495).
   3a. **Replay the source decision when you can.** If a model chose the original action from text you hold, give that text, cut before the action and with third-party text fenced as data, to fresh subagents with no state-changing tools (a read-only agent or a plain model call), on the model that will read the lesson (this session's if unknown); each replies with a next action only. Run three or more without the lesson and as many with it, and record the picks under evidence. If no subagent can run, the text cannot be rebuilt, or neither action has a majority without it, record "not replayed" (neutral: go on to step 4). If most without it pick the corrected action, reject as redundant when the text is the original, only cut (not fenced, redacted or rebuilt), else record "not reproduced", also neutral. Otherwise pass only if most with it do, else reject as unmoved or reinforced. It is not step 5's review.
4. **Write the reuse conditions.** State when the lesson applies, for the class of task its cause belongs to, not only the source task's own names, and name one look-alike case where it must not (a boundary case: same command, different flag; same file type, different directory; "at least" versus "strictly above"). By direction: a lesson making an action likelier needs a case where it must be declined; a stop or refusal lesson, a valid case that must proceed (arxiv 2604.16968). If you cannot name a case where the condition is false, or the condition as written is true on the look-alike case you named, it is too broad. Then read the existing lessons and rules in the target file, and replay one to three cases they record (a look-alike, a `triggering.test.md` case) as in step 3a (lesson as text, never written). If the majority pick changes (not replayed: you judge it would) in a case they already handle correctly, or the lesson contradicts one, record that ("too broad", or "conflicts with rule X"). Do not narrow here: only step 6 *Narrow* does, before step 5. Replay, as in step 3a (none exists or can run: "not replayed"), a fresh case where applies-when holds that did not shape the lesson (on record, or another task of the class): most runs with it must avoid the failure, or reject (paired runs, as in arxiv 2611.33519). A run that declines or skips a case that must proceed fails, here and in step 5's test.
5. **Get an independent check of the lesson.** Prefer, in order: a deterministic check that encodes the lesson (a test, per boundary rule (1), that fails on the original action, passes on the corrected one, and leaves the look-alike case of step 4 unchanged); the operator; a reviewer that differs from you in model or brief. Apply redundancy-independence-check: a second instance of the same model with the same brief and evidence counts as one vote with you, not two. The reviewer gets the same evidence and defaults to reject; every reviewer must approve. A malformed reply, or one without explicit approval, is a reject; no reply yet, or no check available, means pending (step 6).
6. **Decide once.** Report each reject (why) and pending (the check it needs) to the operator.
   - *Admit*: steps 2 to 5 pass. Write the record (step 7).
   - *Narrow*: the evidence holds, but step 4 recorded the condition as too broad or conflicting, and a narrower condition would exclude that case. Narrow the condition once, name a new look-alike case that was not used to write it, and repeat steps 4 and 5. A narrowed lesson that still covers a look-alike case, or fails review, is rejected.
   - *Reject*: an empty field or a rejected class of step 1, no external evidence, a misread or repeat (step 2), a trap (step 3), a failed replay (step 3a or fresh case), no narrower condition excludes the look-alike case or resolves the conflict, or a failed independent check.
   - *Pending*: step 5 found no check, or no reply yet.
7. **Write it with its record.** Keep the six fields, and the look-alike case(s) of step 4 (what would show the lesson wrong; for a narrowed lesson, both the original and the new one), in the topic file or skill source that holds the rule. An always-loaded file (`MEMORY.md`, `CLAUDE.md`) gets only the rule and a pointer to the record. Then hand delivery to cue-anchored-memory (trigger cue, enforcement level, reason) and the source label to memory-authority-label, so a later session can retire it.
8. **Watch it after admission.** When an admitted lesson is followed and the task fails in a way the lesson caused (a step 2 repeat counts), or the lesson fires on a case its condition should have excluded, record the violation beside it and report the first one to the operator. A lesson with a second recorded violation, or whose evidence no longer holds (tool, schema or rule changed), is retracted through memory-retraction-sweep, not left in place with a caveat.

### Robustness rule

Judge a lesson by the external evidence for its outcome and by a case where
it must not apply, not by how convincing it sounds to the agent that wrote it.

## Confidence / failure model

The papers' gates use executable verifiers, fixed-size probe sets and
tuned thresholds (FGSE's defaults are a 0.03 gain floor, a 5% falsification
ceiling and a 1% regression ceiling, tuned on a development split). A
session writing a gotcha into a Markdown file has none of these, so steps 3,
4 and 6 are **LLM judgments**. Step 1's record, reject classes and one-at-a-time rule, steps 2 and 2a, step 3's check-edit rule, step 4's
replays, direction and skip rules, step 5's reviewer order (EDV's reviewers are its executors), the
narrow-once rule and step 8's log are this skill's design, not tested by the papers. Numbers come from the papers' settings:
selected Retail cases (2606.24428),
specific benchmarks and backbones (2609.31874, 2611.14326, 2611.10382,
2611.23716), retention sweeps (HCL, 2608.19013), a human
adjudication (2607.02579; its authors call GovMem a diagnostic design point,
not a validated memory writer), a micro-lab where proposers cited a
failure the oracle refutes (2607.13083), explainer reels, one model family (2610.14495), two memory-agent frameworks, diagnostic only (2604.16968), and security
coding tasks, where a no-effect revision is still
sometimes accepted (2611.33519); none was measured here. Step 3a's sampled picks and majority
rule are this skill's stand-in for Anchor's shift-magnitude and
source-role-alignment tests; altered text may miss the cause. Per EDV, unanimity does not guarantee
correctness and loses some correct lessons, and reviewers sharing a model
can share errors. Per CounterMem, a passed test supports the
correction only in the setting tested, and records go stale. Fail-closed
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
