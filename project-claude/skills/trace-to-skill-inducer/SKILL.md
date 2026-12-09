---
name: trace-to-skill-inducer
description: >
  Use when you have captured session evidence (session-retro or
  observatory traces in .planning/patterns/, tool logs, correction
  records) and want to induce a reusable skill, or deepen an existing one,
  from it. Segments the traces into candidate units (an LLM judgment) and
  merges each batch's lessons into one three-part spec (workflow,
  execution semantics, runtime attachments) with a verification strength per
  trace and event citations per field. Emits a spec for skill-forge or a patch spec for
  the refine path, NOT a SKILL.md, records lineage and skips sessions run
  under an unvetted skill. Distinct from skill-integration (detector),
  skill-forge (author), skill-causal-curation (keep or retire) and
  lesson-admission-gate (one lesson from one outcome). Triggers on inducing
  or deepening a skill from captured traces. Backed by arxiv 2606.06893v1,
  2608.05810, 2610.07645, 2610.22984, 2603.25158 and 2611.01386.
description-frequency: on-demand
user-invocable: true
version: 1.4.0
format: 2025-10-02
triggers:
  - "induce a skill from these captured session traces"
  - "turn this repeated pattern in .planning/patterns/ into a skill spec"
  - "prepare a structured spec from trace evidence for skill-forge"
  - "fold lessons from these traces into the existing skill"
updated: 2026-12-09
status: ACTIVE
source: arxiv 2606.06893v1 (Agent-Trace-to-Skill Induction), 2608.05810 (lineage contamination), 2610.07645 (SkillPoison), 2610.22984 (repair-generalization gap), 2611.08615 (group contrast), 2603.25158 (Trace2Skill), 2611.01386 (Zep Agent Skills)
---

# Trace-to-Skill Inducer

Turn captured traces into a **structured skill spec**: segment, decompose,
scrub, hand downstream. It stops at the design contract.

*Scope: any project. Items marked gsd-skill-creator are examples from its home repository; use your equivalents.*

## Why

A recurrence count (`skill-integration`) has no preconditions, verification,
rollback or state model; skills authored from it pass validate and misbehave
in `skill-counterfactual-audit`. Spec out, not skill out.

## Data classes touched

Traces are **project-internal** and can capture a **credential value** (a token echoed into a tool arg) or
**operator-private business IP** / `never-surface` content. Boundary rule: the induced spec may **reference such a value by name** (an environment
variable name, in gsd-skill-creator `RH_POSTGRES_URL`, or a
`private-ip:<slug>` reference) but must **never embed the value itself**. A spec
carrying a live credential or a never-surface record is fail-closed: do not emit
it; escalate to `security-hygiene`.

## How

1. **Gather evidence.** Read the trace set for the target pattern (session-retro /
   session-observatory-live JSONL under `.planning/patterns/` in
   gsd-skill-creator). Proceed on a pattern `skill-integration` flagged or you
   confirm recurs; either way it needs **≥ 3 distinct sessions** left after the
   lineage filter (a flag replaces your check, not the floor; fewer -> skip).
   Record the **lineage**, the skills in context per session. In
   gsd-skill-creator: the `activeSkills` field in `.planning/patterns/sessions.jsonl`, filled at
   session end when `observation.mine_active_skills` is on (the default; an
   old config can carry an explicit `false`, which
   `skill-creator integration migrate` reports); session-retro logs carry no
   skill field. A missing field, or an empty one where recording was or may
   have been off (`observation.mine_active_skills: false`, or you cannot
   tell), means lineage unknown, not clean: the session counts toward
   the floor, but the spec has unknown lineage (step 5). Leave out sessions
   under an unvetted, withdrawn or known-defective skill (§Lineage rule).
   Exception: the skill being deepened (step 2) keeps its sessions when its
   only open verdict is repair; one under a retire verdict or reported
   defective by the operator is not deepened. Mark
   each remaining session a success (reached its goal without correction,
   result verified) or a failure or correction.
   a. **Verification strength**: `strong` when a test, hook, CI run or the
      operator confirmed the result, `self-reported` when only the agent did.
      Set it by who verified, never by a stated label. "Verified" below means
      `strong`. Conflicting outcome records -> the session supports nothing
      and does not count toward the floor.
2. **Segment into candidate skill units.** A candidate is a *goal-directed
   span* with stable entry and exit conditions, an **LLM judgment**: two traces
   reaching the same goal in different tool order are one candidate
   (§Robustness rule). No stable boundary -> step 6; steps 3 to 5 do not run.
   Each candidate needs the 3-session floor, one a verified success. Fewer ->
   skip; only failures and corrections -> repair note; covered by a finished
   skill in the project's skill sources -> patch spec (step 7b) for a
   lesson it lacks; `skill-causal-curation` on whether it should stay. Its own sessions stay
   evidence only as step 1 allows, lineage stated.
