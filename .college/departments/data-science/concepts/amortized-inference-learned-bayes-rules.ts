/**
 * Amortized Inference Learned Bayes Rules -- data-science concept (November-2026 arXiv, Statistical Inference wing).
 *
 * Source: arXiv:2611.33742 (2026).
 *
 * @module departments/data-science/concepts/amortized-inference-learned-bayes-rules
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 74 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const amortizedInferenceLearnedBayesRules: RosettaConcept = {
  id: "data-science-amortized-inference-learned-bayes-rules",
  name: "Amortized Inference Learned Bayes Rules",
  domain: 'data-science',
  description:
    "A decision problem fixes a prior over parameters, a model for data given the parameter, and a loss; its Bayes rule is the map from datasets to decisions that minimizes risk averaged over parameter and data. Amortized inference learns that map directly: simulate many tasks, each a parameter and a dataset, and train a network to minimize the average loss of its output against the simulated truth. The population minimizer of such an objective is the Bayes rule, and the trained network is applied to a new dataset with no parameter updates. Xiaolu Li and Yun Yang (arXiv 2611.33742, 2026) design such objectives and use the connections between Bayes rules and classical procedures to establish frequentist guarantees: under suitable regularity and training conditions, asymptotic efficiency in parameter estimation, consistency in model selection, and variable selection guarantees in high-dimensional regression. For fixed-dimensional models, the network size and the number of meta training tasks need only grow polynomially in the sample size. Distinct from empirical Bayes f-g modeling, which learns an unknown prior from many parallel real problems and then applies Bayes' rule: this learns the whole data-to-decision map from simulated tasks.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In PyTorch the training loop is a simulator: draw theta from the prior, draw a dataset given theta, pass it through a permutation-invariant network (embed each observation, pool by mean, decode) and step on the squared error between output and theta. Afterwards a new dataset costs one forward pass under torch.no_grad(). Comparing that output with the closed-form posterior mean of a conjugate model checks what was learned.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "A C++ check needs no network. With std::mt19937 and std::normal_distribution simulate many (theta, dataset) pairs from a normal-normal model with a N(0, 1) prior and unit noise variance, accumulate the sums of xbar*theta and xbar*xbar in doubles, and solve the one-parameter least-squares problem for the shrinkage coefficient c. Printing c beside the exact value n/(n+1) shows that minimizing average loss over simulated tasks recovers the Bayes rule.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison the simulator is a function from a seed to a (parameter, dataset) pair, with randomness requested through an ability, so a training set is reproducible from its seeds. A learned rule is a value of type [Float] -> Float; folding the dataset with a commutative sum before decoding makes permutation invariance visible in the code. A test compares the rule with the closed-form posterior mean on a list of datasets.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "data-science-empirical-bayes-f-g-modeling",
      description: "Empirical Bayes learns an unknown prior from many parallel real problems and then applies Bayes' rule; amortized inference learns the whole data-to-decision map from simulated tasks, with no fitting on the new dataset.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-decision-induced-uncertainty-measures",
      description: "Both start from a decision problem with a loss: there the smallest attainable expected loss measures uncertainty, here the rule attaining the smallest expected loss over simulated datasets is the training target.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-martingale-posterior-predictive-resampling",
      description: "The martingale posterior obtains Bayesian-style uncertainty from a one-step-ahead predictive rule with no prior or likelihood; amortized inference needs a simulator but returns its decision for a new dataset in one evaluation.",
    },
    {
      type: "analogy",
      targetId: "ai-computation-icl-gated-key-value-lookup",
      description: "Both are in-context learning with no parameter updates: that concept describes a gated key-value lookup that implements in-context learning with arbitrary labels, while this one trains a network so that its in-context rule approximates a Bayes rule.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
