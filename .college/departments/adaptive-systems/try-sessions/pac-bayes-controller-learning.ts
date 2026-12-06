/**
 * PAC-Bayes Controller Learning try-session (November-2026 arXiv).
 *
 * @module departments/adaptive-systems/try-sessions/pac-bayes-controller-learning
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const pacBayesControllerLearningSession: TrySessionDefinition = {
  id: "adaptive-systems-pac-bayes-controller-learning-first-steps",
  title: "PAC-Bayes Controller Learning: Let the Bound Choose the Posterior",
  description:
    "Score three feedback gains on a scalar system from three recorded runs, weigh empirical cost against divergence from a prior, and find the posterior that minimizes the trade-off. The worked numbers are this session's own illustration; the last step connects them to the paper's bound (arXiv 2611.36742, 2026).",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take the scalar system x(t+1) = a x(t) + u(t) with x(0) = 1 and the feedback u = -k x. Over two steps the cost is J = x(0)^2 + u(0)^2 + x(1)^2 + u(1)^2 + x(2)^2. For a = 1, compute J for the three candidate gains k = 0, 0.5 and 1.",
      expectedOutcome:
        "With closed-loop factor c = a - k the states are 1, c, c^2 and J = (1 + k^2)(1 + c^2) + c^4. For a = 1 this gives J = 3 for k = 0, J = 1.625 for k = 0.5 and J = 2 for k = 1, so the middle gain is best on this one system.",
      hint: "x(1) = (a - k) x(0), and each input is -k times the current state.",
      conceptsExplored: ["adaptive-systems-pac-bayes-controller-learning"],
    },
    {
      instruction:
        "Now the parameter a is unknown and drawn at random for each run. Each candidate gain is tried on three systems whose draws happened to be a = 0.5, 1 and 1.5; the learner records only the resulting costs. Compute the empirical cost of each gain, the average of J over the three runs.",
      expectedOutcome:
        "In gain order k = 0, 0.5, 1 the costs are 1.3125, 1.25, 2.5625 for a = 0.5; 3, 1.625, 2 for a = 1; and 8.3125, 3.5, 2.5625 for a = 1.5. The empirical costs are 4.2083 for k = 0, 2.125 for k = 0.5 and 2.375 for k = 1. No estimate of a was formed to get them: the controllers were scored directly on trajectories.",
      hint: "Reuse J = (1 + k^2)(1 + c^2) + c^4 with c = a - k for each of the nine pairs.",
      conceptsExplored: ["adaptive-systems-pac-bayes-controller-learning","adaptive-systems-stochastic-behavioral-predictive-control"],
    },
    {
      instruction:
        "Put a uniform prior on the three gains and compare three posteriors: all mass on k = 0.5; half each on k = 0.5 and k = 1; and the uniform prior itself. For each, compute the posterior-averaged empirical cost and the Kullback-Leibler divergence KL(posterior || prior).",
      expectedOutcome:
        "Point mass: cost 2.125, KL = ln 3 = 1.0986. Half-half: cost 2.25, KL = ln 3 - ln 2 = 0.4055. Uniform: cost 2.9028, KL = 0. Lower empirical cost is bought with a larger divergence from the prior, and a point mass on one of K equally weighted controllers always costs ln K.",
      hint: "For a posterior spread evenly over m of K equally weighted prior atoms, KL = ln(K/m).",
      conceptsExplored: ["adaptive-systems-pac-bayes-controller-learning"],
    },
    {
      instruction:
        "Trade the two off with the objective F(rho) = (rho-averaged empirical cost) + KL(rho || prior)/lambda, taking lambda = 2. This linear form is a standard textbook shape for a PAC-Bayes objective, used here as an illustration only. Evaluate F for the three posteriors of the previous step, then for the Gibbs posterior with rho(k) proportional to prior(k) exp(-lambda J_hat(k)).",
      expectedOutcome:
        "F = 2.6743 for the point mass, 2.4527 for half-half and 2.9028 for the uniform posterior. The Gibbs posterior is about (0.0096, 0.6165, 0.3739) on k = 0, 0.5, 1, with averaged cost 2.2384, KL 0.3881 and F = 2.4325, lower than all three. That value equals -(1/lambda) ln(sum over k of prior(k) exp(-lambda J_hat(k))), and no other distribution on the three gains does better: minimizing the objective is what produced the posterior.",
      hint: "Compute exp(-2 x 4.2083), exp(-2 x 2.125) and exp(-2 x 2.375), then normalize the three numbers to sum to 1.",
      conceptsExplored: ["adaptive-systems-pac-bayes-controller-learning","data-science-robust-bayes-contamination-inference"],
    },
    {
      instruction:
        "See why bounded-cost arguments are not enough for control. For a cost confined to [0, 1], Hoeffding's inequality with a union bound over K controllers gives, with probability at least 1 - delta, true cost <= empirical cost + sqrt(ln(K/delta)/(2n)) for all K at once; evaluate that margin for K = 3, delta = 0.05 and n = 100 runs. Then compute J for the gain k = 0 when a = 3.",
      expectedOutcome:
        "The margin is sqrt(ln 60 / 200) = 0.143, and its ln K term is the same ln 3 that a point-mass posterior paid in KL two steps ago. But for k = 0 and a = 3 the cost is J = 1 + 9 + 81 = 91: with k = 0, J = 1 + a^2 + a^4 grows polynomially in a without limit, so no fixed range such as [0, 1] exists and the bounded-cost argument does not apply when a can be large.",
      hint: "With k = 0 the closed-loop factor is c = a, so the states are 1, a, a^2 and both inputs are zero.",
      conceptsExplored: ["adaptive-systems-pac-bayes-controller-learning","adaptive-systems-two-gate-guardrail"],
    },
    {
      instruction:
        "Connect to the paper. Read its abstract and list (a) what quantity its bound controls and for which controllers, (b) what conditions let it handle the difficulty of the previous step, (c) how its algorithm uses the bound, and (d) what it never has to estimate.",
      expectedOutcome:
        "(a) A high-probability PAC-Bayes performance bound on the expected finite-horizon quadratic cost, for a finite class of possibly time-varying nonlinear controllers, with system parameters and disturbances drawn from unknown distributions. (b) Explicit polynomial-growth and moment conditions, under which the bound accommodates potentially unbounded quadratic costs. (c) It evaluates candidate controllers using empirical quadratic costs and learns a posterior distribution over the controller class by minimizing the PAC-Bayes upper bound, the role F played in this session. (d) The unknown dynamics: the framework does not require explicit identification, and the abstract reports near-optimal performance on an omnidirectional mobile robot without knowing the true system parameters.",
      hint: "The session's objective F is a stand-in; the paper's bound has its own form, stated under its growth and moment conditions.",
      conceptsExplored: ["adaptive-systems-pac-bayes-controller-learning"],
    },
  ],
};
