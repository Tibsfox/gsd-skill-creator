/**
 * Reinforcement Forgetting Retention Boundary -- adaptive-systems concept (arXiv 18-month scan 2025-2026, Panel A — Behavioural Roots wing).
 *
 * Source: arXiv:2609.38768 (2026).
 *
 * @module departments/adaptive-systems/concepts/reinforcement-forgetting-retention-boundary
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 41 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const reinforcementForgettingRetentionBoundary: RosettaConcept = {
  id: "adaptive-systems-reinforcement-forgetting-retention-boundary",
  name: "Reinforcement Forgetting Retention Boundary",
  domain: 'adaptive-systems',
  description:
    "A memory trace that is strengthened each time its pattern recurs and weakened at every step by a persistent decay settles where the two balance, so what a learner keeps is decided by a competition between exposure and forgetting. In the simplest illustration (this concept's, not the paper's formula) a trace that decays by a factor 1 - lambda per step and gains eta on each exposure has mean level eta*p/lambda at exposure rate p, and survives only if that level clears a threshold. Forgetting is thus a selection mechanism, not merely a failure mode. The paper proposes Repeated Reinforcement with Persistent Forgetting (RPF) dynamics (arXiv 2609.38768, 2026): in an independent-feature model it derives an exposure-selective survival law and a support-dependent retention boundary; in a shared-parameter model forgetting induces spectral filtering over covariance modes; under small-step and norm/coding approximations it yields Minimum Description Length (MDL)-like compression, with controlled experiments in scalar memories and a nonlinear shared network, and the paper concludes that reinforcement and forgetting jointly provide a controllable source of inductive bias beyond neural architecture and scale. Distinct from consolidation granularity, which asks how coarse a consolidated representation should be, this concept gives the dynamical law for which patterns survive at all.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python simulates the scalar traces with a NumPy array: m = (1 - lam) * m + eta * (rng.random(n) < p) for a vector p of exposure rates, repeated over T steps with each post-burn-in state stored as a row of an array M. M.mean(axis=0) is compared with eta * p / lam, and retained = M.mean(axis=0) > theta. For the shared model, np.linalg.eigh of the data covariance gives eigenvalues s, and the filter s / (s + lam) shows which modes survive weight decay.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ keeps the traces in a std::vector<double> and advances them in one loop: m[i] = (1.0 - lam) * m[i] + (bernoulli[i](gen) ? eta : 0.0), with std::bernoulli_distribution holding each pattern's exposure rate. After a burn-in, std::partition splits the indices at the threshold theta, and the retained count is checked against the number of patterns with p above lam * theta / eta.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the trace update is a pure function, (defun step-trace (m exposed) (+ (* (- 1 lam) m) (* eta exposed))), and an exposure history of 0s and 1s is folded with (reduce #'step-trace history :initial-value 0); the product matters because 0 counts as true in Lisp, so (if exposed eta 0) would reinforce on every step. The lists (1 1 0 0) and (0 0 1 1) then return different strengths for equal exposure counts, showing the timing effect of forgetting.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-consolidation-granularity",
      description: "Consolidation granularity treats how a memory compresses experience into slowly changing variables, while the retention boundary supplies the prior question of which recurring patterns outlast persistent forgetting and so remain available to consolidate.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-bounded-synapse-memory-horizon",
      description: "Both make forgetting a designed property of a memory: bounded couplings let the oldest items fade to make room for new ones, while here persistent decay removes whatever is reinforced too rarely.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-dreaming-data-computation-tradeoff",
      description: "Each reads a memory mechanism as a spectral filter: offline dreaming attenuates high-eigenvalue interference modes of the stored-pattern correlation matrix, while persistent forgetting suppresses weakly supported covariance modes and preserves strong shared ones.",
    },
    {
      type: "dependency",
      targetId: "math-exponential-decay",
      description: "The forgetting half of the dynamics is exponential decay, a loss proportional to the current trace strength; a trace settles where repeated reinforcement exactly offsets that proportional loss, and the retention boundary is the exposure rate at which this balance level just reaches the survival threshold.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
