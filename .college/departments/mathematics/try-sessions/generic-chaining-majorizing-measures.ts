/**
 * Generic Chaining Majorizing Measures try-session (September-2026 arXiv).
 *
 * @module departments/mathematics/try-sessions/generic-chaining-majorizing-measures
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const genericChainingMajorizingMeasuresSession: TrySessionDefinition = {
  id: "math-generic-chaining-majorizing-measures-first-steps",
  title: "Generic Chaining: Bounding a Supremum Scale by Scale",
  description:
    "Bound the expected maximum of a Gaussian process first with a single union bound and then scale by scale, evaluate a chaining sum and a majorizing-measure integral for the same index set, and see why a different tail needs a different cost.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Let g be a standard Gaussian vector and X_t = t_1 g_1 + ... + t_n g_n, so that X_s - X_t is Gaussian with standard deviation equal to the Euclidean distance |s - t|. Take the two-point index set T = {x, -x} with |x| = 1 and compute the expected supremum of X_t over T exactly.",
      expectedOutcome:
        "The supremum over T is |X_x|, the absolute value of a standard Gaussian, and its mean is sqrt(2 / pi) = 0.798. For general x the answer is 0.798 |x|, which is 0.399 times the distance 2|x| between the two points: the size of the supremum is set by a distance.",
      hint: "E|g| is twice the integral from 0 to infinity of u exp(-u^2 / 2) / sqrt(2 pi) du, and the integral of u exp(-u^2 / 2) is 1.",
      conceptsExplored: ["math-generic-chaining-majorizing-measures"],
    },
    {
      instruction:
        "Now take N points, each of norm at most R. Use E max X_t at most (1 / lambda) log(sum over t of E exp(lambda X_t)) together with E exp(lambda X_t) = exp(lambda^2 |t|^2 / 2) to derive the union bound, then evaluate it for N = 1024 and R = 1.",
      expectedOutcome:
        "The bound is log(N) / lambda + lambda R^2 / 2, minimised at lambda = sqrt(2 log N) / R, which gives E max X_t at most R sqrt(2 log N). For N = 1024 and R = 1 this is sqrt(13.86) = 3.72. Only the number of points and the radius enter; how the points are arranged is ignored.",
      hint: "log is the natural logarithm and log 1024 = 10 log 2 = 6.931.",
      conceptsExplored: ["math-generic-chaining-majorizing-measures"],
    },
    {
      instruction:
        "Arrange 1024 points in 4 clusters. The centres are c_j = e_j / sqrt(2) for j = 1..4, so each has norm 0.707 and any two are at distance 1; each cluster holds its centre and 255 further points within distance 0.1 of it. Bound E max X_t two ways: (a) one union bound over all 1024 points with R = 0.807; (b) two links, the maximum of X_c over the 4 centres plus the maximum over all points of X_t - X_c(t), where c(t) is the centre of the cluster of t.",
      expectedOutcome:
        "(a) gives 0.807 x 3.72 = 3.00. (b) The centres contribute at most 0.707 x sqrt(2 log 4) = 0.707 x 1.665 = 1.18, and the 1024 increments, each of standard deviation at most 0.1, contribute at most 0.1 x 3.72 = 0.37. The total is at most 1.55, about half of (a). Splitting the path to t into a coarse link and a fine link charges the many points only at the small scale.",
      hint: "The maximum of a sum is at most the sum of the maxima, and sqrt(2 log 4) = sqrt(2.773) = 1.665.",
      conceptsExplored: ["math-generic-chaining-majorizing-measures"],
    },
    {
      instruction:
        "Generic chaining organises this with nets T_0, T_1, T_2, ... where T_0 is one point and T_n has at most 2^(2^n) points, and charges the supremum over t of the sum over n of 2^(n/2) d(t, T_n). First explain the weight by writing sqrt(log(2^(2^n))) as a multiple of 2^(n/2). Then bound the sum for the cluster set with T_0 = {c_1}, T_1 = T_2 = T_3 = the four centres and T_4 = all of T.",
      expectedOutcome:
        "sqrt(log(2^(2^n))) = sqrt(2^n log 2) = 0.833 x 2^(n/2), so the weight 2^(n/2) is the union-bound price of a net of that size. The allowed sizes are 1, 4, 16, 256 and 65536, so the choice is admissible. For every t, d(t, T_0) is at most 1.1, d(t, T_n) is at most 0.1 for n = 1, 2, 3 and d(t, T_4) = 0, so the sum is at most 1.1 + 0.1 x (1.414 + 2 + 2.828) = 1.1 + 0.624 = 1.72.",
      hint: "A point in another cluster is within 0.1 of its own centre, which is at distance 1 from c_1.",
      conceptsExplored: ["math-generic-chaining-majorizing-measures","math-measure-quantization"],
    },
    {
      instruction:
        "An equivalent quantity, up to universal constants, can be read from one probability measure mu on T: charge the supremum over t of the integral over r from 0 to infinity of sqrt(log(1 / mu(B(t, r)))) dr, where B(t, r) is the ball of radius r about t. Take mu uniform on the 1024 points and bound the integral, using that each cluster has diameter at most 0.2 and T has diameter at most 1.2.",
      expectedOutcome:
        "For r below 0.2 the ball holds at least the point t, of mass 1/1024, so the integrand is at most sqrt(log 1024) = 2.633. For r from 0.2 to 1.2 it holds the whole cluster, of mass 1/4, so the integrand is at most sqrt(log 4) = 1.177. For r of 1.2 or more the ball is all of T and the integrand is 0. The integral is at most 0.2 x 2.633 + 1.0 x 1.177 = 0.527 + 1.177 = 1.70, the same order as the 1.72 from the net sequence; a uniform measure gives an upper bound on the best choice of mu.",
      hint: "Small balls are expensive only over a short range of radii, which is why tight clusters are cheap.",
      conceptsExplored: ["math-generic-chaining-majorizing-measures"],
    },
    {
      instruction:
        "Change the randomness. Replace the Gaussians by fair signs eps_i equal to +1 or -1 and take T = {e_1, ..., e_N}, the standard basis vectors, so that X at e_i is eps_i. Compute the expected maximum of eps_1, ..., eps_N exactly and compare it with the Gaussian case on the same T, which the union bound caps at sqrt(2 log N).",
      expectedOutcome:
        "The maximum is 1 unless every sign is -1, so its mean is 1 - 2^(1-N): 0.998 for N = 10 and essentially 1 for N = 1024. For Gaussians the same index set has a supremum that grows like sqrt(2 log N), with bound 3.72 at N = 1024. The index set and its Euclidean distances are identical in the two cases, so a purely quadratic cost cannot describe bounded variables; here the elementary bound by the largest l1 norm in T, which is 1, is the right one.",
      hint: "A sum x_1 eps_1 + ... + x_n eps_n can never exceed |x_1| + ... + |x_n|, whatever a Gaussian tail estimate says.",
      conceptsExplored: ["math-generic-chaining-majorizing-measures","math-combinatorial-discrepancy"],
    },
    {
      instruction:
        "Gaussian variables and the fair signs of step 6 both belong to a wider family, variables with log-concave tails: the probability that |Y| exceeds t is exp(-N(t)) with N convex, where N may become infinite, as it does for signs beyond t = 1. Another member is the symmetric exponential variable, for which the probability that |Y| exceeds t is exp(-t), a heavier tail than the Gaussian one. Read the abstract of arXiv 2609.13959 and state what replaces the quadratic cost, which two classical theorems come out as special cases, and what goes wrong with the usual increment-moment functional.",
      expectedOutcome:
        "The paper gives a dimension-free characterization of the expected supremum of X_x = sum x_i Y_i for independent symmetric Y_i with log-concave tails, without any Delta_2 or regular-growth assumption, governed by scale-dependent intrinsic costs determined directly by the convex tail potentials. It has a rate-distortion formulation and two equivalent majorizing-measure formulations on the original index set, one multiscale and one based on a single probability measure. The Gaussian majorizing-measure theorem of Talagrand and the Bernoulli theorem of Bednorz-Latała are recovered from the same formula, through quadratic and truncated quadratic costs, respectively. Once the Delta_2 growth condition is removed, the usual chaining functional based on increment moments can exceed the expected supremum by an unbounded factor.",
      hint: "Steps 4 and 5 are the multiscale and single-measure forms in the Gaussian case with quadratic cost; step 6 is a textbook example of why bounded variables need another cost, and is separate from the paper's unbounded-factor statement.",
      conceptsExplored: ["math-generic-chaining-majorizing-measures"],
    },
  ],
};
