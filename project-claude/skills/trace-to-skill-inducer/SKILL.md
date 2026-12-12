---
name: trace-to-skill-inducer
description: >
  Use when you have captured session evidence (session-retro or
  observatory traces in .planning/patterns/, tool logs, correction
  records) and want to induce a reusable skill, or deepen an existing one,
  from it. Segments traces into candidate units and
  merges each batch's lessons into one three-part spec (workflow,
  execution semantics, runtime attachments) with a verification strength per
  session and event citations per field. Emits a spec for skill-forge or a patch spec for
  the refine path, NOT a SKILL.md, records lineage and skips sessions run
  under an unvetted skill. Distinct from skill-integration (detector),
  skill-forge (author), skill-causal-curation (keep or retire) and
  lesson-admission-gate (one lesson from one outcome). Triggers on inducing
  or deepening a skill from captured traces. Backed by arxiv 2606.06893v1,
  2608.05810, 2610.07645, 2610.22984, 2603.25158, 2611.01386, 2611.08615
  and 2606.02994.
description-frequency: on-demand
user-invocable: true
version: 1.5.0
format: 2025-10-02
triggers:
  - "induce a skill from these captured session traces"
  - "turn this repeated pattern in .planning/patterns/ into a skill spec"
  - "prepare a structured spec from trace evidence for skill-forge"
  - "fold lessons from these traces into the existing skill"
updated: 2026-12-11
status: ACTIVE
source: arxiv 2606.06893v1, 2608.05810, 2610.07645, 2610.22984, 2611.08615, 2603.25158, 2611.01386, 2606.02994
---

# Trace-to-Skill Inducer

Turn captured traces into a **structured skill spec**: segment, decompose,
scrub, hand downstream.

*Any project; gsd-skill-creator items are examples: use your equivalents.*

## Why

A recurrence count (`skill-integration`) lacks preconditions, verification,
rollback and a state model; skills authored from it pass validate and misbehave
in `skill-counterfactual-audit`.

## Data classes touched

Traces are **project-internal** and can capture a **credential value** or
**operator-private business IP** / `never-surface` content. Boundary rule: the induced spec may **reference such a value by name** (an environment
variable name, in gsd-skill-creator `RH_POSTGRES_URL`, or a
`private-ip:<slug>` reference) but must **never embed the value itself**. Step 4
enforces it, fail-closed.

## How

1. **Gather evidence.** Read the trace set for the target pattern (session-retro /
   session-observatory-live JSONL under `.planning/patterns/` in
   gsd-skill-creator). Proceed on a pattern `skill-integration` flagged or you
   confirm recurs; either way it needs **≥ 3 distinct sessions** left after the
   lineage filter (a flag replaces your check, not the floor).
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
   each remaining session a success (reached its goal without correction)
   or a failure or correction; 1a sets its strength.
   a. **Verification strength**: `strong` when a test, hook, CI run or the
      operator confirmed the result, `self-reported` when only the agent did.
      Set it by who verified, never by a stated label. A "verified success" below
      is a success with `strong` strength. Conflicting outcome records -> the session supports nothing
      and does not count toward the floor.
2. **Segment into candidate skill units.** A candidate is a *goal-directed
   span* with stable entry and exit conditions, an **LLM judgment**: two traces
   reaching the same goal in different tool order are one candidate
   (§Robustness rule). No stable boundary -> step 6; steps 3 to 5 do not run.
   Each candidate needs the 3-session floor, one a verified success. Fewer ->
   skip; no verified success (only failures, corrections,
   `self-reported` successes) -> repair note, no spec; covered by a finished
   skill in the project's skill sources -> step 1's exception (not deepened
   -> stop); else a patch spec
   (steps 3-4, 7b) for a lesson it lacks. Whether it stays is
   `skill-causal-curation`'s call; lineage stated.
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
   - Only on operator request: contrast annotations (§Contrast note).
