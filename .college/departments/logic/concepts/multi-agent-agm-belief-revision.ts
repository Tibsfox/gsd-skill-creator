/**
 * Multi-Agent AGM Belief Revision -- logic concept (arXiv 18-month scan 2025-2026, Formal Logic wing).
 *
 * Source: arXiv:2605.02249 (2026).
 *
 * @module departments/logic/concepts/multi-agent-agm-belief-revision
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 63 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const multiAgentAgmBeliefRevision: RosettaConcept = {
  id: "logic-multi-agent-agm-belief-revision",
  name: "Multi-Agent AGM Belief Revision",
  domain: 'logic',
  description:
    "Belief revision asks how a reasoner holding beliefs K should change them to accept a sentence A that may contradict K. The AGM postulates are rationality conditions on a revision operator: the result is closed under consequence, contains A (success), adds nothing beyond K expanded by A and equals that expansion when A is consistent with K, is consistent whenever A is, and depends on the content of A, not its wording. Full-meet revision, the most cautious, keeps only A and its consequences once A contradicts K. The paper (arXiv 2605.02249, 2026) generalizes the classical AGM postulates to the multi-agent setting, with all agents' beliefs in a single multi-agent Kripke model, and presents generalized full-meet multi-agent belief revision, a simple operator that satisfies all of the generalized AGM postulates. It defines a generalization of the standard postulates for iterated revision, presents an event model based revision operator, and discusses the potential issues in defining an operator on Kripke models that satisfies all of the generalized iterated postulates. Distinct from dynamic epistemic logic, which models how announcements and event models update what agents know: this concept adds the postulates by which such update operators are judged.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python represents a belief state by its set of models: a frozenset of worlds, each world a tuple of booleans from itertools.product. Full-meet revision is one line, K & A if that is non-empty and A otherwise; a Hamming-distance variant keeps the A-worlds nearest to K. Each postulate becomes an assert inside a loop over every pair of world sets, so with two atoms all 16 by 16 pairs are checked exhaustively.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ encodes a set of worlds over n atoms as a bitmask in a uint32_t, one bit per valuation, so a belief state over two atoms is a 4-bit number. Revision is a constexpr function returning (K & A) ? (K & A) : A, and postulates are checked in a double loop over all masks: success is (r & ~A) == 0 and consistency is r != 0 whenever A != 0. std::popcount on the XOR of two valuations gives the Hamming distance for distance-based operators.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison models a world as a Set Text of true atoms and a belief state as a Set of worlds; revise is a pure function that returns the intersection of two such sets, or the second set when the intersection is empty. Postulates are Boolean-valued functions run as tests over all generated world sets. A multi-agent model adds a Map (Agent, World) (Set World) of accessibility, which a revision operator must rewrite as well.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "logic-dynamic-epistemic-logic",
      description: "Dynamic epistemic logic supplies the multi-agent Kripke models on which revision operators act and the event models from which one can be built; the generalised AGM postulates are a standard for judging whether such an update is a rational revision.",
    },
    {
      type: "analogy",
      targetId: "logic-selection-function-conditionals",
      description: "A selection function returns the world most similar to the current one where an antecedent holds, to evaluate a conditional; a revision operator picks which worlds satisfying the new information to adopt, and both encode a preference for minimal change.",
    },
    {
      type: "cross-reference",
      targetId: "log-epistemic-standards",
      description: "Epistemic standards ask what justifies a belief and when it counts as knowledge, whereas the AGM postulates leave truth aside and ask only that a change of belief be consistent, successful and no larger than needed.",
    },
    {
      type: "cross-reference",
      targetId: "agent-contradiction-resolution-isolation-contract",
      description: "Resolving a clash between a new claim and a stored one is the situation the AGM postulates regulate; the success postulate fixes the policy that the new claim is accepted and the stored beliefs give way.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
