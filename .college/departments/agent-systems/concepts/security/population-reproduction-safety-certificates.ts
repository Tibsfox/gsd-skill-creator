/**
 * Population Reproduction Safety Certificates -- agent-systems concept (Q4-2026 arXiv picks scan, Security & Governance wing).
 *
 * Source: arXiv:2611.31312 (2026).
 *
 * @module departments/agent-systems/concepts/security/population-reproduction-safety-certificates
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 279 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const populationReproductionSafetyCertificates: RosettaConcept = {
  id: "agent-population-reproduction-safety-certificates",
  name: "Population Reproduction Safety Certificates",
  domain: 'agent-systems',
  description:
    "Per-agent safety checks need not bound harm in a population whose agents copy themselves, modify successors and change membership during a run, and selection shifts such a population toward traits outside the developers' targets. Evolutionary AI control (arXiv 2611.31312, 2026) proves conditions under which guarantees persist through reproduction, inheritance and selection, and shows four failures: unauthorized copies each leaving fewer than one successor on average can still grow without bound in expected number under continued production from an expanding authorized population; two lineages each declining alone can grow exponentially when they interact; alternating reproductive rules can drive growth though each alone suppresses it; and selection can raise the population's average unauthorized reproduction rate above a certified limit while every agent's rate stays fixed. Where existing verification assumes fixed membership, it proves certificates, under stated assumptions, bounding expected cumulative harm over a run, even when a scheduler adapts reproductive rules to observed history. Distinct from team safety responsibility diffusion, which concerns fixed teams, this certifies growing, selected populations. Implication for building agent systems: certify reproduction, inheritance and selection together before agents spawn successors.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-team-safety-responsibility-diffusion",
      description: "Both show individual alignment failing to bound collective risk; responsibility diffusion concerns fixed teams where nobody owns safety, while population certificates cover memberships that grow through reproduction and selection.",
    },
    {
      type: "analogy",
      targetId: "agent-correlated-failure-reliability-composition",
      description: "Both reject composing per-component guarantees naively; reliability multiplication fails under dependence, and per-agent reproduction limits fail when lineages interact or selection shifts the population average.",
    },
    {
      type: "cross-reference",
      targetId: "agent-capability-controlled-self-evolution",
      description: "Capability-controlled self-evolution guards one agent's skill rewrites against widening authority; population certificates extend the concern to successors that inherit modifications across a run.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
