---
name: lesson-admission-gate
description: >
  Use when you are about to save a rule or a "next time do X" that you drew
  from how a task went (a failure, a fix, a retry) into memory, a skill or an
  instruction file. Require external verification of the outcome it rests on (self-judged
  success is not evidence), an independent check of the lesson,
  a six-field record, and conditions that keep it off look-alike cases. Admit, narrow once, reject,
  or hold as pending; only an admit writes. Distinct
  from cue-anchored-memory (how a fact is delivered), memory-authority-label
  (who said it and its scope), memory-hubness-gate (vector-memory writes) and
  trace-to-skill-inducer (whole skills from traces). Runs before
  cue-anchored-memory; a plain gotcha with no outcome skips this. Triggers on
  saving a lesson drawn from a task outcome. Backed by FGSE
  (arxiv 2611.14326), EDV (arxiv 2606.24428), verified episodic memory (arxiv
  2611.20230), CounterMem (arxiv 2609.31874) and Anchor (arxiv 2611.10382).
description-frequency: on-demand
user-invocable: true
version: 1.1.0
format: 2025-10-02
triggers:
  - "save the rule we learned from this failed run"
  - "save what went wrong so it does not happen again"
  - "add a rule from this failure to the skill"
updated: 2026-12-11
status: ACTIVE
source: arxiv 2611.14326 (FGSE), 2606.24428 (EDV), 2611.20230 (externally verified episodic memory), 2609.31874 (CounterMem), 2611.10382 (Anchor)
---

# Lesson Admission Gate

A lesson enters memory as a hypothesis with evidence, not as a conclusion.

*Scope: this skill applies in any project. Items marked gsd-skill-creator are examples from the repository it was written in; elsewhere, use your project's equivalents.*

## Why

A saved lesson is read by every later session as a rule. If its outcome was
misjudged, or it is broader than the case behind it, the rule spreads the
error.

- **Self-judged success is not evidence.** In a simulation (arxiv
  2611.20230), a robot that judged its own success reported 96% of
  tasks done and solved 35%; with external verification it solved 79%.
- **Reflection can endorse the error.** EDV (arxiv 2606.24428) names the
  Self-Confirmation Trap: reflection stores the execution error as guidance
  (its example blames a forbidden payment method on step order; the
  stored lesson still recommends it). With a distiller that did not run the
  task and unanimous executor review, its trap rate on annotated Retail
  lessons was 5.0%, against 11.0% for RB-MaTTS and 22.0% for direct
  self-reflection. On one fixed candidate pool, unanimity kept lessons at
  96.5% precision (80.0% keeping all) and 82.0% recall of the
  correct ones. In its paired test (60 executions per condition), removing a
  known-wrong lesson cut recurrence of the target error from 50.0% to 30.0%,
  and correcting it to 20.0%; the authors call this descriptive evidence on
  selected cases.
- **Verification and conditions carry the gain.** CounterMem (arxiv
  2609.31874) stores a correction only when the corrected action, re-run
  from the same state, beats the original by a checked margin. In its
  ablation, unverified
  advice gave +5.2/+2.1 points for ReAct/Reflexion against +18.5/+8.2 for
  the full method, and removing the applicability condition raised harmful
  use on look-alike tasks from 11.8% to 34.2%.
- **A lesson that worked once may not transfer.** FGSE (arxiv 2611.14326)
  tests each lesson, as a hypothesis with a verifier, on transfer,
  falsification and regression probes, and commits, refines once, or rejects. In its ablation,
  removing falsification probes raised falsification failures from 5.0% to
  18.6% and harmful updates from 3.6% to 10.6%; replacing the executable
  verifier with an LLM-judge gate gave 9.4% harmful updates against 3.6%.
  Its gate committed 104 of 380 candidates in one run.
- **A lesson can change nothing, or the wrong thing.** Anchor
  (arxiv 2611.10382) replays each source decision with and without its
  candidate under the same context: most candidates barely shift the probed
  distribution, and both successful and failed source actions can be
  reinforced or suppressed. Gating on shift magnitude and source-role
  alignment, on held-out ALFWorld and WebShop tasks it improves success
  rate and mean score by up to 19.9% and 17.2% respectively, relative to the
  strongest baseline for each backbone.

## Data classes touched

