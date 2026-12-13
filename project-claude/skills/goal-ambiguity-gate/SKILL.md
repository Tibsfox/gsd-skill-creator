---
name: goal-ambiguity-gate
description: >
  Use when a request is underspecified, the moment you are about to act on an
  ASSUMED goal. Enumerate the candidate goals the request could mean, project
  the action or artifact each one implies, and check whether they diverge; if
  two or more plausible goals lead to materially different actions or artifacts,
  ask exactly ONE targeted clarifying question; otherwise proceed on the
  most-likely goal and state the assumption in one line. On a code request,
  scout the code read-only first. Agreement among samples or subagents is not
  evidence that the request was specified. Distinct from gsd-spec-phase
  (phase-bound, emits SPEC.md), intent-router (fetch strategy) and
  failure-anchored-retry-guidance (retrying a failed fix). Backed by agent
  goal-state inference (arxiv 2606.16813v1), arxiv 2607.01953 and CodeScout
  (arxiv 2603.05744). Triggers on acting under an assumed goal when the request
  admits more than one materially different reading, and on a run on an assumed
  goal that stops converging.
description-frequency: on-demand
user-invocable: true
version: 1.2.0
format: 2025-10-02
triggers:
  - "request is underspecified and I am about to act on an assumed goal"
  - "two plausible goals imply different actions or artifacts"
  - "should I ask a clarifying question before acting"
  - "several samples or subagents agree on one reading of a vague request"
  - "a code request leaves the target or the expected behaviour unstated"
  - "exploring without narrowing or repeating a fix after proceeding on an assumed goal"
updated: 2026-12-12
status: ACTIVE
source: arxiv 2606.16813v1 (Agent Goal-State Inference); arxiv 2607.01953 (underspecification semantic collapse); arxiv 2603.05744 (CodeScout, contextual problem statement enhancement)
---

# Goal Ambiguity Gate

A lightweight, always-on gate that runs in the half-second before you act on an
underspecified request. It forces you to name the goals the request *could*
mean, see whether they would produce different work, and — only when they
would — spend exactly one question to collapse the ambiguity. It treats that
question as an evidence-producing action, not friction, and it caps you at one.

## Why

On a self-modifying, parallel-agent system the cost of guessing the wrong goal
is not a re-do — it is a bad artifact that has already entered shared state. A
misread "clean up the skills" can retire a live skill; a misread "sync main"
can push a dev-line assumption to `main`; a misread "record this" can write the
wrong thing into `MEMORY.md` or the Grove store where a later agent trusts it.
The paper's finding is that a small structured goal-inference pass before acting
recovers most of the loss from acting on the modal-but-wrong interpretation.
This gate is that pass, sized so it never becomes an interrogation.

## Data classes touched

The gate writes no file or shared state — it is control-flow over your own
next action. Its output is the step 4 question, the assumption line and the
step 5a working statement, in your reply or in a subagent brief. Its only
reads and commands are step 1a's read-only scout (search, file reads,
`git log`, a reproduction that changes no state). But the *gated action's*
data class sets the threshold. When the candidate goals
diverge on an action that touches shared repo state (git push/merge, the
refinery-merge queue, retiring or editing a `.claude/skills/` file), sensitive
memory (Grove `never-surface` records — private origins, Fox Companies IP,
credentials, Center Camp trust rules), or self-modification, the default on
uncertainty is **escalate / ask — never silently proceed**. Data-neutral,
cheap, in-context divergences may proceed on the modal goal.

## How

