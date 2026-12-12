/**
 * Recurrent Lyapunov Functions -- adaptive-systems concept (August-2026 arXiv scan, Panel B — Control-Theoretic Roots wing).
 *
 * Source: arXiv:2608.26447 (2026).
 *
 * @module departments/adaptive-systems/concepts/recurrent-lyapunov-functions
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 10 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const recurrentLyapunovFunctions: RosettaConcept = {
  id: "adaptive-systems-recurrent-lyapunov-functions",
  name: "Recurrent Lyapunov Functions",
  domain: 'adaptive-systems',
  description:
    "Lyapunov's direct method certifies stability of a dynamical system by exhibiting a function that never increases along trajectories, which forces every sub-level set of the function to be forward invariant: a trajectory that starts inside never leaves. A recurrent Lyapunov function relaxes invariance to recurrence: a trajectory that starts in a sub-level set may leave it, provided it returns within a finite time. The relaxation matters because a function whose sub-level sets must all trap the trajectories is hard to find. Siegelmann, Paganini and Mallada show that, under mild conditions, recurrent Lyapunov functions guarantee stability, with stronger notions yielding asymptotic and exponential stability, and give norm-based converse theorems: under the corresponding stability conditions, any norm is a recurrent Lyapunov function for their practical versions (arXiv 2608.26447, 2026). Their GPU-based algorithms certify (practical) stability from trajectory data alone, and certifying stability up to an ε-neighborhood needs only O(log(1/ε)) trajectory evaluations, with constants growing as the certified decay rate nears the true one. Distinct from region-of-attraction estimation, which certifies convergence through a Lyapunov sub-level set that must be invariant; this concept relaxes invariance to recurrence, which also permits certification from trajectory data alone.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python checks recurrence on sampled data with NumPy. Stack N initial states on a level set of V = np.linalg.norm, roll them forward together into an array of shape (N, tau + 1, n), and evaluate V along the last axis. The level set passes when (V[:, 1:] <= c).any(axis=1).all() is True, meaning every sampled trajectory re-enters within tau steps; V.max() / c reports the worst excursion. Replacing np.linalg.norm with torch.linalg.norm runs the same test on GPU tensors.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ keeps the sampled states in an Eigen::MatrixXd with one column per trajectory and advances all columns with the step map in a loop. For each column it records the first step k >= 1 at which x.lpNorm<Eigen::Infinity>() <= c; std::max over columns gives the return time, and a column that never returns within the horizon rejects the candidate level. A small struct reports the return time and the worst excursion ratio.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp a trajectory is the list produced by iterating the step function, (orbit f x0 tau). The test (returns-within-p v c orbit) asks whether (some (lambda (x) (<= (funcall v x) c)) (rest orbit)) holds, and a level c is recurrent on a sample when every such test is true. Because v is passed as a function, swapping the max norm for the sum norm changes one argument, mirroring the fact that any norm can be the candidate.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-lyapunov-gradient-stability",
      description: "Both descend from Lyapunov's stability theory but use different objects: gradient stability reads the top Lyapunov exponent of a Jacobian product, while this concept uses a certificate function whose sub-level sets trajectories must revisit.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-stochastic-behavioral-predictive-control",
      description: "Both put trajectory data where an analytic object used to stand: behavioral predictive control predicts future signals by conditioning on recorded trajectories instead of an identified model, while recurrence-based verification certifies stability from trajectory data alone, without constructing a Lyapunov function.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-extremum-seeking-control",
      description: "Perturbation-based extremum seeking settles into a neighbourhood of the unknown optimum instead of at it, a practical-stability property; recurrence-based certificates address such neighbourhood guarantees and can be checked from closed-loop trajectories alone.",
    },
    {
      type: "dependency",
      targetId: "math-exponential-decay",
      description: "Exponential stability bounds the state norm by an exponential-decay envelope, and a quantity that shrinks by a fixed factor per return reaches an ε-neighborhood after a number of returns proportional to log(1/ε).",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-turnpike-property-strict-dissipativity",
      description: "A recurrent Lyapunov function tolerates a trajectory leaving a sub-level set provided it returns within a finite time, much as the turnpike property, certified by strict dissipativity, requires optimal solutions to stay near a reference optimal solution only for most of a long horizon.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-nonlinear-filter-stability-duality",
      description: "Recurrent Lyapunov functions ease the search for a stability certificate by letting trajectories leave a sub-level set and return within a finite time; nonlinear filter stability duality instead takes its Lyapunov function from the value function of a dual optimal control problem.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-optimization-algorithms-as-feedback-systems",
      description: "Recurrent Lyapunov functions certify stability of a dynamical system from trajectory data alone, whereas the view of optimization algorithms as feedback systems treats the update rule of a first-order method as the dynamical system and computes a robust-stability certificate by semidefinite programming.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-chain-recurrence-complete-lyapunov-functions",
      description: "Recurrent Lyapunov functions relax forward invariance of sub-level sets to return within a finite time and, under mild conditions, still guarantee stability, while chain recurrence complete Lyapunov functions, by Conley's theorem, mark the chain recurrent set as where dynamics fails to be gradient-like.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-sample-coverage-iss-certificate",
      description: "Recurrent Lyapunov functions ease the certificate search by relaxing invariance to recurrence; the sample coverage ISS certificate instead keeps forward invariance for a learned Lyapunov function, certified from the maximum sampled violation and a Lipschitz bound without a separate counterexample search.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
