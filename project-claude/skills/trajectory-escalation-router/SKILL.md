---
name: trajectory-escalation-router
description: >
  Use for a multi-turn agentic task where you must choose model tier and want
  to avoid paying frontier prices for the whole run. Choose a direction first —
  start cheap, read the PARTIAL TRAJECTORY after a few turns and escalate on
  concrete triggers, or start strong and hand down once when progress is
  established. This is mid-execution, trajectory-conditioned routing —
  distinct from front-door query routing. Backed by SWE-Router (arxiv
  2607.00053v1), whose result is that conditioning an optimal router on an
  informative partial trajectory never hurts it. A switch has a direction —
  full-trajectory escalation mid-run recovered less than half of the quality
  gap in one study (arxiv 2608.24358), while a capable-to-efficient handoff at
  a suitable stage largely preserves accuracy (AgentBaton, arxiv 2610.35959).
  Triggers on model-escalation and downshift decisions in multi-turn agent
  runs.
description-frequency: on-demand
user-invocable: true
version: 1.1.0
format: 2025-10-02
triggers:
  - "when should I escalate a cheap agent to a stronger model"
  - "cheap-first then escalate on the trajectory"
  - "when to hand a task down from a strong to a cheaper model"
updated: 2026-12-07
status: ACTIVE
source: arxiv 2607.00053v1 (SWE-Router — Routing in Multi-turn Agentic SE Tasks), arxiv 2608.24358 (Handoff Tax, direction and interface of mid-run model switches), arxiv 2610.35959 (AgentBaton, capable-to-efficient handoff)
---

# Trajectory Escalation Router

Route model tier *during* a multi-turn task, not before it. Choose a direction
(step 0), then decide from the actual trajectory: on the cheap-first path,
whether to continue cheaply or escalate; on the strong-first path, when to
hand down.

## Why

Front-door routing (pick the tier from the prompt alone) is a guess: task
difficulty is often invisible until the agent has tried. SWE-Router's result
is that a **value-based temporal router** — read the partial trajectory, then
decide — dominates prompt-only routing, and that conditioning on the partial
trajectory **never hurts** the decision (a Bayes-optimality argument: more
evidence cannot lower the optimal expected value).

A switch is not free, and its direction matters. The Handoff Tax study (arxiv
2608.24358) pairs low-cost and high-cost models from the Claude and GPT
families on coding-agent runs: full-trajectory escalation recovers less than
half of the quality gap between them at a substantial cost premium, while
downshift offers a favorable cost-quality point. AgentBaton (arxiv 2610.35959)
finds the same on long-horizon agentic tasks: efficient-to-capable handoffs
generally underperform capable-only execution with limited or even no cost
reduction, whereas capable-to-efficient handoffs at suitable stages of task
progress largely preserve or even improve accuracy while substantially reducing
cost. Its learned handoff detector, motivated by the finding that one
well-timed handoff suffices, reduces API costs by 65.9% on average across 11
model pairs and two benchmarks while largely preserving task accuracy. So the
strong-first downshift is a real alternative: in these studies the escalation
switch was the costlier one per unit of quality recovered, though neither
measured a cheap-first run that finishes without escalating.

## How

Record each decision as:

```json
{
  "start_tier": "cheap | strong",
  "probe_turns": 3,
  "escalate_if": ["same edit or test fails twice", "no new passing check or narrowed hypothesis in probe_turns turns", "same tool call with the same arguments twice"],
  "decision": "continue | escalate | downshift",
  "reason": "which trigger fired, or what shows progress is established"
}
```

0. **Choose the direction.** If the hard part of the task is likely to come
   early (locating the problem, planning, choosing an approach) and the rest
   is execution of a settled plan, start on the strong model and hand down
   once (step 4). Start cheap and escalate (steps 1-3) when the task is
   probably easy and you need the trajectory to find out, or when the strong
   tier must be rationed; where the configured model profile or budget
   rations the strong tier, that wins over the "hard part early" rule. When in
   doubt, start cheap. This choice is a front-door guess; the trajectory
   corrects it, by escalation on the cheap path or by step 4's handoff point
   on the strong path. The direction findings (Why) are why the strong-first
   path exists; they do not override the cheap default when in doubt.
