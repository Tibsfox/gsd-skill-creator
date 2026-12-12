/**
 * Benchmark Convergent Discriminant Validity -- data-science concept (arXiv 18-month scan 2025-2026, Statistical Inference wing).
 *
 * Source: arXiv:2609.08812 (2026).
 *
 * @module departments/data-science/concepts/benchmark-convergent-discriminant-validity
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 83 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const benchmarkConvergentDiscriminantValidity: RosettaConcept = {
  id: "data-science-benchmark-convergent-discriminant-validity",
  name: "Benchmark Convergent Discriminant Validity",
  domain: 'data-science',
  description:
    "Convergent and discriminant validity test whether an instrument measures the concept it is named for, using only the correlations among instruments. Assumed is a concept assigned to each instrument in advance; estimated are all pairwise correlations; the check is that pairs sharing a concept correlate strongly (convergent) and more strongly than pairs with different concepts (discriminant). Failing is evidence that a label is wrong or a concept is defined inconsistently. The paper adapts the test to AI benchmarks (arXiv 2609.08812, 2026), applying it to 56 capability and safety benchmarks across 53 models, with item-level analogues from item response theory. It finds that correlations between model rankings on benchmarks with the same assigned safety concepts are often weak, that for assigned capability concepts rankings are often as strongly correlated within a concept as between concepts, that in some cases benchmarks sharing design elements (e.g., score format) correlate more strongly than benchmarks with the same assigned concept, and that BBQ-accuracy correlates more strongly with benchmarks labeled reasoning than with benchmarks that share its assigned concept, bias. Distinct from the existing concept that audits a scoring harness against expert review, this one needs no reference judgment: it tests a measure against its named concept from correlations alone.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Put scores in a pandas DataFrame with one row per model and one column per benchmark, and keep a dict from benchmark to assigned concept. df.corr(method='spearman') gives the rank-correlation matrix; a boolean numpy mask built from the dict splits its upper triangle into same-concept and different-concept pairs, and the program prints the mean of each group and every benchmark that correlates more with another concept than its own.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "Keep each benchmark's scores in a std::vector<double> indexed by model. Convert to ranks by sorting an index vector filled with std::iota, then compute Pearson correlation on the ranks to get Spearman's rho. A std::map<std::string, std::string> holds the assigned concepts, and a double loop over benchmark pairs accumulates the within-concept and between-concept sums for comparison.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison a benchmark is a record of a name, a concept and a List Float of scores in a fixed model order. A pure function spearman : [Float] -> [Float] -> Float ranks both lists and applies the rank formula; a second function pairs every two benchmarks, tags each pair same or different by comparing concept fields, and folds each group to its mean with List.foldLeft, so the verdict is one pure expression.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "data-science-plasmode-benchmark-validity-limits",
      description: "Both ask what a benchmark result licenses: plasmode limits concern semi-synthetic benchmarks for estimators with a regenerated outcome, while this concept tests whether a benchmark's scores track the concept in its name.",
    },
    {
      type: "dependency",
      targetId: "data-correlation",
      description: "The whole test is built from correlation coefficients between pairs of instruments; convergent and discriminant validity add a prediction about which correlations should be large and which should be smaller.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-generalizability-theory-benchmark-reliability",
      description: "Reliability bounds what validity can show: a benchmark whose scores are mostly measurement error cannot correlate strongly with anything, so weak same-concept correlations may reflect noise as well as mismatched concepts.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-diversity-metric-axiom-audit",
      description: "Two ways to audit a measure: the axiom audit states properties a metric must satisfy and tests them on synthetic scenarios, while this concept checks a measure against other measures of the same and different concepts.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
