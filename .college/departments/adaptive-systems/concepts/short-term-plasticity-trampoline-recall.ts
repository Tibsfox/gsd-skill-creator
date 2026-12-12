/**
 * Short-Term Plasticity Trampoline Recall -- adaptive-systems concept (arXiv 18-month scan 2025-2026, Panel D — Biological Roots wing).
 *
 * Source: arXiv:2511.22848 (2025).
 *
 * @module departments/adaptive-systems/concepts/short-term-plasticity-trampoline-recall
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 64 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const shortTermPlasticityTrampolineRecall: RosettaConcept = {
  id: "adaptive-systems-short-term-plasticity-trampoline-recall",
  name: "Short-Term Plasticity Trampoline Recall",
  domain: 'adaptive-systems',
  description:
    "An associative memory stores patterns in slow synaptic weights and recalls one by letting the neural state descend an energy landscape to a nearby minimum; when too many patterns are stored, the minima near them disappear and the state drifts into a spin-glass phase. Add a second, fast and temporary associative plasticity and the landscape moves: it sinks around states the network has just visited, as a trampoline sinks under a heavy ball. A retrieval transient that approaches a stored memory and would then leave can deepen the landscape there and be trapped. Del Gaudio, Ghimenti and Ganguli analyse continuous Hopfield networks with the cavity method and dynamical mean field theory (arXiv 2511.22848, 2025): short-term synaptic plasticity yields marginal improvements in critical memory capacity but has a dramatic impact on memory retrieval above the critical capacity, and there is an optimal time constant for it, matched to the transient dynamics. Distinct from consolidation granularity, which covers how coarsely slowly changing variables should compress experience; this concept adds a fast, temporary plasticity acting during retrieval that recovers memories the static weights no longer hold as minima.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, hold the slow Hebbian weights J and a fast trace A as NumPy arrays and integrate both together with scipy.integrate.solve_ivp: the neurons relax under J + A, while A relaxes toward the outer product of the current activity with time constant tau. A short script loads more patterns than J alone can retrieve, then plots the overlap with one stored pattern against time for several tau values to see which ones trap the transient.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++, store the state as an Eigen::VectorXd and the slow and fast couplings as two Eigen::MatrixXd, then advance them in one fixed-step loop: the neuron update uses (J + A) * r, and the trace update is A += dt / tau * (r * r.transpose() / N - A). The program records the overlap with a target pattern at every step and reports whether it stays high at the end of the run or peaks and decays, for each tau in a sweep.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp, write the energy as a function of two arguments, the activity list and the fast-coupling table, so (energy state trace) makes the moving landscape explicit. A step function returns a new state and trace, and iterating it with reduce over a list of time steps gives the trajectory as data. Mapping (energy pattern trace) over that trajectory shows the energy at the stored pattern falling while the state lingers nearby.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-consolidation-granularity",
      description: "Consolidation granularity concerns how slowly changing variables compress experience for later use, while trampoline recall adds a fast, temporary plasticity that acts during retrieval and leaves the slow stored weights as they were.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-premature-cue-imprinting",
      description: "Both let a memory change its couplings while it is being read; premature cue imprinting covers the cost of too strong an update during reading, whereas trampoline recall covers the gain of trapping a transient near a stored memory.",
    },
    {
      type: "dependency",
      targetId: "adaptive-systems-recurrent-lyapunov-functions",
      description: "The argument rests on an energy that the combined neuronal and synaptic dynamics descends, which is the Lyapunov idea of certifying where trajectories settle by a function that does not increase along them.",
    },
    {
      type: "analogy",
      targetId: "ai-computation-context-gated-associative-retrieval",
      description: "Both reshape the retrieval energy landscape instead of the stored patterns: context gating reshapes it from a context signal, while short-term plasticity reshapes it from the network's own recent trajectory.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-fast-noise-slow-noise-asymmetry",
      description: "Short-term plasticity trampoline recall finds fast temporary plasticity aiding retrieval above critical capacity, at an optimal time constant matched to transient dynamics; fast-noise slow-noise asymmetry finds average recall maximized at an intermediate neural-noise amplitude, while synaptic noise rapidly degrades memory.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-multi-timescale-energy-sequence-memory",
      description: "Trampoline recall uses a moving landscape to recover single memories that static weights no longer hold as minima above critical capacity, while multi-timescale energy sequence memory uses one to chain memories into timed sequences, reaching exponential sequence capacity.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
