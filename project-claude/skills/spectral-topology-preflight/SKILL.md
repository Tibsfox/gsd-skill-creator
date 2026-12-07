---
name: spectral-topology-preflight
description: >
  Use before dispatching a multi-agent team, to score its communication graph
  against the archetypes the runtime can build. Get the (ρ, Δ, κ) coordination
  signature from the tested topologySignature function, never by hand; rank on
  κ (robustness) and Δ (consensus) by task class, since ρ is 1 for every
  row-stochastic operator; and emit a pass/warn/fail verdict. Pass a topology
  only when no edge sends a conclusion where evidence is needed, because
  identical spectra can give communication gains of opposite sign (arxiv
  2609.23310). Distinct from relay-sufficiency-gate (what a brief carries) and
  redundancy-independence-check (whether checkers fail together). Backed by
  Parks & Alharthi (arxiv 2605.11453), whose rank order on κ and Δ predicts
  coordination quality before execution, and arxiv 2609.23310. Triggers on
  dispatching a team and on checking a team topology.
description-frequency: on-demand
user-invocable: true
version: 1.1.0
format: 2025-10-02
triggers:
  - "team pre-flight"
  - "topology check"
  - "before dispatching the team"
  - "coordination signature"
  - "is this team configuration OK"
updated: 2026-12-07
status: ACTIVE
source: arxiv 2605.11453 (Parks & Alharthi), 2605.05657 (RGAO budget algebra), 2609.23310 (spectral insufficiency of communication gain)
---

# Spectral Topology Pre-flight

## Why

Production multi-agent LLM systems fail at 41-87% rates from coordination defects, not from capability (Nechepurenko & Shuvalov, arxiv 2605.03310). Parks & Alharthi (arxiv 2605.11453) provide the first pre-inference diagnostic: spectral analysis of the team's communication operator predicts robustness (perfect rank correlation r_s = 1.0), consensus (r_s = 0.5), and drift (r_s = −1.0, *inverted*) **before any agent runs**. The ρ the
implementation here returns is 1 for every archetype, so the drift result
does not carry over to it and this skill does not score drift. The signature is cheap to compute.

The signature has a limit. Communication can bring agents into agreement while
making their decisions worse, and an aggregate spectral description cannot
tell the two apart (arxiv 2609.23310): stable linear systems with fixed
evidence, network and readout can have identical eigenvalue and
singular-value spectra yet produce gains of opposite sign, and changing only
message orientation moved accuracy from 72.6% to 91.2% or down to 65.9%. A
task-projected local-response approximation, which keeps the directional
information the spectra drop, predicted multi-round gains in small trained
nonlinear agents with a root-mean-square error of 0.45 percentage points on
two synthetic tasks. The same paper finds that under community-shared bias a
higher mean individual accuracy can coexist with harm to unaffected
communities or lower global-vote accuracy. Its evidence is linear systems and
small trained agents, not LLM teams; the rule drawn here is that (ρ, Δ, κ)
describes the graph and does not by itself say that communicating will help.

## Data classes touched

- The proposed team graph (archetype, `n`, message direction per edge).
- TEAM.md frontmatter under `metadata.extensions.gsd-skill-creator` (signature written by `generateTeam`, verdict fields added by step 5).
- A labeled calibration set, when one exists (read-only).

## How

Given a proposed team graph (agents = nodes, communication paths = edges):

0. **Check the runtime first** (Platform-constraint check, below). In a spawn-only runtime, score the archetype of the information flow the parent will broker (a brokered mesh is scored as `mesh`), say in `direction_note` that it is brokered, and list as alternatives the archetypes the parent can broker at the same `n`.
1. **Get the signature from the tested implementation — do NOT hand-compute it.** The linear algebra (build the row-stochastic operator P, form the successor representation M = (I − γP)⁻¹, and take its eigenvalues / condition number / spectral gap) is already implemented and unit-tested. Call the exported `topologySignature(topology, n, gamma)` in `src/learn/generators/team-generator.ts` (this skill is specific to the gsd-skill-creator repository) — pass the topology archetype (`'pipeline' | 'leader-worker' | 'mesh' | 'ring' | 'tree' | 'bipartite' | 'critique-route'`), the agent count `n`, and optionally `gamma` (defaults to 0.9). It returns `{ rho, delta, kappa, gamma }` computed from the closed-form spectra in Parks & Alharthi Appendix A. When you are generating the whole team, `generateTeam(...)` in the same module produces the signature for you as part of its result. **Never estimate or fabricate ρ, Δ, or κ by hand — LLMs cannot reliably invert matrices or compute eigenvalues; always source the numbers from the function.**
   - If the proposed graph is not one of these archetypes (a star is `leader-worker`, a chain is `pipeline`, a fully connected team is `mesh`), score the nearest archetype, name it in `direction_note`, and cap the verdict at `warn`.
   - If the function cannot be run (module absent, it throws, no way to execute TypeScript), emit no numbers: set the verdict to `warn`, say why, and leave the decision to the user.