1. **Start cheap.** Run the task on the lower tier for `probe_turns` turns
   (default 3, never fewer than 2).
2. **Read the trajectory.** The escalation triggers are: the same edit or
   test fails twice; no new passing check or narrowed hypothesis within
   `probe_turns` turns; the same tool call with the same arguments twice.
   Any one is enough. A window in which the agent has only read or explored
   and has not yet run any check is uninformative, not a no-progress
   trigger: extend it once by `probe_turns` turns, then apply the triggers
   as normal.
3. **Decide, then act.** If a trigger fired, escalate to the strong model for
   the remainder; otherwise continue cheap, and keep watching the triggers for
   the rest of the cheap run, escalating the first time one fires. When the
   work moves to a new stage (for example from diagnosis to implementation),
   start a new probe window. On escalation, hand the strong model a trimmed
   history (the goal, the current state, what failed) rather than the cheap
   model's full trajectory: in the Handoff Tax study, reducing the weaker
   model's trajectory information improved escalation quality.
4. **Downshift once, from strong to cheap.** When starting strong, hand down at
   a point where progress is established: the approach is chosen, the remaining
   steps follow a pattern the trajectory already shows, and at least one check
   on the chosen approach has run and none run so far fails. Keep the strong
   model's history for the receiver; in the same study, removing it reduced
   downshift quality. Hand down once; after the handoff, watch the triggers of
   step 2 as in step 3 and escalate back the first time one fires, giving the
   strong model its own pre-handoff history plus a trimmed summary of the cheap
   segment (what was done, what failed).

### Guarantee and its precondition

The "conditioning never harms" property (SWE-Router, arxiv 2607.00053v1) is
about an optimal value-based router and holds *when the trajectory is a valid
observation of task state*. The triggers of step 2 are a by-hand approximation
of that router, not the router itself. The property fails if the probe turns
are too few to reveal difficulty, which is why step 1 sets a minimum and step 2
extends an uninformative window once. The direction findings behind step 0
(escalation pays a handoff tax; a well-timed downshift largely preserves
accuracy) are measurements from the two studies' model pairs and benchmarks
(coding agents; long-horizon agentic tasks); the rule for choosing the starting
tier is this skill's own design, and neither study compared starting tiers
under unknown difficulty. The direction of the history rules in steps 3 and 4
(trim the weaker model's history, keep the stronger one's) comes from the
Handoff Tax study; what the trimmed history contains is this skill's choice.
The handoff points in the studies were found by AgentBaton's learned detector
or by varying timing in the Handoff Tax study; a by-hand judgment of "progress
is established" only approximates them.

## Fallback

If `probe_turns` cannot be run (a one-shot task with no multi-turn budget), fall
back to front-door tier selection from task complexity. This skill only earns
its keep when there IS a trajectory to read.

## When to skip

- Single-shot tasks — there is no trajectory to condition on.
- A task whose every step is as hard as the first (no settled plan ever
  emerges): stay on the tier that can do it.
- The tier is already pinned by policy (e.g. a phase that mandates the frontier
  model for safety-critical edits).

## Distinctness

- **intent-router** decides a retrieval/reasoning strategy from the query at
  turn 0. This decides *model tier* from the *trajectory* at turn K, escalating
  or handing down. They compose: route the strategy up front, escalate the tier
  mid-run.

## Integration

- GSD model profiles — GSD resolves an agent's model at spawn time, and its
  `dynamic_routing` escalates one tier up by re-spawning after a soft
  failure when `dynamic_routing.enabled` is set (it is off by default).
  This skill supplies the escalation triggers for that re-spawn.
  GSD has no downshift: a strong-to-cheap handoff (step 4) means spawning the
  cheaper agent yourself, and the configured profile still applies.
- `execution-grounded-selection` — a natural escalation trigger is when cheap
  candidates fail behavioural selection, signalling the task needs a stronger model.
