/**
 * Imperfect Detection Occurrence Models -- data-science concept (arXiv 18-month scan 3 2025-2026, Data Collection wing).
 *
 * Source: arXiv:2606.26323 (2026).
 *
 * @module departments/data-science/concepts/imperfect-detection-occurrence-models
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 126 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const imperfectDetectionOccurrenceModels: RosettaConcept = {
  id: "data-science-imperfect-detection-occurrence-models",
  name: "Imperfect Detection Occurrence Models",
  domain: 'data-science',
  description:
    "An imperfect-detection occurrence model separates where a species lives from where it is recorded. A site is occupied with probability psi, a hidden state; each visit detects the species with probability p if present and, when false positives are allowed, with a smaller probability if absent. Estimated are psi and the error rates: without false positives, one visit with constant probabilities identifies only the product psi*p, while repeat visits to a site separate them. Abubakari, Matechou and colleagues argue that occupancy models, species distribution models and presence-only methods are special cases of a single hierarchical observation process (arXiv 2606.26323, 2026): detection/non-detection data with T visits (DN-T, where T>1 is occupancy modelling and DN-1 species distribution modelling) and detection-only data (DO). Their DO model accounts for both false positive and false negative detection errors, identified through priors expressing that a species is more likely to be recorded where it is present than where it is absent. Distinct from debiased inference with multiple measurements, which needs three or more conditionally independent measurements of the hidden label, this concept lets survey design decide whether detection error is identified by data or by a prior.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "PyMC writes the DN-T occupancy model in one line, pm.ZeroInflatedBinomial(\"y\", psi=psi, n=T, p=p, observed=y), which sums out each site's hidden presence state. With false positives the likelihood is a two-part mixture, psi*binom.pmf(y,T,p11) + (1-psi)*binom.pmf(y,T,p10) in scipy.stats, maximised with scipy.optimize. Fitting simulated detections with T=3 and then T=1 shows psi and p separate only with repeat visits.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ each site's detection history is a std::bitset or a count in a std::vector<int>; the log-likelihood loops over sites adding log(psi*pow(p,y)*pow(1-p,T-y) + (1-psi)*(y==0)), dropping the constant binomial coefficient, and a small Nelder-Mead search maximises it on the logit scale. Evaluating it over a grid with T=1 exposes the flat ridge along psi*p = constant where no maximiser is unique.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison the observation process is a pure function from a hidden presence state to a detection probability, and survey design is a value of a sum type such as DNT Nat or DetectionOnly. One likelihood function pattern-matches on the design, so occupancy, single-visit and detection-only models share a definition, and a simulation using the Random ability, checked with test> watches, shows repeat visits recovering what one visit cannot.",
    }],
  ]),
  relationships: [
    {
      type: "analogy",
      targetId: "data-science-debiased-inference-multiple-measurements",
      description: "Both separate a hidden true label from error-prone records; that concept identifies error rates from three or more conditionally independent measurements, while here repeat visits, or only a prior for detection-only data, identify them.",
    },
    {
      type: "cross-reference",
      targetId: "data-sampling-bias",
      description: "Sampling bias describes records that differ systematically from the population; an occurrence model turns one such bias into a parameter by modelling the chance of recording a species separately from the chance it is present.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-repeated-judgment-intraclass-correlation",
      description: "An occupancy model with T visits is a latent class model whose visits are assumed conditionally independent given presence, the same assumption the intraclass-correlation concept shows can fail for repeated judgments of one item.",
    },
    {
      type: "dependency",
      targetId: "data-sampling-methods",
      description: "Survey design carries the identification here: planning repeat visits to the same sites, rather than one visit per site or opportunistic records, is what lets the data separate occupancy from detection probability.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
