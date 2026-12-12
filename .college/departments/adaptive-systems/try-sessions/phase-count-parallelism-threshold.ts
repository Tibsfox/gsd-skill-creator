/**
 * Phase Count Parallelism Threshold try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/phase-count-parallelism-threshold
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const phaseCountParallelismThresholdSession: TrySessionDefinition = {
  id: "adaptive-systems-phase-count-parallelism-threshold-first-steps",
  title: "Phase Count Parallelism Threshold: Rounds Versus Agents",
  description:
    "Use a toy combination lock to see why rounds of adaptation cannot be replaced by parallel explorers, then read the paper's horizon threshold and polynomial upper bound against it.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Build a toy combination lock (our illustration, not the paper's construction): a deterministic environment with horizon H = 3 and A = 2 actions per step, in which exactly one action sequence keeps an agent on the good path and each agent sees after every step whether it is still on it. With one phase, every agent's policy is fixed before any data arrive. How many agents guarantee that some agent runs the correct sequence?",
      expectedOutcome:
        "8 agents, one per sequence, since 2^3 = 8. With no feedback before the policies are chosen, the only guarantee is to cover all A^H sequences.",
      hint: "Before anyone has acted nothing distinguishes the sequences, so every one of them has to be tried.",
      conceptsExplored: ["adaptive-systems-phase-count-parallelism-threshold"],
    },
    {
      instruction:
        "Now allow H = 3 phases. In phase h, every agent follows the prefix learned so far and one agent tries each action at step h. How many agents does each phase need?",
      expectedOutcome:
        "2 agents per phase, one per action: exactly one of them stays on the good path, which extends the known prefix by one step. After 3 phases the sequence is known with 2 agents instead of 8. Each phase boundary is a round of feedback that shrinks the remaining search from whole sequences to one step's actions.",
      hint: "Seeing the state after each step tells the agents which action was right.",
      conceptsExplored: ["adaptive-systems-phase-count-parallelism-threshold"],
    },
    {
      instruction:
        "Interpolate. With H = 6 and A = 2, split the horizon into ρ equal chunks and let phase j try every action sequence of chunk j after the prefix learned so far. Compute the agents needed per phase for ρ = 1, 2, 3 and 6.",
      expectedOutcome:
        "A^(H/ρ) agents: 64, 8, 4 and 2. Each phase must cover every action sequence of a chunk of length H/ρ, so its width is A^(H/ρ), the same form as the paper's lower bound.",
      hint: "A chunk of length L has A^L action sequences.",
      conceptsExplored: ["adaptive-systems-phase-count-parallelism-threshold"],
    },
    {
      instruction:
        "Scale up to A = 4 and H = 8 and repeat for ρ = 1, 2, 4 and 8. What happens to the agent count when you halve the number of phases?",
      expectedOutcome:
        "65,536, 256, 16 and 4 agents. Halving the phases squares the count, because A^(H/(ρ/2)) = (A^(H/ρ))^2: 16 becomes 256 and 256 becomes 65,536. Extra agents buy back lost rounds only at a squaring price.",
      hint: "Halving ρ doubles the chunk length, which doubles the exponent.",
      conceptsExplored: ["adaptive-systems-phase-count-parallelism-threshold","adaptive-systems-majority-sample-time-tradeoff"],
    },
    {
      instruction:
        "Suppose exploration has produced an accurate table of transition probabilities P_h(s'|s, a) for every step, state and action, and only afterwards a reward function r_h(s, a) is announced. What computation gives a good policy, and does it need new trajectories?",
      expectedOutcome:
        "Backward induction on the table, V_h(s) = max over a of [r_h(s, a) + sum over s' of P_h(s'|s, a) V_{h+1}(s')] with V_{H+1} = 0, gives an optimal policy for the model without any new exploration, and the same table serves every reward function. The abstract states this guarantee directly: an ε approximation of the dynamics yields an ε-optimal policy for any reward function.",
      hint: "Planning on a known model is computation, not exploration.",
      conceptsExplored: ["adaptive-systems-phase-count-parallelism-threshold"],
    },
    {
      instruction:
        "Read the paper's upper bound for H phases, Õ(S^6 H^6 A / ε^2) agents. Ignoring the hidden logarithmic factors, by what factor does it grow when H doubles, when ε halves and when A doubles? Compare with the lower bound A^(H/ρ) at a fixed ρ = 1 when H doubles.",
      expectedOutcome:
        "Doubling H multiplies the bound by 2^6 = 64, halving ε multiplies it by 4 and doubling A doubles it: polynomial growth. At ρ = 1, doubling H squares A^H: exponential growth. With H phases the agent count stays polynomial; with a fixed number of phases it does not.",
      hint: "Substitute 2H for H in H^6 and ε/2 for ε in 1/ε^2.",
      conceptsExplored: ["adaptive-systems-phase-count-parallelism-threshold"],
    },
    {
      instruction:
        "State the paper's conclusion and the design lesson in two sentences.",
      expectedOutcome:
        "Barnea, Levy and Mansour show that any algorithm restricted to ρ < H phases requires at least A^{H/ρ} agents to achieve constant accuracy, while with H phases an efficient algorithm uses Õ(S^6 H^6 A / ε^2) agents, so Θ(H) learning phases are necessary and sufficient when the number of agents is restricted to be polynomial (arXiv 2602.01453, 2026). Rounds of feedback are a resource of their own: a cooperative learner facing a task H steps deep should budget on the order of H rounds of adaptation rather than expect more parallel explorers to replace them.",
      hint: "Read the threshold as a statement about adaptivity, not about the total amount of data collected.",
      conceptsExplored: ["adaptive-systems-phase-count-parallelism-threshold","adaptive-systems-decentralized-marl-stationarity-limit"],
    },
  ],
};
