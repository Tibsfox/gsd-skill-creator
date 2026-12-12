/**
 * Source Deference Versus User Agreement -- ai-computation concept (arXiv 18-month scan 3 2025-2026, Alignment & Goal Stability wing).
 *
 * Source: arXiv:2609.37616 (2026).
 *
 * @module departments/ai-computation/concepts/source-deference-versus-user-agreement
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 90 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const sourceDeferenceVersusUserAgreement: RosettaConcept = {
  id: "ai-computation-source-deference-versus-user-agreement",
  name: "Source Deference Versus User Agreement",
  domain: 'ai-computation',
  description:
    "Deferring to a claimed authoritative source and agreeing with a user are separate behaviors in a language model, so anti-sycophancy training need not curb source deference, the framing that retrieval results and tool outputs often carry. Across five open-weight families and three closed APIs (arXiv 2609.37616, 2026), a single verified-source note endorsing a wrong answer flips 45-88% of baseline-correct responses in seven of eight models, and compliance rises with how authoritative the note sounds. Causal interventions can suppress one behavior without equally affecting the other: in three open-weight families, removing a fitted source direction lowers source compliance by 65-80 percentage points while removing a user or assistant direction has far smaller effects. An authority direction fitted on trivia transfers to PIQA and SYCON dialogues; removing it lowers wrong-source compliance by tens of percentage points in four of five families with no detected change in MMLU-Pro or GSM8K accuracy at the evaluation sizes used. Distinct from blind tool deference, where agents adopt a tool's output without judgment, this concept separates source authority from user agreement internally. Implication for operating LLMs: test source deference separately from sycophancy toward users.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "ai-computation-blind-tool-deference",
      description: "Blind tool deference shows agents adopting a callable tool's output without judgment; source deference adds that deferring to content framed as verified is an internal direction separable from agreeing with the user.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-contextual-entrainment",
      description: "Contextual entrainment raises the probability of tokens merely present in context; source deference shows that attributing context to a verified source further raises compliance with a wrong answer as the attribution sounds more authoritative.",
    },
    {
      type: "cross-reference",
      targetId: "agent-memory-authority-collapse",
      description: "Memory authority collapse treats consolidation as deciding whether stored text is later consumed as an attested observation; source deference shows why such labels matter, since one verified-source note can flip many correct answers.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
