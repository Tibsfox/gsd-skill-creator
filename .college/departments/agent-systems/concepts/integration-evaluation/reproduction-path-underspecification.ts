/**
 * Reproduction Path Underspecification -- agent-systems concept (arXiv 18-month scan 3 2025-2026, Integration & Evaluation wing).
 *
 * Source: arXiv:2609.35900 (2026).
 *
 * @module departments/agent-systems/concepts/integration-evaluation/reproduction-path-underspecification
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 306 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const reproductionPathUnderspecification: RosettaConcept = {
  id: "agent-reproduction-path-underspecification",
  name: "Reproduction Path Underspecification",
  domain: 'agent-systems',
  description:
    "When a source leaves methodological dependencies such as calibration corrections and priors implicit, a failed reproduction may reflect the agent or the source, and a match does not show the reasoning was reconstructed. An end-to-end reproduction framework (arXiv 2609.35900, 2026) evaluates agents by separating execution from verification and computational failure from methodological ambiguity; of thirteen Nature astronomy papers, eleven contained an ambiguity preventing a uniquely specified reproduction path. In a case study, twelve predefined paths over sample definition, sky masking and parallax zero-point treatment gave estimates from 2.16 to 3.53 kpc for the same quantity, with only one recovering the published value (about 2.70 kpc), never used as an optimization target, selection criterion or stopping condition. The decisive +0.02 mas parallax zero-point correction was in the paper, but the agents did not recognize its causal relevance until the analysis made the effect visible. Distinct from underspecification semantic collapse, where a model's samples agree on one wrong reading of an underspecified prompt, this concerns an underspecified reference source. Implication for building agent systems: run admissible paths blind to the target and attribute each miss to execution or source ambiguity.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-underspecification-semantic-collapse",
      description: "Semantic collapse shows a model's samples converging on one reading of an underspecified prompt; reproduction-path underspecification moves the ambiguity to the reference source, where admissible paths give different answers and a match proves little.",
    },
    {
      type: "cross-reference",
      targetId: "agent-building-to-the-test",
      description: "Building to the test optimizes toward an oracle instead of the requested artifact; the reproduction protocol guards against it by never using the published value as an optimization target, selection criterion or stopping condition.",
    },
    {
      type: "analogy",
      targetId: "data-science-multiverse-decision-importance",
      description: "Multiverse analysis repeats an analysis over plausible combinations of judgment calls; the twelve-path 3x2x2 reproduction is such a multiverse, showing that implicit choices spread estimates of the same quantity from 2.16 to 3.53 kpc.",
    },
    {
      type: "cross-reference",
      targetId: "agent-implicit-specification-acquisition",
      description: "Implicit specification acquisition is recovering local rules and conditions from context; here the decisive +0.02 mas correction was already in the paper, yet agents did not connect it causally until the analysis exposed its effect.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
