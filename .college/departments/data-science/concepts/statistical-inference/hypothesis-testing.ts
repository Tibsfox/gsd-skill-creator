import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const hypothesisTesting: RosettaConcept = {
  id: 'data-hypothesis-testing',
  name: 'Hypothesis Testing',
  domain: 'data-science',
  description: 'A formal procedure for deciding whether observed data is consistent with a null hypothesis. ' +
    'Null hypothesis (H₀): there is no effect (the coin is fair; the drug has no effect; ' +
    'there is no difference between groups). ' +
    'Alternative hypothesis (H₁): there is an effect. ' +
    'p-value: the probability of observing data as extreme as yours, if the null hypothesis were true. ' +
    'If p < 0.05 (the conventional threshold), reject the null. ' +
    'Type I error (false positive): rejecting a true null -- probability = α (usually 0.05). ' +
    'Type II error (false negative): failing to reject a false null -- probability = β. ' +
    'Statistical significance ≠ practical significance: a drug can be significantly better than placebo ' +
    'but the effect size is too small to matter clinically.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'data-probability-basics',
      description: 'The p-value is a probability -- hypothesis testing is applied probability',
    },
    {
      type: 'cross-reference',
      targetId: 'crit-deductive-reasoning',
      description: 'Hypothesis testing applies the same deductive structure: if H₀ then X; we observe not-X; therefore reject H₀',
    },
    {
      type: "cross-reference",
      targetId: "data-science-jeffreys-approximate-bayes-factor",
      description: "The p-value produced by a hypothesis test is the input to the Jeffreys approximate Bayes factor, which re-expresses it, together with the effective sample size, as relative evidence for the null versus the alternative.",
    },
    {
      type: 'cross-reference',
      targetId: 'data-science-severity-probative-test-capacity',
      description: 'Hypothesis testing ends in a reject-or-not decision at a threshold such as p < 0.05; severity as probative test capacity grades, after the data, which particular claims a rejection or a non-rejection actually warrants.',
    },
    {
      type: 'cross-reference',
      targetId: 'data-science-replicable-tester-canonical-form',
      description: 'Hypothesis testing rejects the null when p falls below the conventional threshold of 0.05; replicable tester canonical form shows that any replicable tester can instead compare a deterministic, order-invariant statistic with a uniformly random threshold, losing no accuracy.',
    },
    {
      type: 'cross-reference',
      targetId: 'data-science-tolerant-testing-tradeoff',
      description: 'Hypothesis testing warns that statistical significance is not practical significance; the tolerant testing tradeoff widens the null to a neighbourhood of a candidate distribution, tolerating small misspecification at a quantifiable cost in power.',
    },
  ],
  complexPlanePosition: {
    real: 0.35,
    imaginary: 0.75,
    magnitude: Math.sqrt(0.1225 + 0.5625),
    angle: Math.atan2(0.75, 0.35),
  },
};
