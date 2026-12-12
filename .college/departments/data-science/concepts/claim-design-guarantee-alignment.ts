/**
 * Claim-Design-Guarantee Alignment -- data-science concept (arXiv 18-month scan 3 2025-2026, Statistical Inference wing).
 *
 * Source: arXiv:2603.22594 (2026).
 *
 * @module departments/data-science/concepts/claim-design-guarantee-alignment
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 119 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const claimDesignGuaranteeAlignment: RosettaConcept = {
  id: "data-science-claim-design-guarantee-alignment",
  name: "Claim-Design-Guarantee Alignment",
  domain: 'data-science',
  description:
    "A statistical result licenses a claim only when three things line up: the claim made, the design actually run, and the guarantee the method carries. Each guarantee is a theorem with conditions: a p-value test bounds the false-alarm rate at alpha only for the analysis it was planned as, an equivalence test supports 'no meaningful difference' only against a stated margin, and a test martingale built from e-values keeps its bound under any number of looks. The review (arXiv 2603.22594, 2026) calls this the Claim-Design-Guarantee framework, with design covering assignment, sampling, monitoring, selection and analysis, and argues that much confusion comes from treating p-values, compatibility intervals, equivalence tests, Bayes factors and e-values as interchangeable. In a simulated two-group study with 100 interim looks, an unadjusted p<0.05 rule produced false positives in 37.6% of studies, whereas the particular anytime-valid e-value procedure used produced 2.2%, below its theoretical 5% upper bound; in the biomedical literature about 96% of papers that report p-values still include at least one below 0.05. Distinct from responsible-practice rules such as pre-registration and from any single design-robust test, this concept states the general audit that matches each claim to the design its guarantee assumes.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, numpy simulates many null two-group studies, running scipy.stats.ttest_ind after each new batch and recording whether any look gave p below 0.05; the same loop multiplies a betting e-process and stops once it reaches 1/alpha. Comparing the two false-alarm fractions with a single pre-registered look shows which guarantee survives which design.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ a Monte Carlo harness with std::mt19937 and std::normal_distribution runs null studies, keeping a running sum per arm so each interim z statistic costs constant time. A Design struct records looks, selection and stopping rule, and the harness reports each procedure's false-alarm rate under each design, making the claim-design-guarantee table an output of code.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison a design can be a data type (fixed sample, interim looks, adaptive selection) and each procedure a function returning its claim together with the design it assumes; a checker compares that with the design actually run and refuses the claim on a mismatch, while immutable content-addressed definitions keep a pre-registered analysis plan fixed by its hash.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "data-responsible-practice",
      description: "Responsible practice gives rules such as pre-registering hypotheses and analysis plans; claim-design-guarantee alignment explains why such rules matter, since each method's guarantee holds only under the design it assumes.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-sequential-testing-by-betting",
      description: "Testing by betting supplies one guarantee that survives continuous monitoring; the alignment audit uses it as the matching method when the design includes interim looks, where an unadjusted p-value rule does not hold.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-selective-inference-pvalue-fission",
      description: "Selective inference repairs guarantees after a hypothesis is chosen by looking at the data; in the alignment audit, selection is one of five design elements whose mismatch with a method's assumptions voids its guarantee.",
    },
    {
      type: "analogy",
      targetId: "logic-projectibility-inference-chain-audit",
      description: "Both audit interfaces rather than single steps: a chain of individually warranted inferences can fail at a transfer, and a valid method can fail to license a claim when the design run differs from the design assumed.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
