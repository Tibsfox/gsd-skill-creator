/**
 * Dreaming Data-Computation Tradeoff -- adaptive-systems concept (arXiv 18-month scan 2025-2026, Panel C — Physical-Systems Roots wing).
 *
 * Source: arXiv:2605.13721 (2026).
 *
 * @module departments/adaptive-systems/concepts/dreaming-data-computation-tradeoff
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 60 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const dreamingDataComputationTradeoff: RosettaConcept = {
  id: "adaptive-systems-dreaming-data-computation-tradeoff",
  name: "Dreaming Data-Computation Tradeoff",
  domain: 'adaptive-systems',
  description:
    "An associative memory stores patterns in Hebbian couplings, and retrieval degrades when stored patterns overlap: the local field at each unit is the signal from the cued pattern plus crosstalk from the others. An offline dreaming phase rewrites the couplings with no new data, and its effect is spectral: interference sits in the high-eigenvalue modes of the pattern correlation matrix, and dreaming damps those modes more than the rest. The paper (arXiv 2605.13721, 2026) introduces the Dreaming L-directional Associative Memory, in which off-line dreaming and supervised heteroassociative coupling coexist within a single energy function, and derives its replica-symmetric free energy via the Guerra interpolation scheme. Dreaming improves retrieval by differentially attenuating high-eigenvalue interference modes of the empirical correlation matrix, suppressing inter-pattern crosstalk while preserving the signal; dreaming and inter-layer coupling prove synergistic, as confirmed by Monte Carlo simulations for L=3; their interplay is most pronounced on pattern disentanglement; and in the plane of dataset entropy and sleeping time the phase diagrams reveal a data-computation trade-off: off-line consolidation substitutes for additional training data. Distinct from consolidation granularity, which chooses how finely experience is compressed into slow variables: this concept says why an offline phase helps at all and what resource it can replace.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python stack the patterns as a P by N numpy array xi and form C = xi @ xi.T / N. np.linalg.eigh(C) gives the modes; one standard dreaming kernel from the research literature is K = (1 + t) * np.linalg.inv(np.eye(P) + t * C), with couplings J = xi.T @ K @ xi / N. Computing the field J @ xi[0] for several t and printing the per-mode weights (1 + t)/(1 + t * lam) shows the top eigenvalues shrinking fastest.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ with Eigen, patterns are a MatrixXd Xi of size P by N and C is Xi * Xi.transpose() / N. A SelfAdjointEigenSolver returns eigenvalues lam and vectors V, and the filtered kernel is built as V * w.asDiagonal() * V.transpose() with w(i) = (1 + t)/(1 + t * lam(i)), avoiding an explicit inverse. The program prints signal and crosstalk components of the local field as the sleep time t increases.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the filter is a function applied to a spectrum held as a list: (mapcar (lambda (lam) (/ (+ 1 tt) (+ 1 (* tt lam)))) eigenvalues) returns the mode weights for sleep time tt. Because the kernel is data, (dream-weights spectrum tt) can be mapped over a list of sleep times to tabulate how each mode is attenuated, and a two-pattern case with eigenvalues (3/2 1/2) stays in exact rationals throughout.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-consolidation-granularity",
      description: "Consolidation granularity asks at what resolution experience should be compressed into slowly changing variables; this concept asks what an offline pass does to couplings already stored, and finds a spectral filter on pattern correlations.",
    },
    {
      type: "dependency",
      targetId: "math-marchenko-pastur-law",
      description: "The filter acts on eigenvalues of a pattern correlation matrix, which is a sample covariance matrix, so the Marchenko-Pastur law describes the spectrum of random patterns that dreaming reshapes mode by mode.",
    },
    {
      type: "analogy",
      targetId: "ai-computation-context-gated-associative-retrieval",
      description: "Both raise the separation between stored memories without adding data: context gating reshapes the retrieval energy landscape before and during recall, while dreaming reshapes the couplings offline by damping the modes that carry crosstalk.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-bounded-synapse-memory-horizon",
      description: "Both modify plain Hebbian storage to avoid interference failure, by different means: bounding each coupling trades old memories for new ones, whereas dreaming keeps every pattern and filters the correlations between them.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-attention-temperature-generalization-window",
      description: "Dreaming data-computation tradeoff damps the high-eigenvalue correlation modes that carry crosstalk among Hebbian-stored patterns in an offline phase, while the attention temperature generalization window finds a temperature range where softmax retrieval over stored examples pools one class and recovers its unseen archetype.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-learning-repair-phase-separation",
      description: "Dreaming data-computation tradeoff finds offline consolidation substituting for additional training data; learning repair phase separation finds a sleep-like repair phase improving continual learning in a disordered spring network, suggesting the need for offline restorative phases can emerge from physical learning even without biological components.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-pseudo-likelihood-generalizing-memory",
      description: "Dreaming rewrites Hebbian couplings offline with no new data, substituting for additional training data; pseudo-likelihood generalizing memory learns couplings from a likelihood objective instead, with basins exceeding any classical Hopfield rule's on small training sets and generalizing as examples increase.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
