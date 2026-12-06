/**
 * Walsh System Dyadic Harmonic Analysis -- mathematics concept (November-2026 arXiv, Complex Analysis wing).
 *
 * Source: arXiv:2611.09010 (2026).
 *
 * @module departments/mathematics/concepts/walsh-system-dyadic-harmonic-analysis
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 73 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const walshSystemDyadicHarmonicAnalysis: RosettaConcept = {
  id: "math-walsh-system-dyadic-harmonic-analysis",
  name: "Walsh System Dyadic Harmonic Analysis",
  domain: 'mathematics',
  description:
    "The Walsh system is an orthonormal basis for square-integrable functions on the unit interval whose members take only the values +1 and -1. The Rademacher function r_k(x) is +1 or -1 according to the (k+1)-th binary digit of x, and w_n is the product of the r_k over the binary digits k set in n. Since w_m w_n = w_(m XOR n), Walsh functions are the characters of the dyadic group and Fourier analysis runs with bitwise XOR in place of addition. The key mechanism is the kernel: the sum of the first 2^n Walsh functions is 2^n on [0, 2^-n) and zero elsewhere, so partial sums of length 2^n are averages over dyadic intervals, while other lengths have sign-changing kernels. The survey by Sergo A. Episkoposian (arXiv 2611.09010, 2026) examines developments from 2000-2026 in convergence, summability, nonlinear approximation and universal representation, and organizes digital integration, sparse measurements, Boolean spectra and generalized Walsh bases by the same distinctions. Distinct from the Cayley-graph Fourier embedding, which borrows group characters as a Fourier basis for graph signals, this concept teaches the Walsh expansion itself and its convergence theory.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In numpy the discrete Walsh system is the set of rows of a Sylvester Hadamard matrix: scipy.linalg.hadamard(8) returns them in natural (Hadamard) order, and bit-reversing the row index gives the Paley order. A short script computes coefficients as H @ f / 8, checks that H @ H.T equals 8 times the identity, and verifies the index law by testing that H[i] * H[j] equals H[i ^ j] for every pair of rows.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ computes the fast Walsh-Hadamard transform in place on a std::vector<double> whose length N is a power of two: for each stride h = 1, 2, 4, ... a butterfly replaces the pair (a[i], a[i+h]) by its sum and difference, giving every coefficient in N log2 N additions and no multiplications. Running the loop twice and dividing by N must return the input, and the parity std::popcount(i & j) & 1 gives the sign of entry (i, j).",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Common Lisp a Walsh function is a closure over its index: (walsh n) returns (lambda (j) (if (evenp (logcount (logand n j))) 1 -1)), built from the integer primitives logand and logcount. The index law is the check that (walsh (logxor m n)) agrees pointwise with the product of (walsh m) and (walsh n) over the sample points 0 to 7, and a recursive transform splits a list into the sums and differences of its two halves.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "math-cayley-graph-fourier-embedding",
      description: "Both rest on characters of an abelian group as an exact Fourier basis; the Cayley embedding applies them to signals on graphs, while Walsh analysis studies expansions of functions on the unit interval in the dyadic group's characters.",
    },
    {
      type: "analogy",
      targetId: "math-transform-uncertainty-principle",
      description: "The uncertainty principle constrains a function and its Fourier transform on a finite cyclic group; the Walsh-Hadamard transform is the same kind of character transform taken on a product of two-element groups instead.",
    },
    {
      type: "analogy",
      targetId: "math-euler-formula",
      description: "Euler's formula supplies the characters e^(i n theta) of the circle that classical Fourier series expand in; Walsh functions are the corresponding characters of the dyadic group, taking only the values +1 and -1.",
    },
    {
      type: "analogy",
      targetId: "math-trig-functions",
      description: "Sines and cosines are the smooth oscillating waves of classical harmonic analysis; Walsh functions are their square-wave counterparts, orthogonal waves that jump between +1 and -1 at dyadic points.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
