---
name: weakest-runner-skill-check
description: >
  Use when you write or change a skill, an agent definition or a subagent
  brief that a weaker model than the one writing it will execute. A skill
  validated on a strong model may give a weak runner little of the gain, or
  less than no skill, plausibly because the strong model silently supplies
  steps the skill leaves implicit. Name the weakest tier that will run it,
  write the implicit steps in, move the sequencing into numbered states with
  exit conditions, prefer a structural fix to a louder sentence, run it once
  on that tier, and repair at the first point where its trajectory leaves
  the strong one. Distinct from relay-sufficiency-gate (whether a brief
  carries the needed context) and skill-counterfactual-audit (a skill's
  effect with and without it). Backed by Skill Transfer (arxiv 2611.18624),
  HEXIS (arxiv 2609.30123) and a plan-compliance study (arxiv 2604.12147).
  Triggers on authoring for a cheaper tier and on a skill that works in the
  main session and fails in a subagent.
description-frequency: on-demand
user-invocable: true
version: 1.1.0
format: 2025-10-02
triggers:
  - "this skill works for me but the subagent skips steps"
  - "write the brief for a cheaper model"
  - "which model runs this agent definition"
updated: 2026-12-11
status: ACTIVE
source: arxiv 2611.18624 (strong-to-weak skill transfer), arxiv 2609.30123 (HEXIS, skill state machine compilation), arxiv 2604.12147 (plan compliance of programming agents)
---

# Weakest Runner Skill Check

A skill is tested on the model that runs it, not on the model that wrote it.
This check finds the steps the author never had to be told.

*Scope: this skill applies in any project. Items marked gsd-skill-creator are examples from the repository it was written in; elsewhere, use your project's equivalents.*

## Why

A skill's effect depends on the model that executes it: one authored and
validated on a frontier model gives a strong model a large gain, while a weak
model realizes little of it and sometimes does worse than with no skill at
all. Skill Transfer (arxiv 2611.18624) hypothesizes that the strong model
silently supplies procedural steps the skill leaves implicit, which the weak
model omits. Holding the skill's capability ceiling and the model's
parameters fixed, it abstracts strong and weak trajectories into typed
execution structures, localizes their divergence by graph edit distance, and
repairs the skill in an iterative diagnoser-patcher loop. Across three
benchmarks and two model families the adapted skill raises pass rate over
the unmodified skill significantly, and it also improves the strong agent.

HEXIS (arxiv 2609.30123) gives the matching repair: a skill executed as prose
leaves the agent to infer its next action, mixing task reasoning with control
decisions, so it may omit necessary steps. Compiled into an extended finite
state machine, the skill keeps its knowledge as local instructions within
states, records progress and intermediate results, and names explicit
transition conditions. Across four benchmarks and four executors success
improves over Skill + ReAct by 16.2 percentage points on average, and an
update is accepted only after static checks and a replay of the current and
all previously accepted traces.

The gap is often built in. Skills and briefs are written in a top-tier
session, and they are run by agents whose definitions pin a `model:`, or by
a dispatch that names a cheaper model for one call. (In gsd-skill-creator,
among the definitions under `project-claude/agents/`, `gsd-executor`,
`gsd-planner` and `gsd-verifier` run on `sonnet`; `lab-director` and
`flight-ops` on `opus`.) In an arXiv campaign observed in gsd-skill-creator
(September 2026), triage agents on a smaller tier cut abstracts to their
first 300-500 characters in their own scripts, and a transcript check
flagged all ten agents of a rerun that carried an explicit reading rule. The
change adopted afterwards was structural, the batch placed inside the
prompt; it was not re-measured on that tier.

## Data classes touched

Governs how skills, agent definitions and briefs are written and tested.
Boundary rule: a validation run on a cheaper tier gets the same data limits
as the real run: it is not handed `never-surface` content (anything the
operator has marked must never appear in output, such as memory records
labelled PRIVATE or "never surface"), and it runs on a task whose writes the
operator would accept anyway, or in a worktree.

## How