2. **Interpret the diagnostics** returned in the signature:
   - **κ (condition number of M)** — robustness signal. Lower = more robust.
   - **Δ (spectral gap of P)** — consensus signal. Larger = faster consensus.
   - **ρ (spectral radius of P)** — P is row-stochastic, so its spectral radius is 1, and the function returns `rho: 1` for every archetype. Record it, but it does not separate the archetypes here; rank on κ and Δ.
3. **Compare with the alternatives.** The paper's evidence is a rank order, so the verdict compares the proposed archetype with the other archetypes the runtime can build at the same `n`, each scored by step 1. Classify the task:
   - **deep-reason** — one correct answer reached by stepwise reasoning: primary κ (lower), secondary Δ (higher).
   - **consensus** — the agents must converge on one shared output: primary Δ (higher), secondary κ (lower).
   - **exploration** — breadth of alternatives matters more than agreement: the signature gives no preference here (ρ is constant), so the spectral verdict is `pass` and step 4 decides.
   - A task that fits none or several classes is treated as deep-reason.

   Spectral verdict: `fail` when an alternative is better on the primary measure and no worse on the secondary; `warn` when an alternative is better on the primary measure but worse on the secondary; `pass` otherwise. These rules are this skill's reading of a rank-order result, not thresholds from the paper.
