/**
 * Interference Exposure Mapping Estimands try-session (November-2026 arXiv).
 *
 * @module departments/data-science/try-sessions/interference-exposure-mapping-estimands
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const interferenceExposureMappingEstimandsSession: TrySessionDefinition = {
  id: "data-science-interference-exposure-mapping-estimands-first-steps",
  title: "Exposure Mappings: Counting, Splitting and Pricing Effects Under Interference",
  description:
    "Count potential outcomes with and without an exposure mapping, split a two-by-two outcome table into direct, spillover and interaction parts, and see why a fixed-condition effect can be far costlier to estimate than a policy-averaged one.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Count potential outcomes with no assumptions. With n units and a binary treatment, each unit has one potential outcome per treatment vector. Compute the count for n = 4 and for n = 20.",
      expectedOutcome:
        "There are 2^4 = 16 treatment vectors for n = 4 and 2^20 = 1,048,576 for n = 20, and every unit has that many potential outcomes. Only one vector is ever assigned, so some assumption has to shrink this set before any contrast can be estimated.",
      hint: "Under no interference each unit has just 2 potential outcomes; the usual average treatment effect relies on that assumption.",
      conceptsExplored: ["data-science-interference-exposure-mapping-estimands","data-science-causal-estimands-unstructured-data"],
    },
    {
      instruction:
        "Add an interference neighborhood: a unit's outcome depends only on its own treatment and its neighbors' treatments. On the path graph 1-2-3-4, unit 2 has neighbors 1 and 3. Count unit 2's potential outcomes. Then add an exposure mapping, the number of treated neighbors, and count the treatment-exposure conditions. Repeat both counts for a unit with 10 neighbors.",
      expectedOutcome:
        "Unit 2 depends on 3 treatments, giving 2^3 = 8 potential outcomes. With exposure equal to the number of treated neighbors (0, 1 or 2) it has 2 x 3 = 6 treatment-exposure conditions. For 10 neighbors the counts are 2^11 = 2,048 and 2 x 11 = 22. The neighborhood removes the dependence on n; the exposure mapping removes the exponential in the degree, at the price of a stronger assumption.",
      hint: "An exposure mapping asserts that two neighbor configurations with the same summary give the same outcome. That is a modeling assumption, not a property of the design.",
      conceptsExplored: ["data-science-interference-exposure-mapping-estimands"],
    },
    {
      instruction:
        "Use a binary exposure e (1 if at least one neighbor is treated). One unit has potential outcomes Y(0,0) = 10, Y(1,0) = 14, Y(0,1) = 12, Y(1,1) = 19, written Y(own treatment, exposure). Compute the direct part Y(1,0) - Y(0,0), the spillover part Y(0,1) - Y(0,0) and the interaction Y(1,1) - Y(1,0) - Y(0,1) + Y(0,0). Check that baseline plus the three parts rebuilds Y(1,1).",
      expectedOutcome:
        "Direct = 4, spillover = 2, interaction = 19 - 14 - 12 + 10 = 3. Baseline plus the three parts is 10 + 4 + 2 + 3 = 19 = Y(1,1), and the total effect Y(1,1) - Y(0,0) is 9. The split is exact for any four numbers, so it assumes nothing about the outcome model; a model with no interaction adds the assumption that the third part is zero.",
      hint: "This two-by-two table is the smallest version of the idea. The paper shows that, given an interference neighborhood and exposure mapping, potential outcomes admit a nonparametric decomposition into direct, spillover and treatment-spillover interaction components.",
      conceptsExplored: ["data-science-interference-exposure-mapping-estimands","data-science-interventional-mediation-effects"],
    },
    {
      instruction:
        "Contrast two kinds of estimand for that unit, which has 2 neighbors. An average effect fixes the conditions: compute the direct effect with exposure held at 0 and with exposure held at 1. An expected effect averages over a policy: if each neighbor is treated independently with probability p, find P(e = 1) and the policy-weighted average of the two fixed-exposure direct effects, for p = 0.5 and for p = 0.1.",
      expectedOutcome:
        "The fixed-exposure direct effects are 14 - 10 = 4 at e = 0 and 19 - 12 = 7 at e = 1. For p = 0.5, P(e = 1) = 1 - 0.25 = 0.75 and the expected direct effect is 0.25 x 4 + 0.75 x 7 = 6.25. For p = 0.1, P(e = 1) = 1 - 0.81 = 0.19 and it is 0.81 x 4 + 0.19 x 7 = 4.57. The fixed-condition effects do not change with the policy; the expected effect does.",
      hint: "In the paper's terms, average causal effects (ACEs) contrast potential outcomes under fixed treatment-exposure conditions, and expected causal effects (ECEs) contrast expectations of potential outcomes under a specified allocation policy.",
      conceptsExplored: ["data-science-interference-exposure-mapping-estimands","data-science-target-trial-estimand-specification"],
    },
    {
      instruction:
        "A Horvitz-Thompson estimator weights each observed outcome by one over the probability of the condition it was observed under. Under independent treatment with probability 1/2, find the probability that a unit with d neighbors is treated and all d neighbors are treated, for d = 2 and d = 10. With n = 1,000 units of degree 10, how many do you expect to observe in that condition?",
      expectedOutcome:
        "The probability is (1/2)^(d+1): 1/8 for d = 2 and 1/2,048 for d = 10, so the weights are 8 and 2,048. With 1,000 units of degree 10 the expected count in the fully treated condition is 1,000 / 2,048, about 0.49, less than one unit. A design that ignores the graph rarely produces the condition a total effect needs, and a unit that lands there carries a very large weight.",
      hint: "Set this beside the paper's headline: under graph-unaware designs, nonparametric design-unbiased estimation of ACEs can require sample sizes growing exponentially in the interference degree, whereas polynomial growth can suffice for design-aligned ECEs.",
      conceptsExplored: ["data-science-interference-exposure-mapping-estimands","data-sampling-methods"],
    },
    {
      instruction:
        "Make the design aware of the graph. On the 6-cycle 1-2-3-4-5-6-1, check whether {1, 3, 5} and {1, 2, 4} are independent sets, meaning no two members are neighbors. Then explain in one sentence why a design that knows who neighbors whom need not leave the fully treated condition of the previous step to chance.",
      expectedOutcome:
        "{1, 3, 5} is an independent set: 1, 3 and 5 are pairwise non-adjacent on the cycle. {1, 2, 4} is not, because 1 and 2 are neighbors. A design that knows the graph can assign a chosen unit and its neighbors together, so a wanted treatment-exposure condition occurs with a probability the designer chooses instead of (1/2)^(d+1). The estimand, the exposure mapping and the design have to be chosen together.",
      hint: "Under neighborhood interference the paper constructs graph-aware independent-set designs with variance bounds polynomial in the maximum degree for direct and total treatment effects on every graph, whereas graph cluster randomization can incur worst-case variance exponential in the degree. The abstract does not give the construction, so do not guess its details.",
      conceptsExplored: ["data-science-interference-exposure-mapping-estimands"],
    },
  ],
};
