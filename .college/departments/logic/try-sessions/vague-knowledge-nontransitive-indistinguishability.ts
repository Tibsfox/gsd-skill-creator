/**
 * Vague Knowledge Nontransitive Indistinguishability try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/logic/try-sessions/vague-knowledge-nontransitive-indistinguishability
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const vagueKnowledgeNontransitiveIndistinguishabilitySession: TrySessionDefinition = {
  id: "logic-vague-knowledge-nontransitive-indistinguishability-first-steps",
  title: "Knowing Without a Partition",
  description:
    "Compute knowledge in a partition model and in a tolerance model on five states, watch positive introspection fail, see why forcing a partition destroys or invents information, and find the borderline zone that vague words fill.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Start with a partition model on states {1, ..., 6} with cells {1,2}, {3,4} and {5,6}. The agent knows E at w when the cell of w lies inside E. For E = {1, 2, 3}, compute K(E) and then K(K(E)).",
      expectedOutcome:
        "The cell {1,2} lies inside E and {3,4} does not, so K(E) = {1, 2}. K({1, 2}) = {1, 2} as well, so K(E) is contained in K(K(E)): in a partition model, knowing implies knowing that one knows.",
      hint: "In a partition, K of any event is a union of whole cells, and K leaves a union of whole cells unchanged.",
      conceptsExplored: ["logic-vague-knowledge-nontransitive-indistinguishability","logic-dynamic-epistemic-logic"],
    },
    {
      instruction:
        "Now take states {1, 2, 3, 4, 5} with w ~ v when |w - v| <= 1, as for lengths read off a coarse ruler. Write the possibility set P(w) = {v : w ~ v} for every state, and check reflexivity, symmetry and transitivity.",
      expectedOutcome:
        "P(1) = {1,2}, P(2) = {1,2,3}, P(3) = {2,3,4}, P(4) = {3,4,5} and P(5) = {4,5}. The relation is reflexive and symmetric but not transitive, since 1 ~ 2 and 2 ~ 3 but not 1 ~ 3. P(2) and P(3) overlap without being equal, so the possibility sets do not partition the states.",
      hint: "A family of sets is a partition only if any two members are either equal or disjoint.",
      conceptsExplored: ["logic-vague-knowledge-nontransitive-indistinguishability"],
    },
    {
      instruction:
        "Define K(E) = {w : P(w) is a subset of E}. For E = {1, 2, 3}, compute K(E). Is what is known true? What does the agent rule out at state 1?",
      expectedOutcome:
        "P(1) and P(2) lie inside E while P(3), P(4) and P(5) do not, so K(E) = {1, 2}, which is inside E, so what is known is true because the relation is reflexive. At state 1 she considers only {1, 2} possible and rules out 3, 4 and 5, even though 1 ~ 2 ~ 3 chains toward them: the knowledge is informative.",
      hint: "Reflexivity puts w in P(w), so P(w) inside E forces w into E.",
      conceptsExplored: ["logic-vague-knowledge-nontransitive-indistinguishability"],
    },
    {
      instruction:
        "Compute K(K(E)) for the same E and compare it with K(E).",
      expectedOutcome:
        "K({1, 2}) keeps only states whose possibility set lies inside {1, 2}: P(1) = {1,2} does, P(2) = {1,2,3} does not, so K(K(E)) = {1}. At state 2 the agent knows E but does not know that she knows E, so positive introspection fails without transitivity.",
      hint: "At state 2 she cannot rule out state 3, and at state 3 she does not know E.",
      conceptsExplored: ["logic-vague-knowledge-nontransitive-indistinguishability","logic-dynamic-epistemic-logic"],
    },
    {
      instruction:
        "Try to force a partition. First close ~ under transitivity and recompute K(E). Then try the partition {1,2}, {3,4}, {5} and name a pair of states it separates that the agent cannot tell apart.",
      expectedOutcome:
        "The chain 1 ~ 2 ~ 3 ~ 4 ~ 5 makes the transitive closure a single class {1, ..., 5}, so K(E) is empty for every event other than the whole state space: the closed model knows nothing. The partition {1,2}, {3,4}, {5} separates 2 from 3, although |2 - 3| = 1, so it credits the agent with a distinction she cannot make. Every partition either merges all states or separates some indistinguishable pair.",
      hint: "A partition that never separates two indistinguishable states must keep each chain inside one cell, and here one chain reaches every state.",
      conceptsExplored: ["logic-vague-knowledge-nontransitive-indistinguishability","logic-shared-history-ultrametric-world-similarity"],
    },
    {
      instruction:
        "Compute where the agent knows \"low\" (E = {1, 2, 3}) and where she knows \"high\" (F = {3, 4, 5}), and look at state 3. Then read what Xiao (arXiv 2512.05833) shows about such knowledge and its communication.",
      expectedOutcome:
        "K({1, 2, 3}) = {1, 2} and K({3, 4, 5}) = {4, 5}, so at state 3 she knows neither: a borderline zone sits between the two words instead of a sharp cut. The paper shows that vague knowledge, while failing to partition the state space, remains informative by distinguishing some states from others, and that it can only be faithfully expressed through vague communication with blurred boundaries, results it reads as microfoundations for the prevalence of natural language communication and qualitative reasoning in the real world.",
      hint: "A sharp message such as \"w >= 3\" would need the agent at state 3 to rule out state 2, which her possibility set {2, 3, 4} does not allow.",
      conceptsExplored: ["logic-vague-knowledge-nontransitive-indistinguishability","logic-many-valued-logic"],
    },
  ],
};
