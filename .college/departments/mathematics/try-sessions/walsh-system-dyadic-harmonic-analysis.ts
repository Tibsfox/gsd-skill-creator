/**
 * Walsh System Dyadic Harmonic Analysis try-session (November-2026 arXiv).
 *
 * @module departments/mathematics/try-sessions/walsh-system-dyadic-harmonic-analysis
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const walshSystemDyadicHarmonicAnalysisSession: TrySessionDefinition = {
  id: "math-walsh-system-dyadic-harmonic-analysis-first-steps",
  title: "Walsh Functions: Fourier Analysis with XOR",
  description:
    "Build the first four Walsh functions by hand, discover that their indices multiply by bitwise XOR, and see why partial sums of length 2^n are block averages while other lengths are not.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Sample the unit interval at x = 0, 1/4, 1/2, 3/4 and label each point by its two binary digits x1 x2 (00, 01, 10, 11). Define the Rademacher vectors r0 = (-1)^x1 and r1 = (-1)^x2, then the four Walsh vectors in Paley order: w0 = all ones, w1 = r0, w2 = r1, w3 = r0 r1 (entrywise product). Write them out and take all pairwise dot products.",
      expectedOutcome:
        "w0 = (1,1,1,1), w1 = (1,1,-1,-1), w2 = (1,-1,1,-1), w3 = (1,-1,-1,1). Each vector has dot product 4 with itself and 0 with each of the others, so the four are orthogonal and form a basis of R^4.",
      hint: "The index n written in binary says which Rademacher factors to multiply: 3 is 11 in binary, so w3 uses both.",
      conceptsExplored: ["math-walsh-system-dyadic-harmonic-analysis","math-trig-functions"],
    },
    {
      instruction:
        "Multiply Walsh vectors entrywise: compute w1 w2, w3 w3 and w3 w1 and name each result. Then predict, without writing any vectors, which length-8 Walsh function equals w5 w3.",
      expectedOutcome:
        "w1 w2 = w3, w3 w3 = w0 and w3 w1 = w2: the index of a product is the bitwise XOR of the indices. For length 8, w5 w3 = w6, because 101 XOR 011 = 110. The system is closed under multiplication and every element is its own inverse; this is the character algebra that replaces the rule e^(imx) e^(inx) = e^(i(m+n)x) of ordinary Fourier series.",
      hint: "r_k times r_k is 1, so a Rademacher factor shared by both indices cancels. That is XOR on the binary digits.",
      conceptsExplored: ["math-walsh-system-dyadic-harmonic-analysis","math-euler-formula","math-cayley-graph-fourier-embedding"],
    },
    {
      instruction:
        "Expand f = (8, 4, 2, 2) in the Walsh basis: c_k = (f . w_k)/4 for k = 0, 1, 2, 3. Rebuild f from the coefficients, then compare the mean of f^2 with the sum of the c_k^2.",
      expectedOutcome:
        "c = (4, 2, 1, 1). The combination 4 w0 + 2 w1 + 1 w2 + 1 w3 returns (8, 4, 2, 2). Parseval holds: the mean of f^2 is (64 + 16 + 4 + 4)/4 = 22, and 16 + 4 + 1 + 1 = 22.",
      hint: "Dividing by 4 is the normalisation that makes each w_k a unit vector for the averaged inner product.",
      conceptsExplored: ["math-walsh-system-dyadic-harmonic-analysis"],
    },
    {
      instruction:
        "Form the partial sums S_1 f = c0 w0 and S_2 f = c0 w0 + c1 w1, and the kernels D_2 = w0 + w1 and D_4 = w0 + w1 + w2 + w3. Describe each partial sum as an average of f.",
      expectedOutcome:
        "S_1 f = (4,4,4,4), the average of f over the whole interval; S_2 f = (6,6,2,2), the averages over the two halves, (8+4)/2 = 6 and (2+2)/2 = 2. The kernels are D_2 = (2,2,0,0) and D_4 = (4,0,0,0): the sum of the first 2^n Walsh functions is 2^n on the first dyadic interval of length 2^-n and zero elsewhere. Partial sums of length 2^n are therefore dyadic block averages, and they converge to f wherever averages over shrinking dyadic intervals do.",
      hint: "Write D_2 = w0 (1 + r0) and D_4 = w0 (1 + r0)(1 + r1): each factor is 2 where the digit is 0 and 0 where it is 1.",
      conceptsExplored: ["math-walsh-system-dyadic-harmonic-analysis"],
    },
    {
      instruction:
        "Now take a length that is not a power of two: compute S_3 f = c0 w0 + c1 w1 + c2 w2 and the kernel D_3 = w0 + w1 + w2. Check at x = 0 that S_3 f(x) = (1/4) times the sum over y of f(y) D_3(x XOR y), where XOR acts on the two-digit labels of the sample points.",
      expectedOutcome:
        "S_3 f = (7, 5, 3, 1) and D_3 = (3, 1, 1, -1). At x = 0 the dyadic convolution gives (8*3 + 4*1 + 2*1 + 2*(-1))/4 = 28/4 = 7. The kernel takes a negative value, so S_3 is not an average: between powers of two the partial sums are weighted by sign-changing kernels, which is why convergence of the full ordered sequence of partial sums is a harder question than convergence along the lengths 2^n.",
      hint: "x XOR y with x = 00 is just y, so at x = 0 you pair f directly with D_3.",
      conceptsExplored: ["math-walsh-system-dyadic-harmonic-analysis"],
    },
    {
      instruction:
        "Run the fast Walsh-Hadamard transform on f = (8, 4, 2, 2): replace each pair (a, b) at distance 1 by (a+b, a-b), then do the same for the pairs at distance 2, and compare with step 3. Then transform two Boolean functions of two bits written as signs, AND as g = (1, 1, 1, -1) and XOR as p = (1, -1, -1, 1), and divide each result by 4.",
      expectedOutcome:
        "The butterflies give (12, 4, 4, 0) and then (16, 4, 8, 4); dividing by 4 gives (4, 1, 2, 1), the coefficients of step 3 with indices 1 and 2 swapped, because the fast transform produces Hadamard (natural) order, the bit-reversal of Paley order. For AND the spectrum is (1/2, 1/2, 1/2, -1/2), flat in absolute value, so AND correlates equally weakly with every parity. For XOR it is (0, 0, 0, 1): a parity is a single Walsh function.",
      hint: "Pairs at distance 1 are positions (0,1) and (2,3); pairs at distance 2 are positions (0,2) and (1,3).",
      conceptsExplored: ["math-walsh-system-dyadic-harmonic-analysis","math-transform-uncertainty-principle"],
    },
    {
      instruction:
        "Connect to the cited survey (arXiv 2611.09010). Its abstract says Walsh analysis connects ordered Fourier convergence, summability, nonlinear approximation and universal representation through a common character algebra, and that binary kernel geometry explains Hardy-space losses and summability thresholds. Match these phrases to the steps above, and name the digital application from its list that step 6 touched.",
      expectedOutcome:
        "The character algebra is the XOR law of step 2. Binary kernel geometry is the contrast between the block kernels D_2 and D_4 of step 4 and the sign-changing D_3 of step 5, the ordered-convergence question in miniature. Step 6 computed Boolean spectra. The survey examines developments from 2000-2026 against their classical foundations and uses the same distinctions to organize digital integration, sparse measurements, Boolean spectra and generalized Walsh bases.",
      hint: "Ask of each topic whether it depends on the order of the terms (step 5) or only on the group structure (step 2).",
      conceptsExplored: ["math-walsh-system-dyadic-harmonic-analysis","math-cayley-graph-fourier-embedding"],
    },
  ],
};
