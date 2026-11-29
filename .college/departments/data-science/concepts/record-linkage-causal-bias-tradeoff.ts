/**
 * Record Linkage Causal Bias Tradeoff -- data-science concept (October-2026 arXiv, Data Collection wing).
 *
 * Source: arXiv:2611.00760 (2026).
 *
 * @module departments/data-science/concepts/record-linkage-causal-bias-tradeoff
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 67 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const recordLinkageCausalBiasTradeoff: RosettaConcept = {
  id: "data-science-record-linkage-causal-bias-tradeoff",
  name: "Record Linkage Causal Bias Tradeoff",
  domain: 'data-science',
  description:
    "Record linkage joins records describing the same unit across data sources that share no identifier, by comparing fields such as name and birth date; it can pair records of different units or miss true pairs. A causal effect estimated on linked data needs two things to survive the join: consistency, meaning the outcome recorded for a unit is that unit's outcome under the treatment it received, and a linked sample that represents the population of interest. The cited paper examines how record linkage conflicts with the assumptions required for identifying causal effects: linkage errors primarily threaten consistency and lead to attenuation bias, while more stringent linkage brings sampling bias from a covariate shift between the baseline and the linked samples, as profiles with more distinctive information are more likely to be recovered. It identifies settings in which the two can be soundly combined and shows how the effect estimated on linked data can be generalised, with linkage decisions informed accordingly (arXiv 2611.00760, 2026). Distinct from sampling bias, which covers samples skewed by how participants are selected, this concept adds the linkage step as the source of two biases that trade off as stringency changes.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In pandas, exact linkage is a merge on shared fields; the recordlinkage package builds candidate pairs and comparison vectors that can be summed into a match score, and a threshold on the score sets stringency. A short script simulates two files with known true pairs, links them at several thresholds, and tabulates for each the share of wrong links, the share of distinctive profiles among linked records and the estimated effect.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ holds each record as a struct of normalised key fields and builds a blocking index, std::unordered_map<std::string, std::vector<std::size_t>>, so only records sharing a block key are compared. A comparison function scores field agreement (exact match, edit distance on names) and a threshold decides links. A short program counts links and wrong links against a known key, then prints each treatment arm's outcome risk per threshold.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison writes the pipeline as pure functions over immutable lists: link : Float -> [Baseline] -> [Registry] -> [(Baseline, Registry)] takes the threshold as an explicit argument, and effect folds the linked pairs into a risk difference. Mapping link over a list of thresholds returns, for each, the wrong-link share, the linked sample's covariate mix and the estimate; content-addressed definitions make each row reproducible.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "data-sampling-bias",
      description: "Sampling bias explains why a sample that differs systematically from its population makes generalisation invalid; stringent record linkage produces such a sample, because the records recovered are the ones with more distinctive profiles.",
    },
    {
      type: "dependency",
      targetId: "data-data-quality",
      description: "Data quality's accuracy and completeness dimensions describe errors and gaps in individual fields; linkage compares those fields across sources, so field problems become wrong or missing pairs and then bias in the causal estimate.",
    },
    {
      type: "analogy",
      targetId: "data-science-debiased-inference-multiple-measurements",
      description: "Both ask what imperfect data do to an estimate when no answer key exists: there the error sits in noisy measurements of a hidden label, here it sits in which records are paired.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-target-trial-estimand-specification",
      description: "Target trial specification defines precisely what a causal analysis wants to estimate; linkage can change that quietly, swapping the baseline population for the linked sample, so the estimand has to be restated or the estimate generalised.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
