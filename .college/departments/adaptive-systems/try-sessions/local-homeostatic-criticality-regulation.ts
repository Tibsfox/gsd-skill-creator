/**
 * Local Homeostatic Criticality Regulation try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/local-homeostatic-criticality-regulation
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const localHomeostaticCriticalityRegulationSession: TrySessionDefinition = {
  id: "adaptive-systems-local-homeostatic-criticality-regulation-first-steps",
  title: "Local Homeostasis: Steering a Deep Chain to Criticality",
  description:
    "Build a toy chain of layers whose gains are adjusted only from each layer's own output and watch the global perturbation growth rate go to zero from both sides, a toy version of the regulation Vock and Meisel demonstrate in deep neural networks (arXiv 2608.28431, 2026).",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Start with a chain of 10 layers in which every layer multiplies a small perturbation by the same gain g. Starting from size 1, compute the perturbation's size after 10 layers for g = 0.9, 1.0 and 1.1, and the finite-time Lyapunov exponent (1/10) ln(growth) for each.",
      expectedOutcome:
        "0.9^10 ≈ 0.349, 1.0^10 = 1 and 1.1^10 ≈ 2.594. The exponents are ln 0.9 ≈ -0.105, 0 and ln 1.1 ≈ 0.095: negative is subcritical (perturbations die out), positive is supercritical (they grow), and zero is critical, where a perturbation is passed on at constant size.",
      hint: "For a uniform chain the exponent is just ln g, whatever the depth.",
      conceptsExplored: ["adaptive-systems-local-homeostatic-criticality-regulation","adaptive-systems-lyapunov-gradient-stability"],
    },
    {
      instruction:
        "Push the same chain to 50 layers and compare the three gains again.",
      expectedOutcome:
        "0.9^50 ≈ 0.0052 and 1.1^50 ≈ 117.4, so a gain only 10 percent off critical shrinks perturbations about 194-fold or grows them about 117-fold over 50 layers, while g = 1 keeps them at size 1. Depth turns small departures from criticality into vanishing or exploding signals.",
      hint: "Compute 50 ln g and exponentiate: 50 x (-0.1054) ≈ -5.27 and 50 x 0.0953 ≈ 4.77.",
      conceptsExplored: ["adaptive-systems-local-homeostatic-criticality-regulation","adaptive-systems-lyapunov-gradient-stability"],
    },
    {
      instruction:
        "Make it adaptive with a toy local rule chosen for this exercise: a two-layer chain with input activity 1, layer outputs r1 = w1 and r2 = w1 w2, and after each forward pass every gain updated from its own layer's output only, w_l <- w_l + 0.2 (1 - r_l). Start supercritical at w1 = w2 = 1.5 and do two updates by hand.",
      expectedOutcome:
        "Pass 1: r1 = 1.5 and r2 = 2.25, giving w1 = 1.4 and w2 = 1.25. Pass 2: r1 = 1.4 and r2 = 1.75, giving w1 = 1.32 and w2 = 1.1. The per-layer exponent (ln w1 + ln w2)/2 falls from about 0.405 to 0.280 to 0.186.",
      hint: "Layer 2 sees only r2; it never needs to know w1, even though r2 depends on it.",
      conceptsExplored: ["adaptive-systems-local-homeostatic-criticality-regulation"],
    },
    {
      instruction:
        "Repeat from a subcritical start, w1 = w2 = 0.5, then iterate both runs about 60 times in code. Where do the gains and the exponent end up?",
      expectedOutcome:
        "From 0.5 the first two updates give (0.6, 0.65) and then (0.68, 0.772), with the exponent rising from about -0.693 through -0.471 to -0.322. Both runs converge to w1 = w2 = 1, with outputs equal to the input activity and exponent 0: a common critical state reached from either side.",
      hint: "Near the fixed point each gain's error shrinks by a factor of about 0.8 per update.",
      conceptsExplored: ["adaptive-systems-local-homeostatic-criticality-regulation"],
    },
    {
      instruction:
        "Explain why a rule that never measures a global quantity fixed the global exponent. Write the chain's per-layer exponent in terms of the input activity r0 and the output activity r_L.",
      expectedOutcome:
        "The exponent is (1/L) sum of ln w_l = (1/L) ln(r_L/r0). Each local rule holds its own layer's output at the set point 1, which forces r_L = r0 = 1 and the exponent to zero. Local set points on activity pin the global growth rate; conserved activity propagation and a vanishing exponent are the same condition here.",
      hint: "In a linear chain, the product of the gains is the ratio of output activity to input activity.",
      conceptsExplored: ["adaptive-systems-local-homeostatic-criticality-regulation","adaptive-systems-infinitesimal-period-homeostasis"],
    },
    {
      instruction:
        "Add a training push. In a single layer with update w <- w + eta (1 - w) + 0.02, where the constant 0.02 stands for a drift toward larger gains, find the fixed point for eta = 0.2 and eta = 0.5, and the gain after 100 steps from w = 1 when eta = 0.",
      expectedOutcome:
        "Setting eta (1 - w) + 0.02 = 0 gives w = 1 + 0.02/eta: 1.1 for eta = 0.2 (exponent ln 1.1 ≈ 0.095) and 1.04 for eta = 0.5 (exponent ≈ 0.039). Without homeostasis the gain climbs by 0.02 per step and reaches 3.0 after 100 steps. Homeostasis holds the gain near critical while the push keeps some ground, a toy picture of a competition between regulation and the task.",
      hint: "The stronger the homeostatic rate eta, the smaller the offset 0.02/eta it leaves.",
      conceptsExplored: ["adaptive-systems-local-homeostatic-criticality-regulation"],
    },
    {
      instruction:
        "Connect to the paper. State what Vock and Meisel's rule uses, what it achieves without global measurement and what happens when it is combined with gradient-based learning; then contrast it with selection-mutation self-organized criticality.",
      expectedOutcome:
        "Their rule strengthens or weakens individual synapses using only the activity of the postsynaptic neuron, with activity inferred from responses across inputs; without measuring any global network property it drives networks from subcritical and supercritical starts toward a common critical state with conserved activity propagation and a vanishing largest finite-time Lyapunov exponent. With gradient-based learning it counteracts the training-induced drift toward supercritical dynamics, while revealing a competition between dynamical regulation and task optimization. Unlike selection-mutation self-organized criticality, no member is replaced: one network regulates itself.",
      hint: "The toy rule of steps 3 to 6 is an illustration, not the paper's rule; keep the two apart.",
      conceptsExplored: ["adaptive-systems-local-homeostatic-criticality-regulation","adaptive-systems-selection-mutation-self-organized-criticality"],
    },
  ],
};
