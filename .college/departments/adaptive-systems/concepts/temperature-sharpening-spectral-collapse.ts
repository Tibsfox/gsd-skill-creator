/**
 * Temperature Sharpening Spectral Collapse -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel C — Physical-Systems Roots wing).
 *
 * Source: arXiv:2610.30009 (2026).
 *
 * @module departments/adaptive-systems/concepts/temperature-sharpening-spectral-collapse
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 73 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const temperatureSharpeningSpectralCollapse: RosettaConcept = {
  id: "adaptive-systems-temperature-sharpening-spectral-collapse",
  name: "Temperature Sharpening Spectral Collapse",
  domain: 'adaptive-systems',
  description:
    "Retraining a generative model on its own samples closes a feedback loop whose diversity depends on the sampling temperature. Read the model as a Markov transition operator: its subdominant eigenvalues set how fast the chain mixes and how much of the state space it keeps exploring; collapse is the spectral gap closing. The cited paper takes this view in a controlled Markov setting (arXiv 2610.30009, 2026). Sampling at temperature T_s < 1 acts on the operator like repeated sharpening, pushing it toward a deterministic system as subdominant eigenvalues approach the unit circle, and when T_s < 1 even data accumulation does not appear to arrest this drift. Dreaming Learning adds a loss on the model's own samples drawn at a raised temperature T_d > 1; training on them keeps operator entries from becoming vanishingly small, which keeps the eigenvalues bounded away from the unit circle; spectra over 5000 generations are consistent with this, and the mitigation persists in LSTM language models and a 124M-parameter GPT-2. Distinct from recursive self-gate collapse, which explains why a gate powered by the model itself cannot stop collapse, this concept names sampling temperature as the driver and raised-temperature self-samples as the remedy.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, numpy builds a row-stochastic matrix P and sharpens it at temperature T with Q = P**(1/T) followed by Q /= Q.sum(axis=1, keepdims=True); np.linalg.eigvals gives the spectrum. A loop over generations records the second-largest eigenvalue modulus and the gap 1 - |lambda_2|, and blending in a T_d > 1 copy each generation shows the modulus settling below 1 instead of creeping toward it.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++, Eigen holds the transition matrix as an Eigen::MatrixXd; sharpening is P.array().pow(1.0 / T), then each row is divided by its rowwise().sum(). Eigen::EigenSolver returns the complex eigenvalues, and std::abs of the second largest is the subdominant modulus. Tracking it over thousands of sharpen-and-refit generations shows how fast the spectral gap closes at each sampling temperature.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the operator is a list of rows and sharpening is (mapcar (lambda (row) (normalize (mapcar (lambda (p) (expt p (/ 1 temp))) row))) rows). With exact rationals and temp = 1/2, starting from rows (3/5 2/5) and (2/5 3/5), the second eigenvalue runs 1/5, 5/13, 65/97 with no rounding, since for a 2-by-2 chain it is (- 1 b1 b2), one minus the two off-diagonal entries.",
    }],
  ]),
  relationships: [
    {
      type: "analogy",
      targetId: "adaptive-systems-self-consistent-adaptive-equilibrium",
      description: "Both are loops in which a learner trains on data its own behaviour produced: there a controller and its state distribution evolve as one system, here sampling temperature steers the spectrum of the next generation's operator.",
    },
    {
      type: "dependency",
      targetId: "math-kemeny-constant",
      description: "Kemeny's constant, built from expected first-passage times, equals the sum of 1/(1 - λ) over a chain's non-unit eigenvalues, so sharpening that drives a subdominant eigenvalue toward 1 makes it grow without bound.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-dreaming-data-computation-tradeoff",
      description: "The dreaming trade-off applies dreaming to Hebbian associative memories whose retrieval degrades when stored patterns overlap; here dreaming means training on the model's own raised-temperature samples to keep operator eigenvalues off the unit circle.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-attention-temperature-generalization-window",
      description: "Attention temperature selects a retrieval regime within one softmax step, losing the target in crosstalk when high; sampling temperature is the same knob applied across generations, where values below 1 compound into sharpening.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
