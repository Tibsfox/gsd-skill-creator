/**
 * Poincare Log-Sobolev Functional Inequalities try-session (November-2026 arXiv).
 *
 * @module departments/mathematics/try-sessions/poincare-log-sobolev-functional-inequalities
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const poincareLogSobolevFunctionalInequalitiesSession: TrySessionDefinition = {
  id: "math-poincare-log-sobolev-functional-inequalities-first-steps",
  title: "Functional Inequalities: Reading Convergence Off the Gaussian",
  description:
    "Use the Ornstein-Uhlenbeck process, the Langevin diffusion whose stationary law is the standard Gaussian, to test the Poincare and log-Sobolev inequalities by hand and see the convergence rates they give.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take the Langevin diffusion with V(x) = x^2/2: dX = -X dt + sqrt(2) dB, the Ornstein-Uhlenbeck process. Started at x, X_t is Gaussian with mean exp(-t) x and variance 1 - exp(-2t). Evaluate both at t = 1 for x = 2 and name the stationary law.",
      expectedOutcome:
        "At t = 1 the mean is 2 exp(-1), about 0.736, and the variance is 1 - exp(-2), about 0.865. As t grows the law tends to the standard Gaussian N(0, 1), which is proportional to exp(-V) and is stationary.",
      hint: "The mean forgets the start at rate 1 and the variance fills in to 1 at rate 2.",
      conceptsExplored: ["math-poincare-log-sobolev-functional-inequalities","math-exponential-decay"],
    },
    {
      instruction:
        "Test the Poincare inequality Var(f) at most C E[f'(X)^2] under N(0, 1). Compute both sides for f(x) = x, f(x) = x^2 and f(x) = x^3, using the Gaussian moments E[X^2] = 1, E[X^4] = 3, E[X^6] = 15.",
      expectedOutcome:
        "For x: variance 1, energy 1, ratio 1. For x^2: variance 3 - 1 = 2, energy E[4 X^2] = 4, ratio 1/2. For x^3: variance 15, energy E[9 X^4] = 27, ratio 5/9. No ratio exceeds 1, and f(x) = x attains it: the standard Gaussian has Poincare constant C = 1.",
      hint: "The ratio variance over energy is largest for the slowest observable, here the linear one.",
      conceptsExplored: ["math-poincare-log-sobolev-functional-inequalities"],
    },
    {
      instruction:
        "See the inequality as a convergence rate. Let P_t f(x) be the expected value of f(X_t) started at x. For f(x) = x and f(x) = x^2 compute P_t f and its variance under N(0, 1), and compare with the bound exp(-2t/C) Var(f) at t = 1.",
      expectedOutcome:
        "P_t x = exp(-t) x, with variance exp(-2t): 0.135 at t = 1, exactly the bound with C = 1. P_t x^2 = exp(-2t) x^2 + 1 - exp(-2t), with variance 2 exp(-4t): about 0.037 at t = 1, below the bound 2 exp(-2), about 0.271. The Poincare constant gives the worst rate over all observables.",
      hint: "Write X_t = exp(-t) x + sqrt(1 - exp(-2t)) Z with Z standard Gaussian, and square it.",
      conceptsExplored: ["math-poincare-log-sobolev-functional-inequalities","math-exponential-decay"],
    },
    {
      instruction:
        "Turn to entropy. The relative entropy of N(m, 1) with respect to N(0, 1) is m^2/2. Start the process from the law N(2, 1): at time t the law is N(2 exp(-t), 1). Compute the relative entropy at t = 0 and t = 1 and compare with the log-Sobolev rate exp(-2t/C).",
      expectedOutcome:
        "The relative entropy is 2 at t = 0 and 2 exp(-2), about 0.271, at t = 1: it equals exp(-2t) times its initial value, the log-Sobolev decay with C = 1, attained exactly. The standard Gaussian satisfies the log-Sobolev inequality with constant 1 in the convention Ent(f^2) at most 2C E|f'|^2.",
      hint: "A unit-variance Gaussian keeps unit variance under this process; only its mean moves, to m exp(-t).",
      conceptsExplored: ["math-poincare-log-sobolev-functional-inequalities","math-wasserstein-gradient-flow-langevin"],
    },
    {
      instruction:
        "Compare the two guarantees from a far start, the law N(10, 1). The Poincare inequality contracts the chi-square divergence, which starts at exp(m^2) - 1; log-Sobolev contracts relative entropy, which starts at m^2/2. Both bounds decay like exp(-2t). Find the time at which each bound falls to 1.",
      expectedOutcome:
        "The chi-square divergence starts at exp(100) - 1, about 2.7 times 10^43, so its bound needs t = 50. The relative entropy starts at 50, so its bound needs t = ln(50)/2, about 1.96. Same rate, very different guarantees: the log-Sobolev route pays only logarithmically for a distant start.",
      hint: "Solve D exp(-2t) = 1 for t, giving t = ln(D)/2 for an initial value D.",
      conceptsExplored: ["math-poincare-log-sobolev-functional-inequalities"],
    },
    {
      instruction:
        "Check two rules for how the constant changes. Product: under two independent standard Gaussians, compute variance and energy E|grad f|^2 for f(x, y) = x + y and for f(x, y) = x y. Scaling: under N(0, 4), compute them for f(x) = x.",
      expectedOutcome:
        "For x + y: variance 2, energy 2, ratio 1. For x y: variance 1, energy E[Y^2 + X^2] = 2, ratio 1/2. The product still has constant 1, not 2: the constant does not grow with dimension. Under N(0, 4), f(x) = x has variance 4 and energy 1, so the constant is at least 4; stretching space by a factor 2 multiplies the constant by 4.",
      hint: "For a product measure the constant is the largest constant among the factors; a map with Lipschitz constant L multiplies it by at most L^2.",
      conceptsExplored: ["math-poincare-log-sobolev-functional-inequalities","math-contracting-transport-maps"],
    },
    {
      instruction:
        "Compare with a coupling argument: run two copies of the process from x = 2 and y = 0 driven by the same Brownian motion and find their distance at t = 1. Then read the abstract of arXiv 2611.07785 and say which of its themes each earlier step illustrated.",
      expectedOutcome:
        "The difference solves d(X - Y) = -(X - Y) dt, so the distance is 2 exp(-1), about 0.736, at t = 1: the coupling sees rate 1 for distance where the inequalities see rate 2 for variance and entropy, which scale like squared distances. The article develops functional inequalities through the overdamped Langevin diffusion: steps 2 to 5 show what the inequalities imply about convergence to equilibrium, step 6 how they transform and compose under natural operations, and this step how they interface with classical probabilistic approaches such as couplings.",
      hint: "The noise cancels in the difference because both copies use the same Brownian increments.",
      conceptsExplored: ["math-poincare-log-sobolev-functional-inequalities"],
    },
  ],
};
