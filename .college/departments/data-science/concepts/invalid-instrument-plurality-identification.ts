/**
 * Invalid Instrument Plurality Identification -- data-science concept (July-2026 arXiv, Statistical Inference wing).
 *
 * Source: arXiv:2607.21481 (2026).
 *
 * @module departments/data-science/concepts/invalid-instrument-plurality-identification
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 40 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const invalidInstrumentPluralityIdentification: RosettaConcept = {
  id: "data-science-invalid-instrument-plurality-identification",
  name: "Invalid Instrument Plurality Identification",
  domain: 'data-science',
  description:
    "When a treatment and an outcome share unmeasured causes, a linear model can still identify the causal effect through an instrumental variable: one that shifts the treatment, has no direct effect on the outcome and shares no hidden cause with it. Each relevant instrument proposes one candidate effect, the ratio of its outcome slope to its treatment slope, and an invalid instrument proposes a shifted value. If an unknown subset is invalid, the effect stays identified when more than half of the relevant instruments are valid (majority rule) or when the valid ones form the largest group agreeing on one value (plurality rule). The cited paper studies multiple endogenous treatments, where each relevant instrument defines a hyperplane in effect space; it introduces generalized plurality and majority rules requiring a sufficiently large number of valid instruments, and a sampling confidence interval for each treatment effect that is robust to instrument-selection errors, with asymptotic coverage and parametric-rate length under regularity conditions (arXiv 2607.21481, 2026). Distinct from causal density-ratio reweighting, which identifies the interventional law under positivity in a Markovian model, this concept identifies effects under hidden confounding through possibly invalid instruments.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "With numpy, np.linalg.lstsq of the outcome and of each treatment on the instruments gives slopes Gamma and gamma. For one treatment the candidates are Gamma / gamma: np.median applies the majority rule, the densest cluster of sorted ratios the plurality rule. For p treatments, itertools.combinations picks p instruments, np.linalg.solve intersects their hyperplanes, and each point is scored by how many other instruments pass near it.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ the fitted slopes sit in an Eigen::VectorXd and an Eigen::MatrixXd. For one treatment, std::nth_element finds the median ratio in linear time, and std::sort followed by a sliding window finds the largest group within a tolerance. For several treatments, colPivHouseholderQr().solve() intersects p hyperplanes and a loop over the remaining instruments tallies those whose residual at that point is within a few standard errors.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison an instrument is a record of its outcome slope and treatment slopes, and candidate effects are a pure function from a List of instruments to a List of ratios. The majority and plurality rules are small pure functions over that list: sort and take the middle element, or group near-equal values and keep the largest group. Random resampling is requested through an ability and supplied by a seeded handler.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "data-science-causal-density-ratio",
      description: "Density-ratio reweighting identifies the interventional law under positivity in a Markovian model; instruments take over when a hidden confounder closes that route, and both rest on explicit identification assumptions.",
    },
    {
      type: "dependency",
      targetId: "data-science-d-separation",
      description: "Instrument validity is a graphical claim, that the instrument reaches the outcome only through the treatment and is separated from the hidden confounder, which is the kind of independence d-separation reads off a DAG.",
    },
    {
      type: "dependency",
      targetId: "data-confidence-intervals",
      description: "The selection-robust interval is still judged by coverage; the concept shows how a data-driven choice of instruments can pull a nominal 95% interval below its stated level unless selection errors are accounted for.",
    },
    {
      type: "dependency",
      targetId: "stat-regression",
      description: "The outcome slope and treatment slopes of each instrument come from ordinary regressions on the instruments; candidate effects are ratios or hyperplane intersections built from those fitted coefficients.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-probabilities-of-causation-bounds",
      description: "Invalid-instrument plurality identification keeps a causal effect identified despite unmeasured causes via a majority or plurality rule on valid instruments, whereas probabilities of causation bounds cover quantities that stay partially identified, with intervals tightened by causal information encoded in covariates and mediators.",
    },
    {
      type: "analogy",
      targetId: "data-science-proximal-causal-inference-bridge-functions",
      description: "Invalid instrument plurality identification handles unmeasured causes by treating each instrument's slope ratio as a candidate effect, judged by a majority or plurality rule; proximal causal inference bridge functions handle an unmeasured confounder by solving integral equations over two proxy sets.",
    },
    {
      type: "analogy",
      targetId: "data-science-causal-specificity-confounding-test",
      description: "The plurality rule identifies an effect despite invalid instruments when the valid ones are the largest group agreeing on one value; the causal specificity confounding test likewise draws on many associations at once, where a hidden confounder leaves a broader footprint than causation allows.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
