/**
 * Environment-Indexed Constrained Decoding -- agent-systems concept (July-2026 arXiv, Agentic Code Generation wing).
 *
 * Source: arXiv:2607.18357 (2026).
 *
 * @module departments/agent-systems/concepts/agentic-code-generation/environment-indexed-constrained-decoding
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 148 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const environmentIndexedConstrainedDecoding: RosettaConcept = {
  id: "agent-environment-indexed-constrained-decoding",
  name: "Environment-Indexed Constrained Decoding",
  domain: 'agent-systems',
  description:
    "A decoding grammar can be indexed by the live environment, so that every reference position admits only the names available at that point. Ordinary grammar-constrained decoding still lets a model cite a buffer never declared, a column absent from the schema, or an unsupported CLI option. Decode-time grammars (arXiv 2607.18357, 2026) instantiate grammar fragments during generation from a runtime environment: a tightening operator replaces open reference positions with environment-typed slots, and newly generated declarations enter the environment before later regions are decoded. The paper proves No-Ghost soundness for slotted fragments and characterizes the boundary of mask-enforceable properties. Its implementation, gproj, eliminates ghost references by construction at moderate overhead over standard constrained decoding across TileLang, SQL and P4, with models from 0.6B to 236B parameters. Distinct from constraint-induced tool suppression, which covers a side effect of grammar masks compiled from a fixed JSON schema: this adds grammars built from the live environment that exclude undeclared symbols. Implication for building agent systems: enforce reference validity inside the decoder when agents write domain-specific languages, custom APIs or CLI commands.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-constraint-induced-tool-suppression",
      description: "Both concern grammar-mask constrained decoding; that concept records a side effect of masks compiled from a fixed JSON schema, while this one derives the mask from the live environment as generation proceeds.",
    },
    {
      type: "cross-reference",
      targetId: "agent-partial-program-compiler-feedback",
      description: "Both catch invalid code during generation; that concept seals partial programs so a standard compiler can diagnose them from outside, while this one masks invalid references inside the decoder.",
    },
    {
      type: "cross-reference",
      targetId: "agent-entity-binding-failure",
      description: "Entity binding failure names an agent choosing the correct tool yet acting on the wrong existing entity, handled by resolution and confidence gates before the action; environment-typed slots cover the complementary case, ensuring during decoding that a referenced name exists at all.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
