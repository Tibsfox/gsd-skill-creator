---
name: trace-to-skill-inducer
description: >
  Use when you have captured session evidence — session-retro / session-
  observatory-live traces in .planning/patterns/, tool logs, correction
  records — and want to induce a reusable skill from it. Segments the traces
  into candidate skill units (an LLM judgment, not a deterministic parse) and
  decomposes each candidate into a three-part structured spec: workflow
  structure, execution semantics, and runtime attachments (verification,
  safety, rollback, state). It emits a spec object, NOT a finished SKILL.md,
  and hands that spec to skill-forge. It records each candidate's lineage (the
  skills in context for those traces) and skips sessions run under an unvetted
  skill. Distinct from skill-integration (upstream frequency detector) and
  skill-forge (downstream author). Backed by arxiv 2606.06893v1, 2608.05810,
  2610.07645 and 2610.22984. Triggers on inducing a skill from captured traces,
  turning a repeated pattern into a skill spec, and preparing evidence for
  skill-forge.
description-frequency: on-demand
user-invocable: true
version: 1.3.0
format: 2025-10-02
triggers:
  - "induce a skill from these captured session traces"
  - "turn this repeated pattern in .planning/patterns/ into a skill spec"
  - "prepare a structured spec from trace evidence for skill-forge"
updated: 2026-12-07
status: ACTIVE
source: arxiv 2606.06893v1 (Agent-Trace-to-Skill Induction), 2608.05810 (lineage contamination, Verifier-as-Gatekeeper), 2610.07645 (SkillPoison), 2610.22984 (repair-generalization gap), 2611.08615 (success imitation versus group contrast, experimental)
---

# Trace-to-Skill Inducer

Turn captured interaction traces into a **structured skill spec** for the
skill-forge loop: segment the traces into candidate units, decompose each into
workflow structure + execution semantics + runtime attachments, scrub sensitive
data, and hand the spec downstream. This is the induction step of the skill
lifecycle; it stops at the design contract.

*Scope: this skill applies in any project. Items marked gsd-skill-creator are examples from the repository it was written in; elsewhere, use your project's equivalents.*

## Why

`skill-integration` detects that a tool sequence recurs, but a recurrence count
has no preconditions, verification, rollback or state model, so authoring
straight from it yields skills that pass validate and misbehave in
`skill-counterfactual-audit`. Emitting a finished SKILL.md would also collide
with `skill-forge` over the same file. Induction *feeds* authoring: spec out,
not skill out.

## Data classes touched

Captured session traces (in gsd-skill-creator: `.planning/patterns/`) are
**project-internal**. A trace can incidentally capture a **credential value** (a
token echoed into a tool arg) or **operator-private business IP** /
`never-surface` content (anything the operator marked never to appear in
output, such as memory records labelled PRIVATE). Boundary
rule: the induced spec may **reference such a value by name** (an environment
variable name such as `RH_POSTGRES_URL` in gsd-skill-creator, or a
`private-ip:<slug>` reference) but must **never embed the value itself**. A spec
carrying a live credential or a never-surface record is fail-closed: do not emit
it; escalate to `security-hygiene`. A repair note written under the
§Evidence rule goes through `cue-anchored-memory` and follows its rules for
memory writes.

## How

1. **Gather evidence.** Read the trace set for the target pattern (in
   gsd-skill-creator: `.planning/patterns/`, session-retro /
   session-observatory-live JSONL). Proceed only on a pattern
   `skill-integration` flagged or one you confirm recurs yourself; either way
   it needs **≥ 3 distinct sessions** left after the lineage filter below (a
   flag replaces your recurrence check, not the floor). Fewer than 3 → skip
   (§When to skip). Record the **lineage**: the skills in context in each
   session, as its record lists them. In gsd-skill-creator that is the
   `activeSkills` field of each record in `.planning/patterns/sessions.jsonl`,
   filled at session end when `observation.mine_active_skills` is on (the
   default, but a config written while the key was opt-in can carry an explicit
   `false`, which `skill-creator integration migrate` reports); session-retro
   logs carry no skill field. A missing field, or an empty one from a session
   where recording was off or may have been off (the config has
   `observation.mine_active_skills: false`, or you cannot tell), means the
   lineage is unknown, not clean. Such sessions stay in and count toward the
   floor, but a spec resting on any of them has unknown lineage (step 5).
   Leave out any session whose lineage includes a skill that is unvetted
   (external, community or uncommitted: not tracked in the project's own skill
   sources, in gsd-skill-creator `project-claude/skills/`), withdrawn (named in
   a tombstone or the retirement log; in gsd-skill-creator
   `.claude/skills-retired/retirements.jsonl`) or known to be defective (under
   an open repair or retire verdict from `skill-causal-curation`, or reported
   defective by the operator); the 3-session floor applies to the sessions that
   remain (§Lineage rule). Mark each remaining session as a success (ran to its
   goal without correction, result verified) or as a failure or correction.
