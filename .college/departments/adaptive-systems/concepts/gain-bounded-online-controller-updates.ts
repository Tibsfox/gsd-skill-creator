/**
 * Gain-Bounded Online Controller Updates -- adaptive-systems concept (arXiv 18-month scan 2025-2026, Panel B — Control-Theoretic Roots wing).
 *
 * Source: arXiv:2603.22469 (2026).
 *
 * @module departments/adaptive-systems/concepts/gain-bounded-online-controller-updates
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 45 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const gainBoundedOnlineControllerUpdates: RosettaConcept = {
  id: "adaptive-systems-gain-bounded-online-controller-updates",
  name: "Gain-Bounded Online Controller Updates",
  domain: 'adaptive-systems',
  description:
    "A feedback loop whose controller is retuned while it runs is a switched system: every controller in the sequence may stabilise the plant on its own, yet replacing one with another can destabilise the closed loop, because stability of each frozen loop says nothing about the transients that switching injects. A gain-based certificate avoids this. Treat each controller as a causal operator with a bounded ℓ_p-gain, the worst-case ratio of output size to input size, and permit an update only when a condition on those gains holds, so that the bound on the loop survives the change. Saccani, Furieri and Ferrari-Trecate (arXiv 2603.22469, 2026) derive such conditions for nonlinear, neural-network-based controllers and obtain two practical update schemes, time-scheduled and state-triggered, that guarantee the closed loop remains ℓ_p-stable after any number of updates. Their analysis shows that stability is decoupled from controller optimality, allowing approximate or early-stopped controller synthesis, and they report consistent performance improvements over static and naive online baselines while guaranteeing stability. Distinct from absolute-stability tests such as the circle criterion, which certify one fixed loop against a class of static nonlinearities; this concept adds conditions on when the controller itself may be replaced during operation.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python makes the failure concrete with numpy: A1 = [[0,2],[0,0]] and A2 = [[0,0],[2,0]] each have spectral radius 0 by np.linalg.eigvals, yet alternating them doubles the state norm every step. Replacing the eigenvalue test by the induced gain np.linalg.norm(A, 2) gives a certificate that composes: if every candidate has gain below 1, any switching sequence contracts, which a ten-line loop confirms.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ represents each controller as a class with a virtual step(y) method and a stored gain bound, held in a std::unique_ptr<Controller>. An UpdateGuard object owns the active controller and exposes try_swap(next, state, t), which commits the swap only when its gain test and its timer or state-norm trigger pass, and otherwise keeps the old one. The control loop never checks optimality, only the guard's inequality.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp a controller is a closure paired with its gain bound: (cons gain (lambda (y) ...)). Updating is a higher-order function (swap-when ok? old new) that returns new if the predicate ok? holds for the current time or state and old otherwise, so time-scheduled and state-triggered schemes differ only in the predicate passed. Folding swap-when over a stream of candidates gives the running loop.",
    }],
  ]),
  relationships: [
    {
      type: "analogy",
      targetId: "adaptive-systems-two-gate-guardrail",
      description: "Both state conditions under which a system may modify its own policy without losing a guarantee: the two-gate guardrail preserves PAC learnability across self-modification, while gain-bounded updates preserve closed-loop stability across controller replacements.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-system-level-closed-loop-parametrization",
      description: "System-level parametrization makes the closed-loop map the design variable so stability becomes a constraint on it; gain-bounded updates ask when one such closed-loop map may be exchanged for another while the loop is running.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-recurrent-lyapunov-functions",
      description: "Recurrent Lyapunov functions certify stability of one fixed dynamical system from a function whose sub-level sets trajectories may leave but must re-enter within a finite time; the gain condition instead bounds input-output size and is built to survive changes of the controller.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-optimization-algorithms-as-feedback-systems",
      description: "Both treat a component only through an input-output bound: the optimization concept closes a loop around a gradient known by its class, and here each controller is known by its gain, so guarantees do not depend on its internals.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
