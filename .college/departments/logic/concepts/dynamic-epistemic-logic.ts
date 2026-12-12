/**
 * Dynamic Epistemic Logic -- logic concept (September-2026 arXiv, Formal Logic wing).
 *
 * Source: arXiv:2609.37440, arXiv:2609.21317 (2026).
 *
 * @module departments/logic/concepts/dynamic-epistemic-logic
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 39 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const dynamicEpistemicLogic: RosettaConcept = {
  id: "logic-dynamic-epistemic-logic",
  name: "Dynamic Epistemic Logic",
  domain: 'logic',
  description:
    "Epistemic logic reads K_a φ as 'agent a knows φ': on a model of possible worlds where each agent has an indistinguishability relation (an equivalence relation in S5), a knows φ at a world when φ holds at every world a cannot tell apart from it. Dynamic epistemic logic adds events that change the model: a public announcement of φ deletes the worlds where φ is false, and event models extend this to events only some agents observe. Its signature is the Moore sentence 'p is true and you do not know it', true when announced and false afterwards. The primary paper (arXiv 2609.37440, 2026) gives a calculus of dynamic hypersequents with agent indices and an event store, with invertible logical rules and admissible contraction and cut. A second paper (arXiv 2609.21317, 2026) calls φ unknowable if □φ ∧ φ is unsatisfiable and shows that in S5 unknowability, unbelievability, always informativeness and eventual self-refutation are all equivalent to Moorean phenomena. Distinct from justification logic, which makes the reasons behind a static box explicit as proof terms: this adds multi-agent knowledge operators and the model updates that events perform.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python holds an epistemic model as a set of worlds, a dict from each agent to a set of world pairs and a dict giving the atoms true at each world. Formulas are nested tuples walked by a recursive function, with K_a computed by all() over the worlds linked for agent a. A public announcement is a set comprehension keeping the worlds that satisfy the formula, and a loop over announcements replays the muddy children puzzle.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ numbers the worlds 0 to n-1 and stores each agent's relation as a std::vector of std::bitset rows, so K_a phi holds at world w when the row for w has no bit outside the bitset of worlds satisfying phi. Announcing phi masks every row and the world set with that bitset. Formulas form a std::variant tree walked with std::visit, and a short program confirms that the Moore sentence is false after its own announcement.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison writes formulas as a recursive type with constructors Atom, Not, And, Knows (taking an agent) and Announce, and a model as an immutable value holding worlds, per-agent relations and a valuation. Update is a pure function from model and formula to a new model, so the model before the announcement remains available. Pattern matching in eval covers each constructor once, and the evaluator is identified by its content hash.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "logic-justification-logic",
      description: "Justification logic replaces the box with explicit proof terms t:A, whereas dynamic epistemic logic keeps an implicit knowledge box for each agent and models the events that change what is known.",
    },
    {
      type: "dependency",
      targetId: "log-propositional-logic",
      description: "Dynamic epistemic logic extends propositional logic with a knowledge operator per agent and an announcement operator, and still evaluates the connectives truth-functionally at each world of the model.",
    },
    {
      type: "cross-reference",
      targetId: "log-epistemic-standards",
      description: "Epistemic standards asks informally what knowledge is and what justifies belief; dynamic epistemic logic fixes one formal reading, truth in all worlds the agent cannot rule out, and studies how events change it.",
    },
    {
      type: "cross-reference",
      targetId: "log-logic-puzzles",
      description: "Logic puzzles train systematic reasoning under constraints; the muddy children puzzle is solved mechanically here, each public statement deleting the worlds it rules out until only the actual one is left.",
    },
    {
      type: "cross-reference",
      targetId: "logic-multi-agent-agm-belief-revision",
      description: "Dynamic epistemic logic changes a multi-agent model through public announcements and event models; multi-agent AGM belief revision supplies rationality postulates for revising all agents' beliefs held in one Kripke model, with a generalized full-meet operator that satisfies all of them.",
    },
    {
      type: "cross-reference",
      targetId: "logic-simplicial-models-distributed-knowledge",
      description: "Dynamic epistemic logic lets an agent know a formula when it holds at every world the agent cannot tell apart; simplicial models take agents' views as vertices and worlds as simplexes, adding group-pooled knowledge and logical obstructions to majority consensus.",
    },
    {
      type: "cross-reference",
      targetId: "logic-belief-versus-reasoning-depth",
      description: "Dynamic epistemic logic tracks how announcements change knowledge, the Moore sentence turning false once announced; belief versus reasoning depth brings epistemic modelling to games, arguing that level-k and Cognitive Hierarchy summaries conflate a player's type with reasoning depth.",
    },
    {
      type: "cross-reference",
      targetId: "logic-vague-knowledge-nontransitive-indistinguishability",
      description: "Dynamic epistemic logic, whose S5 indistinguishability is an equivalence relation, changes its model by announcements deleting worlds where the announced formula is false; vague knowledge over non-transitive indistinguishability loses positive introspection and is faithfully expressed only through vague communication.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
