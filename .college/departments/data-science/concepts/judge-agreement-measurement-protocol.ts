/**
 * Judge Agreement Measurement Protocol -- data-science concept (arXiv 18-month scan 3 2025-2026, Statistical Inference wing).
 *
 * Source: arXiv:2606.00093 (2026).
 *
 * @module departments/data-science/concepts/judge-agreement-measurement-protocol
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 106 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const judgeAgreementMeasurementProtocol: RosettaConcept = {
  id: "data-science-judge-agreement-measurement-protocol",
  name: "Judge Agreement Measurement Protocol",
  domain: 'data-science',
  description:
    "Given paired judge and human verdicts on the same cases, an agreement statistic estimates what a measurement protocol fixes before any metric is computed: the judgment scale, which cases are retained, how abstentions and invalid outputs are handled, and how verdicts are pooled across items and rubric criteria, so reports are comparable only under matching protocols. The authors assemble results from psychometrics, econometrics and corpus annotation into one source-attributed analysis, applied to three published LLM-judge evaluations (arXiv 2606.00093, 2026). For non-degenerate binary verdicts, Pearson's r, Spearman's rho, Kendall's tau_b, the phi coefficient and the Matthews correlation coefficient are exactly the same statistic, while Cohen's kappa differs from them only through a marginal-mismatch factor in (0,1] and shares their asymptotic variance when judge and human assign the positive verdict equally often. Under exclusion, accuracy over all cases is pinned down only to a worst-case interval as wide as the uncovered fraction; on a rubric benchmark carrying per-criterion human labels, protocol choice alone moves reported accuracy from 0.551 to 0.899 and carries kappa across zero without altering a single verdict. Distinct from splitting benchmark score variance across judges, tasks and runs, this concept fixes what the agreement number estimates.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, pandas.crosstab turns paired judge and human verdicts into a 2x2 table; on 0/1 vectors scipy.stats.pearsonr, spearmanr and kendalltau (tau_b by default) and sklearn.metrics.matthews_corrcoef all return the same phi, while sklearn.metrics.cohen_kappa_score adds the marginal factor. A short script prints accuracy with abstentions dropped, counted wrong and counted right, giving the worst-case interval.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++, one pass over two std::vector of int verdict arrays fills a std::array of four long counts a, b, c, d. Phi is (a*d - b*c) divided by std::sqrt of the product of the four marginal totals in double, kappa is 2(ad - bc) over (a+b)(b+d) + (a+c)(c+d), and their ratio checks the factor in (0,1]. A Protocol struct holding scale, retention, abstention and pooling rules is fixed before any metric runs.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison, a Protocol record (scale, retention rule, abstention rule, pooling rule) is an immutable value passed to a pure function from a protocol and a list of verdict pairs to a report. A protocol written as a named top-level definition is identified by its content hash, so a report can cite exactly which protocol produced it. Nat counts for the four cells feed Float formulas for phi and kappa, and a test checks that Pearson's r on 0/1 codes equals phi.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "data-science-generalizability-theory-benchmark-reliability",
      description: "Generalizability theory splits benchmark score variance across models, tasks, runs and judges; the measurement protocol comes first, fixing the scale, retained cases, abstention rule and pooling that define one judge-human agreement number.",
    },
    {
      type: "dependency",
      targetId: "data-correlation",
      description: "Builds on Pearson's r: coded as 0 and 1, binary judge and human verdicts give a Pearson r equal to the phi coefficient, which Spearman's rho, Kendall's tau_b and the Matthews coefficient repeat exactly.",
    },
    {
      type: "analogy",
      targetId: "data-science-target-trial-estimand-specification",
      description: "Both fix the estimand before any computation: target trial emulation pins down a causal question so two analysts estimate the same number, and the agreement protocol does the same for judge-human agreement.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-subjective-noise-agreement-ceiling",
      description: "Noise in human votes caps the agreement any judge can reach; the measurement protocol decides which agreement statistic, over which retained cases and with which pooling, is being compared against that ceiling.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
