/**
 * Graded Knowledge of Strategies -- logic concept (arXiv 18-month scan 3 2025-2026, Formal Logic wing).
 *
 * Source: arXiv:2510.19298 (2025).
 *
 * @module departments/logic/concepts/graded-knowledge-of-strategies
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 75 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const gradedKnowledgeOfStrategies: RosettaConcept = {
  id: "logic-graded-knowledge-of-strategies",
  name: "Graded Knowledge of Strategies",
  domain: 'logic',
  description:
    "A strategy tells an agent what to do in every situation, and what a group can achieve depends on what its members know of one another's strategies. Most work on strategic reasoning adopts one of two extremes: an uninformed semantics, where agents are not assumed to know the others' strategies, or an informed one, where they are. Between them lies a hierarchy. First-order knowledge of strategies means knowing another agent's strategy; higher-order knowledge means knowing what others know about strategies; common knowledge means everyone knows, everyone knows that everyone knows, and so on. Each level licenses new reasoning, such as reading a move as a signal because the mover's strategy is known. Sierra Miranda and Studer propose a model where knowledge of strategies can be specified on this fine-grained level (arXiv 2510.19298, 2025). They illustrate higher-order knowledge on the game Hanabi, show that common knowledge of strategies is necessary to solve the consensus problem, and study the decidability of the model checking problem. Distinct from strategic ability with dynamic action grants, which covers what coalitions can enforce and how granting and revoking actions affects agents' knowledge, this concept makes knowledge of other agents' strategies a graded parameter.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python can encode a finite game as dictionaries from (state, joint action) to next state, and each agent's uncertainty about strategies as a partition of the candidate strategy profiles. An agent knows a fact at a profile when it holds on her whole block; networkx.connected_components, run on the graph joining profiles that some agent confuses, yields the common-knowledge blocks, so a short script checks every level.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ can store each strategy as a std::vector mapping observations to actions and number the strategy profiles; each agent's uncertainty is then an equivalence relation on those numbers. Merging every agent's relation in one union-find structure yields the common-knowledge classes, the finest partition coarser than all of them, so testing whether a strategy is commonly known is a check over one class.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison can model a strategy profile as a record of pure per-agent functions and each agent's uncertainty as a function from a profile to the list of profiles that agent cannot rule out. Knowledge of a fact is a fold over that list; common knowledge is a fixpoint, growing a set by every agent's lists until nothing new appears and then testing the fact on all of it, each level kept as a tested definition.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "logic-strategic-ability-dynamic-action-grants",
      description: "Strategic ability with dynamic action grants supplies concurrent game structures and what coalitions can enforce; graded knowledge of strategies adds a parameter saying how far agents know the strategies the others follow.",
    },
    {
      type: "dependency",
      targetId: "logic-dynamic-epistemic-logic",
      description: "Epistemic logic reads K_a as 'agent a knows' over indistinguishability relations between worlds; this concept applies such knowledge, iterated up to common knowledge, to the strategies agents follow instead of to facts.",
    },
    {
      type: "cross-reference",
      targetId: "logic-simplicial-models-distributed-knowledge",
      description: "Simplicial models build knowledge from agents' local views, one vertex per view; graded knowledge of strategies adds what agents know about each other's strategies, and shows that solving consensus requires common knowledge of strategies.",
    },
    {
      type: "cross-reference",
      targetId: "logic-belief-versus-reasoning-depth",
      description: "Belief versus reasoning depth separates beliefs about opponents' types from depth of higher-order reasoning; graded knowledge of strategies likewise separates levels of knowing strategies: first-order, higher-order and common.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