4. **Check direction before a pass.** For each edge, say who sends what to whom relative to the task: does the message carry evidence the receiver lacks toward the agent that decides, or does it carry a conclusion that pulls receivers toward one view? An edge that carries both counts as a conclusion edge when the receiver sees the sender's conclusion before giving its own. Edges of the second kind can raise agreement and lower accuracy, whatever the spectra. Where agents share a bias (same model, same brief, same evidence; see `redundancy-independence-check`), a higher mean individual accuracy can coexist with harm to unaffected agents or with a lower accuracy of the group's final answer (arxiv 2609.23310, community-shared bias). A topology passes only when the spectral verdict is `pass` **and** no edge sends conclusions where evidence is needed; otherwise the verdict is at most `warn`. When a labeled calibration set exists (cases with known answers, kept apart from the cases you will judge the team on), measure instead of inferring: compare the accuracy of independent answers with the accuracy after the same number of communication rounds the team will run, and report the number of cases. A gain no larger than the case-to-case or run-to-run spread on the calibration set counts as zero. A gain of zero or less makes the verdict `fail`. A positive gain lifts the direction cap only if the team's final answer also improves (not only the mean of individual answers) and, where only some agents share a bias, the agents outside it do not lose accuracy; when all agents share the same model and brief, a positive gain does not lift the cap. The paper reports that calibration constraints reduce such harm but do not guarantee protection.
5. **Emit the record** in the shape of the Output schema below. When the team comes from `generateTeam`, its TEAM.md already carries `coordination_signature` (rho, delta, kappa, gamma) under `metadata.extensions.gsd-skill-creator`; add the verdict fields beside it there. When there is no TEAM.md (for example a subagent dispatch), report the record to the user before dispatching. Verdict is `pass` / `warn` / `fail`. On `warn` or `fail`, `recommendation` names a change the scorer can evaluate (switch archetype, change `n`) or a direction change that step 4 evaluates (reverse an edge's message direction, make receivers answer before they see a conclusion); after the change, re-run step 4 on the changed topology, and steps 0-3 as well only if the archetype or `n` changed. When several alternatives beat the proposal on the primary measure, recommend the one with the smallest loss on the secondary. On `fail`, do not dispatch until the user accepts the topology or a change. On `warn`, report the verdict and the recommendation to the user before dispatching.

### Platform-constraint check

Before scoring, and again before recommending a topology change, verify the runtime can actually instantiate it. A runtime is **spawn-only** when workers cannot send messages to one another and only return a result to the parent that dispatched them (Claude Code subagents, some serverless dispatch pools). Spawn-only runtimes cannot implement ring, mesh, or critique-route between workers — only a star (`leader-worker`): one parent dispatches to N children, and children return results without inter-peer messaging. In a spawn-only runtime, ring/mesh/critique-route can only be *simulated* by the parent brokering messages between rounds, not wired directly between workers.

If the dispatcher is spawn-only, the skill's recommendation must describe **what the parent brokers between rounds**, not what edges to wire between workers. Concretely, when recommending against a star topology in a spawn-only runtime:

- "Switch to mesh" → "Broker mesh through parent: dispatch round 1 as star fan-out, parent gathers, dispatches round 2 with peers' draft outputs in each child's brief."
- "Switch to ring" → "Broker ring through parent: dispatch sequentially with each child receiving the prior child's output. (Loses parallelism.)"
- "Switch to critique-route" → "Broker critique loop through parent: dispatch a critic agent per round whose verdict shapes the next dispatch."

When the runtime supports inter-agent messaging (MCP servers with peer routing, custom orchestration), the recommendations apply directly.

## Output schema

Every number below is copied from `topologySignature` output (`n` = 5, γ = 0.9); `topology` is one of `pipeline | leader-worker | mesh | ring | tree | bipartite | critique-route`.

```json
{
  "topology": "leader-worker",
  "agent_count": 5,
  "coordination_signature": { "rho": 1, "delta": 0, "kappa": 5.26, "gamma": 0.9 },
  "task_class": "consensus",
  "alternatives": {
    "mesh": { "delta": 0.75, "kappa": 12.25 },
    "ring": { "delta": 0.691, "kappa": 17.28 },
    "critique-route": { "delta": 0.7, "kappa": 7.3 }
  },
  "direction_note": "spawn-only runtime; workers report to the lead before they see its draft",
  "verdict": "warn",
  "recommendation": "broker a critique-route through the parent: Δ 0.7 against 0, at κ 7.3 against 5.26"
}
```

## Confidence / failure model

Parks & Alharthi (arxiv 2605.11453) report rank correlations of κ and Δ with coordination quality. arxiv 2609.23310 shows, in stable linear systems, that identical spectra can give communication gains of opposite sign, and reports that under community-shared bias a higher mean individual accuracy can coexist with harm to unaffected communities or lower global-vote accuracy. The task classes, the pass/warn/fail rule, the evidence/conclusion classification of edges and the calibration test are this skill's design, drawn from those findings and untested on LLM teams. Robustness rule: when the function cannot run or the graph is not an archetype, emit no invented numbers and cap the verdict at `warn` (step 1).

## When to skip

- Single-agent dispatch (no graph to analyse).
- Team has already been pre-flighted in this session and topology hasn't changed.
- Team is fixed by external constraints and the pre-flight result can't be acted on.

## Integration

- Source the signature from `topologySignature(topology, n, gamma)` (or `generateTeam(...)`) in `src/learn/generators/team-generator.ts` — never hand-derive the (ρ, Δ, κ) numbers. The function is the single tested source of truth for the operator, its successor representation, and their spectra.
- `generateTeam` writes `coordination_signature` (rho, delta, kappa, gamma) into TEAM.md under `metadata.extensions.gsd-skill-creator`; add the verdict fields beside it (step 5). With no TEAM.md, report the record to the user.
- `sling-dispatch` (project skill); `sc-dev-team`, `mayor-coordinator` (user-global skills, if installed) — invoke before launching the team.
- `team-control` (project skill); `uc-lab` (user-global, if installed) — long-running missions should re-run pre-flight when topology evolves.

## Cross-references

- Rosetta concept #8 (Constraint Drift) — pre-flight is the upstream check against coordination drift
- College: `agent-systems / multi-agent-orchestration / agent-spectral-topology`
- Related skills: `mayor-coordinator` (user-global, if installed; consumer of the verdict), `sling-dispatch` (consumer)
