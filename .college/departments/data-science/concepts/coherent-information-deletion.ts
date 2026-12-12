/**
 * Coherent Information Deletion -- data-science concept (arXiv 18-month scan 3 2025-2026, Statistical Inference wing).
 *
 * Source: arXiv:2602.09061 (2026).
 *
 * @module departments/data-science/concepts/coherent-information-deletion
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 117 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const coherentInformationDeletion: RosettaConcept = {
  id: "data-science-coherent-information-deletion",
  name: "Coherent Information Deletion",
  domain: 'data-science',
  description:
    "Exact deletion asks which belief should replace a posterior when some of its data are withdrawn. Assume a prior and records conditionally independent given the parameter: the full posterior is prior times kept-record likelihood times deleted-record likelihood, so dividing out the deleted factor and renormalizing gives the posterior from the kept records alone, whatever the order of removal. Starting from Zellner's reading of Bayes' theorem, in which under the Shannon information criterion the posterior is the unique rule that processes prior and data information without information loss, the paper shows that for ordinary Bayesian inference the information deletion objective is uniquely minimized by the leave-data-out posterior (arXiv 2602.09061, 2026). For loss-based generalized Bayes, requiring deletion to be coherent under sequential removal of loss contributions yields a rule that exactly recovers the generalized posterior based only on the retained information; an axiomatic theory of possibilistic deletion gives a principled rule for exact possibilistic unlearning; restricting these principles to tractable families leads to variational Bayesian, generalized Bayesian and maxitive possibilistic unlearning. Distinct from agent-runtime unlearning, which aims to behave as if data were never observed and bounds recomputation cost, this concept derives the deletion target for a belief state from an information criterion.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python the conjugate case is a few lines with scipy.stats.beta: keep the posterior as counts (a, b), subtract the deleted heads and tails, and compare with a fit on the retained records alone. For a Gibbs posterior under squared loss, numpy evaluates the summed loss on a grid; adding back w times a deleted record's loss and renormalizing is checked with np.allclose against the retained-data fit.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ a posterior on a grid is a std::vector<double> of log densities; deleting records adds back each record's weighted loss or subtracts its log-likelihood, then renormalizes with a log-sum-exp pass. A struct of sufficient statistics (counts, sums, sums of squares) makes conjugate deletion an exact subtraction, and an assert checks that removing A then B equals removing B then A.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison a belief state can be a record of sufficient statistics and deletion a pure function from that record and a list of removed records to a new record. Because definitions are immutable and content-addressed, a test can compare deleting a ++ b at once with deleting a then b, and with fitting the retained list directly, and its result is cached by hash.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "data-science-robust-bayes-contamination-inference",
      description: "Robust generalised Bayes builds a posterior as a prior times an exponentiated loss; coherent deletion takes that loss-based recipe and gives the rule that removes loss contributions and recovers the generalized posterior from retained data.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-undeleted-data-deletion-leakage",
      description: "Coherent deletion fixes the exact target, the posterior on retained data alone; deletion leakage shows that a mechanism hitting that target exactly can still reveal the remaining records to an adversary who issues deletion requests.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-birnbaum-likelihood-principle",
      description: "Both locate evidence in the likelihood: the likelihood principle says it carries what the data say about the parameter, and exact Bayesian deletion removes records by dividing out precisely their likelihood factor.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-forgetting-as-predictive-inconsistency",
      description: "Forgetting as predictive inconsistency measures an unintended loss of predictive information in a learner; coherent deletion specifies an intended loss, the belief the learner would hold had the removed records never been seen.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
