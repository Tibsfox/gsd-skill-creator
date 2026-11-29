/**
 * KV-Cache-Level Context Control -- agent-systems concept (October-2026 arXiv, Agent Memory wing).
 *
 * Source: arXiv:2610.28577 (2026).
 *
 * @module departments/agent-systems/concepts/agent-memory/kv-cache-level-context-control
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 223 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const kvCacheLevelContextControl: RosettaConcept = {
  id: "agent-kv-cache-level-context-control",
  name: "KV-Cache-Level Context Control",
  domain: 'agent-systems',
  description:
    "An agent's working context can be controlled on the key-value (KV) cache instead of on the token sequence. Trimming or summarizing history modifies the trajectory prefix, which invalidates subsequent cached states and triggers re-prefilling. Cache engineering (arXiv 2610.28577, 2026) lets an agent control its active KV cache without modifying the trajectory: drop excludes selected cache from future attention, and repos adjusts retained keys' position encodings. The price is history dependence: identical token sequences can yield different cache states under different cache operation sequences, so prefix matching is insufficient for correct cache reuse; the AKV serving engine manages stateful reuse behind a stateless interface. A tool-response rolling-drop policy improves average benchmark scores by 1.7 points and reduces average cost by 27.7% compared with conventional threshold-triggered summarization; with AKV it achieves up to 1.2x the output throughput and a 1.5x speedup in P95 request latency. Distinct from cache-preserving context editing, which constrains token-level edits so the prompt cache survives: this edits the cache state itself. Implication for building agent systems: once cache state is edited directly, key cache reuse on operation history as well as on the token prefix.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-cache-preserving-context-edit",
      description: "Cache-preserving edit accepts the prefix-cache constraint and mutates context only where the prompt cache survives; cache-level control removes that constraint by operating on the cached state directly.",
    },
    {
      type: "cross-reference",
      targetId: "agent-compositional-kv-cache",
      description: "Compositional KV cache concerns composing key-value activations cached per document; cache-level control edits one trajectory's active cache and shows that prefix matching then no longer identifies a reusable state.",
    },
    {
      type: "cross-reference",
      targetId: "agent-context-proprioception",
      description: "Context proprioception addresses which accumulated context blocks a long-horizon agent should shed at the token level; cache-level control offers another layer at which a chosen drop is carried out without re-prefilling.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
