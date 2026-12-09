/**
 * Proactive Interference Working Memory -- agent-systems concept (memory-2025-2026, Agent Memory wing).
 *
 * Source: arXiv:2506.08184 (2026).
 *
 * @module departments/agent-systems/concepts/agent-memory/proactive-interference-working-memory
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 282 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const proactiveInterferenceWorkingMemory: RosettaConcept = {
  id: "agent-proactive-interference-working-memory",
  name: "Proactive Interference Working Memory",
  domain: 'agent-systems',
  description:
    "An LLM's ability to retrieve the current value of a fact is limited by interference from that fact's earlier values in context, a working-memory bottleneck separate from context length or access. PI-LLM (arXiv 2506.08184, 2025), adapted from the proactive interference paradigm of cognitive science, streams semantically related key-value updates and then queries only the final values. Though the final values sit just before the query, retrieval accuracy declines log-linearly toward zero as interference accumulates, and the errors come from retrieving previously overwritten values. Prompt engineering, such as instructing the model to ignore earlier input, yields limited success. The authors read this as a fundamental constraint on disentangling interference, calling for stronger suppression of irrelevant content during retrieval. Distinct from the lexical density limit, which ties retrieval failure to the rate at which a context introduces distinct information even at fixed length, this concept isolates interference from superseded values of the same key, which persists even when the answer is close to the query. Implication for building agent systems: keep only the current value of a frequently updated state in context, replacing stale entries instead of appending updates and asking the model to ignore them.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "ai-computation-lexical-density-limit",
      description: "The lexical density limit attributes retrieval failure to the rate at which a context introduces distinct information; proactive interference adds failure from overwritten values of the same key, even when the current value sits just before the query.",
    },
    {
      type: "cross-reference",
      targetId: "agent-temporal-supersession-memory",
      description: "Supersession memory marks a newer fact as replacing an older one in a store; proactive interference shows why superseded values left in context still win retrieval and should be removed.",
    },
    {
      type: "analogy",
      targetId: "agent-semantic-interference-collapse",
      description: "Both are interference failures among semantically related facts: one inside the context window as values of a key are updated, the other in shared parameters as related facts accumulate.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
