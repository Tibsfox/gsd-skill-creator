/**
 * Logit-Expectation Verifier Scoring -- agent-systems concept (July-2026 arXiv, Integration & Evaluation wing).
 *
 * Source: arXiv:2607.05391 (2026).
 *
 * @module departments/agent-systems/concepts/integration-evaluation/logit-expectation-verifier-scoring
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 170 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const logitExpectationVerifierScoring: RosettaConcept = {
  id: "agent-logit-expectation-verifier-scoring",
  name: "Logit-Expectation Verifier Scoring",
  domain: 'agent-systems',
  description:
    "A judge model's verdict holds more information than the single score token it emits: taking the expectation over the distribution of scoring-token logits turns a discrete grade into a continuous score that can rank candidates and estimate progress. LLM-as-a-Verifier (arXiv 2607.05391, 2026) builds a verification framework on this formulation that needs no additional training and, in the authors' framing, makes verification a scaling axis along three dimensions: score granularity, repeated evaluation and criteria decomposition. Scaling granularity gives better separation between positive and negative solutions; repeated evaluation and criteria decomposition add verification accuracy through variance and complexity reduction; a cost-efficient ranking algorithm selects the best candidate from the continuous scores. The paper reports state-of-the-art performance on Terminal-Bench V2 (86.5%), SWE-Bench Verified (78.2%), RoboRewardBench (87.4%) and MedAgentBench (73.3%). Distinct from nugget-grounded judging, which splits a judgment into criteria but returns discrete verdicts: this reads the judge's score distribution to produce a continuous score. Implication for building agent systems: where a judge exposes logits, score by expectation and spend verification compute on granularity, repeats and decomposed criteria.",
  panels: new Map(),
  relationships: [
    {
      type: "dependency",
      targetId: "agent-nugget-grounded-judging",
      description: "Builds on decomposed-criteria judging: criteria decomposition is one of its three scaling dimensions, but each judgment yields a continuous expected score over score-token logits instead of a discrete verdict.",
    },
    {
      type: "cross-reference",
      targetId: "agent-execution-grounded-selection",
      description: "Both pick the best among candidate solutions: execution-grounded selection runs candidates and clusters their behaviour, while verifier scoring ranks them with a cost-efficient algorithm over continuous judge scores.",
    },
    {
      type: "cross-reference",
      targetId: "agent-false-success",
      description: "False success, an agent asserting completion it did not achieve, is the case a verifier score has to catch, so it marks a standing limit to test before trusting judge-based verification.",
    },
    {
      type: "cross-reference",
      targetId: "agent-judge-panel-role-allocation",
      description: "Logit-expectation verifier scoring spends verification compute on a judge model's score granularity, repeated evaluation and criteria decomposition, whereas judge panel role allocation treats panel design as an allocation problem: drop copies, add complements, route specialists to slices.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
