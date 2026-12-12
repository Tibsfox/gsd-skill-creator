/**
 * Living Circuits Adaptive Dissipation try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/living-circuits-adaptive-dissipation
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const livingCircuitsAdaptiveDissipationSession: TrySessionDefinition = {
  id: "adaptive-systems-living-circuits-adaptive-dissipation-first-steps",
  title: "A One-Edge Circuit That Feeds Itself",
  description:
    "Build the smallest adaptive circuit, one edge fed through a fixed source resistance, and find by hand the drive below which it dies and above which it sustains dissipation. The toy model is this session's own illustration; the last step states what the cited paper finds for networks.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Start with a fixed circuit: a source of potential V = 3 with internal resistance r = 1, in series with one edge of conductance g = 2 (resistance 1/2). Compute the current I = V g/(1 + r g) and the power dissipated in the edge, P = I^2/g.",
      expectedOutcome:
        "I = 6/3 = 2 and P = 4/2 = 2. In general P(g) = V^2 g/(1 + r g)^2, which is zero both for g = 0 (no current) and for very large g (no voltage drop across the edge).",
      hint: "Total resistance is r + 1/g = 3/2.",
      conceptsExplored: ["adaptive-systems-living-circuits-adaptive-dissipation","math-effective-resistance-laplacian"],
    },
    {
      instruction:
        "Make the edge adaptive: dg/dt = k P(g) - d g, growth proportional to the power the edge dissipates minus decay, with k = d = 1 and r = 1. Linearise near g = 0, where P is about V^2 g, and decide whether a nearly dead edge grows or decays for V = 0.5 and for V = 3.",
      expectedOutcome:
        "Near g = 0 the rule reads dg/dt = (V^2 - 1) g. For V = 0.5 the rate is -0.75, so the edge decays to g = 0: equilibrium death. For V = 3 the rate is +8, so the edge grows. The critical drive is V_c = sqrt(d/k) = 1.",
      hint: "Drop the (1 + g)^2 factor when g is tiny.",
      conceptsExplored: ["adaptive-systems-living-circuits-adaptive-dissipation","adaptive-systems-tool-reliance-bistability"],
    },
    {
      instruction:
        "Above the critical drive, find the nonzero rest point by setting k V^2/(1 + r g)^2 = d. Evaluate it for V = 2, 3 and 5, and compute the dissipation P at each rest point.",
      expectedOutcome:
        "The rest point is g* = V - 1, giving g* = 1, 2 and 4. At rest k P = d g, so P* = g* = 1, 2 and 4. Dissipation is 0 for V below 1 and V - 1 above: it rises continuously from zero at the critical drive.",
      hint: "(1 + g)^2 = V^2 means 1 + g = V.",
      conceptsExplored: ["adaptive-systems-living-circuits-adaptive-dissipation","adaptive-systems-self-consistent-adaptive-equilibrium"],
    },
    {
      instruction:
        "Check stability of the rest point at V = 3 by differentiating the right-hand side: the derivative is V^2 (1 - g)/(1 + g)^3 - 1. Then confirm with a short Euler simulation (dt = 0.01, start g = 0.01) at V = 3 and at V = 0.5.",
      expectedOutcome:
        "At g* = 2 the derivative is 9(-1)/27 - 1 = -4/3, negative, so the dissipative state is stable. The simulation at V = 3 converges to g = 2 with P = 2; at V = 0.5 it decays toward g = 0.",
      hint: "The derivative of g/(1 + g)^2 is (1 - g)/(1 + g)^3.",
      conceptsExplored: ["adaptive-systems-living-circuits-adaptive-dissipation","adaptive-systems-mean-field-phase-transition-order"],
    },
    {
      instruction:
        "Compare with the best a designer could do. For fixed V and r = 1, the edge power P(g) is largest at g = 1, where it equals V^2/4. Compute this maximum for V = 2, 3 and 5 and the fraction of it the adaptive rest point reaches.",
      expectedOutcome:
        "The maxima are 1, 2.25 and 6.25, and the rest points dissipate 1, 2 and 4: fractions 100%, about 89% and 64%. This one-edge toy reaches the maximum only at V = 2 and falls away from it as the drive grows.",
      hint: "Maximum power transfer occurs when the edge resistance equals the source resistance.",
      conceptsExplored: ["adaptive-systems-living-circuits-adaptive-dissipation"],
    },
    {
      instruction:
        "See how wiring decides who is rewarded. Take two edges with conductances 1 and 4. First put them in series carrying the same current I = 2 and compute each edge's power I^2/g. Then put them in parallel across the same potential difference 2 and compute each edge's power g V^2.",
      expectedOutcome:
        "In series the powers are 4 and 1: the weaker edge dissipates more. In parallel they are 4 and 16: the stronger edge dissipates more. A rule that rewards dissipation therefore favours strong or weak edges depending on how flux is routed through the network.",
      hint: "Series edges share current; parallel edges share voltage.",
      conceptsExplored: ["adaptive-systems-living-circuits-adaptive-dissipation","math-effective-resistance-laplacian"],
    },
    {
      instruction:
        "Connect to the paper (arXiv 2506.22017). Say which features of your toy match its abstract and which findings need a network and are the paper's alone.",
      expectedOutcome:
        "You state that the toy shows a dead state below a critical drive and a dissipative state above it. The paper, for living circuits whose architecture changes with the energy dissipated in each edge, finds a phase transition from equilibrium death to a nonequilibrium dissipative state beyond a critical driving potential, through a feedback that saves the weakest edges by routing dissipation through them even though the rule locally rewards the strongest dissipating edges, with near-maximal dissipation and more complex circuits at higher drive.",
      hint: "Rescue of weak edges, near-maximal dissipation and growing complexity are claims about networks, not about one edge.",
      conceptsExplored: ["adaptive-systems-living-circuits-adaptive-dissipation","adaptive-systems-tool-reliance-bistability"],
    },
  ],
};
