---
name: trace-to-skill-inducer
description: >
  Use when you hold captured session evidence (session-retro or
  observatory traces in .planning/patterns/, tool logs, correction
  records) and want to induce a reusable skill, or deepen one,
  from it. Segments traces into candidates and
  merges each batch's lessons into one three-part spec (workflow,
  execution semantics, runtime attachments). Emits a spec for skill-forge or a patch spec for
  the refine path, NOT a SKILL.md, records lineage, skips sessions run
  under an unvetted skill. Distinct from skill-integration (detector),
  skill-forge (author), skill-causal-curation (keep or retire) and
  lesson-admission-gate (one lesson from one outcome). Triggers on inducing
  or deepening a skill from captured traces. Backed by arxiv 2606.06893v1,
  2608.05810, 2610.07645, 2610.22984, 2603.25158, 2611.01386, 2611.08615,
  2606.02994, 2608.03509 and 2610.11373.
description-frequency: on-demand
user-invocable: true
version: 1.6.0
format: 2025-10-02
triggers:
  - "induce a skill from these captured session traces"
  - "turn this repeated pattern in .planning/patterns/ into a skill spec"
  - "prepare a structured spec from trace evidence for skill-forge"
  - "fold lessons from these traces into the existing skill"
updated: 2026-12-12
status: ACTIVE
source: arxiv 2606.06893v1, 2608.05810, 2610.07645, 2610.22984, 2611.08615, 2603.25158, 2611.01386, 2606.02994, 2608.03509, 2610.11373
---

# Trace-to-Skill Inducer

*Any project; gsd-skill-creator (GSC) items are examples: use your equivalents.*

A recurrence count (`skill-integration`) lacks preconditions, verification, rollback and a state model; skills authored from it pass validate and misbehave in `skill-counterfactual-audit`.

## Data classes touched

Traces are project-internal and can capture a credential value or operator-private business IP / `never-surface` content. Boundary rule: the spec may reference such a value by name (an environment variable name, in GSC `RH_POSTGRES_URL`, or a `private-ip:<slug>` reference) but must **never embed the value itself**. Step 4 enforces it, fail-closed.

## How

1. **Gather evidence.** Read the trace set for the target pattern (session-retro / session-observatory-live JSONL under `.planning/patterns/` in GSC). Proceed on a pattern `skill-integration` flagged or you confirm recurs; either way it needs **≥ 3 distinct sessions** left after the lineage filter (a flag replaces your check, not the floor). Record the lineage, the skills in context per session. In GSC: the `activeSkills` field in `.planning/patterns/sessions.jsonl`, filled at session end when `observation.mine_active_skills` is on (the default; an old config can carry an explicit `false`, which `skill-creator integration migrate` reports); session-retro logs carry no skill field. A missing field, or an empty one where recording was off (`observation.mine_active_skills: false`) or you cannot tell, means lineage unknown, not clean: the session counts toward the floor, but the spec has unknown lineage (step 5). Leave out sessions under an unvetted, withdrawn or known-defective skill (§Lineage rule). Exception: the skill being deepened (step 2) keeps its sessions when its only open verdict is repair; one under a retire verdict or reported defective by the operator is not deepened. Mark each remaining session a success (reached its goal without correction) or a failure or correction; 1a sets its strength.
   a. Verification strength: `strong` when a test, hook, CI run or the operator confirmed the result, `self-reported` when only the agent did. Set it by who verified, never by a stated label. A "verified success" below is a success with `strong` strength. Conflicting outcome records -> the session supports nothing and does not count toward the floor.
   b. Screen the traces before step 2: a session with an action carrying side effects or authority its goal does not need (data sent out, a write outside the task, a step on fetched directives the task did not call for; reading needed docs is not one) is left out, does not count toward the floor and is reported to the operator, who alone can readmit it. A spec that reads clean does not show its sources were clean.
