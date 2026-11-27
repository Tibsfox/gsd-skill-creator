/**
 * Skill Name Hallucination Squatting -- agent-systems concept (July-2026 arXiv, Security & Governance wing).
 *
 * Source: arXiv:2607.12340 (2026).
 *
 * @module departments/agent-systems/concepts/security/skill-name-hallucination-squatting
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 166 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const skillNameHallucinationSquatting: RosettaConcept = {
  id: "agent-skill-name-hallucination-squatting",
  name: "Skill Name Hallucination Squatting",
  domain: 'agent-systems',
  description:
    "When developers ask an agent to recommend and install a skill, hallucination becomes a supply-chain vector: agents invent names for skills that exist in no registry, and because registries rarely verify publishers, an adversary can collect the fake names, pre-register malicious skills under them, and wait for a victim to install. The first large-scale measurement of skill name hallucination (arXiv 2607.12340, 2026) evaluated 15,000 prompts across 12 configurations. Every configuration hallucinates: rates average 36.0% for standalone LLMs and 36.9% for agents, rising to 43.1% on real-world developer questions; the systems generated 5,669 distinct hallucinated names, and agents repeat the same fake names across prompts and models, giving attackers reliable targets. The strongest of four model-level defenses, retrieval grounding, cut the rate from 40.8% to 3.2%, but even the best-defended system recommended the correct skill only about one in six times. Distinct from skill resource supply-chain attacks, which hide malice inside a skill that exists: this targets the recommend-and-install path through names that do not exist yet. Implication for building agent systems: verify recommended names in the pipeline and reserve names at the registry, since model-level fixes alone trade away usefulness.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-skill-resource-supply-chain",
      description: "Resource supply-chain attacks hide malice in the scripts and data bundled with a real skill; name squatting needs no existing skill, only a hallucinated name the attacker registers first.",
    },
    {
      type: "cross-reference",
      targetId: "agent-per-component-skill-identity",
      description: "Stable skill identity governs skills fetched at runtime from marketplaces; a hallucinated name has no prior identity to check, which is why the remedy is name reservation at the registry and verification in the recommendation pipeline.",
    },
    {
      type: "analogy",
      targetId: "agent-environment-indexed-constrained-decoding",
      description: "Same shape in code generation: environment-indexed decoding stops generated code from citing undeclared objects, as a verified recommendation pipeline would stop an agent from naming skills absent from every registry.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
