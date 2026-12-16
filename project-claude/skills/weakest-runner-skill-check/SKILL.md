---
name: weakest-runner-skill-check
description: >
  Use when you write or change a skill, an agent definition or a subagent
  brief that a weaker model than the one writing it will execute. A skill
  validated on a strong model may give a weak runner little of the gain, or
  less than none, plausibly because the strong model supplies steps the
  skill leaves implicit. Name the weakest tier that will run it, write the
  implicit steps in as numbered states with exit conditions, prefer a
  structural fix to a louder sentence, run it once on that tier, and repair
  at the first divergence from the strong run by its failure label.
  Distinct from relay-sufficiency-gate (whether a brief carries the needed
  context) and skill-counterfactual-audit (a skill's effect with and
  without it). Backed by arxiv 2611.18624, 2609.30123, 2604.12147,
  2610.33024 and 2410.04444. Triggers on authoring for a cheaper tier and
  on a skill that works in the main session and fails in a subagent.
description-frequency: on-demand
user-invocable: true
version: 1.2.0
format: 2025-10-02
triggers:
  - "this skill works for me but the subagent skips steps"
  - "write the brief for a cheaper model"
  - "which model runs this agent definition"
updated: 2026-12-16
status: ACTIVE
source: arxiv 2611.18624, arxiv 2609.30123, arxiv 2604.12147, arxiv 2610.33024, arxiv 2410.04444
---

# Weakest Runner Skill Check

This check finds the steps a skill's author never had to be told.

*Scope: this skill applies in any project. Items marked gsd-skill-creator are examples from the repository it was written in; elsewhere, use your project's equivalents.*

## Why

A skill validated on a frontier model gives a strong model a large gain; a
weak model realizes little of it, sometimes less than with no skill.
Skill Transfer (arxiv 2611.18624) hypothesizes that the strong model silently
supplies procedural steps the skill leaves implicit. Repairing the skill
where strong and weak trajectories diverge raises pass rate over the
unmodified skill significantly across three benchmarks and two model
families, and also improves the strong agent.

HEXIS (arxiv 2609.30123) gives the matching repair: a skill executed as prose
leaves the agent to infer its next action, so it may omit necessary steps.
Compiled into a state machine with explicit transitions, a skill improves
success over Skill + ReAct by 16.2 percentage points on average across four
benchmarks and four executors; an update is accepted only after static checks
and a replay of the current and all previously accepted traces.

The gap is often built in: skills and briefs written in a top-tier session
are run by agents whose definitions pin a `model:`, or by a dispatch naming
a cheaper model. (In gsd-skill-creator, under `project-claude/agents/`,
`gsd-executor`, `gsd-planner` and `gsd-verifier` run on `sonnet`;
`lab-director` and `flight-ops` on `opus`.) In a gsd-skill-creator arXiv
campaign (September 2026), triage agents on a smaller tier cut abstracts to
their first 300-500 characters in their own scripts; a transcript check
flagged all ten agents of a rerun with an explicit reading rule. The
structural fix adopted, the batch inside the prompt, was not re-measured on
that tier.

## Data classes touched

Boundary rule: a validation run on a cheaper tier gets the same data limits
as the real run: it is not handed `never-surface` content (what the operator
marked never to appear in output, such as PRIVATE or "never surface" memory
records), and it runs on a task whose writes the operator would accept
anyway, or in a worktree.

## How

1. **Name the runners.** List every tier that will execute the text: the
   `model:` line of each agent definition that loads or receives it, the
   model named in a dispatch, the session default. An agent definition with
   no `model:` line runs on the session model. The weakest of them, the
   weakest runner, is the validation target.
   When you cannot tell which will load or receive it, read the `model:`
   line of every agent definition in the project and take the weakest pin
   (in gsd-skill-creator the weakest pin under `project-claude/agents/` is
   `haiku`; `watchdog`, for one). Write the target down.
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
   Added task-relevant early phases can degrade performance, particularly
   when they do not align with the model's internal problem-solving strategy
   (arxiv 2604.12147).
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
   condition. If, with the states given again, the weak run still leaves the
   procedure later, treat the step it leaves as skipped: apply step 4 and the
   stop rule of step 5. Do not install a hook or setting to inject reminders;
   propose one to the operator if needed.
   This is placement, not emphasis, and the one-rewording limit above still
   holds. Periodic plan reminders can mitigate plan violations and improve
   task success (arxiv 2604.12147).
