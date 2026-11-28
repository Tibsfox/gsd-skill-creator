/**
 * Bipartite Graphical Causal Models try-session (August-2026 arXiv scan).
 *
 * @module departments/data-science/try-sessions/bipartite-graphical-causal-models
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const bipartiteGraphicalCausalModelsSession: TrySessionDefinition = {
  id: "data-science-bipartite-graphical-causal-models-first-steps",
  title: "Bipartite Graphical Causal Models: Which Equation Did You Override?",
  description:
    "Work a three-equation water tank at equilibrium by hand (this session's own toy system) and find that three interventions enforcing the same depth give three different results. Then connect the variable-and-equation graph to the equation-targeted intervention of the cited paper.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "A tank at equilibrium has inflow I, depth D and outflow O. Three equations hold: e1 (faucet) I = 6; e2 (drain law) O = 2 D; e3 (balance) I = O. Solve for the three variables.",
      expectedOutcome:
        "e1 gives I = 6, e3 gives O = 6, and e2 gives D = O / 2 = 3. The system has exactly one solution: (I, O, D) = (6, 6, 3).",
      hint: "Start with the equation that contains only one variable.",
      conceptsExplored: ["data-science-bipartite-graphical-causal-models","math-systems-polynomials"],
    },
    {
      instruction:
        "Draw the bipartite graph: variable nodes I, D, O, equation nodes e1, e2, e3, and an edge whenever a variable appears in an equation. Count the edges. Then pair each equation with a different variable it contains (a perfect matching) and orient the result: the matched variable of an equation is computed from the other variables in that equation.",
      expectedOutcome:
        "Five edges: e1-I, e2-O, e2-D, e3-I, e3-O. The matching is forced: e1 must take I, so e3 takes O, so e2 takes D. The implied ordering is I to O to D: at equilibrium the outflow is fixed by the inflow, and the depth is whatever makes the drain carry that outflow, D = O / 2. Depth sits downstream of outflow, although over time it is the depth that drives the outflow.",
      hint: "e1 touches only one variable, so its partner is not a choice.",
      conceptsExplored: ["data-science-bipartite-graphical-causal-models"],
    },
    {
      instruction:
        "Read the matched system as a structural causal model: I := 6, O := I, D := O / 2. Apply the standard perfect intervention do(D = 1), which removes the equation assigned to D and sets D to 1. Which of e1, e2, e3 was removed, and what are I and O afterward?",
      expectedOutcome:
        "The equation assigned to D is e2, the drain law, so e2 is removed. The remaining equations give I = 6 and O = I = 6, so (I, O, D) = (6, 6, 1). In this reading, forcing the depth changes nothing else, because D has no descendants. Physically this is a drain that opens as far as needed to hold the level, so O = 2 D no longer holds.",
      hint: "A structural causal model never asks which equation to remove: each variable owns exactly one.",
      conceptsExplored: ["data-science-bipartite-graphical-causal-models"],
    },
    {
      instruction:
        "Enforce D = 1 in two other ways. (a) Keep the faucet and the drain law but replace the balance equation e3 by D = 1, as an external pump holding the level would. (b) Keep the drain law and the balance but replace the faucet equation e1 by D = 1, as a float valve throttling the inflow would. Solve each system and tabulate (I, O, D) for all three ways of setting D = 1.",
      expectedOutcome:
        "(a) e1 gives I = 6 and e2 gives O = 2 x 1 = 2: (6, 2, 1). (b) e2 gives O = 2 x 1 = 2 and e3 gives I = O = 2: (2, 2, 1). Together with (6, 6, 1) from step 3 there are three different outcomes for the same enforced value D = 1: the outflow is 6, 2 or 2 and the inflow is 6, 6 or 2. In the structural-model reading do(D = 1) means only the first of these; the bare expression has no place to say which equation is overridden.",
      hint: "In (a) the drain carries only 2 of the 6 units flowing in; the pump removes the other 4, which is why I = O no longer holds.",
      conceptsExplored: ["data-science-bipartite-graphical-causal-models","data-science-causal-density-ratio"],
    },
    {
      instruction:
        "Redo the matching of step 2 on two intervened graphs. Replacing e3 by D = 1 leaves the edges e1-I, e2-O, e2-D, e3-D. Replacing e1 by D = 1 leaves e1-D, e2-O, e2-D, e3-I, e3-O. In each case, which way does the dependence between D and O point, and what determines I?",
      expectedOutcome:
        "With e3 replaced: e3 takes D, e2 takes O and e1 takes I, so the ordering is D to O, the reverse of step 2, and I is set by the faucet alone, connected to nothing else. With e1 replaced: e1 takes D, e2 takes O and e3 takes I, so the ordering is D to O to I and the inflow is now determined by the outflow. The same enforced value yields different causal orderings depending on which equation was replaced.",
      hint: "The replaced equation contains only D, so it must be matched to D; then match the remaining two equations.",
      conceptsExplored: ["data-science-bipartite-graphical-causal-models"],
    },
    {
      instruction:
        "Return to the unintervened tank but let the faucet setting be random: I takes the values 4, 6, 8 with equal probability, O = I and D = O / 2. List the possible states (I, O, D). Is D independent of O given I? Does d-separation on the chain I to O to D license that conclusion?",
      expectedOutcome:
        "Three equally likely states: (4, 4, 2), (6, 6, 3), (8, 8, 4). Given I, both O and D are constants, so D is independent of O given I. d-separation does not deliver this: O and D are adjacent in the chain, and adjacent nodes are never d-separated. The extra independence comes from the equations being deterministic, which is structure a determinism-aware separation criterion can use.",
      hint: "A constant is independent of everything. d-separation stays silent because it must hold for every distribution on that graph, including ones with noise in each equation.",
      conceptsExplored: ["data-science-bipartite-graphical-causal-models","data-science-d-separation"],
    },
    {
      instruction:
        "Write the three interventions of steps 3 and 4 in the notation of arXiv 2608.19831, do(f_j : X_v = ξ_v), which names the equation replaced, the variable targeted and the value. Then say in one sentence why a structural causal model can write only do(X = x).",
      expectedOutcome:
        "do(e2 : D = 1), do(e3 : D = 1) and do(e1 : D = 1), with results (6, 6, 1), (6, 2, 1) and (2, 2, 1). In a structural causal model each equation is indexed by the single variable it defines, so naming the variable already names the equation, and do(D = 1) can stand for only one of the three. Sigma-separation for causal stochastic differential equations keeps the same pairing, one mechanism per process. The paper proposes bipartite graphical causal models to make the equation explicit, states that they strictly generalize causal Bayesian networks and structural causal models, and formulates a Markov property through a new separation criterion, B-separation, that exploits the functional determinism inherent in the equations.",
      hint: "The paper's abstract describes the ambiguity as different interventions that enforce the same variable value having different effects. The tank is this session's illustration, not the paper's case study.",
      conceptsExplored: ["data-science-bipartite-graphical-causal-models","data-science-causal-sde-sigma-separation"],
    },
  ],
};
