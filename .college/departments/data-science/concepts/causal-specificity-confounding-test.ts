/**
 * Causal Specificity Confounding Test -- data-science concept (arXiv 18-month scan 3 2025-2026, Statistical Inference wing).
 *
 * Source: arXiv:2506.18469 (2025).
 *
 * @module departments/data-science/concepts/causal-specificity-confounding-test
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 116 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const causalSpecificityConfoundingTest: RosettaConcept = {
  id: "data-science-causal-specificity-confounding-test",
  name: "Causal Specificity Confounding Test",
  domain: 'data-science',
  description:
    "One treatment-outcome association cannot be split into causal effect and unmeasured confounding without outside information, but with many treatments and many outcomes the pattern of associations carries information of its own. Assume the causal effects are limited in breadth, read here as each treatment affecting only some of the outcomes. A hidden confounder that shifts many associations at once then leaves a broader footprint than causation alone allows, so it can be tested for and adjusted away. Wang Miao builds a formal and quantitative framework for leveraging specificity (arXiv 2506.18469, 2025) in unmeasured confounding adjustment with multiple treatments and multiple outcomes: a causal specificity assumption, a quantitative measure of specificity, a hypothesis testing procedure, and identification and estimation strategies, with identification under a nonparametric outcome model established and a sensitivity analysis procedure for violations. The assumption concerns only the breadth of causal associations, unlike Hill's specificity, which concerns observed associations, and it suits exposure- and outcome-wide studies. Distinct from instrument-based and proxy-based adjustment, which rely on auxiliary variables, this concept tests and adjusts for confounding from how broad causal effects are, with no instruments, negative controls or factor-model independence.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, simulate a latent confounder with numpy.random.default_rng, generate several treatments and outcomes, and fill a treatments-by-outcomes array of regression slopes with np.linalg.lstsq. Counting, per treatment row, how many slopes clear a threshold tests a breadth bound; a row-wise np.median shift removes a confounder that moves every outcome alike in the toy, and repeating over simulations estimates the rejection rate.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++, hold the slope table as an Eigen::MatrixXd with one row per treatment and one column per outcome. For each row, copy it into a std::vector and use std::nth_element to find its median, the toy estimate of a shared confounding shift; subtract it and count entries still above a tolerance. A Monte Carlo loop over std::mt19937 draws gives the test's rejection frequency with and without a hidden confounder.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison, the slope table is a List of List Float, and the breadth test is a pure function taking the table and the allowed number of affected outcomes, counting per row with List.filter and size. Because the bound is an explicit argument, each value used in a sensitivity sweep yields its own cached result, and test watches pin the toy table so the corrected rows are checked whenever the function changes.",
    }],
  ]),
  relationships: [
    {
      type: "analogy",
      targetId: "data-science-invalid-instrument-plurality-identification",
      description: "Both identify an effect from a limit on how much is contaminated: the plurality rule needs valid instruments to form the largest agreeing group, while causal specificity limits the breadth of causal effects and needs no instrument.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-proximal-causal-inference-bridge-functions",
      description: "Proximal inference adjusts for an unmeasured confounder through treatment and outcome proxies; causal specificity reaches the same target with no auxiliary variables, replacing the proxies with an assumption on how broad causal effects are.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-identification-multiplicity-triangulation",
      description: "Causal specificity adds one more translation of a causal question into observed-data quantities, valid under its own breadth assumption, which can be set beside instrument, proxy and adjustment answers when triangulating.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-parallel-trends-sensitivity-analysis",
      description: "Both pair an identifying assumption that data cannot fully confirm with a sensitivity analysis: parallel trends asks how large a trend violation overturns the result, specificity asks how robust its test is to violations of breadth.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
