/**
 * Generation-Verification Gap -- agent-systems concept (self-improving agents 2026-12, Integration & Evaluation wing).
 *
 * Source: arXiv:2412.02674, arXiv:2607.14408, arXiv:2606.26294 (2024, 2026).
 *
 * @module departments/agent-systems/concepts/integration-evaluation/generation-verification-gap
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 320 * 2 * Math.PI / 61;
const radius = 0.85;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const generationVerificationGap: RosettaConcept = {
  id: "agent-generation-verification-gap",
  name: "Generation-Verification Gap",
  domain: 'agent-systems',
  description:
    "Self-verification improves a model only when its verifier knows something the generator does not, and that edge is measurable. The generation-verification gap is the true-utility gain from reweighting a generator's outputs by a verifier's proxy utility; a variant of it scales monotonically with pre-training flops, Qwen-2 0.5B and Llama-2 7B have a non-positive self-gap for nearly all verification methods, on Natural Questions it stays below 1% or negative for every model, and iteration drives it nearly to zero within two or three rounds (arXiv 2412.02674, 2024). A frozen pairwise validator can replace the scalar reward at an evolution gate, matching or exceeding the full-reward baseline in most settings evaluated, even after a cross-family validator swap, but cannot surface ability the agent lacks and adds nothing where the validator itself struggles on the task (arXiv 2607.14408, 2026). Red Queen Gödel Machine evaluators co-evolve with agents, frozen per epoch and replaced only on a held-out ground-truth anchor; its DeepSWE coder passes 82.1% of held-out tasks at low effort against a fixed-evaluator baseline's 75.0% (arXiv 2606.26294, 2026). Distinct from recursive self-gate collapse, a generator-powered gate degenerating under recursive fine-tuning, this measures the verifier's advantage per task and round. Implication for building agent systems: measure the gap before letting a model judge its own output, and expect it to shrink over rounds.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "ai-computation-recursive-self-gate-collapse",
      description: "Recursive self-gate collapse shows a gate powered by the generating model degenerating under recursive fine-tuning; the generation-verification gap measures beforehand whether a verifier holds any advantage, and finds it non-positive for Qwen-2 0.5B and Llama-2 7B under nearly all verification methods.",
    },
    {
      type: "analogy",
      targetId: "agent-anchored-metric-co-evolution",
      description: "Anchored metric co-evolution validates an evolved grader against locked ground truth; the Red Queen Gödel Machine likewise freezes each evaluator within an epoch and promotes a challenger only on a held-out ground-truth anchor.",
    },
    {
      type: "cross-reference",
      targetId: "agent-elicitation-vs-expansion",
      description: "A pairwise validator gate cannot surface ability the agent lacks, and gap-driven self-improvement reweights outputs the generator already produces; elicitation versus expansion names the distinction between drawing out capability and adding it.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
