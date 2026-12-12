/**
 * Diversity Metric Axiom Audit -- data-science concept (arXiv 18-month scan 2025-2026, Exploratory Analysis wing).
 *
 * Source: arXiv:2506.17839 (2025).
 *
 * @module departments/data-science/concepts/diversity-metric-axiom-audit
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 92 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const diversityMetricAxiomAudit: RosettaConcept = {
  id: "data-science-diversity-metric-axiom-audit",
  name: "Diversity Metric Axiom Audit",
  domain: 'data-science',
  description:
    "A descriptive metric earns trust by passing an audit, not by being widely used. The audit assumes a quantity the metric is meant to track, here diversity, and writes down properties any valid measure of it must have: set monotonicity (adding a novel member increases the value), distance monotonicity (the increase grows with the newcomer's dissimilarity), and no increase when a perfectly redundant member is added. Each candidate is then checked against the properties and run on synthetic scenarios whose correct behaviour is known. What results is a pass-fail table saying which metric can be trusted for which kind of change. Ines Meraoumia and Adji Bousso Dieng (arXiv 2506.17839, 2025) evaluate fifteen widely used functional diversity metrics against consolidated criteria and across six synthetic ecosystem scenarios where optimal behavior is known; none fully satisfies all the requirements, all fail in at least one scenario, almost all violate set monotonicity and distance monotonicity, and metrics even increase when a perfectly redundant species is added. Distinct from measures of spread, which covers summary statistics such as range and interquartile range, this adds the practice of stating required properties and testing a measure on cases with known answers before reading its values.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "With numpy and scipy.spatial.distance.pdist, each metric is a function from a trait array to a float, and each axiom is a test: assert that the metric of the array with a novel point appended exceeds the original, and that the gain is larger for a farther point. Looping over a dict of metrics and a list of synthetic communities fills a boolean pass-fail table, one row per metric and one column per property or scenario.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ a metric is a std::function taking a const Eigen::MatrixXd reference and returning a double, and an axiom is a predicate that builds a perturbed copy of the trait matrix (a row appended, duplicated or removed) and compares the two values. A std::vector of metrics crossed with a std::vector of predicates yields a matrix of bools; an epsilon in the comparison separates a real increase from floating-point noise.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison a community is a List of trait vectors, a metric is a pure function from that List to a Float, and each axiom is a higher-order function taking a metric and returning a Boolean. The audit is List.map over metrics and axioms, giving a table of results. Since definitions are content-addressed, each verdict is tied to the exact hash of the metric it tested and stays valid until that definition changes.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "data-measures-of-spread",
      description: "Measures of spread introduces range and interquartile range as summaries of variability; the axiom audit asks of any such summary which stated properties it satisfies before its values are interpreted.",
    },
    {
      type: "analogy",
      targetId: "data-science-plasmode-benchmark-validity-limits",
      description: "A plasmode benchmark tests estimators on semi-synthetic data whose outcome model is known; the axiom audit tests descriptive metrics on synthetic scenarios whose correct behaviour is known.",
    },
    {
      type: "analogy",
      targetId: "data-science-learner-confidence-axioms",
      description: "Learner confidence axioms pin down a quantity by the properties it must satisfy; the axiom audit uses the same move to judge existing diversity metrics against required properties.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-benchmark-convergent-discriminant-validity",
      description: "Convergent and discriminant validity tests from correlations whether an instrument measures the concept it is named for; the axiom audit tests the same question from required properties and known-answer cases.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
