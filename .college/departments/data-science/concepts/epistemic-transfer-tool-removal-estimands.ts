/**
 * Epistemic Transfer Tool-Removal Estimands -- data-science concept (arXiv 18-month scan 3 2025-2026, Statistical Inference wing).
 *
 * Source: arXiv:2608.08882 (2026).
 *
 * @module departments/data-science/concepts/epistemic-transfer-tool-removal-estimands
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 103 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const epistemicTransferToolRemovalEstimands: RosettaConcept = {
  id: "data-science-epistemic-transfer-tool-removal-estimands",
  name: "Epistemic Transfer Tool-Removal Estimands",
  domain: 'data-science',
  description:
    "An assistive tool raises two separate questions, each needing its own estimand. Assume participants are randomized to practice conditions, such as tool-assisted practice versus no additional practice, and are later tested on novel, held-out items. A transfer contrast compares mean delayed performance across practice conditions under one stated access regime; a removal contrast compares immediate performance with and without the tool after practice. With practice arms randomized and tool access in the immediate test randomized or counterbalanced, each is a difference in means, yet each answers only its own question, and a nonsignificant difference does not show equivalence. Trattner (arXiv 2608.08882, 2026) names the pair the Epistemic Transfer Effect (ETE) and Tool-Removal Cost (TRC), and warns that TRC, despite its name, measures a current availability effect, not skill loss or psychological dependence. Reading ETE and TRC together distinguishes relative capability gains, equivalence, transfer penalties, and unresolved outcomes, and a \"verification-on-loan\" profile is explicitly comparator-relative and cannot be inferred from a nonsignificant delayed contrast. Distinct from target-trial estimand specification, which fixes one causal estimand through a trial protocol, this concept supplies the pair an assistive tool needs and blocks reading the immediate contrast as lost skill.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, a pandas DataFrame with one row per participant holds the randomized practice arm, the delayed held-out score and the immediate assisted and unassisted scores. ETE is a groupby difference of delayed arm means, TRC the mean assisted minus unassisted gap, and statsmodels OLS with robust standard errors or a scipy.stats bootstrap puts an interval on each so the two are read side by side.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++, each participant is a struct holding practice arm, delayed score and immediate assisted and unassisted scores, stored in a std::vector. One pass accumulates arm means for ETE and assisted minus unassisted gaps for TRC; a std::mt19937 bootstrap resamples participants with replacement and std::nth_element extracts the 2.5 and 97.5 percent quantiles, so both contrasts carry intervals.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison, a Participant record type and pure functions ete and trc map a list of records to Float contrasts; a bootstrap uses the Random ability to resample participants, and a classify function returns a sum type of Gain, Equivalence, Penalty or Unresolved, choosing one of the first three only when an interval clears a stated margin, so an inconclusive delayed contrast becomes Unresolved, never no effect.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "data-science-target-trial-estimand-specification",
      description: "Builds on target-trial specification: ETE and TRC are each a contrast fixed in advance by protocol elements, namely the practice arms, the comparator, the access regime, the timing and the held-out items.",
    },
    {
      type: "dependency",
      targetId: "data-hypothesis-testing",
      description: "A nonsignificant delayed contrast only fails to reject the hypothesis of no transfer; it cannot establish equivalence, and a verification-on-loan profile cannot be inferred from it either.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-induced-distribution-evaluation-estimands",
      description: "Both define evaluation estimands for people working with AI: induced-distribution estimands follow how users adapt to a model, while ETE and TRC separate what assistance adds now from what prior use changes later.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-tool-reliance-bistability",
      description: "Tool-reliance bistability models how outsourcing can erode competence over time; ETE is the kind of contrast an experiment needs to detect that erosion, which an immediate with-versus-without contrast like TRC cannot show.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
