/**
 * Birnbaum Likelihood Principle -- data-science concept (September-2026 arXiv, Statistical Inference wing).
 *
 * Source: arXiv:2609.26776 (2026).
 *
 * @module departments/data-science/concepts/birnbaum-likelihood-principle
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 55 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const birnbaumLikelihoodPrinciple: RosettaConcept = {
  id: "data-science-birnbaum-likelihood-principle",
  name: "Birnbaum Likelihood Principle",
  domain: 'data-science',
  description:
    "The likelihood principle says what counts as statistical evidence: given a model, everything an observation says about the parameter is carried by its likelihood function, so two observations with proportional likelihood functions, even from different experiments, are evidentially equal. Birnbaum's theorem ties it to two milder-looking principles. Sufficiency says outcomes of one experiment that share the value of a sufficient statistic carry the same evidence; conditionality says that when a parameter-free random device picks the experiment, only the one actually performed matters. The theorem states that sufficiency and conditionality jointly imply, and are implied by, the likelihood principle. The cited paper makes the conditionality relation explicit in a finite-sample formulation to enable certification in Lean, recasts the theorem as a statement about classes of procedures that preserve statistical relations, and reduces the proof to propagating evidential equality along chains of conditionality-related inference bases; for finite parameter spaces with at least two points, the likelihood-invariant procedures with codomain [0,1] are strictly contained in the sufficiency-invariant ones (arXiv 2609.26776, 2026). Distinct from the Jeffreys approximate Bayes factor, which converts a p-value into sample-size-sensitive evidence: this concept states the principles that define evidence and their equivalence.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python a finite experiment is a numpy array P of shape (parameters, outcomes) whose rows sum to 1, and the likelihood function of outcome x is the column P[:, x]. Two inference bases are likelihood-related when their columns are proportional, checked with fractions.Fraction or with np.allclose after dividing each column by its sum. A procedure is any function to [0,1]; a short script tests that it agrees on every related pair.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ stores each likelihood column as a std::vector of exact rationals, divides it by its sum into a canonical form, and uses that as the key of a std::map that buckets inference bases into likelihood classes. A union-find structure merges bases linked by sufficiency or conditionality, so evidential equality propagates along chains; with mixture experiments included, the merged components can be compared with the likelihood buckets.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison an inference base is a value of a type pairing an experiment with an outcome, a statistical relation is a function InferenceBase -> InferenceBase -> Boolean, and a principle is a predicate on procedures: respects rel ev holds when ev agrees on every related pair in a finite list. Birnbaum's theorem then reads as a property test over enumerated cases, a check by evaluation where Lean gives a proof.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "data-science-jeffreys-approximate-bayes-factor",
      description: "The Jeffreys approximate Bayes factor re-expresses a p-value as evidence that respects sample size; the likelihood principle is the stricter standard behind exact Bayes factors, which depend on the data only through the likelihood function.",
    },
    {
      type: "cross-reference",
      targetId: "data-hypothesis-testing",
      description: "A p-value sums probabilities of outcomes that were not observed, so two experiments with proportional likelihoods can give different p-values; significance testing is the standard example of a procedure the likelihood principle rules out.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-sequential-testing-by-betting",
      description: "Under the likelihood principle the stopping rule is irrelevant to the evidence; testing by betting reaches validity under optional stopping from the frequentist side, with likelihood ratios serving as wealth processes.",
    },
    {
      type: "cross-reference",
      targetId: "log-formal-proof-systems",
      description: "The paper makes the conditionality relation explicit through a finite-sample formulation to enable certification in Lean, so Birnbaum's theorem becomes a derivation from explicit rules of the kind a formal proof system checks mechanically.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-confidence-distribution-likelihood-combination",
      description: "The Birnbaum likelihood principle treats two observations with proportional likelihood functions as evidentially equal, even from different experiments; confidence distribution likelihood combination turns a past study's confidence distribution back into a likelihood, which is possible if its probability basis is reported.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-bernstein-von-mises-adaptive-data",
      description: "The likelihood principle counts observations with proportional likelihood functions as evidentially equal, even across experiments; Bernstein-von Mises for adaptive data turns to coverage, finding Bayesian intervals from bandits or adaptive experiments asymptotically frequentist valid only where a stability condition holds.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
