/**
 * Improper Prior Proper Approximation try-session (October-2026 arXiv).
 *
 * @module departments/data-science/try-sessions/improper-prior-proper-approximation
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const improperPriorProperApproximationSession: TrySessionDefinition = {
  id: "data-science-improper-prior-proper-approximation-first-steps",
  title: "Can a Flat Prior Be Reached From Proper Ones?",
  description:
    "Work the normal-mean model with a flat prior by hand: approximate the improper prior by proper ones, measure how far apart the posteriors are at one observation and on average, and check frequentist coverage. Logarithms are natural, so KL divergences are in nats.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "One observation x is drawn from a normal distribution with unknown mean theta and variance 1. Take the flat prior, density 1 for every real theta. Compute its mass on the interval [-n, n] for n = 10 and n = 100 and say why it cannot be normalized. Then, for x = 2, integrate prior times likelihood, which is proportional to exp(-(2 - theta)^2/2), over all theta and identify the posterior.",
      expectedOutcome:
        "The mass on [-n, n] is 2n: 20 at n = 10 and 200 at n = 100, growing without bound, so no constant turns the flat prior into a probability density. It is improper. Yet exp(-(2 - theta)^2/2) integrates to sqrt(2 pi), about 2.507, which is finite, so dividing by it gives a genuine probability distribution: the posterior is normal with mean 2 and variance 1. An improper prior has produced a proper posterior.",
      hint: "The integrand is an unnormalized normal curve centred at 2; its area does not depend on where it is centred.",
      conceptsExplored: ["data-science-improper-prior-proper-approximation","stat-conditional-probability","data-normal-distribution"],
    },
    {
      instruction:
        "Approximate the flat prior by proper priors: let theta be normal with mean 0 and variance tau^2. The posterior is then normal with mean s*x and variance s, where s = tau^2/(1 + tau^2). For x = 2 compute the posterior mean and variance at tau^2 = 1, 9 and 99.",
      expectedOutcome:
        "s is 0.5, 0.9 and 0.99. The posteriors are normal with mean 1 and variance 0.5; mean 1.8 and variance 0.9; mean 1.98 and variance 0.99. As the proper prior spreads out, its posterior approaches the flat-prior posterior, which has mean 2 and variance 1.",
      hint: "Precisions add: the posterior precision is 1 + 1/tau^2, and the posterior mean weights x by the share of that precision coming from the data.",
      conceptsExplored: ["data-science-improper-prior-proper-approximation","stat-conditional-probability"],
    },
    {
      instruction:
        "Put a number on how close. The KL divergence from a normal with mean m and variance v to the normal with mean x and variance 1 is 0.5 * (v + (m - x)^2 - 1 - ln v). Evaluate it for the three posteriors of step 2 at x = 2.",
      expectedOutcome:
        "At tau^2 = 1: 0.5 * (0.5 + 1 - 1 + 0.693) = 0.597 nats. At tau^2 = 9: 0.5 * (0.9 + 0.04 - 1 + 0.105) = 0.0227 nats. At tau^2 = 99: 0.5 * (0.99 + 0.0004 - 1 + 0.01005) = 0.000225 nats. The divergence goes to zero at this fixed observation: the posteriors converge pointwise in KL.",
      hint: "This is convergence at one value of x. It says nothing yet about how the divergence behaves across all the observations one might see.",
      conceptsExplored: ["data-science-improper-prior-proper-approximation","data-science-relative-entropy-sampler-iteration-length"],
    },
    {
      instruction:
        "Now approximate along compact sets instead: cut the flat prior to [-n, n], which makes it the uniform prior on that interval. The posterior is the normal with mean x and variance 1 cut to [-n, n] and renormalized by Z, the mass that normal puts on the interval. The KL divergence from the cut posterior to the full one is then -ln Z and their total variation distance is 1 - Z. For x = 2 compute Z, the KL divergence and the total variation distance at n = 3 and n = 5. Then repeat for an observation at the edge, x = n.",
      expectedOutcome:
        "At x = 2, n = 3: Z = Phi(1) - Phi(-5) = 0.8413, so KL = 0.173 nats and total variation = 0.159. At n = 5: Z = Phi(3) - Phi(-7) = 0.99865, so KL and total variation are both about 0.00135. Pointwise convergence again. But at x = n half of the full posterior lies outside the interval: Z = Phi(0) - Phi(-2n), which is 0.5 to many decimal places once n is at least 3, so total variation is 0.5 and KL is ln 2 = 0.693 however large n becomes. The convergence is pointwise in x, not uniform in x.",
      hint: "Phi is the standard normal distribution function: Phi(1) = 0.8413, Phi(3) = 0.99865, Phi(0) = 0.5. In the opposite direction the KL divergence is infinite, because the full posterior puts mass where the cut one has none.",
      conceptsExplored: ["data-science-improper-prior-proper-approximation","data-normal-distribution"],
    },
    {
      instruction:
        "Since no single n serves every observation, average instead. Draw theta uniformly from [-n, n], then x from the normal with mean theta and variance 1, and average the total variation distance 1 - Z of step 4 over x. This average equals the probability that theta + sqrt(2) W falls outside [-n, n], with W standard normal, and for n of 3 or more it equals 1/(n sqrt(pi)) to three significant figures. Evaluate it at n = 10 and n = 100.",
      expectedOutcome:
        "The average is about 0.0564 at n = 10 and 0.00564 at n = 100: it shrinks like 0.564/n. Observations at or beyond the edge are badly served (distance 0.5 or more), but they become a vanishing share of what the proper prior generates, so the average distance goes to zero in this location model. A pointwise limit and an averaged limit are different questions.",
      hint: "This is a home-made average for the exercise. The abstract names expected KL (EKL) convergence and its total variation counterpart (ETV) but does not spell out their definitions, so do not take this calculation as the paper's ETV.",
      conceptsExplored: ["data-science-improper-prior-proper-approximation","math-expected-value"],
    },
    {
      instruction:
        "Check the flat-prior posterior against a frequentist assessment. For x = 2 write the 95% posterior interval under the flat prior and compare it with the usual 95% confidence interval. Then take the proper prior with tau^2 = 1, whose 95% posterior interval is x/2 plus or minus 1.96 * sqrt(0.5), and compute how often that interval contains the true theta when theta = 0 and when theta = 4.",
      expectedOutcome:
        "Under the flat prior the posterior interval is 2 plus or minus 1.96, that is [0.04, 3.96], identical to the confidence interval, so it contains the true theta 95% of the time whatever theta is. Under the proper prior the half-width is 1.386 and the coverage is Phi(2.772 + theta) - Phi(-2.772 + theta): 0.994 at theta = 0 but only 0.110 at theta = 4. In this model the improper prior is the one whose Bayesian statement agrees with the frequentist one for every theta.",
      hint: "x/2 - theta is normal with mean -theta/2 and standard deviation 0.5, so divide the half-width 1.386 by 0.5 to get 2.772. Agreement here is a property of this well-behaved location model, not of improper priors in general.",
      conceptsExplored: ["data-science-improper-prior-proper-approximation","data-confidence-intervals","data-normal-distribution"],
    },
    {
      instruction:
        "Connect to the cited paper (arXiv 2610.26422). The normal-mean example behaved well on every count. Read the abstract's claims and say which of your calculations each one generalizes or warns about: pointwise KL convergence, expected convergence along compact sets, and agreement with frequentist assessment.",
      expectedOutcome:
        "The abstract says posterior propriety does not by itself guarantee coherence between Bayesian and frequentist assessments, so step 1 alone is no licence. It introduces monotone q-vague convergence, which ensures pointwise KL convergence of the posteriors (compare steps 3 and 4), and studies expected KL (EKL) convergence together with its total variation counterpart (ETV). Its main result: strong inconsistency prevents both ETV and EKL convergence for any proper-prior approximation, so KL-permissible and TV permissible priors cannot be strongly inconsistent. It adds that EKL convergence can depend on the sequence of compact sets used, so convergence along one compact exhaustion need not extend to others; that weak inconsistency may persist despite EKL convergence; and that ETV convergence need not imply EKL convergence.",
      hint: "The abstract also reports a unified discrete framework covering the Flatland and Fraser-Monette-Ng paradoxes, and that the absence of weak inconsistency does not guarantee an EKL convergent compact approximation. It does not define these terms, so read the paper before using them.",
      conceptsExplored: ["data-science-improper-prior-proper-approximation"],
    },
  ],
};