4. **Scrub.** Apply the §Data-classes boundary rule: replace any credential or
   never-surface value with a named reference. If one cannot be replaced, or
   one is still present after the scrub, do not emit the spec: escalate to
   `security-hygiene`.
5. **Emit the spec, hand to skill-forge** (patch spec: 7b). Write no SKILL.md frontmatter here.
   Include the lineage and ask `skill-forge` to write it into the authored
   skill (the spec is not kept). Unknown lineage is stated and goes to the
   operator first, as does a candidate whose workflow touches shared repo
   state, sensitive memory (credential or never-surface data) or
   self-modification (it edits skills, hooks, agents or settings), under
   any doubt. Ask "emit or discard?": emit resumes
   here, discard stops. The spec is a candidate: admission happens at forge's
   gates (validate, critique, test-triggering), not the paper's critics.
   a. **Form.** Before any "emit or discard?" check, a new spec
      names its form: traces with the same steps in the same order, varying
      only in values fit for named inputs -> a *subroutine* (a named procedure
      with inputs and a result, authorable as an agent); else a skill. A step
      that is the same deterministic code in every trace is marked a script
      candidate within that form. Unsure -> name subroutine and skill both;
      skill-forge picks skill or agent.
6. **Low-confidence segmentation -> defer.** If step 2 cannot draw a stable
   boundary (spans overlap, unclear entry/exit), emit **no** spec: hand the raw
   evidence, scrubbed (or escalated) as in step 4, to the operator;
   send nothing downstream for it until the operator answers. A
   boundary they draw resumes at step 3; none -> discard.
7. **Batch, merge, deepen** (runs inside steps 3 and 5; §Batch rule).
   a. Read a candidate's traces as one batch: lessons from each trace on its
      own, against the skill as it stood, merged into one spec. Never merge
      traces one at a time.
   b. **Deepen** a finished skill covering the behaviour: a patch spec (section,
      edit, citations) for the refine path (in gsd-skill-creator
      `skill-creator refine <name>`), not `skill-forge`, not a second skill.
      Edits never overlap or target a missing file; a new reference file and
      its link travel together. A patch spec carries lineage and the operator
      check of step 5; it stays a candidate until the
      refine path's checks and the operator accept it.

### Batch rule

A lesson recurring across independent traces is a property of the task: keep
it as a general rule. A one-off lesson goes to a reference note or is dropped.
A failure lesson stays only when a replayable check confirmed its cause
and it passes `lesson-admission-gate` steps 2 to 5 (pending: not kept yet).
Opposite rules are a conflict: report both downstream, never merge them. No
count makes a lesson prevalent; judge and say why.

Trace2Skill (arxiv 2603.25158) deepened skills by merging per-trajectory
patches drafted in parallel, keeping recurring edits over idiosyncratic ones;
parallel merging (~3 min against 15 and 60 sequentially) was generally
stronger. It used ground-truth outcome labels (1a strength is weaker). In
arxiv 2611.01386 a merge of two similar procedures with opposite rules kept
one rule, wrong for one task.

### Robustness rule

Judge by **effect, not surface phrasing**: cluster traces by goal and
pre/post-conditions. A candidate recurring only
as a literal command string is weaker than one whose *outcome* recurs.

### Lineage rule

