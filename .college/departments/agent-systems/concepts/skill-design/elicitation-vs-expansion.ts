/**
 * Elicitation vs Expansion -- agent-systems concept (self-improving agents 2026-12, Skill Design wing).
 *
 * Source: arXiv:2610.27889 (2026).
 *
 * @module departments/agent-systems/concepts/skill-design/elicitation-vs-expansion
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 319 * 2 * Math.PI / 61;
const radius = 0.65;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const elicitationVsExpansion: RosettaConcept = {
  id: "agent-elicitation-vs-expansion",
  name: "Elicitation vs Expansion",
  domain: 'agent-systems',
  description:
    "A rise in success rate can mean two things: tasks already within reach now succeed more reliably (elicitation), or tasks previously out of reach become solvable (expansion), and pass@1 alone cannot tell them apart. A study of harness optimization (arXiv 2610.27889, 2026) compares optimized harnesses with their pre-optimization counterparts, with model scaling and with more inference-time compute. On LawBench an optimized GPT-OSS-20B harness beats the GPT-OSS-120B baseline by 16.05 pp at pass@1, but the advantage reverses at k = 11 and it trails at pass@64; against its own baseline, retained tasks account for 21.02 pp of the 25.14 pp pass@1 gain. Re-optimizing a Qwen3-8B harness on a hard-focused task mixture lifts hard-task pass@1 from 56.88% to 59.28% while pass@128 stays at 73.17%, and a transferred harness falls below baseline at pass@64 on all out-of-distribution datasets. A bridge-entity query lets the optimized harness reach the relevant abstract in 125 of 128 rollouts, where the base scores 0/128. Distinct from the harness knowledge-weight reliability split, which credits harness rules with new solvable tasks and weights with reliability, this diagnoses any gain, and finds consistent expansion on hard tasks still an open challenge. Implication for building agent systems: report pass@k coverage and per-task retained, lost and newly solved counts beside pass@1 before crediting a harness or skill with new capability.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-harness-knowledge-weight-reliability-split",
      description: "That split credits harness rules with rescuing tasks never solved and trained weights with reliability; elicitation versus expansion supplies the coverage test for such a credit and finds consistent expansion on hard tasks still open.",
    },
    {
      type: "analogy",
      targetId: "agent-team-scaling-coverage-conversion",
      description: "Both split one accuracy gain in two: team scaling separates proposal coverage from the transform that converts it, and pass@k against pass@1 separates newly reachable tasks from reachable tasks solved more often.",
    },
    {
      type: "analogy",
      targetId: "ai-computation-error-incoherence-bias-variance",
      description: "Both decompose results over repeated attempts: error-incoherence splits failure into consistent and run-to-run parts, while comparing pass@k with pass@1 splits a gain into wider reach and more reliable success on reachable tasks.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
