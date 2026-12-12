/**
 * Invasion Criteria Backward Bifurcation -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel D — Biological Roots wing).
 *
 * Source: arXiv:2608.05914 (2026).
 *
 * @module departments/adaptive-systems/concepts/invasion-criteria-backward-bifurcation
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 97 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const invasionCriteriaBackwardBifurcation: RosettaConcept = {
  id: "adaptive-systems-invasion-criteria-backward-bifurcation",
  name: "Invasion Criteria Backward Bifurcation",
  domain: 'adaptive-systems',
  description:
    "Two-species replicator systems are judged by mutual invasion: compute each species' growth rate when rare against the other as resident, and read dominance, coexistence or bistability from the two signs. With well-mixed pairwise interactions the test is complete: the frequency equation generically has at most one interior equilibrium. Invasion rates describe only the boundary states, and a backward bifurcation slips past them: a branch of coexistence states leaves a boundary state on the side where the rare species cannot invade and folds back, so stable coexistence sits beside a locally stable exclusion state. Freire, Gjini and Madec study a replicator whose pairwise invasion fitnesses vary across space, with frequencies evolving under diffusion and advection (arXiv 2608.05914, 2026). Invasion fitnesses become spatial invasion rates, the principal eigenvalues of the linearized operators, and these do not fully determine the qualitative dynamics: spatial heterogeneity can induce a backward bifurcation, generating stable coexistence even where the well-mixed replicator predicts competitive exclusion, and the authors derive an explicit local condition for this mechanism. Distinct from mean-field phase transition order, which separates supercritical from subcritical transitions in interacting-particle systems, this concept meets the subcritical shape, as a backward bifurcation, in replicator ecology, where it escapes the invasion criteria.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python the habitat is a 1D grid: scipy.sparse.diags assembles the diffusion and advection stencil plus the local invasion fitness on the diagonal, and scipy.sparse.linalg.eigs with which='LR' returns the principal eigenvalue, the spatial invasion rate. scipy.optimize.fsolve then follows interior steady states as a parameter sweeps, and the script flags any stable coexistence branch found where that rate is negative.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ the linearized operator is an Eigen::SparseMatrix<double> filled from triplets for the diffusion and advection stencil, and a shifted power iteration returns its principal eigenvalue. Steady states are traced by pseudo-arclength continuation, each point a struct holding the parameter, the frequency profile as an Eigen::VectorXd and a stability flag; a fold shows where the parameter's arclength derivative changes sign.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the bracket of the frequency equation is a closure g, and (classify l1 l2) returns :coexistence, :bistability or :dominance from the two invasion signs. A second function counts sign changes of g on a fine grid of frequencies to list interior equilibria and their stability; a stable interior state where classify said dominance is the signature of a backward bifurcation.",
    }],
  ]),
  relationships: [
    {
      type: "analogy",
      targetId: "adaptive-systems-mean-field-phase-transition-order",
      description: "Mean-field phase transition order separates supercritical from subcritical transitions in interacting-particle systems; a backward bifurcation is the subcritical shape in replicator ecology, where stable coexistence appears while the exclusion state is still locally stable.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-equilibrium-guarantees-versus-learning-dynamics",
      description: "An equilibrium guarantee says where learners could rest but not where their dynamics go; in the same way an invasion rate certifies the local stability of a boundary state without settling which state the system reaches.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-critical-patch-size-nonlocal-dispersal",
      description: "Critical patch size decides persistence by weighing local growth against losses across a habitat boundary; this concept warns that a threshold read at a boundary state of a spatial system can miss coexistence created by a backward bifurcation.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-ecological-feedback-fixation-suppression",
      description: "A parent and a similar mutant that each invade the other when rare coexist, which is the well-mixed invasion criterion at work; this concept shows how spatial heterogeneity can make that criterion incomplete.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