1. **Enumerate.** Name the plausible goals G1…Gn the request could mean. A goal
   is *plausible* if a competent teammate could infer it from the words given —
   not a strawman. Cap at 4; if you can name only one, skip to step 5 (on a
   code request that step 1a covers, only after the scout).
   1a. **Scout the code (code requests).** When the request asks for a code
   change and leaves the target or the expected behaviour unstated, explore
   read-only before step 2, and before step 1's shortcut too: search for what
   the request names (`rg`), read the code each candidate would touch, check
   `git log` for recent work on it, and reproduce the problem only with a
   command that changes no state. Drop a candidate only when the code shows that
   its target does not exist or already behaves as that reading asks; when in
   doubt, keep it. Never drop, on code evidence alone, a candidate whose action
   is irreversible, shared-state or `never-surface` (step 6 must still see it).
   Add a reading the code reveals, and carry the paths you found into step 2. If
   you then ask, name the readings in the code's terms (paths, current
   behaviour). Stop when every candidate is either dropped or tied to the paths
   it would change. If that takes more than a handful of reads, stop anyway and
   treat the candidates still open as open: a scout that grows into the task is
   the over-exploration it exists to prevent. The code settles where things are
   and what they do now, not what the user wants. A split on intent still goes
   to step 4, and step 6 is unchanged. Skip it when the request names the file
   and the change.
2. **Project.** For each Gi, state the concrete action/artifact it implies:
   which files change, what gets committed, what reaches output, reversibility.
3. **Test divergence.** Goals diverge *materially* if their projections differ
   in any of: files/paths touched, artifact produced, reversibility, data class,
   or blast radius — a difference you could not cheaply undo after the fact.
   Wording-only differences that land on the same action do **not** count.
4. **Ask ONE.** If ≥2 goals diverge materially, ask the single question with the
   highest discriminating power — the one whose answer eliminates the most
   candidates or resolves the highest-cost split — and offer the candidate
   readings inline. One question. Do not stack a second "and also…".
5. **Proceed.** If exactly one plausible goal survives, or all candidates
   converge on the same action, or the only divergence is cheap-and-reversible
   and data-neutral, act on the modal goal and state the assumption in one line
   so it is correctable.
   5a. **Working statement (code requests).** On a code request that step 1a
   scouted, before the first edit, whether you proceeded on the modal goal or
   the user answered step 4, write three short items (under the assumption
   line, when there is one): how to reproduce the problem (or
   show the current behaviour), the behaviour expected after the change, and
   where to look first (the paths from step 1a). If the work goes to a
   subagent, put this statement in its brief (`relay-sufficiency-gate`).
6. **Hard-ask override.** If any surviving divergence lands on an irreversible
   or shared-state or `never-surface` action, ask even when you would lean one
   way. In convoy/worktree work this aligns with mayor-coordinator escalation
   and the refinery-merge queue's never-auto-resolve posture: fail closed.