1. **Name the runners.** List every tier that will execute the text: the
   `model:` line of each agent definition that loads or receives it, the
   model named in a dispatch, the session default. An agent definition with
   no `model:` line runs on the session model. The weakest runner, the
   weakest tier among the runners of this text, is the validation target.
   When you cannot tell which agent definitions will load or receive the
   text, read the `model:` line of each of the project's agent definitions
   and take the weakest pin (in gsd-skill-creator the weakest pin under
   `project-claude/agents/` is `haiku`; `watchdog`, for one). Write the
   target down.
2. **Write in the implicit steps.** Read the text as that runner. For each
   step, ask what you would do without being told, and say it: read the whole
   file and not its head; check the exit code and not only the output;
   confirm that a write landed; what to do when a precondition is missing;
   what counts as done.

   2a. **Place each added step where its action happens.** Write a check
   into the state that does the work it checks (the exit-code check in the
   state that runs the command), not as a new phase at the front of the
   procedure. Add a new early phase (survey everything first, plan first)
   only where a divergence in step 5, or an omission you can point to in a
   transcript, calls for it. If a weak-tier transcript of the task exists
   (step 5 or 6), put the phase where that runner already does related work.
   Then run the task on the weakest tier with the phase and without it, and
   take the phase out again if the run with it fails the task, or misses or
   cuts short a step the run without it took. Make these runs in step 5,
   under its boundary rule. If step 5 cannot run that tier, leave the early
   phase out, unless the transcript omission that called for it cannot be
   fixed inside an existing state; then keep it and record it in step 7 as
   untested on that tier.
   Inserting additional task-relevant phases in the early stage can degrade
   performance, particularly when they do not align with the model's
   internal problem-solving strategy (arxiv 2604.12147).
3. **Separate control from knowledge.** Give the procedure as numbered
   states. Each state says what to do, what evidence shows it is done, and
   which state follows for each outcome, failure included. Keep explanation
   inside the state it belongs to. Do not leave the order to be inferred
   from prose.
4. **Prefer structure to emphasis.** When a runner skips an instruction,
   repeating it more firmly is the weakest fix. Change what the runner is
   given: put the data in the prompt instead of behind a read it may cut
   short; require an output field that can only be filled by doing the step;
   add a deterministic check on the result. Reword at most once, for
   clarity and not for emphasis; if the runner still skips the step, change
   the structure (fail-closed default (b)).

   4a. **Give the states again during a long run.** When the weak run
   follows the procedure at first and leaves it later, re-present the
   states at intervals instead of stating them more firmly at the start:
   in a run already dispatched in parts, put the numbered states in every
   part's prompt, such as each batch prompt of a fan-out. Whether to split a
   single run into parts is relay-sufficiency-gate's decision. In a run that
   stays whole, end each state by restating the next state and its exit
   condition (step 3 names the next state; this repeats its exit condition
   at the hand-over). If, with the states given again, the weak run still
   leaves the procedure later, treat the step it leaves as skipped: apply
   step 4 and the stop rule of step 5. Do not install a hook or setting to
   inject reminders; propose one to the operator if needed.
   This is placement, not emphasis, and the one-rewording limit above still
   holds. Periodic plan reminders can mitigate plan violations and improve
   task success (arxiv 2604.12147).
5. **Run it on the weakest tier**, on one real task, and keep the
   transcript. If you cannot run that tier, or no task meets the boundary
   rule above (writes the operator would accept, or a worktree), go to step
   7 and record the text as validated on the authoring tier only. Run the
   same task on the authoring tier too, or reuse a kept transcript of it,
   and keep that transcript. Compare the weak run's sequence of actions with
   the authoring-tier run, action by action, not answer by answer. The first
   place where the two diverge is where to repair: read which way it goes
   (step 5a), then repair there and run again, or stop where 5a says to.
   The weak run is accepted when it completes the task and no step the
   authoring-tier run took is missing or cut short in it; then go
   to step 6. If the same first divergence remains after a structural repair
   (step 4), stop, record the text as not validated on that tier (step 7)
   and report the divergence.

   5a. **Read which way the first divergence goes.** If the authoring-tier
   run took an action the text does not state, the text is implicit there:
   write the step in (step 2). If the authoring-tier run departed from a
   step the text does state and completed the task, while the weak run
   followed that step and failed the task or went wrong at it, the step
   itself may be wrong (a subpar plan hurts performance even more than no
   plan at all, arxiv 2604.12147): correct it before any structural fix
   (step 4), since enforcing a wrong step would make the runner follow it
   more closely. Run operational-anchor-preservation before removing or
   rewording any text. Never remove, loosen, make optional or move later a
   check, guard, boundary step, threshold or completeness rule (such as
   reading a whole input) on this ground: when the authoring-tier run
   departed from one, report that departure to the operator as a violation
   by that run, not as evidence against the step; then stop and record the
   text as not validated on that tier (step 7a) until the operator decides.
   If the weak run skipped or cut short a step the text states and the
   authoring-tier run took, the step stands and was not followed: apply
   step 4. Report any other first divergence in a run that did not meet
   step 5's exit, such as both runs leaving the text, to the operator, stop,
   and record the text as not validated on that tier (step 7a).
