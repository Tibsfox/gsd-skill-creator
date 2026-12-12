/**
 * Multiverse Decision Importance -- data-science concept (arXiv 18-month scan 3 2025-2026, Statistical Inference wing).
 *
 * Source: arXiv:2610.38797 (2026).
 *
 * @module departments/data-science/concepts/multiverse-decision-importance
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 125 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const multiverseDecisionImportance: RosettaConcept = {
  id: "data-science-multiverse-decision-importance",
  name: "Multiverse Decision Importance",
  domain: 'data-science',
  description:
    "An analysis passes through documented judgment calls, such as an outlier rule, a covariate set or a transformation, each with several defensible options. Rerunning the analysis on every plausible combination gives a multiverse of outcomes whose spread shows how fragile the conclusion is; decision importance estimates how much of that spread each single call drives. A common heuristic fits a model predicting the outcome from the decisions and reads its coefficients or feature importances as proxies, which is sound only if that model is correctly specified and predicts the outcome accurately. Rewolinski, Simson, Kreuter, Kern and Yu (arXiv 2610.38797, 2026) show that this is not always the case and introduce DECIDE, a model-free framework that quantifies each decision's importance from the actual outcomes across the plausible decision space, avoiding issues of predictability by design; they apply it to real-world multiverse analyses and give what is, to their knowledge, the first formal definition of the multiverse. Distinct from identification multiplicity and triangulation, which compares several identification strategies for one causal question, this concept attributes variation across a whole multiverse of analyst decisions to each decision, read from rerun outcomes rather than from a surrogate model.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python the multiverse is itertools.product over each decision's option list, with the analysis rerun per combination and results kept in a pandas DataFrame: one column per decision and one outcome column. A simple model-free score for a decision groups by all the other decisions and averages, across groups, the spread of the outcome over that decision's options, so no regression is fitted to the outcomes at any point.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ each universe is a std::array<int, K> of option indices and the outcomes sit in a flat std::vector<double> indexed by a mixed-radix encoding of that array. Changing one decision's digit while holding the others gives a matched universe, so one loop over all universes accumulates, per decision, the mean absolute change in the outcome when only that decision switches, with no surrogate model involved.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison a decision can be a type listing its options and a universe a record of chosen options; the multiverse is the List of all such records built with List.flatMap, and the analysis is a pure function from universe to outcome. A per-decision score is a fold over matched pairs of universes, and because each definition is identified by a hash, a reported score names exactly which analysis code produced it.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "data-science-identification-multiplicity-triangulation",
      description: "Identification multiplicity compares several identification strategies for one causal question; multiverse decision importance runs every plausible combination of analytic choices and asks which individual choice moves the conclusion most.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-specification-agreement-band",
      description: "The agreement band measures how widely the specifications of one analysis disagree overall; decision importance takes that disagreement apart and assigns a share of it to each judgment call.",
    },
    {
      type: "analogy",
      targetId: "data-science-generalizability-theory-benchmark-reliability",
      description: "Generalizability theory apportions benchmark score variance among measurement facets such as tasks, runs and judges; decision importance apportions variation in a conclusion among analyst decisions, with each decision playing the role of a facet.",
    },
    {
      type: "cross-reference",
      targetId: "data-responsible-practice",
      description: "Pre-registration fixes the analysis plan in advance and transparency documents modeling choices; a multiverse keeps the documented alternatives and reports which of them the conclusion is sensitive to, complementing a single pre-registered path.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
