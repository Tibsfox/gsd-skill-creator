/**
 * Fast-Noise Slow-Noise Asymmetry try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/fast-noise-slow-noise-asymmetry
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const fastNoiseSlowNoiseAsymmetrySession: TrySessionDefinition = {
  id: "adaptive-systems-fast-noise-slow-noise-asymmetry-first-steps",
  title: "Fast-Noise Slow-Noise Asymmetry: Margins Bought and Margins Lost",
  description:
    "Compute stability factors for one unit by hand, watch fast noise during learning push a marginal unit away from zero, find an intermediate optimum in a toy recall score, and contrast it with slow coupling noise, which only accumulates; then connect to arXiv 2611.00516.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "A unit should store the bit xi = +1 given inputs s = (+1, +1, +1) from other units, with couplings w = (0.5, 0.5, -0.3). Compute its local field h = w·s and its stability factor, the aligned field xi·h divided by the length |w| of the coupling vector.",
      expectedOutcome:
        "h = 0.5 + 0.5 - 0.3 = 0.7 and |w| = √0.59 ≈ 0.768, so the stability factor is 0.7/0.768 ≈ 0.911. It is positive, so the bit is stable, and its size measures how far the unit is from flipping.",
      hint: "The stability factor is positive exactly when the field points the same way as the stored bit; dividing by |w| removes the effect of merely scaling all couplings.",
      conceptsExplored: ["adaptive-systems-fast-noise-slow-noise-asymmetry"],
    },
    {
      instruction:
        "A second unit has w = (0.5, 0.5, -0.95) with the same xi and s. Compute its field and stability factor, then use the Cauchy-Schwarz inequality to find the largest coupling perturbation, by length, that each unit is guaranteed to survive.",
      expectedOutcome:
        "The second unit has h = 0.05, |w| ≈ 1.184 and stability factor ≈ 0.042: stable but marginal. A perturbation dw changes h by dw·s, at most |dw|·√3 in size, so the bit survives any |dw| < h/√3, about 0.404 for the first unit and only about 0.029 for the second. Marginally stable memories are the ones a small structural perturbation erases.",
      hint: "|s| = √3 for three inputs of size 1, and |dw·s| ≤ |dw|·|s|.",
      conceptsExplored: ["adaptive-systems-fast-noise-slow-noise-asymmetry"],
    },
    {
      instruction:
        "Learn with fast noise (this concept's illustration, not the paper's model). On each trial Gaussian noise z with standard deviation 0.2 is added to the marginal unit's field, and the rule w ← w + 0.05·xi·s fires whenever xi·(h + z) ≤ 0. Compute the firing probability and the stability factor after 0, 1, 2 and 3 updates.",
      expectedOutcome:
        "Each update raises h by 0.05·3 = 0.15. The firing probability Φ(-h/0.2) falls from 0.401 (h = 0.05) to 0.159 (h = 0.20), 0.040 (h = 0.35) and 0.006 (h = 0.50), while the stability factor grows from 0.042 to 0.168, 0.291 and 0.410, with w = (0.65, 0.65, -0.80) after three updates. Without noise the rule never fires at h = 0.05 and the unit stays marginal; fast noise keeps it learning until its field clears the noise scale, pushing it away from marginal stability.",
      hint: "Φ is the standard normal distribution function; the rule fires when the noise pushes the field below zero, which happens with probability Φ(-h/σ).",
      conceptsExplored: ["adaptive-systems-fast-noise-slow-noise-asymmetry"],
    },
    {
      instruction:
        "Find the optimum of a toy recall score, again an illustration. Suppose learning with fast-noise amplitude σ raises the field to h(σ) = min(1, 3σ), the cap standing for bounded couplings, and a structural perturbation then lowers it by 0.3. Recall runs under the same noise, so the probability of correct recall is Φ((h(σ) - 0.3)/σ). Evaluate it at σ = 0, 0.1, 0.2, 1/3, 0.5 and 1.",
      expectedOutcome:
        "At σ = 0 the field is 0 and the perturbation leaves -0.3, so recall fails. The score is 0.5 at σ = 0.1, 0.933 at σ = 0.2, 0.982 at σ = 1/3, 0.919 at σ = 0.5 and 0.758 at σ = 1. Below the cap the argument is 3 - 0.3/σ, rising with σ; above it the argument is 0.7/σ, falling. Recall peaks at the intermediate amplitude σ = 1/3: noise buys margin during learning and costs accuracy during recall.",
      hint: "Split the range at σ = 1/3, where 3σ reaches the cap, and see whether the argument of Φ rises or falls on each side.",
      conceptsExplored: ["adaptive-systems-fast-noise-slow-noise-asymmetry"],
    },
    {
      instruction:
        "Now add slow noise instead. After each of 10 later learning episodes every coupling of the stored unit receives independent Gaussian noise of standard deviation σ_s, and the unit is never retrained on its old bit. Starting from h = 1, compute the probability that the field is still positive after the 10 episodes for σ_s = 0.1, 0.2 and 0.4.",
      expectedOutcome:
        "Each episode shifts h by a normal amount of variance 3σ_s^2, so after 10 episodes the shift has standard deviation σ_s·√30. The bit survives with probability Φ(1/(σ_s·√30)): about 0.966 for σ_s = 0.1, 0.819 for 0.2 and 0.676 for 0.4. It only falls as σ_s grows: slow noise is written into the stored couplings and accumulates, and no learning step turns it into margin.",
      hint: "Independent normal shifts add their variances. Fast noise was redrawn at every step and reached the couplings only through the learning rule, but slow noise stays in w.",
      conceptsExplored: ["adaptive-systems-fast-noise-slow-noise-asymmetry","adaptive-systems-bounded-synapse-memory-horizon"],
    },
    {
      instruction:
        "Read the abstract of arXiv 2611.00516 and match each of its claims to a step of your toy, marking what the toy does not show.",
      expectedOutcome:
        "Kurikawa and Kaneko find that synaptic noise degrades memory formation while neural noise stabilizes the network against structural perturbations (steps 3 and 5); that for sequential learning of multiple memories average recall performance is maximized at an intermediate neural-noise amplitude, whereas increasing synaptic noise rapidly degrades memory performance (steps 4 and 5); and, from an adiabatic mean-field framework, an analytical stationary distribution of stability factors revealing that fast neural fluctuations push the system away from marginal stability. Your single-unit toy assumed its margin rule and its cap; the paper derives the distribution for the network.",
      hint: "An adiabatic treatment lets fast neural activity equilibrate while synapses stay fixed, the same timescale separation your toy used by letting fast noise reach the couplings only through the learning rule.",
      conceptsExplored: ["adaptive-systems-fast-noise-slow-noise-asymmetry","math-multiple-time-scales-method"],
    },
  ],
};