5. **Run it on the weakest tier**, on one real task, and keep the
   transcript. If you cannot run that tier, or no task meets the boundary
   rule above, go to step 7 and record the text as validated on the
   authoring tier only. Check in the transcript that every model call, a
   subagent's included, ran on that tier (gains can come from calling a more
   powerful model, arxiv 2410.04444); if not, rerun with each dispatch's
   model set to that tier; if the real task needs the stronger call, treat
   the tier as not run (step 7). Run the same task on the authoring tier
   too, or reuse a kept transcript of it, and keep that transcript. Compare
   the weak run's sequence of actions with the authoring-tier run, action
   by action, not answer by answer. The first place where the two diverge is where to
   repair: read which way it goes (step 5a), then repair there and run again,
   or stop where 5a says to. The weak run is accepted when it completes the
   task and no step the authoring-tier run took is missing or cut short in
   it; then go to step 6. If the same first divergence remains after a
   structural repair (step 4), or if three repair runs have ended without
   acceptance, stop, record the text as not validated on that tier (step 7)
   and report the divergence.

   5a. **Read which way the first divergence goes.** If the authoring-tier
   run took an action the text does not state, the text is implicit there:
   write the step in (step 2). If the authoring-tier run departed from a
   step the text does state and completed the task, while the weak run
   followed that step and failed the task or went wrong at it, the step
   itself may be wrong (a subpar plan hurts performance even more than no
   plan at all, arxiv 2604.12147): correct it before any structural fix
   (step 4), since enforcing a wrong step entrenches it. Run
   operational-anchor-preservation before removing or rewording any text.
   Never remove, loosen, make optional or move later a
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

   5b. **Repair by the failure's label.** When 5a sends you to step 2 or 4,
   label that divergence from transcript or verifier evidence only, and
   repair by label (arxiv 2610.33024). Execution (a tool misused or
   failing): distinguish callable tools from documents; add environment
   checks and handling of likely errors. Instruction (a stated step not
   done): give each requirement an action, a target and a completion
   condition. Verification (result unchecked): end with an independent check
   that recomputes the result another way. Context (input missing or cut
   short; this skill's pairing): step 4's data in the prompt.
   Write the repair yourself from the transcript. Discard a repair that
   leaks the task's answer or fails to load (in gsd-skill-creator:
   `skill-creator validate <name> --skills-dir <dir>`); keep the
   previous text and repair again. Place edits by step 2a.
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
   run on that tier, as the measurement of its effect there, with the keep,
   repair or retire decision left to the operator (skill-causal-curation for
   a skill).

### Robustness rule

Judge the text by what the weakest runner did with it, not by how complete it
reads to its author. To a strong reader the explicit steps look like padding;
they are the part the weak runner needed.

## Confidence / failure model

Reading two transcripts side by side is an **LLM judgment**, a manual
stand-in for Skill Transfer's typed execution structures and graph edit
distance; it can miss a divergence or blame the wrong step. Its gains are for
its benchmarks and loop, and HEXIS's figures for skills its tool compiled; a
numbered procedure written by hand is weaker than a compiled machine, because
nothing enforces the transitions. Fail-closed defaults: (a) a skill that has
not been run on its weakest tier is reported as validated on the authoring
tier only; (b) when a runner still skips a step
after one rewording, change the structure and stop rewording; (c) a
validation run does not get wider permissions than the real one; (d) step
5a's check of a possibly wrong step runs before step 4 enforces it, and never
removes or weakens a check, guard, boundary step, threshold or completeness
rule; an authoring-tier departure from one is reported to the operator; (e)
step 5b's discard rule.

arxiv 2604.12147 measured plan compliance in 21,120 SWE-agent trajectories
(four LLMs, SWE-bench Verified and Pro, eight plan variations). It studied
task plans for programming agents, not skills or subagent briefs; its
abstract compares no strong and weak tiers and does not say how its reminders
were delivered.

arxiv 2610.33024 measured the tier gap on 103 pairs selected for it;
averaged over all 607 tasks it found no clear pattern across tiers, and its
protocol cannot repair the executor (step 5's stop). arxiv 2410.04444 saw
stronger-model gains in an agent that rewrites its own code, not a skill
validation run. This skill's own, untested by these papers: steps 2a, 4, 4a with its
delivery forms, 5a, 5b (its label-to-edit pairing, author-written repair,
load check, label meanings), step 5's tier check and three-run limit, 7,
7a, and a skill body read as a plan.

## When to skip

- Only the session and tier that wrote the text run it.
- A one-sentence brief for a lookup whose result you will check yourself.
- A fix to a fact inside one state that alters no step.

## Integration

- **relay-sufficiency-gate** — sizes the brief (its step 6 weighs model
  strength in a split); this tests it on the receiver.
- **skill-coverage-gate** — reads step 5's transcript for exercised
  instructions.
- **skill-counterfactual-audit** — run it on the weakest tier too (step
  7a); the effect differs by tier.
- **operational-anchor-preservation** — the steps written in here are
  anchors a shortening pass must keep.
- **tool-result-status-declaration** — a required status line is a step 4
  structural fix.
- **trajectory-escalation-router** — chooses the tier; this makes a cheap one safe.
