/**
 * Amortized Inference Learned Bayes Rules try-session (November-2026 arXiv).
 *
 * @module departments/data-science/try-sessions/amortized-inference-learned-bayes-rules
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const amortizedInferenceLearnedBayesRulesSession: TrySessionDefinition = {
  id: "data-science-amortized-inference-learned-bayes-rules-first-steps",
  title: "Amortized Inference: Learning the Bayes Rule from Simulated Datasets",
  description:
    "Work a normal-normal example by hand to see that minimizing average loss over simulated tasks returns the Bayes rule, then check the rule's frequentist behaviour and connect it to the guarantees of the cited paper.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Start with one observation. Let theta be drawn from N(0, 1) and x from N(theta, 1). Consider the rules d(x) = c*x and write the risk averaged over both theta and x, E[(c*x - theta)^2], as a function of c. Evaluate it at c = 0, 0.5 and 1 and find the minimizing c.",
      expectedOutcome:
        "Writing x = theta + e with e an independent N(0, 1) error, c*x - theta = (c - 1)*theta + c*e, so the average risk is (c - 1)^2 + c^2. It equals 1 at c = 0, 0.5 at c = 0.5 and 1 at c = 1. The minimum is at c = 1/2 with risk 1/2, and x/2 is exactly the posterior mean of theta given x: minimizing risk over simulated (theta, x) pairs finds the Bayes rule without the posterior ever being written down.",
      hint: "Expand the square and use E[theta^2] = E[e^2] = 1 and E[theta*e] = 0.",
      conceptsExplored: ["data-science-amortized-inference-learned-bayes-rules","stat-conditional-probability","data-normal-distribution"],
    },
    {
      instruction:
        "Now take n = 4 observations, each N(theta, 1) given theta, with theta from N(0, 1) as before. For the rules c*xbar compute the average risk, the best c and its risk, and compare with the risk of the sample mean. Apply the best rule to the dataset 1.0, 2.0, 0.5, 1.5.",
      expectedOutcome:
        "xbar = theta + e with Var(e) = 1/4, so the average risk is (c - 1)^2 + c^2/4, minimized at c = 4/5 = 0.8 with risk 1/5 = 0.2; the sample mean (c = 1) has average risk 1/4 = 0.25. In general the best c is n/(n + 1) with risk 1/(n + 1), and n*xbar/(n + 1) is the posterior mean. For the dataset, xbar = 1.25 and the estimate is 0.8 * 1.25 = 1.0.",
      hint: "Set the derivative 2(c - 1) + 2c/n to zero.",
      conceptsExplored: ["data-science-amortized-inference-learned-bayes-rules","data-science-decision-induced-uncertainty-measures"],
    },
    {
      instruction:
        "Do the same thing by simulation, the way a network would be trained. Generate T = 10,000 tasks: draw theta from N(0, 1), draw 4 observations from N(theta, 1), record (xbar, theta). Fit c by least squares, c_hat = sum(xbar*theta) / sum(xbar^2). Then, without refitting anything, apply c_hat to the new dataset 0.2, 0.6, 1.0, 0.2.",
      expectedOutcome:
        "c_hat lands close to 0.8, typically within about 0.01, because the population value is E[xbar*theta]/E[xbar^2] = 1/1.25 = 0.8. The new dataset has xbar = 0.5, so the learned rule returns about 0.4 in one multiplication. The cost was paid once, in simulation and fitting, and each new dataset costs one evaluation; that reuse is what amortized means. Empirical Bayes, by contrast, would estimate the prior from many real parallel datasets instead of simulating from a chosen one. Note that c_hat only approximates the Bayes rule: the exact rule minimizes the population objective, which a finite number of tasks estimates.",
      hint: "E[xbar*theta] = E[theta^2] = 1 and E[xbar^2] = 1 + 1/4.",
      conceptsExplored: ["data-science-amortized-inference-learned-bayes-rules","stat-regression","data-science-empirical-bayes-f-g-modeling"],
    },
    {
      instruction:
        "Change the decision. Two models are equally likely beforehand: M0 says theta = 0, M1 says theta is drawn from N(0, 1); one observation x is N(theta, 1). Under 0-1 loss the Bayes rule picks the model with the larger posterior probability. Find the values of x for which it picks M1. Which training objective on simulated (model, x) pairs leads to this rule?",
      expectedOutcome:
        "Marginally x is N(0, 1) under M0 and N(0, 2) under M1. The M1 density is larger when (1/sqrt(2))*exp(-x^2/4) > exp(-x^2/2), that is when x^2 > 2*ln(2) = 1.386, or |x| > 1.177. A classifier trained by cross-entropy on simulated pairs has the posterior probability of M1 given x as its population minimizer, and thresholding that probability at 1/2 gives the same rule. The loss chosen for training decides which Bayes rule is learned: squared error gave an estimator, a classification loss gives a model selector.",
      hint: "Take logs of both densities; the common factor 1/sqrt(2*pi) cancels.",
      conceptsExplored: ["data-science-amortized-inference-learned-bayes-rules","data-science-jeffreys-approximate-bayes-factor","data-hypothesis-testing"],
    },
    {
      instruction:
        "Now judge the estimator of step 2 as a frequentist would: fix theta = 2 instead of drawing it from the prior. For the rule n*xbar/(n + 1) compute bias, variance and mean squared error at n = 4 and at n = 100, and compare each with 1/n, the mean squared error of the sample mean.",
      expectedOutcome:
        "Bias is -theta/(n + 1) and variance is n/(n + 1)^2. At n = 4: bias -0.4, variance 0.16, mean squared error 0.16 + 0.16 = 0.32 against 0.25 for the sample mean, a ratio of 1.28. At n = 100: bias about -0.0198, variance about 0.00980, mean squared error about 0.01020 against 0.01, a ratio of about 1.02. The Bayes rule pays for its shrinkage at a parameter value two prior standard deviations out, but the penalty vanishes as n grows, where it matches the efficient classical estimator. Links of this kind between Bayes rules and classical procedures are what let a learned rule carry frequentist guarantees.",
      hint: "Mean squared error is bias squared plus variance; n times it equals (n^2 + n*theta^2)/(n + 1)^2.",
      conceptsExplored: ["data-science-amortized-inference-learned-bayes-rules","data-normal-distribution"],
    },
    {
      instruction:
        "Look at what the rules above needed from the data: only xbar, which does not change when the observations are reordered. Count the orderings of a dataset of size 4 that a network reading the raw vector (x_1, x_2, x_3, x_4) would have to learn to treat alike, and say why pooling the observations before decoding removes the problem. Then read the abstract of arXiv 2611.33742 and list what it establishes about rules learned this way.",
      expectedOutcome:
        "There are 4! = 24 orderings, and the count grows factorially with n, while a network that embeds each observation, sums or averages, and then decodes is permutation invariant by construction, with a decoder input whose size does not grow with n. The paper's architecture, Residual Recurrent Deep Sets (RRDS), repeatedly aggregates information across observations in a permutation-invariant manner and refines its internal state through residual updates. Its training objectives have Bayes rules as population minimizers, and under suitable regularity and training conditions it establishes asymptotic efficiency in parameter estimation, consistency in model selection, and variable selection guarantees in high-dimensional regression models. For fixed-dimensional models the network size and the number of meta training tasks need only grow polynomially in the sample size; under additional analyticity conditions this improves to polylogarithmic growth in network size and nearly linear growth in the number of training tasks.",
      hint: "Steps 1 to 3 are the smallest instance of the same program: an objective over simulated tasks, its Bayes-rule minimizer, and then the frequentist check of step 5.",
      conceptsExplored: ["data-science-amortized-inference-learned-bayes-rules"],
    },
  ],
};