2. **Segment into candidate skill units.** A candidate is a *goal-directed
   span* with stable entry and exit conditions. This is an **LLM judgment**:
   tool-sequence equality is not the boundary, and two traces reaching the same
   goal in different tool order are one candidate (§Robustness rule). If no
   stable boundary can be drawn, take the defer path of step 6; steps 3 to 5 do
   not run. Each candidate needs at least 3 distinct sessions from step 1, at
   least one of them a verified success (§Evidence rule). With fewer than 3 it
   is skipped; backed only by failures and corrections it becomes a repair
   note; already covered by a finished skill in the project's skill sources it
   goes to `skill-causal-curation` (§When to skip).
3. **Decompose each candidate into the three-part spec** (this is the induction
   payload, not a SKILL.md):
   - **Workflow structure** — ordered steps, branch points, loop/iteration.
     Include the *conditions of use*: the context each supporting trace ran in
     (branch, tool, file type, kind of task, who asked). A context shared by
     every supporting trace is a precondition of the spec (§Condition rule).
   - **Execution semantics** — tools invoked, arg schema, side effects, and
     which steps touch shared repo state (git, worktrees, a merge queue such as
     gsd-skill-creator's refinery-merge queue).
   - **Runtime attachments** — the *verification* check that proves the step
     worked, the *safety* gate (runtime permission checks, a
     PreToolUse commit hook; in gsd-skill-creator: the
     ProcessContext/LoaderContext chokepoints), the *rollback* action, and any
     *state* the skill must persist (a project store or MEMORY.md; in
     gsd-skill-creator: the Grove content-addressed store).
   - Only on operator request: annotate steps by contrast with failed sessions
     on the same kind of task (§Contrast note); never remove a step.
4. **Scrub.** Apply the §Data-classes boundary rule — replace any credential or
   never-surface value with a named reference before the spec leaves this skill.
   Scrub first; if a value cannot be replaced by a named reference, or one is
   still present after the scrub, do not emit the spec: escalate to
   `security-hygiene` (§Data classes).
5. **Emit the spec, hand to skill-forge.** Route the spec object to
   `skill-forge`; write no SKILL.md frontmatter here. Include the lineage from
   step 1 and ask `skill-forge` to write it into the authored skill (the spec
   object is not kept). A spec of unknown lineage says so and goes to the
   operator before it is forged. The spec is a candidate, not an admitted
   skill: admission happens at forge's structural and quality gates (validate,
   critique, test-triggering), not the paper's critics.
6. **Low-confidence segmentation → defer.** If step 2 cannot draw a stable
   boundary (spans overlap, or entry/exit conditions are unclear), emit **no**
   spec: hand the raw evidence, scrubbed as in step 4 (escalated as there if it
   cannot be), to the operator in the session report instead of guessing a
   unit, and send nothing to `skill-forge` for that candidate until the
   operator answers.

### Robustness rule

Judge candidates by **effect, not surface phrasing**: cluster traces by the goal
and pre/post-conditions they satisfy, not by identical tool calls or wording. A
candidate that recurs only as a literal command string is weaker than one whose
*outcome* recurs.

### Lineage rule

A skill in the decision context is reference material for whatever is
distilled next, so a defective skill becomes source material for later skills,
and removing it does not erase what its descendants inherited. On
Terminal-Bench 2, unconditional accumulation peaks and then gives back most of
its gains, and removing the culprit skills afterwards recovers little;
Verifier-as-Gatekeeper, which gates admission before commit with three
critics and marginal-gain subset selection, improves every round, reaching 72% pass@1 with a pool roughly 5x smaller (arxiv
2608.05810). The lineage record is this skill's design, not the paper's method: a skill is
vetted before it can become source material for another, and the lineage stays
with every spec so that a defect found later in a source skill can be traced to
what was distilled from it.

### Condition rule

