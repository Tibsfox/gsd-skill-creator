/**
 * Marchenko-Pastur Law try-session (September-2026 arXiv).
 *
 * @module departments/mathematics/try-sessions/marchenko-pastur-law
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const marchenkoPasturLawSession: TrySessionDefinition = {
  id: "math-marchenko-pastur-law-first-steps",
  title: "Marchenko-Pastur: The Spectrum of Pure-Noise Covariance",
  description:
    "Work out the edges, moments and Stieltjes transform of the Marchenko-Pastur law by hand, confirm them with a short simulation, and connect what you see to the convergence, rigidity and local-law results of the cited paper.",
  estimatedMinutes: 24,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Convention for the whole session: X has n rows (samples) and p columns (variables), entries independent with mean 0 and variance 1, S = X^T X / n is p by p, and y = p/n. Start with one variable, p = 1, so S is the single number (x_1^2 + ... + x_n^2) / n. What does S tend to as n grows, and what does the interval [(1 - sqrt(y))^2, (1 + sqrt(y))^2] become when y = 0?",
      expectedOutcome:
        "By the law of large numbers S tends to 1, the true variance. At y = 0 both edges equal 1, so the law collapses to a point mass at 1: with far more samples than variables the sample covariance is accurate.",
      hint: "Set y = 0 in both edge formulas.",
      conceptsExplored: ["math-marchenko-pastur-law"],
    },
    {
      instruction:
        "Let p grow in proportion to n. For y equal to 1/4, 1 and 4 compute the edges a = (1 - sqrt(y))^2 and b = (1 + sqrt(y))^2. For y = 4 the matrix S is p by p but is built from only n = p/4 samples: what fraction of its eigenvalues must be exactly zero?",
      expectedOutcome:
        "y = 1/4 gives [0.25, 2.25], y = 1 gives [0, 4], and y = 4 gives [1, 9] for the nonzero eigenvalues. For y = 4 the rank of S is at most n = p/4, so at least 3/4 of the eigenvalues are zero, matching the atom of mass 1 - 1/y = 0.75 at zero.",
      hint: "X^T X and X X^T share their nonzero eigenvalues, and X X^T is only n by n.",
      conceptsExplored: ["math-marchenko-pastur-law","math-sylvester-product-spectrum-reduction"],
    },
    {
      instruction:
        "Find the first two moments of the limit without the density. The mean eigenvalue is trace(S) / p, the average of all n p squared entries of X. The limit law has second moment 1 + y. Give the mean, the second moment and the variance of the eigenvalue distribution for y = 1/4.",
      expectedOutcome:
        "The mean is 1 for every y, because trace(S) / p averages n p squared entries of variance 1. For y = 1/4 the second moment is 1.25, so the variance of the spectrum is 1.25 - 1 = 0.25, equal to y: the eigenvalues spread out although every population eigenvalue equals 1.",
      hint: "Variance is the second moment minus the square of the mean. The spread comes from noise alone and is governed by y.",
      conceptsExplored: ["math-marchenko-pastur-law"],
    },
    {
      instruction:
        "Define the Stieltjes transform with the sign convention m(z) = average over eigenvalues of 1 / (lambda - z). In the limit it satisfies y z m^2 + (z + y - 1) m + 1 = 0. Take y = 1 and z = -1, a point to the left of the spectrum, solve the quadratic and choose the correct root.",
      expectedOutcome:
        "The equation becomes -m^2 - m + 1 = 0, that is m^2 + m - 1 = 0, with roots 0.618 and -1.618. At z = -1 every term 1 / (lambda + 1) lies between 0 and 1 because the eigenvalues are non-negative, so m(-1) = (sqrt(5) - 1) / 2 = 0.618.",
      hint: "Substitute back: 0.618^2 + 0.618 = 1.000. A negative value cannot be an average of positive numbers.",
      conceptsExplored: ["math-marchenko-pastur-law","math-complex-step-harmonic-reconstruction"],
    },
    {
      instruction:
        "Recover the density from the transform by rho(x) = Im m(x + i0) / pi. Keep y = 1 and set z = 1, inside the spectrum. Solve the quadratic, take the root with positive imaginary part, and compare with the closed form sqrt((4 - x) x) / (2 pi x) at x = 1.",
      expectedOutcome:
        "The equation is m^2 + m + 1 = 0 with roots (-1 + i sqrt(3)) / 2 and (-1 - i sqrt(3)) / 2. The positive imaginary part is sqrt(3) / 2 = 0.866, so rho(1) = 0.866 / pi = 0.276, and the closed form gives sqrt(3) / (2 pi) = 0.276 as well. Complex roots occur exactly where the discriminant (z - a)(z - b) is negative, which is the interval between the edges.",
      hint: "The discriminant of the quadratic in m is (z + y - 1)^2 - 4 y z, which factors as (z - a)(z - b). Its sign decides whether m is real (no density) or complex (density).",
      conceptsExplored: ["math-marchenko-pastur-law","math-complex-step-harmonic-reconstruction"],
    },
    {
      instruction:
        "Simulate. Draw a 2000 by 500 matrix of standard normal entries (n = 2000, p = 500, y = 1/4), compute the eigenvalues of S = X^T X / n, and report the smallest, the largest, the mean and the mean of the squares. Repeat with entries that are +1 or -1 by fair coin flips.",
      expectedOutcome:
        "For Gaussian entries the smallest and largest eigenvalues come out close to 0.25 and 2.25, the mean close to 1 and the mean of the squares close to 1.25. The coin-flip matrix gives the same four numbers to within the same small error and a histogram that looks the same: the limit depends on the entries only through their mean and variance.",
      hint: "numpy.linalg.eigvalsh on a 500 by 500 symmetric matrix runs in well under a second. That the extreme eigenvalues also settle at the edges is a separate theorem from the convergence of the histogram.",
      conceptsExplored: ["math-marchenko-pastur-law"],
    },
    {
      instruction:
        "The law describes the whole histogram in the limit. Rerun step 6 with a fresh Gaussian matrix and compare the two sorted eigenvalue lists entry by entry. Then read the abstract of arXiv 2609.11011: which statements finer than convergence of the histogram does it prove?",
      expectedOutcome:
        "The k-th sorted eigenvalue moves between independent draws by an amount far smaller than the width 2 of the spectrum: each eigenvalue is pinned near a fixed quantile of the limit law, the phenomenon called rigidity. The paper proves optimal convergence of the empirical spectral distribution of random sample covariance matrices to the Marchenko-Pastur distribution by the Stieltjes transform method, gives new results about the rigidity of the eigenvalues and the rate of their convergence, and uses the Dyson equation method to prove new local laws for a random matrix model that interpolates between the Marchenko-Pastur distribution, the elliptical law and the circular law; the abstract says these local laws can be considered universal.",
      hint: "Rigidity and local laws are statements at the scale of individual eigenvalues; the classical law is a statement at the scale of the whole interval.",
      conceptsExplored: ["math-marchenko-pastur-law","math-complex-step-harmonic-reconstruction"],
    },
  ],
};
