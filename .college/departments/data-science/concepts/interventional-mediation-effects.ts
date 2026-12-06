/**
 * Interventional Mediation Effects -- data-science concept (November-2026 arXiv, Statistical Inference wing).
 *
 * Source: arXiv:2611.11903 (2026).
 *
 * @module departments/data-science/concepts/interventional-mediation-effects
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 77 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const interventionalMediationEffects: RosettaConcept = {
  id: "data-science-interventional-mediation-effects",
  name: "Interventional Mediation Effects",
  domain: 'data-science',
  description:
    "Mediation analysis splits the effect of a treatment on an outcome into a direct part and an indirect part carried through an intermediate variable, the mediator. Natural direct and indirect effects set each unit's mediator to the value it would have taken under the other treatment arm; they require a cross-world independence assumption and are in general not identified when treatment itself changes a confounder of the mediator and the outcome. Interventional effects instead draw the mediator at random from its distribution under a chosen arm, so the direct and indirect contrasts describe hypothetical interventions on the mediator distribution and stay identified when that treatment-induced confounder is measured. A semiparametric framework for cluster-randomized trials identifies cluster-average and individual-average direct and indirect effects, decomposes the indirect effect into individual and spillover components, and derives efficient influence functions for estimators with cluster-level cross-fitting, accommodating such confounding and within-cluster interference without requiring cross-world independence assumptions (arXiv 2611.11903, 2026). Distinct from causal variance decomposition, which attributes an outcome's variance to ordered explanatory variables: this concept splits a mean treatment effect along a mediator and defines the split by interventions on the mediator's distribution.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "With numpy, a short script stores P(L|A), P(M|A,L) and E[Y|A,L,M] as arrays, forms the mediator's marginal law under each arm by averaging over L, and evaluates the three means E[Y(a, G(a*))] with np.einsum; their differences are the interventional direct and indirect effects. For trial data, sklearn's GroupKFold with the cluster id as the group keeps each cluster inside one fold when nuisance models are cross-fitted.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ the conditional laws sit in small std::array tables or Eigen matrices, and one function taking the two arms sums E[Y|a,l,m] P(l|a) q(m|a*) over l and m, where q is the mediator's marginal law under arm a*. Three calls give the interventional direct and indirect contrasts. A std::unordered_map from cluster id to fold index assigns whole clusters to folds, so cross-fitting never splits a cluster.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison the toy model is a record of pure functions: the law of the confounder given the arm, the law of the mediator given arm and confounder, and the outcome mean. The interventional mean is a List.foldLeft over the four (l, m) pairs, and each effect is a difference of two such means. Definitions are content-addressed, so the estimand and each model keep stable hashes and a recomputed decomposition is reproducible.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "data-science-causal-variance-decomposition",
      description: "Causal variance decomposition splits an outcome's variance across an ordered list of explanatory variables; interventional mediation effects instead split a mean treatment effect into a direct part and a part passing through a mediator.",
    },
    {
      type: "analogy",
      targetId: "data-science-interference-exposure-mapping-estimands",
      description: "Exposure mappings separate direct from spillover effects by whose treatment changes; interventional mediation makes the matching split one level down, dividing the indirect effect by whose mediator carries it, one's own or other cluster members'.",
    },
    {
      type: "dependency",
      targetId: "data-science-target-trial-estimand-specification",
      description: "An interventional mediation effect is an estimand fixed by naming a hypothetical intervention, here on the mediator's distribution, which is the discipline of defining a causal question precisely enough that analysts estimate the same number.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-support-restriction-joint-outcome-identification",
      description: "Natural mediation effects depend on a joint law of potential outcomes across treatment arms that data cannot reveal; support restrictions recover such joint laws by assumption, whereas interventional effects change the estimand so the joint law is not needed.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
