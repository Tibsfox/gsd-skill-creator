/**
 * Bounded Synapse Memory Horizon -- adaptive-systems concept (arXiv 18-month scan 2025-2026, Panel C — Physical-Systems Roots wing).
 *
 * Source: arXiv:2611.08258 (2026).
 *
 * @module departments/adaptive-systems/concepts/bounded-synapse-memory-horizon
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 62 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const boundedSynapseMemoryHorizon: RosettaConcept = {
  id: "adaptive-systems-bounded-synapse-memory-horizon",
  name: "Bounded Synapse Memory Horizon",
  domain: 'adaptive-systems',
  description:
    "A store that adds every item to the same couplings without limit fails all at once: the Hopfield network, beyond a critical number of stored patterns, falls into total confusion and retrieves none. Bounding each coupling changes the failure mode. Each new pattern still pushes every coupling, but one at its bound cannot move further, so recent items overwrite the oldest. Lepre gives a thermodynamic description of this Hopfield-Parisi model (arXiv 2611.08258, 2026): the network is equivalent to a Hopfield model whose patterns are weighted according to their age, superimposed on a Sherrington-Kirkpatrick spin glass, both governed by the synaptic bound, so a larger bound makes the memory longer but also noisier. Solving the replica-symmetric equations at finite temperature gives the phase diagram and the memory horizon, the largest age at which a pattern can still be retrieved. Forgetting acts on the signal alone, the noise being the same for patterns of every age, and the horizon is maximal at an intermediate bound essentially insensitive to temperature. Distinct from agent memory consolidation, which treats decay as an explicit operation on stored records; here the write rule itself produces age-ordered forgetting.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python simulates the write rule on a NumPy integer matrix: for each new pattern xi, J = np.clip(J + np.outer(xi, xi), -A, A). After a long stream, cue each recent pattern, iterate s = np.sign(J @ s) and record the overlap against the pattern's age. Plotting overlap versus age for several bounds A shows a cliff at the memory horizon, and a collections.deque with maxlen keeps only the patterns recent enough to test.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ keeps the couplings in a std::vector<int8_t>, since a bounded synapse fits in one byte, and applies std::clamp(J[i*N+j] + xi[i]*xi[j], -A, A) on every write. A std::deque of recent patterns supplies cues indexed by age. For each bound A the program reports the largest age whose retrieval overlap stays above a chosen threshold, which is the memory horizon, so the best A is found by a plain loop.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "Lisp states the single-coupling model as a Markov chain on the integers from -A to A: (defun clip-step (j x a) (max (- a) (min a (+ j x)))). Applying the expected-value recursion to the list of states k times gives the retained signal of a write of age k exactly, as rationals, with no simulation noise. A short loop over A prints signal, stationary variance and their ratio for each age.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-consolidation-granularity",
      description: "Consolidation granularity asks how much experience to compress into slowly changing variables; the bounded-synapse horizon shows a write rule in which one parameter, the coupling bound, sets how far back retained experience reaches and how noisy it is.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-reinforcement-forgetting-retention-boundary",
      description: "Both treat forgetting as a mechanism with a sharp limit: there a pattern persists only when repeated exposure exceeds a boundary, while here each pattern is written once and its age alone decides whether it lies inside the horizon.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-dreaming-data-computation-tradeoff",
      description: "Dreaming reduces interference between stored patterns in a separate offline phase, whereas bounded synapses limit interference at write time by letting new patterns overwrite the oldest, with no offline phase at all.",
    },
    {
      type: "analogy",
      targetId: "math-exponential-decay",
      description: "For one coupling clipped at 1 and pushed up or down at random by each write, the expected trace of a write halves with every later write: a geometric decay in age, like a cooling curve.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-critical-load-for-stability",
      description: "Bounded synapse memory horizon replaces the Hopfield network's all-at-once confusion with age-ordered forgetting, measured by the oldest retrievable pattern; critical load for stability instead separates how many fixed points an attractor memory can hold from how many stay stable.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
