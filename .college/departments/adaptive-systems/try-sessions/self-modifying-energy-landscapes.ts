/**
 * Self-Modifying Energy Landscapes try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/self-modifying-energy-landscapes
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const selfModifyingEnergyLandscapesSession: TrySessionDefinition = {
  id: "adaptive-systems-self-modifying-energy-landscapes-first-steps",
  title: "Self-Modifying Landscapes: Agents That Reshape Their Own Basins",
  description:
    "Start from a three-unit Hopfield network rolling down a fixed energy, watch a landscape moved from outside pass through a bifurcation, then let basin depth depend on occupancy and find the threshold where an even split breaks by itself, crossed in the end by population growth alone. Close by setting this toy beside what arXiv 2607.10903 reports for sandscapes.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Store the pattern xi = (1, 1, -1) in a three-unit Hopfield network with couplings J_ij = xi_i xi_j for i not equal to j and energy E = -(J12 s1 s2 + J13 s1 s3 + J23 s2 s3). Compute E at xi, at -xi and at (1, 1, 1), then update unit 3 of (1, 1, 1) by s3 = sign(J13 s1 + J23 s2).",
      expectedOutcome:
        "J12 = 1, J13 = -1 and J23 = -1. E(xi) = E(-xi) = -3 and E(1, 1, 1) = 1. Unit 3 sees a local field of -2, flips to -1 and lands on xi, dropping the energy from 1 to -3. The landscape stays fixed while the state rolls downhill, and the mirror pair xi, -xi is a symmetric choice settled by the starting point.",
      hint: "At xi every product s_i s_j has the same sign as J_ij, so each term contributes -1.",
      conceptsExplored: ["adaptive-systems-self-modifying-energy-landscapes","adaptive-systems-hopfield-potential-game-equivalence"],
    },
    {
      instruction:
        "Now move a landscape from outside. The gradient system dx/dt = r x - x^3 descends the potential V(x) = -r x^2/2 + x^4/4. Find the equilibria and their stability for r = -1 and for r = 1, as if an experimenter turned r up.",
      expectedOutcome:
        "For r = -1 the only equilibrium is x = 0, and it is stable: one well. For r = 1 the equilibria are 0 and plus or minus 1; the slope r - 3x^2 is +1 at 0 (unstable) and -2 at plus or minus 1 (stable): two wells. This pitchfork happened because a parameter was moved on a schedule set from outside the system.",
      hint: "Stability of an equilibrium x* of dx/dt = f(x) is decided by the sign of f'(x*).",
      conceptsExplored: ["adaptive-systems-self-modifying-energy-landscapes","adaptive-systems-attractor-bifurcation-memory-formation"],
    },
    {
      instruction:
        "Close the loop in a toy (textbook mean-field Ising, not the paper's model). N agents choose between wells A and B whose depth difference depends on occupancy, h_A - h_B = c(x - (1 - x)) with x the fraction in A, and each agent sits in A with probability 1/(1 + exp(-beta(h_A - h_B))). With m = 2x - 1, show that self-consistency reads m = tanh(K m) with K = beta c/2, and find when the even split m = 0 is unstable.",
      expectedOutcome:
        "Substituting gives x = 1/(1 + exp(-beta c m)), so m = 2x - 1 = tanh(beta c m/2), the Curie-Weiss equation. Its slope at m = 0 is K, so the even split is stable for K < 1 and unstable for K > 1, where a symmetric pair of solutions plus or minus m* appears. A crowded well that deepens is positive feedback that breaks symmetry by itself; with c < 0 the even split is the only solution.",
      hint: "Use 2/(1 + exp(-a)) - 1 = tanh(a/2).",
      conceptsExplored: ["adaptive-systems-self-modifying-energy-landscapes"],
    },
    {
      instruction:
        "For K = 2, solve m = tanh(2m) by iterating from m = 1, and convert the result into the fraction of agents in the fuller well. Repeat for K = 0.5.",
      expectedOutcome:
        "For K = 2 the iteration settles at m of about 0.958, so the fuller well holds x = (1 + m)/2, about 0.979 of the agents. For K = 0.5 the iteration decays to m = 0 and the agents stay evenly split. Above threshold the occupancy feedback alone sends almost everyone into one basin.",
      hint: "The first iterates for K = 2 are tanh(2), about 0.964, then about 0.959.",
      conceptsExplored: ["adaptive-systems-self-modifying-energy-landscapes"],
    },
    {
      instruction:
        "Let depth depend on counts instead of fractions, h_A - h_B = c(n_A - n_B), so that K = beta c N/2 grows with population size N. With beta c = 0.1, find the size N* at which the even split loses stability, and the split at N = 40 if the agents keep proliferating.",
      expectedOutcome:
        "K = 1 at N* = 2/(beta c) = 20. At N = 40, K = 2 and, from step 4, about 39 of the 40 agents sit in one well. No one turned a knob: growth of the population carried it through the bifurcation, because the control variable is set by the agents themselves.",
      hint: "Repeat the substitution of step 3 with c N m in place of c m.",
      conceptsExplored: ["adaptive-systems-self-modifying-energy-landscapes","adaptive-systems-selection-mutation-self-organized-criticality"],
    },
    {
      instruction:
        "Set the toy beside the abstract of arXiv 2607.10903: list what the paper reports beyond a single occupancy-driven split, and say what the toy captures and what it leaves out.",
      expectedOutcome:
        "The paper derives sandscapes from interacting Hopfield units whose attractor basins are modulated by their occupancies. They spontaneously generate sequential symmetry breaking and differentiation trees, with local branching described by coupled Ising dynamics; driven by local proliferation they self-organize toward flip bifurcations; and from terminal states alone they reconstruct realistic hematopoietic differentiation trees with multiple layers of intermediate progenitor states. The toy keeps only the core loop, occupancy setting the landscape that sets occupancy, and shows one split, not a tree.",
      hint: "In the toy the Curie-Weiss equation of step 3 stands in for a single branching; the abstract describes local branching by coupled Ising dynamics.",
      conceptsExplored: ["adaptive-systems-self-modifying-energy-landscapes","adaptive-systems-attractor-bifurcation-memory-formation"],
    },
  ],
};
