/**
 * Partial-Program Compiler Feedback -- agent-systems concept (July-2026 arXiv, Agentic Code Generation wing).
 *
 * Source: arXiv:2607.13921 (2026).
 *
 * @module departments/agent-systems/concepts/agentic-code-generation/partial-program-compiler-feedback
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 153 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const partialProgramCompilerFeedback: RosettaConcept = {
  id: "agent-partial-program-compiler-feedback",
  name: "Partial-Program Compiler Feedback",
  domain: 'agent-systems',
  description:
    "Compiler feedback need not wait for a finished program: a partial program can be checked during generation by transforming it into a complete one that a standard compiler can diagnose. Generative compilation (arXiv 2607.13921, 2026) does this with a sealor, a lightweight, mostly syntax-guided transformation designed so that possible-to-complete partial programs are never rejected while enough code context is preserved to catch genuine dead ends early. A sealor built on a core Rust-like calculus is proved to satisfy these properties, mechanized in Lean, and extended to the first partial-program checker for real Rust. On challenging repository-level Rust coding tasks, across frontier black-box and open-weight models, the method reduces non-compiling outputs and improves functional correctness relative to standard post-generation feedback, detecting a broad range of errors close to their source and reducing error cascades. Distinct from constrained decoding, which rejects invalid tokens during sampling and requires white-box model access plus costly reimplementation for semantic constraints: this adds diagnostics from an off-the-shelf compiler on unfinished code, usable with black-box models. Implication for building agent systems: run the real compiler on sealed prefixes during generation, not only afterwards.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-constraint-induced-tool-suppression",
      description: "Constrained decoding masks tokens against a grammar and needs white-box model access; sealing instead obtains diagnostics from an unmodified compiler on partial programs, so it also serves frontier black-box models.",
    },
    {
      type: "cross-reference",
      targetId: "agent-environment-indexed-constrained-decoding",
      description: "Both intervene during generation instead of after it; environment-indexed decoding tightens grammar slots so code cannot cite undeclared buffers, while sealing brings whole-compiler diagnostics to the unfinished program without token-level control.",
    },
    {
      type: "analogy",
      targetId: "agent-fragment-completion-semantics",
      description: "Both make an incomplete program checkable by completing it: the sealor completes a generation prefix so a compiler can diagnose it, and witness generation completes a fragment so a claimed bug can be executed.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
