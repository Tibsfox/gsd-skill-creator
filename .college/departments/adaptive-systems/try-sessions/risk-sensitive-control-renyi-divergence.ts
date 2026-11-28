/**
 * Risk-Sensitive Control Rényi Divergence try-session (September-2026 arXiv).
 *
 * @module departments/adaptive-systems/try-sessions/risk-sensitive-control-renyi-divergence
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const riskSensitiveControlRenyiDivergenceSession: TrySessionDefinition = {
  id: "adaptive-systems-risk-sensitive-control-renyi-divergence-first-steps",
  title: "Risk Attitude as a Divergence Order",
  description:
    "Work from a two-outcome cost to the exponential criterion, the Kullback-Leibler form of control as inference, and a small divergence table in which the order decides between a zero-forcing and a mass-covering candidate. The last step reads the equivalence result of the paper (arXiv 2609.07045, 2026) against what you computed.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "A controller's total cost C is random: 0 or 2, each with probability 1/2. Compute the expected cost E[C], then the exponential criterion J(theta) = (1/theta) ln E[exp(theta C)] at theta = 1 and at theta = -1.",
      expectedOutcome:
        "E[C] = 1. J(1) = ln((1 + e^2)/2) = 1.4338 and J(-1) = -ln((1 + e^-2)/2) = 0.5662, so J(-1) lies below E[C] and J(1) above it, and the two values sum to exactly 2. Positive theta charges more than the average for the same gamble (risk-averse); negative theta charges less (risk-seeking).",
      hint: "E[exp(theta C)] is (1 + exp(2 theta))/2, so J(theta) = 1 + (1/theta) ln cosh(theta).",
      conceptsExplored: ["adaptive-systems-risk-sensitive-control-renyi-divergence","stat-expected-value-risk"],
    },
    {
      instruction:
        "Probe the two limits of the same gamble, which has mean 1 and variance 1. Evaluate J(0.1) and compare it with E[C] + (theta/2) Var[C]; then evaluate J(20) and compare it with the worst outcome.",
      expectedOutcome:
        "J(0.1) = 1.0499, against 1 + 0.05 = 1.05 from the mean-plus-variance approximation: for small theta the criterion is the expected cost plus a variance penalty, and theta near 0 is the risk-neutral case. J(20) = 1.9653, close to the worst outcome 2: strong risk aversion approaches worst-case design.",
      hint: "For large positive theta the term exp(2 theta) dominates, giving J(theta) close to 2 - ln(2)/theta.",
      conceptsExplored: ["adaptive-systems-risk-sensitive-control-renyi-divergence","adaptive-systems-consistent-model-chasing"],
    },
    {
      instruction:
        "Now the inference view of the risk-neutral case. Two trajectories have probability 1/2 each under the uncontrolled noise P, with costs 0 and 2. A controller chooses a new distribution Q and pays E_Q[C] + KL(Q || P). Evaluate this objective for Q = P, for Q = (1, 0), and for the tilted distribution Q* with Q*(i) proportional to P(i) exp(-C(i)).",
      expectedOutcome:
        "Q = P costs 1 + 0 = 1; Q = (1, 0) costs 0 + ln 2 = 0.6931; Q* = (0.8808, 0.1192) costs 0.2384 + 0.3278 = 0.5662, the smallest of the three and equal to -ln E_P[exp(-C)]. Control has become a search for the trajectory distribution nearest to a cost-tilted target. The objective is an expectation under Q plus a divergence, so this Kullback-Leibler form is risk-neutral in the cost under the controller's own distribution Q. Its optimal value 0.5662 is J(-1) from step 1: by the Gibbs variational identity the minimum equals the risk-seeking exponential criterion of the same gamble under the uncontrolled P.",
      hint: "KL(Q || P) is the sum of q_i ln(q_i / p_i). The normalizer of the tilted distribution is (1 + exp(-2))/2.",
      conceptsExplored: ["adaptive-systems-risk-sensitive-control-renyi-divergence","math-information-geometry"],
    },
    {
      instruction:
        "Put the comparison on a diffusion. The uncontrolled path follows dx = sigma dW and the controlled path dx = u dt + sigma dW on [0, T] with constant u. By the Girsanov theorem the Kullback-Leibler divergence between the two path measures is the expected integral of u^2 / (2 sigma^2); for two Gaussians with a common variance, the Rényi divergence of order alpha is alpha times their Kullback-Leibler divergence. Take u = 1 and T = 2. Compute the divergence for sigma = 1 at orders 1/2, 1 and 2, then at order 1 for sigma = 2.",
      expectedOutcome:
        "With sigma = 1 the Kullback-Leibler divergence is u^2 T / (2 sigma^2) = 1, and the Rényi divergences of order 1/2 and 2 are 0.5 and 2. With sigma = 2 the order-1 value drops to 0.25. Control effort appears as a quadratic penalty divided by the noise variance, and the order rescales it: the simplest instance of a noise-dependent penalty scaled by one parameter.",
      hint: "With constant u the likelihood ratio depends only on the endpoint x(T), which is Gaussian with variance sigma^2 T and mean u T under control, mean 0 without.",
      conceptsExplored: ["adaptive-systems-risk-sensitive-control-renyi-divergence"],
    },
    {
      instruction:
        "See how the order changes which trajectory distribution counts as closest. Over three bins take the target P = (0.47, 0.06, 0.47), a concentrated candidate A = (0.90, 0.05, 0.05) and a spread candidate B = (1/3, 1/3, 1/3). With D_alpha(Q || P) = ln(sum of q_i^alpha p_i^(1 - alpha)) / (alpha - 1), compute the divergence of A and of B from P at alpha = 1/2 and at alpha = 2.",
      expectedOutcome:
        "At alpha = 1/2, A gives 0.305 and B gives 0.139: the spread candidate, which covers both peaks, is closer. At alpha = 2, A gives 0.571 and B gives 0.844: the concentrated candidate wins, because B's mass of 1/3 on the bin where the target holds only 0.06 contributes 1.852 of its sum 2.325. In this table, with the candidate as first argument, raising the order moves the preference from mass-covering to zero-forcing.",
      hint: "At alpha = 1/2 the formula is -2 ln(sum of sqrt(q_i p_i)); at alpha = 2 it is ln(sum of q_i^2 / p_i).",
      conceptsExplored: ["adaptive-systems-risk-sensitive-control-renyi-divergence","math-information-geometry"],
    },
    {
      instruction:
        "Connect the pieces to the paper (arXiv 2609.07045, 2026). In two or three sentences, state what its equivalence says, which earlier step is the special case it generalizes, and what the divergence order stands for.",
      expectedOutcome:
        "You state that the paper shows a continuous-time risk-sensitive control problem is equivalent to a Rényi divergence minimization problem over trajectory path measures. Step 3 is the Kullback-Leibler case, which the paper calls inherently risk-neutral. Based on the Girsanov theorem, the paper maps the risk sensitivity to the Rényi divergence order and derives a noise-dependent control penalty scaled by risk preference, interpolating between zero-forcing for risk-averse policies and mass-covering for risk-seeking policies. The exact map from theta to the order, including which end of the order range pairs with risk aversion, is the paper's result and is not derived in this session.",
      hint: "Steps 1 and 2 gave the risk parameter, step 3 the inference form, step 4 the noise-dependent penalty, step 5 the two tail-weighting behaviours; the paper's claim is that these belong to one problem.",
      conceptsExplored: ["adaptive-systems-risk-sensitive-control-renyi-divergence","adaptive-systems-stochastic-behavioral-predictive-control"],
    },
  ],
};
