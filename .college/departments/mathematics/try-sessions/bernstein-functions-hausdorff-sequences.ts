/**
 * Bernstein Functions and Hausdorff Sequences try-session (August-2026 arXiv scan).
 *
 * @module departments/mathematics/try-sessions/bernstein-functions-hausdorff-sequences
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const bernsteinFunctionsHausdorffSequencesSession: TrySessionDefinition = {
  id: "math-bernstein-functions-hausdorff-sequences-first-steps",
  title: "Bernstein Functions and Hausdorff Sequences: Growth Curves with Alternating Signs",
  description:
    "Count the expected number of distinct types in a growing sample, watch its differences and derivatives alternate in sign, and connect that pattern to positive representing measures and to the paper's Bernstein-function result.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Draw tokens independently from two equally likely types (a fair coin). Let V(n) be the expected number of distinct types seen in n draws. Work out V(1), V(2) and V(3) by hand and find a formula for V(n).",
      expectedOutcome:
        "Each type is missed in n draws with probability (1/2)^n, so V(n) = 2(1 - (1/2)^n): V(1) = 1, V(2) = 1.5, V(3) = 1.75. In general, for type probabilities p_i, V(n) is the sum over i of 1 - (1 - p_i)^n.",
      hint: "The expected count is the sum over types of the probability that the type has appeared at least once.",
      conceptsExplored: ["math-bernstein-functions-hausdorff-sequences"],
    },
    {
      instruction:
        "Now use three types with probabilities 1/2, 1/4, 1/4. Tabulate V(0) to V(4), then the first, second, third and fourth differences (each entry is the next value minus the current one). Record the sign of every row and the first entry of each.",
      expectedOutcome:
        "V = 0, 1, 1.625, 2.03125, 2.3046875. First differences 1, 0.625, 0.40625, 0.2734375 (positive); second -0.375, -0.21875, -0.1328125 (negative); third 0.15625, 0.0859375 (positive); fourth -0.0703125 (negative). The leading entries 1, -3/8, 5/32, -9/128 are, up to sign, the power sums of the probabilities: the sums of p_i, p_i^2, p_i^3 and p_i^4.",
      hint: "V(n) = 3 - (1/2)^n - 2(3/4)^n. The k-th difference of V at n is (-1)^(k-1) times the sum of p_i^k (1 - p_i)^n.",
      conceptsExplored: ["math-bernstein-functions-hausdorff-sequences"],
    },
    {
      instruction:
        "Identify the measure behind the sequence. The first differences d(n) = V(n + 1) - V(n) equal the sum of p_i (1 - p_i)^n. Write d(n) as the n-th moment, the integral of x^n, of a measure on [0, 1], and check moments 0, 1 and 2 against your table.",
      expectedOutcome:
        "The measure puts mass 1/2 at x = 1/2 and mass 1/2 (two types of 1/4 each) at x = 3/4. Its moments are 1/2 + 1/2 = 1, then 1/4 + 3/8 = 0.625, then 1/8 + 9/32 = 0.40625, matching the first differences. Conversely, a sequence for which (-1)^k times the k-th difference is non-negative for every k is the moment sequence of a positive measure on [0, 1]; that is Hausdorff's theorem.",
      hint: "Each type contributes mass p_i at the point x = 1 - p_i.",
      conceptsExplored: ["math-bernstein-functions-hausdorff-sequences"],
    },
    {
      instruction:
        "Switch to continuous time: let type i arrive as a Poisson process with rate p_i, so the expected number of types seen by time t is V(t) = the sum of 1 - e^(-p_i t). For the probabilities 1/2, 1/4, 1/4 compute V'(0), V''(0) and V'''(0), and state the sign of the k-th derivative for all positive t.",
      expectedOutcome:
        "V'(t) is the sum of p_i e^(-p_i t), V''(t) is minus the sum of p_i^2 e^(-p_i t) and V'''(t) is the sum of p_i^3 e^(-p_i t), so V'(0) = 1, V''(0) = -3/8 and V'''(0) = 5/32: the same power sums as the discrete differences. The k-th derivative has sign (-1)^(k-1) everywhere, so V is a Bernstein function, and V' is the Laplace transform of the measure with mass p_i at s = p_i.",
      hint: "Each term 1 - e^(-st) is a saturating exponential; a Bernstein function is a positive mixture of them, plus a constant and a linear term.",
      conceptsExplored: ["math-bernstein-functions-hausdorff-sequences","math-exponential-decay"],
    },
    {
      instruction:
        "Test candidates for membership. For each of sqrt(t), log(1 + t), t^2 and tanh(t), compute the first three derivatives for positive t and decide whether the signs follow the pattern plus, minus, plus.",
      expectedOutcome:
        "sqrt(t) has derivatives (1/2)t^(-1/2), -(1/4)t^(-3/2), (3/8)t^(-5/2), and log(1 + t) has 1/(1 + t), -1/(1 + t)^2, 2/(1 + t)^3: the pattern holds for both, and continues at every order. t^2 fails at once, since its second derivative is the positive constant 2. tanh(t) is increasing and concave for positive t, yet its third derivative is negative near 0 (it tends to -2), so it is not a Bernstein function: looking like a saturating growth curve is not enough.",
      hint: "tanh(t) = t - t^3/3 + ..., so its third derivative at 0 is -2.",
      conceptsExplored: ["math-bernstein-functions-hausdorff-sequences","math-logarithmic-scales"],
    },
    {
      instruction:
        "Count hapaxes, the types seen exactly once. In the Poisson model, show that the expected number of hapaxes at time t is t V'(t). For two types with rate 1/2 each, evaluate V(2), the expected hapax count at t = 2, and the ratio of the two.",
      expectedOutcome:
        "Type i is seen exactly once with probability p_i t e^(-p_i t), and summing over types gives t V'(t). Here V(t) = 2(1 - e^(-t/2)) and V'(t) = e^(-t/2), so V(2) = 2(1 - e^(-1)) = 1.264, the expected hapax count is 2e^(-1) = 0.736, and the ratio is 0.582.",
      hint: "A Poisson count with mean m equals 1 with probability m e^(-m).",
      conceptsExplored: ["math-bernstein-functions-hausdorff-sequences"],
    },
    {
      instruction:
        "Connect to the paper. A growth model is often specified indirectly, for example through how its hapaxes behave, and the question is whether the resulting curve is a Bernstein function at all. Using steps 3 to 5, state what must be checked, then read the abstract of arXiv 2608.29449 for the result it proves and the limitations it studies.",
      expectedOutcome:
        "The check is membership in the class: every derivative has the right sign, equivalently the measure in the integral representation is non-negative. The paper proves that the logistic hapax rate model has a non-negative spectrum and hence defines a Bernstein function, solving an earlier posed problem. It relates Bernstein functions to continuous-time Poisson point processes and Hausdorff sequences to discrete-time IID processes, and analyses the limitations of this theory by considering its generalizations under stationary and Weibull renewal processes.",
      hint: "The tanh example in step 5 shows the check has teeth: an increasing concave curve can still fail.",
      conceptsExplored: ["math-bernstein-functions-hausdorff-sequences"],
    },
  ],
};
