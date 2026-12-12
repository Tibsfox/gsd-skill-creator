---
name: trajectory-escalation-router
description: >
  Use when you must choose a model tier for a multi-turn agentic task and want
  to avoid paying frontier prices for the whole run. Choose a direction first —
  start cheap, read the PARTIAL TRAJECTORY after a few turns and escalate on
  concrete triggers, or start strong and hand down once when progress is
  established. Before escalating, check for a low-value branch that a
  stronger model may inherit. Distinct from intent-router (front-door query
  routing). Backed by SWE-Router (arxiv 2607.00053v1), whose result is
  that conditioning an optimal router on an informative partial trajectory
  never hurts it, and by arxiv 2602.17622 (a planning-failure cause largely
  invariant to the model). A switch has a direction —
  full-trajectory escalation mid-run recovered less than half of the quality
  gap in one study (arxiv 2608.24358), while a capable-to-efficient handoff at
  a suitable stage largely preserves accuracy (AgentBaton, arxiv 2610.35959).
  Triggers on model-escalation and downshift decisions in multi-turn agent
  runs.
description-frequency: on-demand
user-invocable: true
version: 1.2.0
format: 2025-10-02
triggers:
  - "when should I escalate a cheap agent to a stronger model"
  - "cheap-first then escalate on the trajectory"
  - "when to hand a task down from a strong to a cheaper model"
  - "is a stronger model the fix for a stuck agent run"
updated: 2026-12-11
status: ACTIVE
source: arxiv 2607.00053v1 (SWE-Router — Routing in Multi-turn Agentic SE Tasks), arxiv 2608.24358 (Handoff Tax, direction and interface of mid-run model switches), arxiv 2610.35959 (AgentBaton, capable-to-efficient handoff), arxiv 2602.17622 (Excalibur, task difficulty assessment in penetration-testing agents)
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
strong-first downshift is a real alternative.

## How

Record each decision as:

