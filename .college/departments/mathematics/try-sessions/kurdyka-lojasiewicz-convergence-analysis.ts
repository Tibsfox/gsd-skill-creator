/**
 * Kurdyka-Lojasiewicz Convergence Analysis try-session (October-2026 arXiv).
 *
 * @module departments/mathematics/try-sessions/kurdyka-lojasiewicz-convergence-analysis
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const kurdykaLojasiewiczConvergenceAnalysisSession: TrySessionDefinition = {
  id: "math-kurdyka-lojasiewicz-convergence-analysis-first-steps",
  title: "KL Convergence Analysis: From an Inequality to a Rate",
  description:
    "Compute KL exponents for two one-variable functions, watch gradient descent obey the rates they predict, and see which ingredient of the classical template breaks under diminishing stepsizes.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Use the convention |f'(x)| >= c (f(x) - f*)^theta near a minimiser with value f*; theta in [0, 1) is the KL exponent. Find theta and c for f(x) = x^2 and for f(x) = x^4 at the minimiser x = 0.",
      expectedOutcome:
        "For x^2: |f'(x)| = 2|x| = 2 (x^2)^(1/2), so theta = 1/2 with c = 2. For x^4: |f'(x)| = 4|x|^3 = 4 (x^4)^(3/4), so theta = 3/4 with c = 4. The flatter the function near its minimiser, the larger the exponent.",
      hint: "Write |x| as a power of f(x) and substitute it into |f'(x)|.",
      conceptsExplored: ["math-kurdyka-lojasiewicz-convergence-analysis"],
    },
    {
      instruction:
        "Desingularise. Define phi(s) = s^(1 - theta) / (c (1 - theta)) and compute phi(f(x)) for both functions, then the slope of that composite.",
      expectedOutcome:
        "For x^2, phi(s) = s^(1/2) and phi(f(x)) = |x|. For x^4, phi(s) = s^(1/4) and phi(f(x)) = |x| again. In both cases the composite has slope exactly 1 away from 0: reparametrising the values of f by phi removes the flatness at the minimiser. That is the KL property, phi'(f(x) - f*) |f'(x)| >= 1.",
      hint: "phi'(s) = 1 / (c s^theta), so phi'(f(x)) |f'(x)| >= 1 is the inequality of the first step rearranged.",
      conceptsExplored: ["math-kurdyka-lojasiewicz-convergence-analysis"],
    },
    {
      instruction:
        "Run gradient descent x_{k+1} = x_k - 0.1 f'(x_k) on f(x) = x^2 from x_0 = 1. Find a formula for x_k, then compute two ratios: the decrease f(x_k) - f(x_{k+1}) divided by the squared step (x_{k+1} - x_k)^2, and |f'(x_{k+1})| divided by the step length |x_{k+1} - x_k|.",
      expectedOutcome:
        "x_k = 0.8^k, so x_10 is about 0.107: a linear rate, as the exponent 1/2 predicts. The decrease is 0.36 x_k^2 and the squared step is 0.04 x_k^2, ratio 9 (sufficient descent). The new gradient is 1.6 x_k and the step length is 0.2 x_k, ratio 8 (gradient controlled by the step). Both constants are fixed, which is what the classical template requires.",
      hint: "x_{k+1} = (1 - 0.2) x_k.",
      conceptsExplored: ["math-kurdyka-lojasiewicz-convergence-analysis","math-exponential-decay"],
    },
    {
      instruction:
        "Finite length. Using phi(f(x)) = |x| from the second step, compute the drop phi(f(x_k)) - phi(f(x_{k+1})) along the run of the third step and compare it with the step length. Then sum the step lengths over all k.",
      expectedOutcome:
        "The drop is 0.8^k - 0.8^(k+1) = 0.2 * 0.8^k, exactly the step length. Summing the geometric series gives total path length 0.2 / (1 - 0.8) = 1 = phi(f(x_0)). In general the template bounds the step lengths by drops of phi(f), which telescope, so the path has finite length, the sequence is Cauchy, and it converges to a single point instead of wandering among several limit points.",
      hint: "General form, with a = 9 and b = 8 the two constants of the third step: 2 |x_{k+1} - x_k| <= |x_k - x_{k-1}| + (b/a) (phi(f(x_k)) - phi(f(x_{k+1}))). Sum over k.",
      conceptsExplored: ["math-kurdyka-lojasiewicz-convergence-analysis"],
    },
    {
      instruction:
        "Repeat the run on f(x) = x^4: x_{k+1} = x_k - 0.4 x_k^3 from x_0 = 1. With a few lines of code tabulate k * x_k^2 for k = 10, 100, 1000 and 10000, and estimate the slope of log x_k against log k between k = 1000 and k = 10000.",
      expectedOutcome:
        "k * x_k^2 is about 0.921, 1.189, 1.242 and 1.249, creeping up toward 1.25 = 1 / (8 * 0.1). So x_k behaves like sqrt(1.25 / k), a sublinear rate of order k^(-1/2); the measured log-log slope is about -0.499. The textbook rate for an exponent theta in (1/2, 1) is k^(-(1 - theta) / (2 theta - 1)), and theta = 3/4 gives exactly the power 1/2.",
      hint: "The continuous version dx/dt = -4 x^3 has 1/x^2 = 1/x_0^2 + 8t; here t = 0.1 k.",
      conceptsExplored: ["math-kurdyka-lojasiewicz-convergence-analysis","math-logarithmic-scales"],
    },
    {
      instruction:
        "Go back to f(x) = x^2, now with diminishing stepsizes t_k = 1 / (2 (k + 2)): x_{k+1} = x_k - t_k f'(x_k) from x_0 = 1. Find x_k in closed form, then the same ratio as in the third step, |f'(x_{k+1})| / |x_{k+1} - x_k|, for k = 0, 1, 2.",
      expectedOutcome:
        "x_{k+1} = x_k (k + 1) / (k + 2), so x_k = 1 / (k + 1): x_1 = 1/2, x_2 = 1/3, x_3 = 1/4. The rate has dropped from linear to 1/k although the exponent is still 1/2 (at k = 50 compare 1/51, about 0.0196, with 0.8^50, about 0.0000143). The ratio is 2 (k + 1): 2, 4, 6, growing without bound where the constant stepsize gave a fixed 8. No fixed constant bounds the gradient by the step, so one ingredient of the classical template fails.",
      hint: "For any gradient step, |x_{k+1} - x_k| = t_k |f'(x_k)|, and here f'(x_{k+1}) = f'(x_k) (k + 1) / (k + 2).",
      conceptsExplored: ["math-kurdyka-lojasiewicz-convergence-analysis"],
    },
    {
      instruction:
        "Enlarged subdifferentials. For a convex f, the epsilon-subdifferential at x is the set of slopes g with f(y) >= f(x) + g (y - x) - epsilon for all y. Compute it for f(x) = x^2, then evaluate it at x = 0.05 with epsilon = 0.01. Does it contain 0? Then read the abstract of arXiv 2610.26263 and match what it relaxes to the ingredients you checked in the earlier steps.",
      expectedOutcome:
        "The set is the interval [2x - 2 sqrt(epsilon), 2x + 2 sqrt(epsilon)]; at x = 0.05 with epsilon = 0.01 it is [-0.1, 0.3]. It contains 0 although f'(0.05) = 0.1, because f(0.05) = 0.0025 is within epsilon of the minimum. The abstract says its framework is built on a weakly convex KL potential function ψ and allows approximate sufficient descents, the use of diminishing stepsizes, and controls on enlarged subdifferentials of ψ known as the ϱ-weakly-convex-ε-subdifferentials. It is illustrated on variants of the bundle method, quadratic penalty method and moving balls approximation method, with global sequential convergence and local convergence rate based on the KL property and exponent of ψ.",
      hint: "Minimise y^2 - g y over y: the minimum is -g^2 / 4, reached at y = g / 2.",
      conceptsExplored: ["math-kurdyka-lojasiewicz-convergence-analysis"],
    },
  ],
};
