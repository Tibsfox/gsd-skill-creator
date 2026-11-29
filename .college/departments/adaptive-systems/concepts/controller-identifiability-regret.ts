/**
 * Controller Identifiability Regret -- adaptive-systems concept (September-2026 arXiv, Panel B — Control-Theoretic Roots wing).
 *
 * Source: arXiv:2609.37063 (2026).
 *
 * @module departments/adaptive-systems/concepts/controller-identifiability-regret
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 15 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const controllerIdentifiabilityRegret: RosettaConcept = {
  id: "adaptive-systems-controller-identifiability-regret",
  name: "Controller Identifiability Regret",
  domain: 'adaptive-systems',
  description:
    "An adaptive linear-quadratic regulator controls a noisy linear system while learning the unknown parameter behind its state and input matrices; its regret is the cost accumulated beyond the optimal controller that knows the parameter. Data gathered under the optimal feedback reveal only the closed-loop dynamics, so some parameter directions can be invisible. They are harmless when the optimal gain is unchanged along them; otherwise data from that loop cannot settle which gain is right. The paper calls this condition controller identifiability and studies structured adaptive LQR, where both matrices depend affinely on a common unknown parameter (arXiv 2609.37063, 2026): under suitable regularity conditions on the noise density it yields logarithmic local minimax regret when the gain derivative is nonzero; its failure yields square-root local minimax regret; local minimax regret remains bounded if the nominal gain derivative vanishes; and a certainty-equivalent policy that estimates only the visible parameter component attains the logarithmic upper bound under controller identifiability. Distinct from functional identifiability, which asks whether dynamics can be uniquely recovered from ideal input-output records; this concept adds the control question of whether the unrecoverable part changes the optimal gain.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python solves the Riccati equation with scipy.linalg.solve_discrete_are(A, B, Q, R) and forms the gain K = np.linalg.solve(R + B.T @ P @ B, B.T @ P @ A). Invisible directions are scipy.linalg.null_space of the matrix sending a parameter direction d to the closed-loop change dA(d) - dB(d) @ K. A finite difference of K along each null vector tests controller identifiability: if all are near zero, only the visible part needs estimating.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ stores A, B, Q, R as Eigen::MatrixXd and iterates the Riccati recursion to a fixed point, using an LDLT solve instead of an inverse. The map from parameter direction to closed-loop change is built column by column into a matrix whose kernel(), from Eigen::FullPivLU, spans the invisible directions; a loop re-solves the gain at theta + h * v for each kernel vector v and compares the change with a tolerance.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp a structured model is a closure from theta to (values a b), so a perturbed model is just another closure. (riccati a b q r) iterates p to a fixed point and (gain a b q r) returns (/ (* a b p) (+ r (* b b p))). (invisible-p model k dir) checks that (- a (* b k)) does not move, and (remove-if-not #'gain-moves-p invisible-dirs) lists the hidden directions that break controller identifiability; an empty list means it holds.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-functional-identifiability",
      description: "Functional identifiability asks whether unknown dynamics can be uniquely recovered from ideal input-output records; controller identifiability asks less, only that whatever closed-loop data cannot recover leaves the optimal feedback gain unchanged.",
    },
    {
      type: "dependency",
      targetId: "adaptive-systems-self-tuning-regulator",
      description: "The self-tuning regulator applies the controller that would be optimal if its current least-squares estimates were true; controller identifiability says when a certainty-equivalent policy that estimates only the visible parameter component attains the logarithmic upper bound.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-consistent-model-chasing",
      description: "Consistent model chasing treats adaptive control under adversarial disturbances by tracking the set of models consistent with observations; controller identifiability instead measures regret under random noise and asks which unresolved model differences actually change the controller.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-extremum-seeking-control",
      description: "Extremum seeking optimizes a measured performance without a model of how it depends on the input, so it must probe; controller identifiability tells when hidden parameter directions make an adaptive regulator's closed-loop data insufficient.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-stochastic-controllability-kalman-rank-test",
      description: "Controller identifiability asks whether parameter directions invisible in closed-loop data change the optimal gain for a noisy linear system; the stochastic controllability Kalman rank test asks instead whether admissible controls can steer the state of such a system, answering with finite rank tests.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
