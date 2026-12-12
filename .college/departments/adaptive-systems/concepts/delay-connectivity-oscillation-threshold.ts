/**
 * Delay Connectivity Oscillation Threshold -- adaptive-systems concept (arXiv 18-month scan 2025-2026, Panel B — Control-Theoretic Roots wing).
 *
 * Source: arXiv:2603.04251 (2026).
 *
 * @module departments/adaptive-systems/concepts/delay-connectivity-oscillation-threshold
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 57 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const delayConnectivityOscillationThreshold: RosettaConcept = {
  id: "adaptive-systems-delay-connectivity-oscillation-threshold",
  name: "Delay Connectivity Oscillation Threshold",
  domain: 'adaptive-systems',
  description:
    "A network whose units act on one another after a delay can rest at a steady state or oscillate, and which happens is decided jointly by how strongly the structure couples the units and how long the feedback takes. In the simplest linear picture, pure delayed coupling splits into one delayed loop per collective mode; each loop loses stability through a Hopf bifurcation when its gain times the delay passes a fixed constant, so the mode with the largest structural gain sets the threshold, and raising that gain lowers the delay at which oscillation begins. Liu, Han, Liu, Rogers and Sun (arXiv 2603.04251, 2026) combine theoretical dimension reduction with data-driven prediction: their reduced models uncover the critical thresholds and show that greater connectivity lowers the delay required for onset, oscillations were observed in a programmable electronic circuit once structural complexity and feedback delay exceeded the predicted thresholds, and a reservoir computing pipeline predicts the onset directly from timeseries data. Distinct from single-loop feedback stability, which judges one loop by its accumulated phase shift and margins; this concept adds a network-level threshold in which connectivity and delay trade off.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python finds the threshold from structure and checks it by simulation. np.linalg.eigvalsh(L).max() gives the largest Laplacian eigenvalue lam, and the predicted critical delay is np.pi/(2*lam). A fixed-step loop with a collections.deque holding the last tau/dt states integrates dx/dt = -L @ x(t - tau); disagreement between nodes decays for tau below the prediction and grows as an oscillation above it.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ keeps the delayed states in a ring buffer, a std::vector<Eigen::VectorXd> of length tau/dt indexed modulo its size, so reading x(t - tau) is one index computation. Eigen::SelfAdjointEigenSolver returns the Laplacian spectrum, and its largest eigenvalue fixes the predicted critical delay. Sweeping tau and testing whether the disagreement amplitude shrinks or grows locates the onset to one sweep step.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp a graph is an association list from node to neighbours and adding an edge conses onto two entries, so the trade-off is a map: (mapcar #'critical-delay (list path ring complete)) returns one delay per structure. critical-delay composes largest-eigenvalue, by power iteration on the Laplacian, with (lambda (lam) (/ pi (* 2 lam))); the delays never increase as edges are added.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "math-equivariant-hopf-wave-selection",
      description: "The onset studied here is a Hopf bifurcation, a complex-conjugate eigenvalue pair crossing the imaginary axis; this concept asks how network structure and feedback delay together decide when that crossing happens.",
    },
    {
      type: "cross-reference",
      targetId: "math-laplacian-mode-node-localization",
      description: "Both attribute a collective stability transition to particular Laplacian eigenmodes; there the dominant mode localizes on a few nodes, here the mode with the largest eigenvalue fixes the critical feedback delay.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-infinitesimal-period-homeostasis",
      description: "Infinitesimal homeostasis asks when a function of a system's state stays nearly constant as an input parameter varies; here delay and connectivity are the parameters and the question is where steady behaviour gives way to oscillation.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-mean-field-phase-transition-order",
      description: "Both locate a critical threshold at which a many-unit system leaves its uniform or steady state through a bifurcation, using a reduced description in place of the full high-dimensional dynamics.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-boundary-path-emergence-bound",
      description: "Delay connectivity oscillation threshold predicts oscillation onset in delayed networks through reduced models and reservoir computing on timeseries, confirmed in an electronic circuit; boundary path emergence bound instead attributes the emergence discrepancy between whole and parts to nodes on interface-crossing paths.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-dangerous-middle-timescale-mismatch",
      description: "Delay connectivity oscillation threshold finds greater connectivity lowering the feedback delay at which a network starts oscillating, while dangerous middle timescale mismatch finds intermediate reproductive lags cutting both growth and persistence in a population with time-correlated birth-rate noise.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