```json
{
  "start_tier": "cheap | strong",
  "probe_turns": 3,
  "escalate_if": ["same edit or test fails twice", "no new passing check or narrowed hypothesis in probe_turns turns", "same tool call with the same arguments twice"],
  "tractability": {"horizon": "short | long | unknown", "evidence_confidence": "high | low", "context_load": "light | heavy (close to full)", "past_success": "worked | failed | none"},
  "failure_type": "none | capability gap | planning or state | cheap-tier error",
  "decision": "continue | escalate | downshift | stop",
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
   2a. **Read tractability as well as repeats.** At each decision point,
   also write four short estimates from the trajectory: horizon (how many
   steps the current approach still needs), evidence confidence (how well
   what the run has observed supports that approach), context load (how
   much of the context window the run has used; heavy means close to full,
   for example the harness has warned about context or compacted it) and
   past success (how this approach went in attempts before the current probe
   window, or in a MEMORY.md note; the attempt that fired the trigger does
   not count, nor does one that failed only from a capability gap since
   fixed).
   These follow the four dimensions named in arxiv 2602.17622 (horizon
   estimation, evidence confidence, context load and historical success);
   the short names and descriptions here are this skill's own. A long or
   unknown horizon on low evidence confidence, or an approach that failed
   before the current window, marks the current branch as low-value. A heavy
   context load belongs to the run, not the branch. The estimates do not
   replace the triggers; they tell step 3a what a fired trigger means.
3. **Decide, then act.** If a trigger fired, escalate to the strong model for
   the remainder (after step 3a, which can route the failure elsewhere);
   otherwise continue cheap, and keep watching the triggers for the rest of
   the cheap run; each later trigger also goes through step 3a before you
   escalate. When the work moves to a new stage (for example from diagnosis
   to implementation), start a new probe window. On escalation, hand the strong model a trimmed
   history (the goal, the current state, what failed) rather than the cheap
   model's full trajectory: in the Handoff Tax study, reducing the weaker
   model's trajectory information improved escalation quality.
   3a. **Before escalating, name the failure.** A trigger shows that the run
   is stuck, not why. Classify it with the step 2a estimates, taking the
   first class below that fits, write the class in `failure_type`, and act
   on it:
   - **Capability gap.** A tool the task needs is not available, or the brief
     or prompt leaves out what the agent needs. If what is missing is
     information you hold, or a tool the session is already permitted to use
     that the brief left out, fix the brief and start a new probe window on
     the same tier; if the same gap returns after the fix, you cannot supply
     it. If you cannot supply it, or it needs a tool or package installed, a
     permission granted or a setting or agent definition changed, record
     `decision` "stop", report the missing tool or information to
     the operator, and wait. A stronger model does not supply a missing
     tool, so do not escalate for this alone.
   - **Planning or state failure.** The run keeps working a branch that step
     2a marks low-value, or its context is close to full. In arxiv
     2602.17622, a study of penetration-testing agents, failures of this kind
     persisted regardless of tooling, with a root cause largely invariant to
     the model, so a stronger model may inherit it. On a low-value branch,
     leave the branch first: record `decision` "continue" with the abandoned branch and why in `reason`,
     choose another approach to the same goal, keep every check and step the
     task requires, and start a new probe window. With the context close to
     full, continue on the same tier from a trimmed history (as in step 3),
     for example in a fresh subagent, and start a new probe window. When both
     hold, do both. On the cheap tier, escalate the next time a trigger fires
     without repeating the planning or state check, unless that trigger is a
     capability gap (handle it as that bullet says), and name any abandoned
     branch in the trimmed history so that the strong model does not resume
     it.
   - **Cheap-tier error.** No low-value marker holds and the context is not
     close to full, yet the cheap model still gets the steps wrong. Escalate
     as step 3 says.
   The class is a judgment. When you cannot tell on the cheap tier, escalate
   as step 3 says. The check also runs on the strong model (before step 4's
   handoff, and after an escalation or a handoff back), where the cheap-tier
   class does not apply: treat a trigger on the branch the run was on before
   the escalation or handoff back, or one whose class is unclear, as a
   planning or state failure, not as a reason to keep spending on that
   branch. The next trigger on the strong model after that ends the run:
   there is no higher tier, so record `decision` "stop" and report the
   decision records to the operator.
4. **Downshift once, from strong to cheap.** When starting strong, hand down at
   a point where progress is established: the approach is chosen, the remaining
   steps follow a pattern the trajectory already shows, and at least one check
   on the chosen approach has run and none run so far fails. Keep the strong
   model's history for the receiver; in the same study, removing it reduced
   downshift quality. Hand down once; after the handoff, watch the triggers of
   step 2 as in step 3, step 3a included, and escalate back the first time
   step 3a calls for escalation, giving the strong model its own pre-handoff
   history plus a trimmed summary of the cheap segment (what was done, what
   failed).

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

Steps 2a and 3a draw on a study of penetration-testing agents (arxiv
2602.17622). It analyzed 28 LLM-based systems and evaluated five
representative implementations on three benchmarks. It separates capability
gaps (missing tools, inadequate prompts), which engineering readily
addresses, from failures that persist regardless of tooling, and traces the second kind to a root cause largely
invariant to the underlying model: agents lack real-time task difficulty
estimation, so they over-commit to low-value branches and exhaust context.
Its agent estimates tractability on four dimensions to guide
exploration-exploitation decisions in a tree search, and with its tool layer
reaches up to 91% task completion on CTF benchmarks with frontier models (39
to 49% relative improvement over baselines). That figure is for the whole
agent, tooling included, not for the four estimates alone. The abstract
reports no routing between model tiers and no test of escalation. What each
estimate means here, what counts as low-value, the third class (cheap-tier
error), the mapping of the paper's two failure types onto the other two,
the order and the action for each, the default to escalate when the class is unclear,
and the
stop at the strong tier are this skill's own procedure.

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
  This skill supplies the escalation triggers for that re-spawn; run step
  3a first, since a planning or state failure may carry over into the
  re-spawned agent.
  GSD has no downshift: a strong-to-cheap handoff (step 4) means spawning the
  cheaper agent yourself, and the configured profile still applies.
- `execution-grounded-selection` — a natural escalation trigger is when cheap
  candidates fail behavioural selection, signalling the task needs a stronger
  model.
