/**
 * Generalizability Theory Benchmark Reliability -- data-science concept (arXiv 18-month scan 2025-2026, Statistical Inference wing).
 *
 * Source: arXiv:2612.12308 (2026).
 *
 * @module departments/data-science/concepts/generalizability-theory-benchmark-reliability
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 82 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const generalizabilityTheoryBenchmarkReliability: RosettaConcept = {
  id: "data-science-generalizability-theory-benchmark-reliability",
  name: "Generalizability Theory Benchmark Reliability",
  domain: 'data-science',
  description:
    "Generalizability Theory treats a benchmark score as a measurement and splits the observed score variance into components for models, tasks, runs, judges and their interactions. Assumed is that the tasks and conditions used are a sample from a larger universe; estimated are the variance components; the result is a coefficient, the share of variance in an averaged score that is model signal. The relative coefficient G counts only error that reorders models, dependability also counts task difficulty, and a decision study recomputes either for any number of tasks or repeats. The paper formulates evaluation reliability this way (arXiv 2612.12308, 2026): across 127 benchmarks, among benchmarks with sufficient models, only 44% achieve G >= 0.9 for comparisons among the top ten models; reliable aggregate rankings can provide much weaker evidence about performance over small numbers of future, similar tasks; and a signal-informed item selector, selecting only 10% of benchmark items using weaker models and applying them to stronger ones, improves relative reliability over random selection in 46 of 51 settings. Distinct from the existing concept that apportions benchmark ability between model and scaffold with a crossed item response model, this one asks whether a score supports a stated conclusion and how many tasks it needs.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Hold scores in a long pandas DataFrame with columns model, task, run, score. A short program estimates variance components, from two-way ANOVA mean squares in numpy or a crossed random-effects fit in statsmodels, then computes G(n) = var_model / (var_model + var_resid/n) over a numpy array of task counts and reports the smallest n with G >= 0.9, for all models and again for a top-ten subset.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "Store the models-by-tasks score table in an Eigen::MatrixXd. Row means, column means and the grand mean give the mean squares in one pass, and variance components follow by subtraction. A small struct Components {double model, task, resid;} feeds two inline functions, relative and absolute coefficient at n tasks, and a loop over n prints the decision-study table without allocating.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison a record type Components holds Float fields model, task and resid, and two pure functions, relG and dependability, each of type Components -> Nat -> Float, give the coefficients for n tasks. A decision study is List.map of those functions over a range of task counts, and a test> watch expression pins the worked case: components 4, 9, 16 give relG exactly 0.5 at 4 tasks.",
    }],
  ]),
  relationships: [
    {
      type: "analogy",
      targetId: "data-science-causal-variance-decomposition",
      description: "Both split the variance of an outcome into additive components; causal variance decomposition applies the law of total variance along an ordered list of explanatory variables, while Generalizability Theory splits a score across crossed measurement facets to form a reliability ratio.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-debiased-inference-multiple-measurements",
      description: "Both treat repeated imperfect measurements as the source of information about measurement error: there, several error-prone measurements of a hidden label calibrate each other; here, repeated tasks and runs size the error variance.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-benchmark-convergent-discriminant-validity",
      description: "Reliability and validity are separate questions about one instrument: this concept asks whether a benchmark score is stable enough to compare models, and the validity concept asks whether it tracks the concept it is named for.",
    },
    {
      type: "analogy",
      targetId: "elec-measurement-uncertainty-budget",
      description: "An uncertainty budget itemises the sources of uncertainty in a physical measurement result; a generalizability study does the same for a benchmark score, itemising variance from tasks, runs and judges beside the model signal.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-judge-agreement-measurement-protocol",
      description: "Generalizability theory asks whether a benchmark score supports a stated conclusion and how many tasks it needs; the judge agreement measurement protocol examines judge-human agreement, where protocol choice alone moved a rubric benchmark's reported accuracy from 0.551 to 0.899 without altering any verdict.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-subjective-noise-agreement-ceiling",
      description: "Generalizability theory estimates variance components to give the share of variance in an averaged benchmark score that is model signal; the subjective noise agreement ceiling turns noise in mean opinion scores into a Pearson correlation ceiling and mean-squared-error floor for any predictor.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
