/**
 * Turnpike Property and Strict Dissipativity -- adaptive-systems concept (September-2026 arXiv, Panel B — Control-Theoretic Roots wing).
 *
 * Source: arXiv:2609.02071 (2026).
 *
 * @module departments/adaptive-systems/concepts/turnpike-property-strict-dissipativity
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 17 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const turnpikePropertyStrictDissipativity: RosettaConcept = {
  id: "adaptive-systems-turnpike-property-strict-dissipativity",
  name: "Turnpike Property and Strict Dissipativity",
  domain: 'adaptive-systems',
  description:
    "A turnpike property says that the optimal solutions of an optimization over a dynamical system's trajectories stay close to one reference optimal solution for most of a long horizon, whatever boundary condition is imposed, so a fixed initial state costs only a transient. In its standard form, strict dissipativity is the matching certificate: a storage function whose increase over any step is bounded by the stage cost's excess over the reference cost, less a margin that grows with distance from the reference. The paper (arXiv 2609.02071, 2026) studies simulation error minimization for learning discrete-time nonlinear state-space models, where optimal output sequences emanating from a fixed initial state should approach and remain close to an optimal output sequence of the problem with free initial state. Under a mild reachability condition it establishes equivalence between the cumulative turnpike property, coercivity of the value function, and a tailored notion of strict dissipativity; a cardinality turnpike property it introduces is strictly weaker than the cumulative notion. Distinct from recurrent Lyapunov functions, which certify stability of a given system's trajectories: a turnpike concerns the optimal trajectories of an optimization problem and is characterized by dissipativity of that problem.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python solves the horizon-N fitting problem twice with scipy.optimize.minimize, once with the initial state fixed and once with it free, simulating the model inside the objective. With both optimal output arrays, np.abs(y_fixed - y_free).sum() is the cumulative deviation and np.count_nonzero(np.abs(y_fixed - y_free) > eps) the cardinality; repeating over growing N shows whether both stay bounded as the horizon lengthens.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ stores each optimal output sequence in a std::vector<double>; std::transform_reduce over the fixed-start and free-start sequences sums the absolute gaps and std::count_if counts gaps above eps. A templated dissipation_slack(storage, cost, step) evaluates cost(x,u) - cost_ref + storage(x) - storage(step(x,u)) on a grid; slack above a positive multiple of squared distance to the reference is evidence of strict dissipativity.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the stage cost, storage function and model step are first-class functions, so (dissipation-slack cost storage step) returns a closure of x and u that computes the rotated cost. Gaps between two optimal sequences are (mapcar #'- fixed free); (reduce #'+ (mapcar #'abs gaps)) gives the cumulative deviation and (count-if (lambda (d) (> (abs d) eps)) gaps) the cardinality, and one mapcar over a list of horizons reruns both.",
    }],
  ]),
  relationships: [
    {
      type: "analogy",
      targetId: "adaptive-systems-recurrent-lyapunov-functions",
      description: "A storage function in strict dissipativity plays the role a Lyapunov function plays for stability, but it certifies where the optimal trajectories of a cost stay, not where a given system's trajectories converge.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-functional-identifiability",
      description: "Both concern learning dynamical models from input-output data: identifiability asks whether the data single out the dynamics, while the turnpike analysis tolerates non-unique optima by measuring closeness to the nearest optimal output sequence.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-stochastic-behavioral-predictive-control",
      description: "Predictive control solves a finite-horizon optimization at every step, and turnpike behaviour is a standard tool for explaining why such finite-horizon solutions stay close to long-horizon optimal operation.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-self-tuning-regulator",
      description: "Both involve system identification: the self-tuning regulator fits one-step predictions by least squares inside a running loop, whereas simulation error minimization fits whole simulated output sequences, where the initial-state constraint matters.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-cost-controllability-predictive-control",
      description: "Strict dissipativity certifies a turnpike through a storage function tied to the stage cost's excess over a reference cost, whereas cost controllability in predictive control makes the optimal value decrease along the closed loop once the horizon suits its constant, with no terminal conditions.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
