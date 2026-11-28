/**
 * Version-Dependent Judge Error -- agent-systems concept (September-2026 arXiv, Integration & Evaluation wing).
 *
 * Source: arXiv:2609.34198 (2026).
 *
 * @module departments/agent-systems/concepts/integration-evaluation/version-dependent-judge-error
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 206 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const versionDependentJudgeError: RosettaConcept = {
  id: "agent-version-dependent-judge-error",
  name: "Version-Dependent Judge Error",
  domain: 'agent-systems',
  description:
    "A fixed LLM judge's error is not invariant to the agent it scores, so judging an upgrade against its predecessor with one frozen judge can mislead. An analysis (arXiv 2609.34198, 2026) of 35 coding-agent submissions (250 SWE-bench Verified issues) and two customer-service agents (155 tau-bench tasks) finds that all three coding-agent judges and all four tau-bench judges reject task-conditioned error invariance after multiplicity adjustment. On SWE-bench, eight judge-only intervals declare upgrades that execution-based intervals cannot establish, despite rank correlations of 0.71-0.79, and transporting old-version calibration raises comparison error from 3.8 to 19.5 points. False acceptance of failed coding patches rises with agent capability conditional on task and execution outcome, though the follow-up reproducing this is observational; a paired audit saves only 5% in interval width at 80 labeled tasks, and human patch review remains pending. Distinct from the evaluator validity audit, which treats a scoring harness as a fallible artifact with recurring flaws: this adds that a fixed judge's error co-varies with the agent version being judged. Implication for building agent systems: decide releases on paired audits of current outputs, not on judge-only comparisons or transported calibration.",
  panels: new Map(),
  relationships: [
    {
      type: "dependency",
      targetId: "agent-evaluator-validity-audit",
      description: "Extends the audit of a scoring harness as a fallible artifact with named, recurring failures: a fixed judge's error is also not constant across the agent versions it is used to compare.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-prediction-powered-inference",
      description: "Prediction-powered inference combines a small gold-standard labeled sample with many model predictions; the judge study shows the limit of that pairing when calibration is transported from an old agent version instead of measured on current outputs.",
    },
    {
      type: "cross-reference",
      targetId: "agent-judge-prior-rigidity",
      description: "Both are failure modes of LLMs used as evaluators: prior rigidity concerns a safety judge's handling of supplied in-context information, while this concerns a fixed judge's error changing with the agent version scored.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
