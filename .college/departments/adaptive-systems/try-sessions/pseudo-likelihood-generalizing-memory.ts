/**
 * Pseudo-Likelihood Generalizing Memory try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/pseudo-likelihood-generalizing-memory
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const pseudoLikelihoodGeneralizingMemorySession: TrySessionDefinition = {
  id: "adaptive-systems-pseudo-likelihood-generalizing-memory-first-steps",
  title: "Pseudo-Likelihood Memory: From Hebb's First Step to Stable Patterns",
  description:
    "Starting from one unit's conditional probability, you show that the Hebbian rule is the first step of pseudo-likelihood ascent, watch Hebbian crosstalk merge three correlated patterns into one spurious attractor, and let continued ascent store all three with asymmetric couplings.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take one unit with local field h = sum over j of J_ij s_j. Write its pseudo-likelihood factor p(s_i | rest) = exp(beta s_i h) / (2 cosh(beta h)), evaluate it for s_i = +1, h = 1 and beta = 1, and say what happens to it as beta grows when s_i h is positive and when it is negative.",
      expectedOutcome:
        "p = 1 / (1 + e^(-2)) ≈ 0.881, contributing log 0.881 ≈ -0.127 to the log pseudo-likelihood. As beta grows the factor tends to 1 when s_i h > 0 and to 0 when s_i h < 0, so at zero temperature a training set's pseudo-likelihood approaches its largest value, 1, only when every unit of every pattern agrees in sign with its local field, that is, when every pattern is a fixed point of the sign update.",
      hint: "Divide numerator and denominator by exp(beta h): the factor is a logistic function of 2 beta s_i h.",
      conceptsExplored: ["adaptive-systems-pseudo-likelihood-generalizing-memory"],
    },
    {
      instruction:
        "Differentiate the log of that factor with respect to J_ij and sum over the training patterns xi^mu. Evaluate the result at J = 0 and compare it with the Hebbian rule J_ij = sum over mu of xi_i^mu xi_j^mu.",
      expectedOutcome:
        "The gradient is beta times the sum over mu of (xi_i^mu - tanh(beta h_i^mu)) xi_j^mu. At J = 0 every field is zero and tanh(0) = 0, so the first gradient step is beta times the Hebbian sum: Hebb is the first step of pseudo-likelihood ascent, and later steps subtract what the current couplings already predict. The update for J_ij uses unit i's field and the update for J_ji uses unit j's, so nothing keeps the two equal.",
      hint: "d/dh of log(2 cosh(beta h)) is beta tanh(beta h), and dh_i/dJ_ij = s_j.",
      conceptsExplored: ["adaptive-systems-pseudo-likelihood-generalizing-memory","adaptive-systems-dreaming-data-computation-tradeoff"],
    },
    {
      instruction:
        "Store three correlated patterns of N = 6 units with the zero-diagonal Hebbian rule: xi1 = (+,-,-,-,-,-), xi2 = (+,+,+,-,-,-), xi3 = (+,+,-,+,-,-). Compute the margin xi_i h_i of unit 2 in xi1 and split it into the pattern's own term and the crosstalk from xi2 and xi3.",
      expectedOutcome:
        "Unit 2's couplings are J21 = 1, J23 = 1, J24 = 1, J25 = -1 and J26 = -1, so its field in xi1 is +1 and its margin is -1: an own term of +5 (that is, N - 1) plus crosstalk of -3 from xi2 and -3 from xi3. Unit 2 is misaligned, so xi1 is not a fixed point; the same count gives unit 3 a margin of -1 in xi2 and unit 4 a margin of -1 in xi3.",
      hint: "The crosstalk from pattern nu is xi_2^1 xi_2^nu times the overlap of xi^nu and xi^1 over the units other than unit 2.",
      conceptsExplored: ["adaptive-systems-pseudo-likelihood-generalizing-memory","adaptive-systems-bounded-synapse-memory-horizon"],
    },
    {
      instruction:
        "Flip the misaligned unit in each pattern and see where the network goes: compute the fields and margins of the resulting state under the same Hebbian couplings.",
      expectedOutcome:
        "Flipping unit 2 of xi1, unit 3 of xi2 or unit 4 of xi3 gives the same state (+,+,-,-,-,-), the unit-by-unit majority of the three patterns, which agrees with each of them on 5 of the 6 units. Its fields are (9, 1, -1, -1, -9, -9) and its margins (9, 1, 1, 1, 9, 9) are all positive, so it is a fixed point: Hebbian crosstalk has replaced three memories with one spurious mixture attractor.",
      hint: "Take the majority sign of the three patterns at each unit before computing any field.",
      conceptsExplored: ["adaptive-systems-pseudo-likelihood-generalizing-memory","adaptive-systems-attractor-bifurcation-memory-formation"],
    },
    {
      instruction:
        "Now run pseudo-likelihood gradient ascent in a few lines of numpy on the same three patterns: start from J = 0 with a zero diagonal, beta = 1 and step size 0.05, apply full-batch updates with the gradient summed (not averaged) over the patterns, and print the smallest margin over all patterns and units, J12 and J21 after each update.",
      expectedOutcome:
        "The first update is exactly 0.05 times the Hebbian matrix, so the smallest margin is -0.05 and Hebb's failure is reproduced. It rises to about -0.043 after the second update and -0.009 after the third, and is positive, about 0.036, after the fourth: all three patterns are now fixed points. J12 and J21 already differ after the second update, about 0.0832 against 0.0826, so the learned couplings are asymmetric.",
      hint: "Each row's residual xi_i - tanh(h_i) shrinks only where that unit is already well predicted, so the misaligned units keep receiving correction.",
      conceptsExplored: ["adaptive-systems-pseudo-likelihood-generalizing-memory","adaptive-systems-hopfield-potential-game-equivalence"],
    },
    {
      instruction:
        "Use the margin to reason about basins. If a set S of other units is corrupted in a stored pattern, unit i's field changes by -2 times the sum over j in S of J_ij xi_j. Write the condition for unit i to stay aligned, then take the zero-temperature limit of the gradient from step 2.",
      expectedOutcome:
        "Unit i stays aligned while its margin exceeds 2 times the sum over j in S of xi_i J_ij xi_j, so margins that are large relative to the couplings tolerate more corrupted units and give wider basins. As beta grows, tanh(beta h) tends to sign(h), so the update is non-zero only for units whose field does not already agree with them: a perceptron correction applied row by row instead of Hebb's blind sum.",
      hint: "Flipping unit j replaces xi_j by -xi_j in the field, a change of -2 J_ij xi_j.",
      conceptsExplored: ["adaptive-systems-pseudo-likelihood-generalizing-memory"],
    },
    {
      instruction:
        "Read the abstract of arXiv 2507.05147 and set your toy beside its two regimes: what it reports for a small training set at zero temperature, and what happens as the number of training examples grows.",
      expectedOutcome:
        "The paper reports that with a small training set, patterns become fixed-point attractors whose basins of attraction exceed those of any classical Hopfield rule, an effect it explains quantitatively on uncorrelated random patterns; your toy shows only the simpler fact that pseudo-likelihood can store patterns where Hebb fails. As training examples increase, on random-feature, MNIST, spin-glass and protein data, the learned network goes beyond memorization and develops attractors with non-trivial correlations with test examples.",
      hint: "Keep the toy's claim (storage where Hebb fails) separate from the paper's claims (basin size, generalization).",
      conceptsExplored: ["adaptive-systems-pseudo-likelihood-generalizing-memory","adaptive-systems-attention-temperature-generalization-window"],
    },
  ],
};
