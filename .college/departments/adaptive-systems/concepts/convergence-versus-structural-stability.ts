/**
 * Convergence Versus Structural Stability -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel B — Control-Theoretic Roots wing).
 *
 * Source: arXiv:2610.10993 (2026).
 *
 * @module departments/adaptive-systems/concepts/convergence-versus-structural-stability
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 79 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const convergenceVersusStructuralStability: RosettaConcept = {
  id: "adaptive-systems-convergence-versus-structural-stability",
  name: "Convergence Versus Structural Stability",
  domain: 'adaptive-systems',
  description:
    "A dynamical system can send almost every initial state to one attracting pattern and still be fragile. Convergence is a property of the system as given; structural stability asks that every sufficiently small perturbation of the system keep its whole phase portrait, the equilibria, cycles and connections between them, unchanged up to a continuous change of coordinates. The classical sufficient condition is Morse-Smale dynamics: all recurrent behaviour lies in finitely many hyperbolic equilibria and periodic orbits, whose stable and unstable manifolds meet transversally; on a compact manifold such systems are structurally stable. Buescu, D'Aniello and Oliveira (arXiv 2610.10993, 2026) establish a sharp criterion for Morse-Smale dynamics of relative phases in discrete-time oscillator networks: almost every initial configuration approaches a unique stable phase pattern and the dynamics persist under small perturbations. It covers chains and networks with additional weak links and extends to continuous time and more general interactions; they also construct networks that converge to a single attracting pattern but fail to retain their global dynamics under perturbations. Distinct from the chain-recurrent decomposition of a flow into recurrent and gradient-like parts, this concept asks whether that global picture survives perturbation.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, a phase-locked pattern of a discrete-time oscillator network is a fixed point of the relative-phase map, found with scipy.optimize.fsolve, and numpy.linalg.eigvals of its Jacobian tests hyperbolicity (no multiplier of modulus 1). A script iterates random initial phases to estimate the basin of the stable pattern, then perturbs the coupling matrix slightly and checks that the count and type of fixed points stay the same.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++, Eigen::EigenSolver<Eigen::MatrixXd> returns the multipliers of the Jacobian at each phase-locked pattern, kept in a std::vector of structs holding the phases and the number of multipliers outside the unit circle. A loop over small random perturbations of the coupling matrix re-solves for the patterns by Newton's method and flags any change in that list, or any multiplier drifting to modulus 1.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp, a phase portrait is data: a list of critical elements, each a plist such as (:name p1 :index 1), plus connections such as (p1 . p2). A function compares two portraits by matching names, indices and connections, and a transversality check for equilibria of a flow requires index(p) > index(q) for each connection from p to q, so saddle-to-saddle links of equal index are flagged as fragile.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "adaptive-systems-chain-recurrence-complete-lyapunov-functions",
      description: "The chain-recurrent decomposition splits a flow into recurrent parts joined by gradient-like motion; Morse-Smale dynamics requires those parts to be finitely many hyperbolic equilibria or cycles joined transversally, which makes the picture persist under small perturbations.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-recurrent-lyapunov-functions",
      description: "A Lyapunov-type certificate proves that trajectories of the given system converge; structural stability asks more, that the global phase portrait persist under small perturbations, which convergence to one attracting pattern does not guarantee.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-climate-learnability-distribution-forecasts",
      description: "Climate learnability assumes the true system is structurally stable so that a C^1-close learned model can forecast its statistics; this concept spells out what that assumption demands and why convergence alone does not supply it.",
    },
    {
      type: "cross-reference",
      targetId: "math-equivariant-hopf-wave-selection",
      description: "At a Hopf bifurcation a complex eigenvalue pair crosses the imaginary axis, so the equilibrium is not hyperbolic and the system is not Morse-Smale; parameter values on either side have different phase portraits, the mark of structural instability.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
