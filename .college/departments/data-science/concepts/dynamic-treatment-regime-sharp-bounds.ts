/**
 * Dynamic Treatment Regime Sharp Bounds -- data-science concept (September-2026 arXiv, Statistical Inference wing).
 *
 * Source: arXiv:2609.06397 (2026).
 *
 * @module departments/data-science/concepts/dynamic-treatment-regime-sharp-bounds
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 56 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const dynamicTreatmentRegimeSharpBounds: RosettaConcept = {
  id: "data-science-dynamic-treatment-regime-sharp-bounds",
  name: "Dynamic Treatment Regime Sharp Bounds",
  domain: 'data-science',
  description:
    "A dynamic treatment regime picks each stage's treatment from the state observed so far, and its value is the expected outcome under that rule. With all confounders measured it is computed by backward recursion over stage-wise transition probabilities. When an unmeasured factor affects both treatment and the next state, data fix each causal transition probability only up to a set, so the value is only bounded; the interval is sharp when both endpoints are attained by causal models reproducing the data. Alvarez and Ferrando (arXiv 2609.06397, 2026) treat contemporaneous confounding, where that factor has no further direct effect on later stages. At each state-treatment pair they construct the set of transition probabilities compatible with the observational distribution, the causal graph and specified structural restrictions on possible next states, using no sensitivity parameter, and combine the sets by backward induction. Their main result: these bounds are sharp; the same method gives a maximin treatment rule, and with identified transition probabilities the recursions reduce to the g-formula and Q-learning. Distinct from probabilities-of-causation bounds, which give sharp intervals for single-stage individual counterfactuals, this concept propagates sets across stages and selects regimes by worst case.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In numpy, store the observed joint mass P(next state, a | s) as an array p[s, a, s2] and the unobserved mass m[s, a] = 1 - p[s, a].sum(). Going backward, the lower value of taking a in s is p[s, a] @ lo + m[s, a] * lo.min(), and the upper value uses hi and hi.max(). A fixed regime uses a = d[s]; maximin takes the argmax over a of the lower values. Restrictions on next states turn the inner min into a scipy.optimize.linprog call.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ holds one local set in a struct: a std::vector of double for the observed joint masses and a double for the unobserved mass. The backward pass fills a lower and an upper table per stage: std::inner_product of the masses with the next-stage lower values plus the leftover mass times *std::min_element of those values, and the mirror image with std::max_element. The maximin action is the index of the largest lower action value.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison writes the stage update as a pure function from a local-set record (observed masses, leftover mass) and the next-stage bounds to this stage's bounds, taking min or max as an argument so one definition serves both recursions. A right fold over the list of stages returns the interval. Definitions are content-addressed, so a test that the g-formula value lies between the two bounds is pinned by hash.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "data-science-probabilities-of-causation-bounds",
      description: "Probabilities of causation bounds teach partial identification and sharpness for one unit's single-stage counterfactual response; this concept reuses both notions and carries the compatible sets through several treatment stages by backward induction.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-parallel-trends-sensitivity-analysis",
      description: "Sensitivity analysis asks how strong unobserved confounding must be to overturn a causal conclusion; sharp bounds instead report every value compatible with the data, with no confounding-strength parameter to choose.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-proximal-causal-inference-bridge-functions",
      description: "Proximal causal inference meets unmeasured confounding by using two proxy sets to identify the effect; sharp bounds meet it without proxies by accepting an interval in place of a single number.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-consistent-model-chasing",
      description: "Both keep the whole set of models consistent with what was observed and guard against its worst member; model chasing does so online for control, this concept offline for evaluating and choosing treatment regimes.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