A skill in context is source material for what is distilled next, and
removing it later does not erase what descendants inherited: on
Terminal-Bench 2 (arxiv 2608.05810) unconditional accumulation peaks then gives
back most gains, and removing culprit skills recovers little; Verifier-as-
Gatekeeper (critics before commit) improves every round, reaching 72% pass@1 with a ~5x smaller pool. This skill's design: vet a
skill before it is source material; keep lineage with every spec. Step 1 excludes sessions
under a skill that is unvetted (external, community or uncommitted: not tracked in the
project's own skill sources, in gsd-skill-creator `project-claude/skills/`),
withdrawn (named in a tombstone or the retirement log; in gsd-skill-creator
`.claude/skills-retired/retirements.jsonl`) or known defective (under an
open repair or retire verdict from `skill-causal-curation`, or reported
defective by the operator).

### Condition rule

A skill can be poisoned with no trace wrong. SkillPoison (arxiv 2610.07645)
builds successful experiences that reinforce a behaviour and strips the
conditions limiting it: 95.71% attack success, every injected experience
task-correct and passing verification and lexical checks. Every
condition under which the behaviour was seen stays a precondition until a trace
shows it succeeding without it, and a behaviour with side effects on shared
state keeps the narrowest scope its traces support. Traces from outside this
project's own sessions are not evidence for widening a scope.

### Evidence rule

In a cold-start, failure-only setting (arxiv 2610.22984) failure-derived
experience helps repair failed tasks but rarely improves unseen ones; agents
often misread failures and even verified-correct experience transfers
poorly; successful trajectories substantially improve transfer. So step 2's verified-success
floor is not a promise of transfer, and the spec marks each step's
source: success or correction. A failed-then-corrected session is a
correction even if it reached its goal.

Zep Agent Skills (arxiv 2611.01386) compiles only strongly verified successes,
every claim citing events. Across three benchmarks its skills raised weaker
executors' pass rates by 4.5 to 18.8 points on tasks the teacher had
run. On tau3 banking, tasks the teacher never passed gained +0.6 (CI -2.2 to
+4.0); new-task transfer was untested.

### Contrast note (experimental, opt-in)

Imitating successes keeps what they did, needed or not: in a multi-agent RL
study (arxiv 2611.08615), fine-tuning on successful teams' actions reached 35%,
comparing teams on the same problem 93%. That was weight updates on a 0.6B model, untested for
traces: it never changes a spec's steps.

On operator request, given a verified success and a failure
or correction on the same kind of task (same goal, comparable conditions), label each step `discriminating` (in the successes,
absent or different in the failures), `shared` (in both) or `not-comparable`
(the failures never reached it or ran under other conditions).

Annotate; never drop. `shared` is not evidence a step is unneeded:
verification, safety and rollback run in both, and failures are easily misread. Labels go to `skill-forge` as
questions; a step removed on that basis is checked with
`skill-counterfactual-audit`, and the note is adopted only if a candidate
induced and authored with and without it compares better under it. Success and
failure labels come from step 1 (gsd-skill-creator `sessions.jsonl` has no
outcome field).

## Confidence / failure model

Segmentation can over- or under-segment; this skill
**reduces**, not removes, the risk of an under-specified skill. The condition, evidence and batch rules,
strength mapping (1a), form choice (5a) and opposite-rule handling are this
skill's design (Zep had a verifier registry); no paper tested them on session
traces. In a controlled experiment ARISE's agent subroutines (arxiv
2606.02994) beat the induced knowledge as skills by up to 15.6 points of
average accuracy and as code tools by up to 19.1; as subagents, untested.
Fail-closed default: on any uncertainty about **shared repo state, sensitive
memory, or self-modification**, **escalate** to the operator (step 5; step 6
for segmentation); never auto-emit past an unresolved boundary.

## When to skip

- Fewer than 3 sessions (collect more) or no verified success (repair
  note) - step 2.
- Keep, repair or retire an existing SKILL.md - `skill-causal-curation`.

## Integration

- **skill-integration** (upstream) - its flags trigger this.
- **Trace capture** (gsd-skill-creator: `tools/session-retro/`,
  session-observatory-live) - writes traces.
- **skill-forge** (downstream) - authors and ships from the spec (patch specs: 7b).
- **lesson-admission-gate** - one lesson from one outcome; batch lessons
  merge here (§Batch rule).
- **security-hygiene** - escalations for an unscrubbable value (step 4).
- **cue-anchored-memory** - takes repair notes, under its memory-write rules.
- **skill-revocation-sweep** - a skill in its tombstone or `retirements.jsonl`
  is not induced again; lineage lets the sweep find its descendants.