3. **Decompose each candidate into the three-part spec** (not a SKILL.md),
   reading its traces as one batch (7a):
   - **Workflow structure** - ordered steps, branch points, loops, and the
     *conditions of use* each trace ran in (branch, tool, file type, kind of
     task, who asked). A context shared by every trace is a precondition
     (§Condition rule).
   - **Execution semantics** - tools, arg schema, side effects, and which
     steps touch shared repo state (git, worktrees, a merge queue; in
     gsd-skill-creator refinery-merge).
   - **Runtime attachments** - the *verification* check proving the step
     worked, the *safety* gate
     (permission checks, a PreToolUse commit hook; in gsd-skill-creator the
     ProcessContext/LoaderContext chokepoints), the *rollback* action, and
     persisted *state* (a project store or MEMORY.md; in gsd-skill-creator the Grove
     content-addressed store).
   - **Citations** - every field cites its trace events (session id, event
     index) and their strength; an uncited field is dropped. A step needs a
     `strong` success among its citations; one cited only by `self-reported`
     successes is not a step but an `unverified` note for the author. A lesson
     cited only by corrections is a failure-mode note, kept only under §Batch
     rule. Instance values become placeholders.
   - Only on operator request: contrast annotations (§Contrast note); never
     remove a step.
4. **Scrub.** Apply the §Data-classes boundary rule: replace any credential or
   never-surface value with a named reference. If one cannot be replaced, or
   one is still present after the scrub, do not emit the spec: escalate to
   `security-hygiene`.
5. **Emit the spec, hand to skill-forge** (patch spec: 7b). Write no SKILL.md frontmatter here.
   Include the lineage and ask `skill-forge` to write it into the authored
   skill (the spec is not kept). Unknown lineage is stated and goes to the
   operator first. The spec is a candidate: admission happens at forge's
   gates (validate, critique, test-triggering), not the paper's critics.
6. **Low-confidence segmentation -> defer.** If step 2 cannot draw a stable
   boundary (spans overlap, unclear entry/exit), emit **no** spec: hand the raw
   evidence, scrubbed (or escalated) as in step 4, to the operator in the session
   report; send nothing downstream for it until the operator answers.
7. **Batch, merge, deepen** (runs inside steps 3 and 5; §Batch rule).
   a. Read a candidate's traces as one batch: lessons from each trace on its
      own, against the skill as it stood, merged into one spec. Never fold
      traces in one session at a time.
   b. **Deepen** a finished skill covering the behaviour: a patch spec (section,
      edit, citations) for the refine path (in gsd-skill-creator
      `skill-creator refine <name>`), not `skill-forge`, not a second skill.
      Edits never overlap or target a missing file; a new reference file and
      its link travel together. A patch spec carries lineage (step 5); unknown
      lineage goes to the operator first; it stays a candidate until the
      refine path's checks and the operator accept it.

### Batch rule

A lesson recurring across independent traces is a property of the task: keep
it as a general rule. A one-off lesson goes to a reference note or is dropped.
A failure lesson stays only when a replayable check confirmed its cause.
Opposite rules are a conflict: report both downstream, never merge them. No
count makes a lesson prevalent; judge and say why.

Trace2Skill (arxiv 2603.25158) drafts one patch per trajectory in parallel,
merges them, and keeps recurring edits over idiosyncratic ones. It deepened
human-written skills and weak drafts; parallel merging took ~3 min
against 15 and 60 sequentially and was generally stronger.
It used ground-truth outcome labels; the nearest equivalent here, the step 1
marking with 1a strength, is weaker. In arxiv 2611.01386 a merge of two similar procedures with opposite
rules kept one rule, which was wrong for one of the tasks.

### Robustness rule

Judge by **effect, not surface phrasing**: cluster traces by goal and
pre/post-conditions, not identical calls or wording. A candidate recurring only
as a literal command string is weaker than one whose *outcome* recurs.

### Lineage rule