6. **Keep the accepted runs**, those that met step 5's exit, and name where
   their transcripts are in the record of step 7. When the text changes
   later, check the change against them by running their tasks again on the
   weakest tier and comparing with the kept transcripts: an update that
   fixes one case and breaks a previously accepted one is not accepted.
7. **Record what was validated.** State in the skill, or in the commit that
   changes it, which tier it was run on. If it was not run on the weakest
   tier, say that it was not.

   7a. When step 5 stopped with the text not validated on its tier, write
   in the record that the text may leave that runner worse off than no
   text, report this to the operator, and name skill-counterfactual-audit,
   run on that tier, as the measurement of the text's effect for that
   runner, with the keep, repair or retire decision left to the operator
   (skill-causal-curation for a skill).

### Robustness rule

Judge the text by what the weakest runner did with it, not by how complete it
reads to its author. To a strong reader the explicit steps look like padding;
they are the part the weak runner needed.

## Confidence / failure model

Reading two transcripts side by side is an **LLM judgment**, a manual
stand-in for the paper's typed execution structures and graph edit distance;
it can miss a divergence or blame the wrong step. The paper's gains are for
its benchmarks and for skills repaired by its loop, and the state-machine
figures are HEXIS's for skills compiled by its tool; a numbered procedure
written by hand is weaker than a compiled machine, because nothing enforces
the transitions. Steps 4 and 7 are this skill's design. Fail-closed defaults:
(a) a skill that has not been run on its weakest tier is reported as
validated on the authoring tier only; (b) when a runner still skips a step
after one rewording, change the structure and stop rewording; (c) a
validation run does not get wider permissions than the real one; (d) a
step the authoring-tier run departed from while completing the task, and
that the weak run failed on, is checked as possibly wrong (step 5a) before
step 4 enforces it; a check, guard, boundary step, threshold or
completeness rule is never removed or weakened on that ground, and an authoring-tier departure from one is
reported to the operator.

arxiv 2604.12147 measured plan compliance in 21,120 SWE-agent trajectories
across four LLMs on SWE-bench Verified and SWE-bench Pro under eight plan
variations. It studied task plans for programming agents, not skills or
subagent briefs, and its abstract compares no strong and weak tiers.
Reading a skill body as such a plan, and steps 2a, 4a, 5a and 7a, are this
skill's extension; the abstract does not say how its reminders were
delivered, so the delivery forms in step 4a are this skill's design.

## When to skip

- The text runs only in the session and on the tier that wrote it.
- A one-sentence brief for a lookup whose result you will check yourself.
- A change that only corrects a fact inside one state and alters no step.

## Integration

- **relay-sufficiency-gate** — sizes what the brief must carry; its step 6
  weighs model strength when deciding to split. This check tests the brief
  on the receiver.
- **skill-coverage-gate** — reports which instructions a captured trajectory
  exercised; the transcript from step 5 is such a trajectory.
- **skill-counterfactual-audit** — measures the skill's effect with and
  without it; run it on the weakest tier too, since the effect differs by
  tier.
- **operational-anchor-preservation** — the explicit steps written in here
  are anchors; a later shortening pass must not cut them as redundant.
- **tool-result-status-declaration** — a required status line is a
  structural fix of the kind step 4 asks for.
- **trajectory-escalation-router** — chooses the tier; this check makes the
  cheaper choice safe to take.