7. **Re-check a run that does not converge.** If you proceeded on an assumed
   goal (step 5) and then read file after file without a hypothesis that
   narrows, or apply the same fix again without changing it or testing it,
   stop. Check whether the goal or the problem statement was underspecified:
   run steps 1 to 4 again with what you now know, and write or rewrite the
   working statement (5a) before the next edit; on a request 5a does not cover,
   restate the assumption line instead. If the re-check finds the request was
   specified, say so in one line and continue as ordinary debugging. Re-entry
   keeps the rules above: the one-question cap, never re-asking an answered
   question, the hand-off to decision-framework, and step 6. On a fully
   specified request, a loop like this is ordinary debugging, not this gate.
   Step 7 decides only whether the goal or the problem statement was
   underspecified. A failed fix that is about
   to be retried still goes through failure-anchored-retry-guidance (diagnose
   from the failed run's evidence, then bounded guidance or escalation),
   whatever this check finds.

### Robustness rule

Judge by the **effect** each goal implies, not by how confidently the request
was phrased. "Clean up the skills" is confident but ambiguous (retire vs
reformat vs dedupe → three different artifacts) — gate it. "maybe just fix the
typo?" is hedged but unambiguous (one edit, reversible) — proceed. Confidence in
the phrasing is not confidence in the goal.

### Agreement is not adequacy

Step 1's shortcut ("if you can name only one, skip to step 5") applies only
after you have probed each open slot for another competent reading. Agreement
among your first readings, or among several samples, drafts or subagents, does
not count as having probed. Under an
underspecified request, repeated sampling can collapse onto a single wrong
reading instead of spreading across the alternatives: arxiv 2607.01953 found
this in over 10% of MBPP tasks, 3% of HumanEval and 32% of LiveCodeBench,
benchmarks assumed to be well specified. Agreement measures how the model reads
the request, not whether the request was specified. So enumerate by probing
each open slot (scope, target, format, destructive or not) for what else a
competent teammate could mean, and write the alternative down even when no
sample produced it. Never use disagreement among samples as the only trigger
for a question, and never read their agreement as a correctness estimate.

## Confidence / failure model

This gate wraps an **LLM judgment** — which goals are plausible, and whether
their projected actions diverge materially — not a deterministic parser. It is
semi-decidable: it reduces wrong-goal execution, it does not eliminate it. Two
fail-closed defaults: (a) when you cannot tell whether two goals diverge
materially, treat them as diverging and ask; (b) when the gated action is
irreversible, shared-state, or touches `never-surface` memory, unresolved
uncertainty resolves to **ask**, never to silent proceed. Over-asking is also a
failure — one targeted question, and never re-ask a question already answered
this session.

Steps 1a, 5a and 7 draw on CodeScout (arxiv 2603.05744). It measured a
lightweight pre-exploration of the target codebase that turns an
underspecified request into a problem statement with reproduction steps,
expected behaviours and targeted exploration hints, with no change to the
agent scaffolds. On SWE-Bench-Verified it reports a 20% improvement in
resolution rates, with up to 27 additional issues resolved compared to the
default baseline. The abstract also reports, from recent analysis of software
engineering agents and with no figure, that failures on underspecified
requests are highly correlated with longer trajectories of over-exploration
or of repeated attempts at the same fix without change or testing. It does
not say that such a trajectory shows a request was underspecified, so step 7
only tells you to check. The paper tested CodeScout's own pre-exploration
writing the statement before the agent runs; an agent scouting and writing
its own statement within a session is this skill's stand-in. This skill's own,
untested by the paper: when the scout runs and when it is skipped, its
read-only commands (`rg`, `git log`, a reproduction that changes no state),
using the scout to drop candidates and to sharpen the one question, writing the
statement after the user answers, the limit on its size, the rule that code
does not settle intent, and the re-check in step 7. The paper evaluated on
SWE-Bench-Verified issues; for a request that is not a code change, 1a and 5a
do not apply.

## When to skip

- Only one plausible goal exists, or all candidates converge on the same action.
  On a code request that step 1a covers (target or expected behaviour
  unstated), decide this only after the scout.
- The action is trivially reversible, cheap to redo, and touches no shared repo
  state or sensitive memory (e.g. an in-context draft you can rewrite).
- You are already inside `gsd-spec-phase`: that heavier gate owns ambiguity for
  a GSD-phase deliverable and emits SPEC.md — do not double-gate.
- The user has already answered this exact question this session.

## Integration

- **gsd-spec-phase** — the GSD-phase-bound cousin. It runs formal ambiguity
  scoring and emits a heavy SPEC.md for a *phase deliverable*. This gate is the
  lightweight, always-on version for any single action outside a GSD phase.
  Inside a phase, defer to spec-phase. Its workflow also scouts the codebase
  before questioning; step 1a is the lightweight form of that scout.
- **intent-router** — orthogonal. intent-router decides HOW to fetch (retrieval
  strategy, budget, depth) once the need is known; this gate decides WHAT the
  goal is before acting. Resolve the goal here, then route.
- **decision-framework** — the escalation path. If the one clarifying question
  does not collapse the ambiguity (goals still diverge, or the user delegates
  the choice back), hand off to decision-framework to reason among the options
  rather than firing a second question.
- **failure-anchored-retry-guidance** — owns retrying a failed fix. Step 7
  runs first only when the run began on an assumed goal, and it asks only
  whether the request was underspecified; the retry itself is handled there.
- **security-hygiene / mayor-coordinator** — the hard-ask override in step 6
  is the same fail-closed posture these enforce for self-modification and for
  convoy-level shared-state conflicts.