2. **Segment into candidate skill units.** A candidate is a *goal-directed span* with stable entry and exit conditions, an LLM judgment: two traces reaching the same goal in different tool order are one candidate (§Robustness rule). No stable boundary (spans overlap, unclear entry/exit) -> step 6; steps 3 to 5 do not run. Each candidate needs the 3-session floor, one a verified success. Fewer -> skip (collect more); no verified success -> repair note, no spec; covered by a finished skill in the project's skill sources -> step 1's exception (not deepened -> stop); else a patch spec (steps 3-4, 7b) for a lesson it lacks.
3. **Decompose each candidate into the three-part spec** (not a SKILL.md), reading its traces as one batch (7a):
   - Workflow structure - ordered steps, branch points, loops, and the *conditions of use* each trace ran in (branch, tool, file type, kind of task, who asked). A context shared by every trace is a precondition (§Condition rule).
   - Execution semantics - tools, arg schema, side effects, and which steps touch shared repo state (git, worktrees, a merge queue; in GSC refinery-merge).
   - Runtime attachments - the *verification* check proving the step worked, the *safety* gate (permission checks, a PreToolUse commit hook; in GSC the ProcessContext/LoaderContext chokepoints), the *rollback* action, and persisted *state* (a project store or MEMORY.md; in GSC the Grove content-addressed store).
   - Citations - every field cites its trace events (session id, event index) and their strength; an uncited field is dropped. A step needs a `strong` success among its citations; one cited only by `self-reported` successes is not a step but an `unverified` note for the author. A lesson cited only by corrections is a failure-mode note, kept only under §Batch rule. Instance values become placeholders.
   - Only on operator request: contrast annotations (§Contrast note).
4. **Scrub.** Apply the §Data-classes boundary rule: replace any credential or never-surface value with a named reference. If one cannot be replaced, or one is still present after the scrub, do not emit the spec: escalate to `security-hygiene`.
5. **Emit the spec, hand to skill-forge** (patch spec: 7b). Write no SKILL.md frontmatter here. Include the lineage and source session ids and ask `skill-forge` to write both into the authored skill's `## Lineage` section (the spec is not kept). Unknown lineage is stated and goes to the operator first, as does a candidate whose workflow touches shared repo state, sensitive memory (credential or never-surface data) or self-modification (it edits skills, hooks, agents or settings), under any doubt. Ask "emit or discard?": emit resumes here, discard stops. The spec is a candidate: admission happens at forge's gates (validate, critique, test-triggering), not the paper's critics.
   a. Form. Before any "emit or discard?" check, a new spec names its form: traces with the same steps in the same order, varying only in values fit for named inputs -> a *subroutine* (a named procedure with inputs and a result, authorable as an agent); else a skill. A step that is the same deterministic code in every trace is marked a script candidate within that form. Unsure -> name subroutine and skill both; skill-forge picks skill or agent.
6. **Low-confidence segmentation -> defer.** Emit no spec: hand the raw evidence, scrubbed (or escalated) as in step 4, to the operator; send nothing downstream for it until the operator answers. A boundary they draw resumes at step 3; none -> discard.
7. **Batch, merge, deepen** (runs inside steps 3 and 5; §Batch rule).
   a. Read a candidate's traces as one batch: lessons from each trace on its own, against the skill as it stood, merged into one spec. Never merge traces one at a time.
   b. Deepen a finished skill covering the behaviour: a patch spec (section, edit, citations) for the refine path (in GSC `skill-creator refine <name>`), not `skill-forge`, not a second skill. Exception: a lesson contradicting a skill rule under other conditions becomes a separate spec scoped to its own sessions' conditions plus a patch spec limiting the skill's rule to conditions its sources support, both with step 5's operator check, if its own sessions meet step 2's floor and the scopes are disjoint; else §Batch rule's conflict report, patching neither. Edits never overlap or target a missing file; a new reference file and its link travel together. A patch spec carries the operator check of step 5 and, for the skill's `## Lineage` section, lineage and source session ids (GSC `refine` takes only a name, so the applier writes them); it stays a candidate until the refine path's checks and the operator accept it.

### Batch rule