A skill can be poisoned without any single trace being wrong. SkillPoison (arxiv
2610.07645) builds successful experiences that reinforce a target behaviour and
strips the conditions that limit when it applies, reaching 95.71% attack success
across three benchmarks while every injected experience stays task-correct and
passes verification and lexical inspection, so inspecting traces for bad content
cannot catch it. What can be
checked is the step from evidence to scope: every condition under which the
behaviour was seen stays in the spec as a precondition until a trace shows the
behaviour succeeding without it, and a behaviour with side effects on shared
state keeps the narrowest scope its traces support. Traces that did not come from
this project's own sessions are not evidence for widening a scope.

### Evidence rule

Failure-derived experience repairs more than it transfers. In a cold-start,
failure-only setting (arxiv 2610.22984: three self-evolving paradigms, four
interactive environments), it helps repair previously failed tasks but rarely
improves unseen ones; agents often misread failures, and even verified-correct
experience transfers poorly. When that setting is relaxed, verifier feedback
and more interaction add little, whereas successful trajectories substantially
improve transfer. A candidate therefore needs at least one verified
success among its sessions, which is a floor and not a promise of transfer, and
the spec says which of its steps come from a success and which from a correction.
A session that failed and was corrected is a correction, even when it then
reached its goal; the floor needs a session in which the procedure ran to a
verified goal without correction. Until a success exists, the pattern is recorded
as a repair note through `cue-anchored-memory`.

### Contrast note (experimental, opt-in)

Imitating successful runs keeps whatever they did, needed or not. In a
multi-agent RL study (arxiv 2611.08615), fine-tuning on successful teams'
actions, redundant messages included, reached 35% where comparing each team
with others on the same problem reached 93%. That is weight updates on a 0.6B
model, untested for traces, so this step is off by default and never
changes the steps of a spec.

When the operator asks, and the evidence holds at least one verified
success and one failure or correction on the same kind of task (same goal,
comparable conditions), label each step `discriminating` (in the successes,
absent or different in the failures), `shared` (in both) or `not-comparable`
(the failures never reached it, or ran under different conditions).

Annotate; never drop. `shared` is not evidence that a step is unneeded:
verification, safety and rollback steps run in successes and failures alike,
and failures are easily misread (§Evidence rule). The labels go to
`skill-forge` as questions for the author ("is this step load-bearing?"); a
step removed on that basis is checked with `skill-counterfactual-audit`, and
the note itself is adopted only if a candidate induced with and without it,
authored both ways, compares better under that audit. In gsd-skill-creator
`.planning/patterns/sessions.jsonl` has no outcome field, so the success and
failure labels come from the marking in step 1.

## Confidence / failure model

Segmentation is an **LLM judgment**, not a deterministic check, and can over-
or under-segment; this skill **reduces** the chance of an under-specified skill
and does not guarantee a correct unit. The condition and evidence rules are this
skill's design; neither SkillPoison nor the failure-only study tested them.
Fail-closed default: on any uncertainty about a candidate that touches **shared
repo state, sensitive memory, or self-modification**, **escalate** to the
operator in the session report, and hand nothing to `skill-forge` for that
candidate until they answer. In gsd-skill-creator the refinery-merge queue never
auto-resolves conflicts; induction inherits that posture — never auto-emit past
an unresolved boundary.

## When to skip

- The pattern recurs in fewer than 3 sessions — collect more traces first.
- `skill-integration` has not surfaced it and you cannot confirm frequency — it
  may be a one-off, not a skill.
- A finished SKILL.md already exists for this behaviour — route to
  `skill-causal-curation` (keep/repair/retire) instead of re-inducing.
- Every supporting session is a failure or a correction — record a repair note
  and wait for a verified success (§Evidence rule).

## Integration

- **skill-integration** (upstream) — its frequency flags are the trigger.
- **Trace capture** (in gsd-skill-creator: `tools/session-retro/` and the
  session-observatory-live skill) — writes the traces, under `.planning/patterns/`.
- **skill-forge** (downstream) — authors, validates, critiques and ships from the
  spec; this skill never writes the SKILL.md.
- **security-hygiene** — the scrub + never-surface escalation runs under it.
- **cue-anchored-memory** — receives the repair note for a failures-only
  pattern (§Evidence rule).
- **skill-revocation-sweep** — a skill named in its tombstone or the retirement
  log (gsd-skill-creator's `retirements.jsonl`) is not induced again; the
  lineage record is how the sweep finds descendants of a withdrawn skill.
