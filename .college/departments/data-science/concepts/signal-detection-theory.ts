import type { RosettaConcept } from '../../../rosetta-core/types.js';

export const signalDetectionTheory: RosettaConcept = {
  id: 'data-signal-detection-theory',
  name: 'Signal Detection Theory',
  domain: 'data-science',
  description: 'Signal detection theory models a yes/no decision about whether a signal is present in noise; it grew out of 1950s radar engineering and was carried into psychophysics by Tanner, Swets and Green. ' +
    'On each trial the observer receives an evidence value x drawn either from a noise distribution or from a signal-plus-noise distribution, and says yes when x exceeds a criterion. ' +
    'The four outcomes are hits, misses, false alarms and correct rejections. ' +
    'The theory separates sensitivity, the separation of the two distributions, measured for equal-variance Gaussian distributions by d\' = z(hit rate) - z(false-alarm rate), from response bias, set by where the criterion sits. ' +
    'Moving the criterion trades hits against false alarms, and the ROC (receiver operating characteristic) curve plots hit rate against false-alarm rate across all criteria; the area under it summarises sensitivity independently of bias. ' +
    'In Bayesian decision theory the optimal rule compares the likelihood ratio P(x | signal)/P(x | noise) with a threshold fixed by the prior odds of noise to signal and by the relative costs of false alarms and misses, which minimises expected loss; by the Neyman-Pearson lemma the same likelihood-ratio rule is also the most powerful test at a given false-alarm rate. ' +
    'False alarms and misses correspond to type I and type II errors in hypothesis testing.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'data-hypothesis-testing',
      description: 'False alarms and misses are the type I and type II errors of a test, and the detection criterion plays the role of the significance threshold.',
    },
    {
      type: 'dependency',
      targetId: 'stat-conditional-probability',
      description: 'Hit and false-alarm rates are conditional probabilities, and Bayes\' theorem combines the likelihood ratio with prior odds to set the best criterion.',
    },
    {
      type: 'cross-reference',
      targetId: 'psych-perception-construction',
      description: 'Perception research uses detection tasks and d\' to separate what an observer can sense from how readily they report it.',
    },
  ],
  // Position: abstract decision model built on hypothesis testing and conditional probability
  complexPlanePosition: {
    real: 0.35,
    imaginary: 0.8,
    magnitude: Math.sqrt(0.35 ** 2 + 0.8 ** 2),
    angle: Math.atan2(0.8, 0.35),
  },
};