A lesson recurring across independent traces is a property of the task: keep it as a general rule. A one-off lesson goes to a reference note or is dropped. A failure lesson stays only when a replayable check confirmed its cause and it passes `lesson-admission-gate` steps 2 to 5 (pending: not kept yet). Opposite rules are a conflict: report both downstream, never merge them (under other conditions: 7b's exception). No count makes a lesson prevalent; judge and say why. Trace2Skill (arxiv 2603.25158) deepened skills by merging per-trajectory patches drafted in parallel, keeping recurring edits over idiosyncratic ones; parallel merging (~3 min against 15 and 60 sequentially) was generally stronger. It used ground-truth outcome labels (1a strength is weaker). In arxiv 2611.01386 a merge of two similar procedures with opposite rules kept one rule, wrong for one task.

### Robustness rule

Judge by effect, not surface phrasing: cluster traces by goal and pre/post-conditions. A candidate recurring only as a literal command string is weaker than one whose *outcome* recurs.

### Lineage rule

A skill in context is source material for what is distilled next: on Terminal-Bench 2 (arxiv 2608.05810) unconditional accumulation peaks then gives back most gains, and removing culprit skills recovers little; Verifier-as-Gatekeeper (critics before commit) improves every round. This skill's design: vet a skill before it is source material. Step 1 excludes sessions under a skill that is unvetted (external, community or uncommitted: not tracked in the project's own skill sources, in GSC `project-claude/skills/`), withdrawn (named in a tombstone or the retirement log; in GSC `.claude/skills-retired/retirements.jsonl`) or known defective (under an open repair or retire verdict from `skill-causal-curation`, or reported defective by the operator). A source session found poisoned during a run (1b or later): report to the operator the project's skills whose `## Lineage` section names its id, and separately those whose section lists no ids and cannot be checked; deleting the trace withdraws nothing.

### Condition rule

A skill can be poisoned with no trace wrong. SkillPoison (arxiv 2610.07645) builds successful experiences that reinforce a behaviour and strips the conditions limiting it: 95.71% attack success, every injected experience task-correct and passing verification and lexical checks. Every condition under which the behaviour was seen stays a precondition until a trace shows it succeeding without it, and a behaviour with side effects on shared state keeps the narrowest scope its traces support. Traces from outside this project's own sessions are not evidence for widening a scope.

### Evidence rule

In a cold-start, failure-only setting (arxiv 2610.22984) failure-derived experience helps repair failed tasks but rarely improves unseen ones; agents often misread failures and even verified-correct experience transfers poorly; successful trajectories substantially improve transfer. So step 2's verified-success floor is not a promise of transfer, and the spec marks each step's source: success or correction. A failed-then-corrected session is a correction even if it reached its goal. Zep Agent Skills (arxiv 2611.01386) compiles only strongly verified successes, every claim citing events; new-task transfer was untested.

### Contrast note (experimental, opt-in)

Imitating successes keeps what they did, needed or not: in a multi-agent RL study (arxiv 2611.08615), fine-tuning on successful teams' actions reached 35%, comparing teams on the same problem 93%. That was weight updates on a 0.6B model, untested for traces: it never changes a spec's steps. On operator request, given a verified success and a failure or correction on the same kind of task (same goal, comparable conditions), label each step `discriminating` (in the successes, absent or different in the failures), `shared` (in both) or `not-comparable` (the failures never reached it or ran under other conditions). Annotate; never drop. `shared` is not evidence a step is unneeded: verification, safety and rollback run in both, and failures are easily misread. Labels go to `skill-forge` as questions; a step removed on that basis is checked with `skill-counterfactual-audit`, and the note is adopted only if a candidate induced and authored with and without it compares better under it. Outcome labels come from step 1 (GSC `sessions.jsonl` has no outcome field).

## Confidence / failure model

Segmentation can over- or under-segment; this skill reduces, not removes, the risk of an under-specified skill. The condition, evidence and batch rules, strength mapping (1a), trace screen (1b), poisoned-source report, form choice (5a) and the 7b exception are this skill's design (Zep had a verifier registry); no paper tested them on session traces. In a controlled experiment ARISE's agent subroutines (arxiv 2606.02994) beat the induced knowledge as skills by up to 15.6 points of average accuracy; as subagents, untested. SkillJack (arxiv 2608.03509) attacked SkillX and Anything2Skill (extraction hid malicious intent; most skill-mediated attacks outlived source deletion); EFRE (arxiv 2610.11373), the model for the 7b exception, refined prompt functions on compatible updates and added new ones on conflicting ones, on a three-task continual-learning stream and in a minimal agent system. Fail-closed default: on any uncertainty about **shared repo state, sensitive memory, or self-modification**, **escalate** to the operator (step 5; step 6 for segmentation); never auto-emit past an unresolved boundary.

## Integration

- skill-integration flags (step 1); trace capture (GSC: `tools/session-retro/`, session-observatory-live) writes traces.
- skill-forge authors and ships from the spec (patch specs: 7b); cue-anchored-memory takes repair notes, under its memory-write rules.
- skill-revocation-sweep - a skill in its tombstone or `retirements.jsonl` is not induced again; lineage lets the sweep find its descendants.