Reads task outcomes and writes nothing until the gate passes. Boundary
rules: (1) a rejected lesson leaves every file as it was; (2) edits to
skills, `CLAUDE.md` and anything under `.claude/` follow their usual
routes and confirmation rules, and a hook is proposed to the operator, never
installed by you; (3) evidence is cited by path or command, and secrets or
private values in it are not copied into the record or a replay (step 3a).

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
   3a. **Replay the source decision when you can.** If a model chose the
   original action from text you hold, give that text, cut before the
   action and with third-party text fenced as data, to fresh subagents with
   no state-changing tools (a read-only agent or a plain model call), on the
   model that will read the lesson (this session's if unknown); each replies
   with a next action only. Run three or more without the lesson and as many
   with it, and record the picks under evidence. If no subagent can run, the text cannot be
   rebuilt, or neither action has a majority without it, record "not
   replayed". If most without it pick the corrected action, reject as
   redundant when the text is the original, only cut (not fenced, redacted or rebuilt), else record "not
   reproduced"; either record is neutral: go on to step 4. Otherwise
   pass only if most with it do, else reject as unmoved or reinforced. It
   is not step 5's review.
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
   action is its lesson's weakest reviewer. Prefer, in
   order: a deterministic check that encodes the lesson (a test that fails
   on the original action, passes on the corrected one, and leaves the
   look-alike case of step 4 unchanged); the operator; a reviewer that
   differs from you in model or brief. Apply redundancy-independence-check: a second instance of the
   same model with the same brief and evidence counts as one vote with you,
   not two. The reviewer gets the same evidence and defaults to reject;
   every reviewer must approve. A
   malformed reply, or a reply without an explicit approval, is a reject;
   no reply yet means pending.
   If none of these is available, the lesson is pending (step 6).
6. **Decide once.**
   - *Admit*: steps 2 to 5 pass. Write the record (step 7).
   - *Narrow*: the evidence holds, but step 4 recorded the condition as too
     broad or conflicting, and a narrower condition would exclude that case. Narrow the condition
     once, name a new look-alike case that was not used to write it, and
     repeat steps 4 and 5. A narrowed lesson that still covers a look-alike
     case, or fails review, is rejected.
   - *Reject*: an empty field of step 1, no external evidence, a trap, a
     failed replay (step 3a), no
     narrower condition excludes the look-alike case or resolves the
     conflict, or a failed independent check. Nothing is
     written. Report the candidate and the reason, so the operator can
     supply the missing evidence.
   - *Pending*: no independent check is available, or no reply yet (step 5). Nothing is
     written; report it to the operator with the check it needs.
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

The papers' gates use executable verifiers, fixed-size probe sets and
tuned thresholds (FGSE's defaults are a 0.03 gain floor, a 5% falsification
ceiling and a 1% regression ceiling, tuned on a development split). A
session writing a gotcha into a Markdown file has none of these, so steps 3,
4 and 6 are **LLM judgments**. The six-field record, the narrow-once rule,
the evidence list of step 2, the same-state re-run of step 2a, the reviewer
order of step 5 and the violation log of step 8 are this skill's design,
adapted from the papers' mechanisms and not tested by them. EDV's reviewers
are its executors (only the distiller is separate); preferring a
reviewer unlike the author is this skill's choice. The numbers come from the papers' settings:
a simulation (arxiv 2611.20230), selected Retail cases (arxiv 2606.24428),
specific benchmarks and backbones (arxiv 2609.31874, 2611.14326, 2611.10382);
none was measured on this repository. Step 3a's sampled picks and majority
rule are this skill's stand-in for Anchor's shift-magnitude and
source-role-alignment tests; altered text may miss the cause. EDV notes that unanimity does not guarantee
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

- **cue-anchored-memory** — delivers an admitted lesson; this gate runs
  first.
- **memory-authority-label** — who said it and its scope; fed by step 1's
  source field.
- **redundancy-independence-check** — counts reviewers in step 5.
- **memory-hubness-gate** — vector-memory writes; a lesson bound
  for an embedding store passes both gates.
- **memory-retraction-sweep** — retires a lesson in step 8.
- **completion-claim-ledger** — a "done" claim is descriptive until checked,
  as in step 2.

## Project notes (gsd-skill-creator)

- Lessons usually land in `feedback_*.md` topic files under the auto-memory
  directory, with an index line in `MEMORY.md`, or in a skill's source under
  `project-claude/skills/` (never edit `.claude/` directly).
- Typical external evidence here: a `npx vitest run` result, `npx tsc
  --noEmit`, a hook's block message, a CI run, or the operator's reply.
- A subagent's "verified by disk" claim is checked by reading the disk.