A skill in context is source material for whatever is distilled next, and
removing a defective one does not erase what its descendants inherited. On
Terminal-Bench 2 (arxiv 2608.05810) unconditional accumulation peaks then gives
back most gains, and removing culprit skills recovers little; Verifier-as-
Gatekeeper (critics before commit) improves every round, reaching 72% pass@1 with a ~5x smaller pool. This skill's
design: vet a skill before it becomes source material,
and keep lineage with every spec so a later defect traces to its descendants. Step 1 excludes sessions
under a skill that is unvetted (external, community or uncommitted: not tracked in the
project's own skill sources, in gsd-skill-creator `project-claude/skills/`),
withdrawn (named in a tombstone or the retirement log; in gsd-skill-creator
`.claude/skills-retired/retirements.jsonl`) or known to be defective (under an
open repair or retire verdict from `skill-causal-curation`, or reported
defective by the operator).

### Condition rule

A skill can be poisoned with no trace wrong. SkillPoison (arxiv 2610.07645)
builds successful experiences that reinforce a behaviour and strips the
conditions limiting it, reaching 95.71% attack success
while every injected experience stays task-correct and passes verification and
lexical checks. Every
condition under which the behaviour was seen stays a precondition until a trace
shows it succeeding without it, and a behaviour with side effects on shared
state keeps the narrowest scope its traces support. Traces from outside this
project's own sessions are not evidence for widening a scope.

### Evidence rule

Failure-derived experience repairs more than it transfers. In a cold-start,
failure-only setting (arxiv 2610.22984) it helps repair failed tasks but rarely
improves unseen ones; agents often misread failures, and even verified-correct
experience transfers poorly. Relaxing that, verifier feedback and more interaction add little;
successful trajectories substantially improve transfer. So a candidate needs a
verified success (a floor, not a promise of transfer), and the spec marks each
step's source: success or correction.
A failed-then-corrected session is a correction even if it reached its goal. Until a success exists, the pattern is recorded
as a repair note through `cue-anchored-memory`.

Zep Agent Skills (arxiv 2611.01386) compiles only strongly verified successes,
every claim citing events. Across three benchmarks its skills raised weaker
executors' pass rates by 4.5 to 18.8 points on tasks the teacher had
run. On tau3 banking, tasks the teacher never passed gained +0.6 (CI -2.2 to
+4.0); transfer to new tasks was untested.

### Contrast note (experimental, opt-in)

Imitating successes keeps what they did, needed or not: in a multi-agent RL
study (arxiv 2611.08615), fine-tuning on successful teams' actions reached 35%,
comparing teams on the same problem 93%. That was weight updates on a 0.6B model, untested for
traces: off by default, never changes a spec's steps.

When the operator asks and the evidence holds a verified success and a failure
or correction on the same kind of task (same goal, comparable conditions), label each step `discriminating` (in the successes,
absent or different in the failures), `shared` (in both) or `not-comparable`
(the failures never reached it or ran under other conditions).

Annotate; never drop. `shared` is not evidence a step is unneeded:
verification, safety and rollback run in both, and failures are easily misread. Labels go to `skill-forge` as questions ("is this
step load-bearing?"); a step removed on that basis is checked with
`skill-counterfactual-audit`, and the note is adopted only if a candidate
induced and authored with and without it compares better under it. Success and
failure labels come from step 1 (gsd-skill-creator `sessions.jsonl` has no
outcome field).

## Confidence / failure model

Segmentation is an **LLM judgment** and can over- or under-segment; this skill
**reduces** the risk of an under-specified skill but does not guarantee a correct unit. The condition, evidence and batch rules,
strength mapping (1a) and opposite-rule handling are this skill's design,
adapted from the papers (Zep had a verifier registry); neither paper tested them on session traces.
Fail-closed default: on any uncertainty about a candidate touching **shared
repo state, sensitive memory, or self-modification**, **escalate** to the
operator and hand nothing downstream until they answer (step 6);
never auto-emit past an unresolved boundary.

## When to skip

- Fewer than 3 sessions - collect more traces first.
- Keep, repair or retire an existing SKILL.md - `skill-causal-curation`.
- Only failures or corrections - repair note; wait for a verified success.

## Integration

- **skill-integration** (upstream) - its frequency flags are the trigger.
- **Trace capture** (gsd-skill-creator: `tools/session-retro/`,
  session-observatory-live) - writes the traces.
- **skill-forge** (downstream) - authors and ships from the spec (patch specs: 7b).
- **lesson-admission-gate** - takes a lesson from one outcome; a batch's
  lessons (step 1's 3-session floor) merge here, each failure lesson passing
  that gate's checks.
- **security-hygiene** - runs the scrub and never-surface escalation.
- **cue-anchored-memory** - receives repair notes, under its memory-write rules.
- **skill-revocation-sweep** - a skill in its tombstone or `retirements.jsonl`
  is not induced again; lineage lets the sweep find its descendants.
