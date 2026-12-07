---
name: trajectory-escalation-router
description: >
  Use for a multi-turn agentic task where you must choose model tier and want
  to avoid paying frontier prices up front. Start on a cheap model, let it run
  a few exploratory turns, then read the PARTIAL TRAJECTORY and decide whether
  to keep going cheap or escalate to a stronger model. This is mid-execution,
  trajectory-conditioned routing — distinct from front-door query routing.
  Backed by SWE-Router (arxiv 2607.00053v1), whose result is that conditioning
  the routing decision on the partial trajectory never hurts it. Triggers on
  model-escalation decisions and cheap-first agent execution.
description-frequency: on-demand
user-invocable: true
version: 1.0.0
format: 2025-10-02
triggers:
  - "when should I escalate a cheap agent to a stronger model"
  - "cheap-first then escalate on the trajectory"
  - "mid-task model tier decision"
updated: 2026-07-14
status: ACTIVE
source: arxiv 2607.00053v1 (SWE-Router — Routing in Multi-turn Agentic SE Tasks)
---

# Trajectory Escalation Router

Route model tier *during* a multi-turn task, not before it. Begin on the cheap
model, observe a few turns, then decide from the actual trajectory whether to
continue cheaply or escalate.

## Why

Front-door routing (pick the tier from the prompt alone) is a guess: task
difficulty is often invisible until the agent has tried. The paper's result is
that a **value-based temporal router** — read the partial trajectory, then
decide — dominates prompt-only routing, and that conditioning on the partial
trajectory **never hurts** the decision (a Bayes-optimality argument: more
evidence cannot lower the optimal expected value).

## How

```json
{
  "start_tier": "cheap",
  "probe_turns": 3,
  "escalate_if": ["repeated failing edits", "no measurable progress", "looping"],
  "decision": "continue | escalate",
  "confidence": 0.0
}
```

1. **Start cheap.** Run the task on the lower tier for `probe_turns` turns
   (default 3).
2. **Read the trajectory.** Inspect the partial trajectory for signal:
   repeated failing edits, flat/no progress against the goal, or looping on the
   same action. These are the escalation triggers.
3. **Decide once, then act.** If the signal is present, escalate to the strong
   model for the remainder; otherwise continue cheap. Re-probe only if the task
   changes phase.

### Guarantee and its precondition

The "conditioning never harms" property (SWE-Router, arxiv 2607.00053v1) holds
*when the trajectory is a valid observation of task state*. It fails if the
probe turns are too few to reveal difficulty — so do not set `probe_turns` to 0.
This is the proof-pointer for the deductive claim; the precondition is the
runtime guard.

## Fallback

If `probe_turns` cannot be run (a one-shot task with no multi-turn budget), fall
back to front-door tier selection from task complexity. This skill only earns
its keep when there IS a trajectory to read.

## When to skip

- Single-shot tasks — there is no trajectory to condition on.
- The tier is already pinned by policy (e.g. a phase that mandates the frontier
  model for safety-critical edits).

## Distinctness

- **intent-router** decides a retrieval/reasoning strategy from the query at
  turn 0. This decides *model tier* from the *trajectory* at turn K. They compose:
  route the strategy up front, escalate the tier mid-run.

## Integration

- GSD executor model-profile — this is the policy that flips an executor
  sub-agent from the cheap to the frontier profile mid-phase.
- `execution-grounded-selection` — a natural escalation trigger is when cheap
  candidates fail behavioural selection, signalling the task needs a stronger model.
