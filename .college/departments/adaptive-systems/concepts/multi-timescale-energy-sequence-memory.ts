/**
 * Multi-Timescale Energy Sequence Memory -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel C — Physical-Systems Roots wing).
 *
 * Source: arXiv:2510.24965 (2025).
 *
 * @module departments/adaptive-systems/concepts/multi-timescale-energy-sequence-memory
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 74 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const multiTimescaleEnergySequenceMemory: RosettaConcept = {
  id: "adaptive-systems-multi-timescale-energy-sequence-memory",
  name: "Multi-Timescale Energy Sequence Memory",
  domain: 'adaptive-systems',
  description:
    "A Hopfield-type associative memory stores patterns as minima of a fixed energy, so its state settles and stays: it recalls but cannot step through a sequence. Sequence memory needs the landscape itself to move. If a slow population, coupled asymmetrically to the fast network, shifts the energy surface, the occupied memory loses stability after a predictable delay and the state escapes to the next one, so timescale separation turns fixed points into timed transitions. The cited paper builds this as the Exponential Dynamic Energy Network, EDEN (arXiv 2510.24965, 2025): a static high-capacity energy network plus a slow, asymmetrically interacting modulatory population. It derives short-timescale energy functions governing local dynamics, uses them to compute escape times analytically, and finds a phase transition between static and dynamic regimes. EDEN achieves exponential sequence memory capacity O(γ^N), outperforming the linear capacity O(N) of conventional models, where N is the number of feature neurons, and its dynamics resemble time and ramping cells observed in the human brain during episodic memory tasks. Distinct from short-term-plasticity trampoline recall, which reshapes the landscape with fast temporary plasticity to hold the state near a memory, this concept uses slow asymmetric modulation to release it on schedule.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, numpy keeps the patterns as rows of a ±1 matrix X; overlaps are m = X @ s / N, the fast field is X.T @ m plus lam * u * X_next[k], where X_next = np.roll(X, -1, axis=0) and k indexes the occupied memory. A loop that raises the slow modulator with u += dt * (1 - u) / tau, applies s = np.sign(field), and resets u after each jump prints the dwell time at every memory.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ the two timescales become two nested loops: the outer loop advances the slow modulator u by a small step, and the inner loop applies the fast sign update to a std::vector<int8_t> state until it stops changing. Patterns sit in a std::array of rows, overlaps come from std::inner_product, and a log of escape times can be checked against tau * std::log(lam / (lam - 1)).",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the memory is a list of patterns and the sequence is its rotation: (mapcar #'cons pats (append (rest pats) (list (first pats)))) pairs each memory with its successor. The fast field is a fold over the patterns weighted by overlap plus the successor's push, and a recursive (run state u time) returns a trace of (time . index) pairs showing the state dwelling on each memory, then stepping on.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-short-term-plasticity-trampoline-recall",
      description: "Trampoline recall uses fast, temporary plasticity to reshape the energy landscape and keep the state near one memory; here a slow, asymmetric modulatory population reshapes it to push the state out after a computable escape time.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-latching-memory-transitions",
      description: "Latching gives spontaneous, structured hops between stored memories and needs multi-state units that can take part in two memories; here transitions are driven by a slow modulatory population, with escape times computed from short-timescale energies.",
    },
    {
      type: "dependency",
      targetId: "adaptive-systems-hopfield-potential-game-equivalence",
      description: "A symmetric binary Hopfield network is exactly a game with a quadratic potential whose stable configurations are its equilibria; this concept keeps an energy description on the short timescale only and lets slow asymmetric modulation move it.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-eigenphase-decoherence-dynamical-memory-capacity",
      description: "Both store dynamics rather than single static patterns: the eigenphase account sets capacity for limit cycles and chaotic orbits through the pattern-coupling spectrum, while this concept chains fixed-point memories into sequences with exponential capacity.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
