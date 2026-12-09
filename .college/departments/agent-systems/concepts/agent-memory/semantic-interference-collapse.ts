/**
 * Semantic Interference Collapse -- agent-systems concept (memory-2025-2026, Agent Memory wing).
 *
 * Source: arXiv:2601.15313 (2026).
 *
 * @module departments/agent-systems/concepts/agent-memory/semantic-interference-collapse
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 281 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const semanticInterferenceCollapse: RosettaConcept = {
  id: "agent-semantic-interference-collapse",
  name: "Semantic Interference Collapse",
  domain: 'agent-systems',
  description:
    "Memory that writes facts into shared continuous parameters or embeddings needs orthogonal keys for reliable recall, yet semantic embeddings cannot be orthogonal because training clusters similar concepts together, so recall collapses as semantic density rises. Work naming this the Orthogonality Constraint (arXiv 2601.15313, 2026) measures semantic density rho as mean pairwise cosine similarity and finds collapse at N=5 facts (rho > 0.6) or N ~ 20-75 (moderate rho), across 16,309 Wikipedia facts, scientific measurements (rho = 0.96, 0.02% accuracy at N=10,000) and image embeddings (rho = 0.82, 0.05% at N=2,000). The failure is geometric: no increase in model capacity overcomes interference when keys share semantic overlap. Knowledge Objects, structured facts with hash-based identity, controlled vocabularies and explicit version chains, reach 45.7% retrieval on Wikipedia facts where Modern Hopfield Networks collapse to near-zero, and hash-based retrieval maintains 100%. Distinct from content-addressed storage, which teaches hash identity as a storage design, this concept explains why embedding or shared-parameter memory fails under semantic density. Implication for building agent systems: give each fact that must be recalled exactly a discrete identity and version chain rather than relying on embedding similarity as its key.",
  panels: new Map(),
  relationships: [
    {
      type: "dependency",
      targetId: "agent-content-addressed-storage",
      description: "Knowledge Objects rest on the hash-keyed identity that content-addressed storage provides, and the orthogonality argument supplies the geometric reason that identity must not be replaced by embedding keys.",
    },
    {
      type: "cross-reference",
      targetId: "agent-temporal-supersession-memory",
      description: "Both find cosine geometry unable to keep related facts apart; supersession memory separates contradictions from duplicates, while Knowledge Objects carry explicit version chains to resolve version ambiguity.",
    },
    {
      type: "analogy",
      targetId: "ai-computation-retrieval-crowding-collapse",
      description: "Both describe a geometric collapse of dense retrieval: crowding expels minority content from top-k, and semantic interference drives key-based recall to near-random as similar facts accumulate.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
