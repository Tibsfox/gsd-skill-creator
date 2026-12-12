/**
 * Mean-Field Phase Transition Order try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/mean-field-phase-transition-order
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const meanFieldPhaseTransitionOrderSession: TrySessionDefinition = {
  id: "adaptive-systems-mean-field-phase-transition-order-first-steps",
  title: "Phase Transition Order: Read the Jump from the Bifurcation",
  description:
    "Work from products of cosines to a pencil-and-paper normal form and its free energy, and see why a subcritical first bifurcation goes with a kink in the minimum free energy. The last step connects this to the threshold reported for the Noisy Mean-Field Transformer model (arXiv 2510.20094, 2025).",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Write cos(θ)·cos(θ) and cos(θ)·cos(2θ) as sums of cosines. Then say what a product of two functions on the circle does to their Fourier coefficients.",
      expectedOutcome:
        "cos(θ)cos(θ) = 1/2 + (1/2)cos(2θ) and cos(θ)cos(2θ) = (1/2)cos(θ) + (1/2)cos(3θ). Modes j and k feed modes j+k and |j−k|: a product of functions is a convolution of coefficient sequences, so an equation containing a product of the density with a term linear in the density is quadratic in the Fourier coefficients.",
      hint: "Use cos(a)cos(b) = (1/2)cos(a−b) + (1/2)cos(a+b).",
      conceptsExplored: ["adaptive-systems-mean-field-phase-transition-order","math-trig-functions"],
    },
    {
      instruction:
        "Textbook case: with attraction −cos(θ) between particles, a stationary density is proportional to exp(β r cos θ), where r must equal that density's own mean of cos θ. For small r this self-consistency reads r = (β/2) r − (β³/16) r³. Find where a nonzero solution appears and its size at β = 2.2.",
      expectedOutcome:
        "r = 0 solves the equation for every β (the uniform state). Dividing by r gives r² = 8(β − 2)/β³, which is positive only for β > 2, so the ordered branch leaves the uniform state at β = 2 with zero amplitude. At β = 2.2 the truncated expansion gives r² ≈ 0.150, so r ≈ 0.39.",
      hint: "2.2³ = 10.648 and 8 × 0.2 = 1.6.",
      conceptsExplored: ["adaptive-systems-mean-field-phase-transition-order","math-wasserstein-gradient-flow-langevin"],
    },
    {
      instruction:
        "Abstract the pattern into the amplitude equation dm/dt = μ m − m³, where μ measures distance past the critical point. List the equilibria and evaluate the nonzero one at μ = 0.01 and μ = 0.04.",
      expectedOutcome:
        "Equilibria are m = 0 and, for μ > 0, m = ±√μ. At μ = 0.01 the amplitude is 0.1 and at μ = 0.04 it is 0.2: the ordered state grows continuously from zero. This is a supercritical bifurcation and the transition is continuous.",
      hint: "Factor m(μ − m²) = 0.",
      conceptsExplored: ["adaptive-systems-mean-field-phase-transition-order"],
    },
    {
      instruction:
        "Flip the sign of the cubic term and add a stabilising fifth-order term: dm/dt = μ m + m³ − m⁵. Solve for the nonzero equilibria as a quadratic in m². For which μ do they exist, and what is the amplitude where they first appear?",
      expectedOutcome:
        "m² = (1 ± √(1 + 4μ))/2, which is real only for μ ≥ −1/4. At μ = −1/4 the branch is born with m² = 1/2, so m ≈ 0.707, already far from zero. For −1/4 < μ < 0 the state m = 0 is still stable and so is the larger nonzero branch: two stable states coexist. This is the subcritical case.",
      hint: "Set s = m² and solve s² − s − μ = 0.",
      conceptsExplored: ["adaptive-systems-mean-field-phase-transition-order","adaptive-systems-tool-reliance-bistability"],
    },
    {
      instruction:
        "The subcritical equation is dm/dt = −F'(m) for F(m) = −μ m²/2 − m⁴/4 + m⁶/6. Find the μ at which a nonzero state has the same free energy as m = 0, by solving F(m) = 0 and F'(m) = 0 together.",
      expectedOutcome:
        "F' = 0 gives m⁴ − m² − μ = 0 and F = 0 gives m⁴ − (3/2)m² − 3μ = 0. Subtracting gives m² = −4μ, and substituting back gives 16μ² + 3μ = 0, so μ = −3/16 and m² = 3/4, m ≈ 0.866. At μ = −3/16 the global minimiser jumps from m = 0 to m ≈ 0.866: a discontinuous transition, occurring before the uniform state loses stability at μ = 0.",
      hint: "Multiply F = 0 by 6/m² and F' = 0 by 1/m to get two quadratics in m².",
      conceptsExplored: ["adaptive-systems-mean-field-phase-transition-order"],
    },
    {
      instruction:
        "Compare the minimum free energy as a function of μ in the two cases. Supercritical: F = −μ m²/2 + m⁴/4. Subcritical: F from the previous step. Compute the slope of the minimum value on each side of the transition (the slope equals −m²/2 at the minimiser).",
      expectedOutcome:
        "Supercritical: the minimum is 0 for μ ≤ 0 and −μ²/4 for μ > 0, with slope −μ/2 tending to 0 at μ = 0, so the map is differentiable there. Subcritical: the minimum is 0 for μ ≤ −3/16 and its slope just to the right is −(3/4)/2 = −3/8, against 0 on the left. The minimum free energy has a kink exactly where the minimiser jumps.",
      hint: "The explicit μ-dependence of F is only the term −μ m²/2; at a minimiser the dependence through m contributes nothing to the slope.",
      conceptsExplored: ["adaptive-systems-mean-field-phase-transition-order","math-wasserstein-gradient-flow-langevin"],
    },
    {
      instruction:
        "Connect to the paper. In your normal form, which coefficient decided the order of the transition, and what do the authors report for the Noisy Mean-Field Transformer model?",
      expectedOutcome:
        "The sign of the cubic coefficient decided it: negative gave a supercritical bifurcation and a continuous transition, positive a subcritical one and a jump. The paper derives the bifurcation shapes from a quadratic system over Fourier coefficients, identifies discontinuous phase transitions with points of non-differentiability of the minimum free energy map, and determines the exact threshold β_0≃2.447 separating continuous and discontinuous phase transitions in that model, the same threshold at which the first bifurcation changes from supercritical to subcritical.",
      hint: "The toy model's cubic sign plays the role that the inverse temperature threshold plays in the paper's model.",
      conceptsExplored: ["adaptive-systems-mean-field-phase-transition-order","math-equivariant-hopf-wave-selection"],
    },
  ],
};
