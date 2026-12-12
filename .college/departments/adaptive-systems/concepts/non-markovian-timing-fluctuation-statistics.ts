/**
 * Non-Markovian Timing Fluctuation Statistics -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel D — Biological Roots wing).
 *
 * Source: arXiv:2509.09480 (2025).
 *
 * @module departments/adaptive-systems/concepts/non-markovian-timing-fluctuation-statistics
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 78 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const nonMarkovianTimingFluctuationStatistics: RosettaConcept = {
  id: "adaptive-systems-non-markovian-timing-fluctuation-statistics",
  name: "Non-Markovian Timing Fluctuation Statistics",
  domain: 'adaptive-systems',
  description:
    "In a stochastic population process like an epidemic, each infection and recovery happens after a random waiting time. If every waiting time is exponential the process is memoryless (Markovian) and its rates fix the process; if not, the shape of the waiting-time distribution, above all its width, also governs the fluctuations: which outbreak sizes are likely and how long a disease persists before chance extinction. A memoryless model rescaled to the same mean rates can misstate those rare-event statistics. Shmunik and Assaf (arXiv 2509.09480, 2025) build a framework for well-mixed non-Markovian SIR and SIS models beyond mean field using the continuous-time random walk formalism. With gamma-distributed infection and recovery times as a test case they derive asymptotic late-time master equations with effective memory kernels and predict the SIR final outbreak size distribution and the SIS quasistationary distribution and disease lifetime. Varying the width of the inter-event time distribution can greatly alter the outbreak size distribution or the disease lifetime, and rescaled Markovian models may fail to capture fluctuations (confirmed against numerical simulations). Distinct from the Hamiltonian large-deviation method, which supplies rare-event rates for a given memoryless process such as a small-noise diffusion, this concept makes timing width a driver of those statistics.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, numpy.random.default_rng().gamma(k, mean / k) draws waiting times with a fixed mean and coefficient of variation 1/sqrt(k). A short event-driven loop keeps pending recovery times in a heapq, races them against exponential infection times, and tallies SIR final sizes in a collections.Counter; comparing k = 1 with k = 16 at equal means shows the size histogram shifting while R0 stays fixed.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++, std::gamma_distribution<double>(k, mean / k) driven by std::mt19937_64 samples the timers, and a std::priority_queue of (time, event) pairs schedules recoveries, which a memoryless Gillespie step cannot do for non-exponential times. Running many SIS realizations until extinction and averaging their durations estimates the disease lifetime as a function of k at a fixed mean infectious period.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp, the linear chain trick is a symbolic rewrite: an Erlang waiting time with integer shape k and mean m is a chain of k exponential stages, each left at rate k/m. A function (expand-stages 'I k m) returns the stage compartments I1 to Ik and their transition rules as a list, turning the non-Markovian model into a larger Markovian one whose master equation can then be generated and solved.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "math-hamiltonian-large-deviations-quasipotential",
      description: "Large deviation theory gives rare-event probabilities decaying like exp(-I/eps) for a given stochastic process; this concept applies rare-event reasoning to epidemics whose non-exponential timing changes the outbreak-size and lifetime statistics being estimated.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-edge-transmissibility-outbreak-reduction",
      description: "Both ask when non-exponential infection and recovery waiting times can be folded into a simpler model: on networks they act on outbreak sizes through one edge transmissibility, while here rescaled Markovian models may fail to capture fluctuations.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-memory-induced-extreme-event-clustering",
      description: "Both show memory breaking memoryless rare-event reasoning: long-term memory makes waiting times to a rare threshold non-exponential and correlated, while non-exponential infection and recovery times reshape outbreak-size and disease-lifetime statistics.",
    },
    {
      type: "dependency",
      targetId: "math-yaglom-limits-open-dynamical-systems",
      description: "The SIS quasistationary distribution describes infection levels conditioned on the disease not yet having died out, the conditionally invariant law of a process with an absorbing hole at extinction; disease lifetime is the time to fall through it.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
