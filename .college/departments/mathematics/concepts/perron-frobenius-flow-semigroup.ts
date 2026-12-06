/**
 * Perron-Frobenius Flow Semigroup -- mathematics concept (July-2026 arXiv, Calculus wing).
 *
 * Source: arXiv:2607.07331 (2026).
 *
 * @module departments/mathematics/concepts/perron-frobenius-flow-semigroup
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 36 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const perronFrobeniusFlowSemigroup: RosettaConcept = {
  id: "math-perron-frobenius-flow-semigroup",
  name: "Perron-Frobenius Flow Semigroup",
  domain: 'mathematics',
  description:
    "A flow moves points; its Perron-Frobenius semigroup moves densities. For a system dx/dt = f(x) with solution map phi_t, the operator P_t sends a density rho to the density of the transported mass: P_t rho gives a set the mass rho gave to the points flowing into it. The family is linear even when f is nonlinear, obeys P_(s+t) = P_s P_t, keeps non-negative densities non-negative, never increases the L1 norm, and is dual to the Koopman operator on observables. It is strongly stable when P_t rho tends to zero in norm for every rho; a set is an almost global attractor when it attracts all initial states except a set of Lebesgue measure zero. The paper proves this semigroup is a positive strongly continuous semigroup of contractions, and that an invariant set is an almost global attractor if and only if certain Perron-Frobenius semigroups associated to the nonlinear system are strongly stable, allowing trajectories with finite escape time (arXiv 2607.07331, 2026). Distinct from Perron-Frobenius centrality, the dominant-eigenvector theorem for non-negative matrices used to rank nodes; this concept adds a density-transporting operator semigroup whose stability decides attractivity.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In numpy the operator is approximated by the Ulam method: cut a bounded window into boxes, push sample points from each box through scipy.integrate.solve_ivp for time t, and count landings to fill a matrix M with M[j, i] the fraction of box i landing in box j. Column sums are at most 1 because mass can leave the window. Iterating rho = M @ rho and summing rho over boxes away from the invariant set shows whether that mass drains to zero.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ builds the same Ulam matrix as an Eigen::SparseMatrix of doubles from triplets, with a boost::numeric::odeint runge_kutta4 stepper advancing sample points from each box. One time step is a sparse matrix-vector product on an Eigen::VectorXd of box masses. Assertions that every entry is non-negative and every column sum is at most 1 check positivity and contraction; a loop logs the L1 norm of the mass outside a chosen neighbourhood.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the flow is a closure and the operator a higher-order function: (transfer rho inverse-flow jacobian s) returns (lambda (x) (* (funcall rho (funcall inverse-flow x s)) (funcall jacobian x s))). The semigroup law becomes a testable identity: transfer over s then over u must agree with one transfer over (+ s u) at sample points. A symbolic differentiator can derive the generator, minus the derivative of the product f times rho.",
    }],
  ]),
  relationships: [
    {
      type: "analogy",
      targetId: "math-perron-frobenius-centrality",
      description: "Both rest on positivity of a linear operator: there a non-negative matrix whose power iteration converges to a positive eigenvector, here a positive semigroup on densities whose long-time decay signals attractivity of the flow.",
    },
    {
      type: "dependency",
      targetId: "math-exponential-decay",
      description: "The linear flow dx/dt = -kx is the smallest worked case: its semigroup rescales a density by e^(kt) while squeezing it toward zero, and strong stability generalises scalar decay to operators.",
    },
    {
      type: "cross-reference",
      targetId: "math-optimal-transport",
      description: "The Perron-Frobenius operator is the pushforward of a density by the time-t flow map, the same pushforward that constrains a Monge transport map, except the map is fixed by the dynamics rather than optimised.",
    },
    {
      type: "cross-reference",
      targetId: "elec-region-of-attraction-estimation",
      description: "A region of attraction is the set of initial states that converge; almost global attractivity says that set misses only a Lebesgue-null set, and the semigroup criterion tests this by tracking densities rather than individual trajectories.",
    },
    {
      type: "analogy",
      targetId: "math-thermodynamic-formalism-birkhoff-spectrum",
      description: "As the Perron-Frobenius flow semigroup decides almost global attractivity by moving densities instead of points, the thermodynamic formalism of the Birkhoff spectrum computes the dimension of level sets of orbit averages by a supremum over invariant measures of a map.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-koopman-generator-edmd-approximation",
      description: "The Perron-Frobenius semigroup is linear on densities and dual to the Koopman operator on observables; Koopman generator EDMD approximation uses the linear action on observables, so that identifying the dynamics from data becomes linear regression over a finite dictionary.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-self-consistent-adaptive-equilibrium",
      description: "The Perron-Frobenius semigroup moves densities along a system's flow and decides attractivity by its stability; a self-consistent adaptive equilibrium concerns a coupled system in which state distribution and controller parameters evolve together through a self-consistent transfer operator.",
    },
    {
      type: "cross-reference",
      targetId: "math-yaglom-limits-open-dynamical-systems",
      description: "The Perron-Frobenius semigroup transports densities without increasing their L1 norm and is strongly stable when they tend to zero; Yaglom limits of open dynamical systems concern a transfer operator that deletes mass entering a hole, whose renormalised densities converge under a spectral gap.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
