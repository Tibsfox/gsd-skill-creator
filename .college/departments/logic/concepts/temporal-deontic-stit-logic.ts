/**
 * Temporal Deontic STIT Logic -- logic concept (arXiv 18-month scan 2025-2026, Formal Logic wing).
 *
 * Source: arXiv:2510.22175 (2025).
 *
 * @module departments/logic/concepts/temporal-deontic-stit-logic
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 71 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const temporalDeonticStitLogic: RosettaConcept = {
  id: "logic-temporal-deontic-stit-logic",
  name: "Temporal Deontic STIT Logic",
  domain: 'logic',
  description:
    "STIT logic treats agency as a modal operator: [i stit]A says that agent i sees to it that A. In the standard semantics time branches. At each moment every agent has a set of choices, each choice being a set of the histories still possible, and i sees to it that A when A holds on every history in the choice i makes. Choices of different agents are independent: any combination of them can be made together, so an outcome may need several agents. Adding temporal operators such as 'next' and a deontic operator for obligation lets one state who must bring about what, and when. Shuge Rong and Yifeng Ding (arXiv 2510.22175, 2025) present a STIT logic with discrete temporal operators and deontic operators in which legal concepts such as persistent duty and the dynamic concept of power from Hohfeld can be formalized, and show that it is sound and complete with respect to the semantics based on interpreted systems and is decidable. Distinct from deontic logic, which treats obligation as an operator over ideal worlds with no account of who acts: this concept adds the agent's choice and the passage of time.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python models one moment as a set of histories plus, per agent, a partition of that set stored as a list of frozensets. stit(i, h, A) finds the cell of agent i that contains history h and returns all(A(g) for g in cell); a joint operator intersects the cells of several agents. itertools.product over the agents' cells checks independence: every combination of choices must have a non-empty intersection.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ numbers the histories through a moment and stores each choice as a std::bitset, so an agent is a std::vector of disjoint masks. With the set of histories where A holds as another bitset, 'i sees to it that A' on history h is the test (cell & ~truthA).none() for the cell containing h. Joint agency is a bitwise AND of cells, and independence is the check that no such AND of one cell per agent is empty.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison declares the moment as a record holding the histories and a Map from Agent to a List of Set History. stit is a pure function that looks up the agent's cell containing the given history and checks the proposition on every history in that cell; obligation is a second pure predicate over a Set of ideal histories, and next shifts a history by one step. Formulas are a sum type and eval is one structural recursion over it.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "logic-deontic-logic",
      description: "Deontic logic supplies the obligation operator over ideal worlds; temporal deontic STIT logic combines that operator with an agency operator, so an obligation can name the agent who must see to the outcome.",
    },
    {
      type: "cross-reference",
      targetId: "logic-strategic-ability-dynamic-action-grants",
      description: "Alternating-time temporal logic reasons about what agents can achieve through their behaviour over time, while STIT logic states what an agent's present choice already guarantees; both make agency a logical operator.",
    },
    {
      type: "dependency",
      targetId: "logic-ltl-finite-infinite-trace-semantics",
      description: "Linear temporal logic defines temporal operators such as 'next', 'always' and 'eventually' on traces, sequences of states; the discrete temporal operators of a temporal STIT logic do the same kind of work along a history.",
    },
    {
      type: "analogy",
      targetId: "logic-dynamic-epistemic-logic",
      description: "Epistemic logic partitions worlds into the cells an agent cannot tell apart and quantifies over a cell; STIT logic partitions histories into an agent's choices and quantifies over the chosen cell.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
