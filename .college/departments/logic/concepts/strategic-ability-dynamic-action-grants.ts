/**
 * Strategic Ability Dynamic Action Grants -- logic concept (arXiv 18-month scan 2025-2026, Formal Logic wing).
 *
 * Source: arXiv:2604.26053 (2026).
 *
 * @module departments/logic/concepts/strategic-ability-dynamic-action-grants
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 62 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const strategicAbilityDynamicActionGrants: RosettaConcept = {
  id: "logic-strategic-ability-dynamic-action-grants",
  name: "Strategic Ability Dynamic Action Grants",
  domain: 'logic',
  description:
    "A concurrent game structure is a set of states in which, at every state, each agent picks one of the actions available to it there and the joint choice fixes the next state. Alternating-time Temporal Logic (ATL) adds to the temporal operators a coalition modality <<A>>: the formula <<A>>phi says the agents in A have a joint strategy under which phi holds on every resulting play however the other agents act. Strategic ability is thus a claim about what a coalition can enforce, relative to a fixed table of available actions. The paper (arXiv 2604.26053, 2026) introduces ATL with Dynamic Actions (ATL-D), which models the process of granting and revoking actions, and its extension ATEL-D, which captures how such updates affect agents' knowledge; it analyses the expressivity of the logic in relation to ATL, studies its relation to normative systems, and provides complexity results for relevant computational problems. Distinct from the trace semantics of linear temporal logic, which states properties of single traces: this concept adds what coalitions of agents can enforce and a treatment in which the repertoire of actions itself changes.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python stores a concurrent game structure as a dict from (state, joint action tuple) to the next state, plus a dict avail[agent][state] of action sets. The coalition next-step operator is a function: the states where some choice for the coalition, enumerated with itertools.product, sends every completion by the other agents into a target set. Iterating it to a fixed point decides eventually and always; a grant or revoke edits avail.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ packs a set of states into a uint64_t mask and each agent's available actions at a state into a small bitmask, so revoking an action clears one bit and granting sets one. A controllable-predecessor function loops over coalition choices and opponent replies through a transition table held in a std::vector, and a while loop repeats it until the mask stops changing, which decides coalition reachability and safety objectives.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison writes the game as an immutable record with a Map (State, [Action]) State for transitions and a Map (Agent, State) (Set Action) for availability. Grant and revoke are pure functions that return a new game, so the model before and after an update coexist and can be compared. The coalition predecessor is a pure function on Set State, and a recursive fixed point computes what a coalition can enforce in each version.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "logic-ltl-finite-infinite-trace-semantics",
      description: "ATL keeps the temporal operators next, always and until of linear temporal logic but places a coalition modality in front of them, so a formula is judged at a state of a game and not on one trace.",
    },
    {
      type: "analogy",
      targetId: "logic-dynamic-epistemic-logic",
      description: "Dynamic epistemic logic changes a model through announcements and event models that alter what agents know; ATL with Dynamic Actions changes a game model by granting and revoking actions, and ATEL-D tracks the effect on knowledge.",
    },
    {
      type: "cross-reference",
      targetId: "logic-propositional-dynamic-logic-program-costs",
      description: "Propositional dynamic logic has a modality per program that quantifies over that program's executions, whereas the coalition modality of ATL alternates quantifiers: some strategy for the coalition, against every choice of the remaining agents.",
    },
    {
      type: "cross-reference",
      targetId: "logic-deontic-logic",
      description: "Deontic logic marks what is obligatory, permitted or forbidden while a violation can still occur in the actual world; revoking an action removes it from the model altogether, and the cited paper studies how its logic relates to normative systems.",
    },
    {
      type: "cross-reference",
      targetId: "logic-graded-knowledge-of-strategies",
      description: "Strategic ability with dynamic action grants uses ATEL-D to track how granting and revoking actions affects knowledge; graded knowledge of strategies grades what agents know of one another's strategies, up to the common knowledge that consensus requires.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
