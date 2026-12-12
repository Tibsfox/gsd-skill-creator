/**
 * Ecological Feedback Fixation Suppression -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel D — Biological Roots wing).
 *
 * Source: arXiv:2509.23977 (2025).
 *
 * @module departments/adaptive-systems/concepts/ecological-feedback-fixation-suppression
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 98 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const ecologicalFeedbackFixationSuppression: RosettaConcept = {
  id: "adaptive-systems-ecological-feedback-fixation-suppression",
  name: "Ecological Feedback Fixation Suppression",
  domain: 'adaptive-systems',
  description:
    "Classical population genetics gives a mutation a fixed selection coefficient: a beneficial variant is lost while rare or sweeps to fixation. In a community the advantage can depend on the variant's own frequency: a mutant close to its parent competes mainly with it, gains while rare and loses ground as it spreads, so selection holds the two at an intermediate mix and fixation needs drift against selection, rarer in larger populations. Li, Feng, Goyal and Mehta use dynamical mean-field theory to integrate community ecology into population genetics models (arXiv 2509.23977, 2025). Near an ecological steady state, interactions generate emergent negative frequency-dependent selection between parents and phenotypically similar mutants, characterized even in species-rich communities by a single parameter measuring the strength of ecological feedback. These interactions strongly suppress the fixation of moderately beneficial mutations by promoting prolonged coexistence; the effects strengthen with larger effective population sizes and more open niches, and an estimate from human gut microbiome data is consistent with the predicted negative frequency dependence. Distinct from selection as large-deviation conditioning, which reads selection on a fixed fitness landscape as a tilt of the mutation walk, this concept makes fitness frequency-dependent through community feedback.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python a Moran simulation picks a parent to reproduce with probability weighted by fitness, using rng.choice over the two types with a mutant fitness that falls as the mutant spreads, and a uniformly chosen individual to die; thousands of replicates estimate the fixation probability and the coexistence time. The exact value 1/(1 + sum of np.cumprod(gamma)) is computed alongside for comparison as N grows.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ the replicate loop uses std::mt19937_64 with std::bernoulli_distribution for each Moran step, one fitness-weighted birth and one uniform death, and a small struct holds N, the rare-mutant advantage and the feedback strength. For large N the exact Moran sum is accumulated in log space over a std::vector<double> with a log-sum-exp helper, since products of fitness ratios overflow a double.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the mutant's relative fitness is a closure (lambda (j) ...) of the mutant count j, and fixation probability is a fold: keep a running product of parent-to-mutant fitness ratios, sum the products, take the reciprocal. Exact rationals return small cases as fractions such as 20/81, and a Lotka-Volterra test (invades-p resident invader) shows where the frequency dependence comes from.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-selection-as-large-deviation-conditioning",
      description: "Selection as large-deviation conditioning reads selection on a fixed fitness landscape as a biased ensemble of the mutation-only process; here fitness depends on the mutant's own frequency, so selection holds the lineage at coexistence.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-community-stability-regime-inference",
      description: "Both summarize a species-rich community by a few effective quantities: one reads a stability regime from abundance data, the other a single ecological-feedback parameter that sets frequency-dependent selection on new mutants.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-invasion-criteria-backward-bifurcation",
      description: "Parent and mutant coexist because each can invade the other when rare, the well-mixed invasion criterion; the backward-bifurcation concept shows how spatial heterogeneity can make that criterion an incomplete guide to coexistence.",
    },
    {
      type: "dependency",
      targetId: "math-hamiltonian-large-deviations-quasipotential",
      description: "Escaping the coexistence state against selection is a rare event whose probability decays exponentially in population size, the large-deviation picture with population size playing the role of one over the noise level.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
