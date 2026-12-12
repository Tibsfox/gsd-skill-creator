/**
 * Simplicial Models Distributed Knowledge -- logic concept (arXiv 18-month scan 2025-2026, Formal Logic wing).
 *
 * Source: arXiv:2602.06945 (2026).
 *
 * @module departments/logic/concepts/simplicial-models-distributed-knowledge
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 64 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const simplicialModelsDistributedKnowledge: RosettaConcept = {
  id: "logic-simplicial-models-distributed-knowledge",
  name: "Simplicial Models Distributed Knowledge",
  domain: 'logic',
  description:
    "A simplicial model of knowledge takes agents' local views as its basic objects. Each vertex is one agent's view; a set of views by different agents about one world forms a simplex, and the worlds are the largest simplexes of the resulting complex. An agent knows a formula at a world when it holds in every world containing that agent's vertex. A group has distributed knowledge of a formula when it holds in every world containing all the group's vertices: what the members would know if they communicated their local knowledge perfectly. The paper (arXiv 2602.06945, 2026) introduces simplicial models to non-experts with a focus on distributed knowledge and its fixed point, common distributed knowledge. It illustrates how distributed knowledge is related to majority consensus across three models of communication and, when majority consensus is not solvable, presents a logical obstruction: a formula that should always be known according to the task specification, but which the players cannot know. Distinct from dynamic epistemic logic, which gives knowledge over Kripke models with binary indistinguishability relations: this concept adds simplicial semantics, group-pooled knowledge and logical obstructions to solvability.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python stores a simplicial model as a list of worlds, each a dict from agent to view, so a vertex is an (agent, view) pair. Knowledge for agent a at world w is all(phi(v) for v in worlds if v[a] == w[a]); distributed knowledge for a group requires agreement on every member's view. itertools.product builds the 8 input worlds of three binary agents, and networkx connected components show which facts are common knowledge.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ gives each world a std::array<int, N> holding one view index per agent. Knowledge is a loop over worlds that compares one array slot; distributed knowledge compares the slots of every group member, an AND of equalities. A union-find over worlds that share a vertex computes the connected components of the complex, and a formula is common knowledge at a world when it holds at every world of that world's component.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison represents a world as a Map Agent View and the model as a List of worlds. knows and distributed are pure higher-order functions that take a predicate on worlds; distributed filters by agreement on every agent in a Set Agent, so knows a is distributed (Set.singleton a). A communication step is a pure function from model to model that refines the views, and both models stay available for comparison.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "logic-dynamic-epistemic-logic",
      description: "Dynamic epistemic logic defines knowledge over Kripke models with one binary indistinguishability relation per agent; a simplicial model presents the same kind of information with views as vertices, so shared vertices play the role of those relations.",
    },
    {
      type: "analogy",
      targetId: "logic-local-verification-cohomological-obstruction",
      description: "Both read an impossibility off a complex built from local pieces: there evidence on overlapping patches fails to assemble along a nerve, here a formula the task requires to be known cannot be known in the complex of views.",
    },
    {
      type: "cross-reference",
      targetId: "math-trickle-down-spectral-gap",
      description: "The trickle-down theorem studies pure simplicial complexes, whose maximal faces have one size, through their links; a simplicial model is such a complex with one vertex per agent in each world.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-multi-hop-relay-resilient-consensus",
      description: "Resilient consensus asks when agents can track a leader's value despite adversarial neighbours, given how information is relayed between them; simplicial models express the same dependence on the communication model as a question of what a group can come to know.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
