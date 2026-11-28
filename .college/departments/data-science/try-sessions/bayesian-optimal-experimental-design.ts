/**
 * Bayesian Optimal Experimental Design try-session (September-2026 arXiv).
 *
 * @module departments/data-science/try-sessions/bayesian-optimal-experimental-design
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const bayesianOptimalExperimentalDesignSession: TrySessionDefinition = {
  id: "data-science-bayesian-optimal-experimental-design-first-steps",
  title: "Choosing the Experiment: Expected Information Gain by Hand",
  description:
    "Compute expected information gain for scalar and two-parameter Gaussian designs, see why splitting effort can beat repeating the best measurement, and meet the nested Monte Carlo cost that signal-to-noise bounds are built to avoid.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Smallest case. Let theta ~ N(0, 1) and take one measurement y = theta + noise with noise ~ N(0, s2). The posterior variance is 1/(1 + 1/s2) whatever y turns out to be. The entropy of N(m, v) is 0.5 * ln(2 * pi * e * v), so the expected reduction in entropy, the EIG, is half the log of prior variance over posterior variance. Compute it in nats for s2 = 1 and for s2 = 1/3.",
      expectedOutcome:
        "EIG = 0.5 * ln(1 + 1/s2) = 0.5 * ln(1 + SNR), where SNR is prior variance divided by noise variance. For s2 = 1, SNR = 1 and EIG = 0.5 ln 2 = 0.347 nats, half a bit. For s2 = 1/3, SNR = 3 and EIG = 0.5 ln 4 = 0.693 nats, one bit: with the more precise instrument the posterior standard deviation is 0.5, half the prior's.",
      hint: "Posterior precision is prior precision plus data precision: 1 + 1/s2.",
      conceptsExplored: ["data-science-bayesian-optimal-experimental-design","data-science-decision-induced-uncertainty-measures"],
    },
    {
      instruction:
        "Repeat the measurement. With s2 = 1, N independent repeats multiply the SNR by N, so EIG(N) = 0.5 * ln(1 + N). Tabulate N = 1, 2 and 4, and find how much the second measurement adds.",
      expectedOutcome:
        "EIG(1) = 0.347, EIG(2) = 0.5 ln 3 = 0.549 and EIG(4) = 0.5 ln 5 = 0.805 nats. The second repeat adds 0.5 ln(3/2) = 0.203 nats, less than the 0.347 of the first: information grows like the logarithm of the SNR, so repeating one measurement has diminishing returns.",
      hint: "Here SNR is a ratio of variances, so N repeats multiply it by N; the ratio of amplitudes grows by sqrt(N).",
      conceptsExplored: ["data-science-bayesian-optimal-experimental-design","elec-averaging-optimal-repetition-count"],
    },
    {
      instruction:
        "Two parameters, one measurement. Let theta = (theta1, theta2) have independent priors with variances 4 and 1, and let the noise variance be 1. A design is a unit vector g and the data are y = g . theta + noise, so EIG = 0.5 * ln(1 + g' S g) with S = diag(4, 1). Compare g = (1, 0), g = (0, 1) and g = (1, 1)/sqrt(2).",
      expectedOutcome:
        "g' S g is 4, 1 and 2.5, so the EIG is 0.5 ln 5 = 0.805, 0.5 ln 2 = 0.347 and 0.5 ln 3.5 = 0.626 nats. The best single measurement points along the direction the prior is most uncertain about. The criterion is a signal-to-noise ratio: prior variance seen through the design, divided by noise variance.",
      hint: "For the diagonal direction, g' S g = (4 + 1)/2.",
      conceptsExplored: ["data-science-bayesian-optimal-experimental-design","data-science-epistemic-aleatoric-uncertainty"],
    },
    {
      instruction:
        "Two measurements. With the same prior and unit noise, compare design A, both measurements on theta1 (rows (1, 0) and (1, 0)), with design B, one measurement on each parameter (rows (1, 0) and (0, 1)). Use EIG = 0.5 * ln det(I + G S G'), where G stacks the rows.",
      expectedOutcome:
        "Design A: G S G' = [[4, 4], [4, 4]], det(I + G S G') = 5*5 - 4*4 = 9, EIG = 0.5 ln 9 = 1.099 nats. Design B: G S G' = diag(4, 1), det = 5 * 2 = 10, EIG = 0.5 ln 10 = 1.151 nats. B wins: after one look at theta1 a second look adds 0.5 ln(9/5) = 0.294, while a first look at theta2 adds 0.347. The best pair is not two copies of the best single measurement.",
      hint: "A greedy sequential design takes the largest increment at each step: theta1 first (0.805), then theta2 (0.347 beats 0.294).",
      conceptsExplored: ["data-science-bayesian-optimal-experimental-design"],
    },
    {
      instruction:
        "Leave the linear world. For a nonlinear forward model the marginal likelihood p(y | d) has no closed form, and the nested Monte Carlo estimator averages, over N outer draws (theta_n, y_n), the quantity log p(y_n | theta_n, d) - log[(1/M) * sum over m of p(y_n | theta_nm, d)], with M fresh inner prior draws for each outer draw. Count forward-model evaluations for N = 1000 and M = 1000, and use Jensen's inequality to decide which way the estimate is biased for finite M.",
      expectedOutcome:
        "Each outer draw needs 1 + M model runs, so one design costs N * (1 + M) = 1,001,000 forward-model evaluations, and a search over designs multiplies that again. Because the logarithm is concave, the log of the inner average underestimates log p(y | d) on average, so the nested estimate of the EIG is biased upward, by an amount that shrinks as M grows. This is the nested-sampling bottleneck.",
      hint: "Try the estimator on step 1 with s2 = 1/3: it should settle near 0.693 and tend to sit above it when M is small.",
      conceptsExplored: ["data-science-bayesian-optimal-experimental-design"],
    },
    {
      instruction:
        "Rewrite the linear-Gaussian EIG in the matrix form the paper's bounds keep. For y = G theta + noise with noise covariance s2 * I, the Fisher information about theta is F = G' G / s2, and EIG = 0.5 * ln det(I + S F). Recompute designs A and B from step 4 this way. Then read the abstract of arXiv 2609.32282: what are its bounds expressed in, when are they exact, and what controls their tightness?",
      expectedOutcome:
        "Design A: F = diag(2, 0), S F = diag(8, 0), det(I + S F) = 9. Design B: F = diag(1, 1), S F = diag(4, 1), det = 5 * 2 = 10. These match step 4, now written with a prior covariance and a Fisher information matrix only. The paper derives upper and lower bounds on the EIG expressed in terms of signal-to-noise ratios that depend solely on covariance matrices and Fisher information matrices; they recover the exact value of the EIG in the linear-Gaussian setting, and their tightness is controlled by the nonlinearity of the forward model.",
      hint: "G S G' and S G' G share their nonzero eigenvalues, so the two determinants agree. The paper offers two families of bounds, conservative and incremental, the latter aimed at sequential experimental design.",
      conceptsExplored: ["data-science-bayesian-optimal-experimental-design","math-information-geometry","math-sylvester-product-spectrum-reduction"],
    },
  ],
};
