/**
 * Decreasing Diagrams Confluence -- logic concept (October-2026 arXiv, Applied Logic wing).
 *
 * Source: arXiv:2610.06368 (2026).
 *
 * @module departments/logic/concepts/decreasing-diagrams-confluence
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 49 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const decreasingDiagramsConfluence: RosettaConcept = {
  id: "logic-decreasing-diagrams-confluence",
  name: "Decreasing Diagrams Confluence",
  domain: 'logic',
  description:
    "A transition system, or abstract rewriting system, is a set of objects with a one-step relation. It is confluent when any two computations that diverge from a common object can be continued to a common object, so a result does not depend on the order of steps. Local confluence asks this only of two single diverging steps and is strictly weaker: a locally confluent system can fail to be confluent. The decreasing diagrams technique of van Oostrom closes the gap by labeling steps from a well-founded order: if every pair of diverging single steps can be rejoined by a diagram whose labels decrease in a prescribed way, the system is confluent. Endrullis, Ivanov and van Raamsdonk prove the converse in full (arXiv 2610.06368, 2026): every confluent transition system admits a locally decreasing labeling using only three labels, a bound that is optimal because two labels do not suffice even at the first uncountable cardinality, and the development is machine-checked in Isabelle/HOL and Lean. Distinct from weak normalization of proofs, which shows that some reduction sequence reaches a normal form; this concept covers whether diverging paths rejoin and the labeled-diagram criterion that certifies it.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python stores a finite transition system as a dict from each object to the set of its one-step successors. A breadth-first search gives every object's reachable set, and confluence is the check that for each object a and each pair b, c reachable from a the reachable sets of b and c intersect. Storing a label on each edge lets the same loops test whether every local peak closes with a decreasing diagram.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ holds the system as std::vector<std::vector<std::pair<int,int>>>, each edge a (target, label) pair, and computes the reflexive-transitive closure as a std::vector<std::bitset<N>> by Warshall's algorithm. Two objects are joinable when the AND of their bitsets is nonzero, so confluence is a triple loop. Recomputing the closure over only the edges whose label lies below a bound gives the sets a decreasing-diagram check needs.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison writes the system as a pure function step : a -> Set a, with a labeled variant returning Set (Nat, a). A recursive reach function iterates step over an immutable Set until nothing new appears, and confluent tests that the reach sets of every two objects reachable from a common object share an element. Definitions are content-addressed, so a labeling and its checker are identified by hash.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "logic-weak-normalization-of-proofs",
      description: "Weak normalization shows that some reduction sequence brings a proof to a normal form; confluence adds that diverging reductions can be rejoined, so an object has at most one normal form.",
    },
    {
      type: "analogy",
      targetId: "logic-cyclic-proofs-infinite-descent",
      description: "Cyclic proofs are justified by infinite descent, the impossibility of an endlessly decreasing sequence; decreasing diagrams likewise draw global confluence from local checks by taking step labels from a well-founded order.",
    },
    {
      type: "cross-reference",
      targetId: "logic-ai-verified-proof",
      description: "The completeness proof for decreasing diagrams is machine-checked in Isabelle/HOL and Lean; the AI-verified proof concept describes mathematics that is AI-proposed, formally verified and human-audited, so the two share the formal-verification step, there paired with AI-proposed proofs.",
    },
    {
      type: "cross-reference",
      targetId: "logic-quantum-logic-lambda-calculus",
      description: "A Curry-Howard typed lambda calculus computes by rewriting terms, which is a transition system; confluence is the property one asks of such a reduction so that the result does not depend on which step is taken first.",
    },
    {
      type: "analogy",
      targetId: "logic-without-loss-generality-equivariant-extension",
      description: "As decreasing diagrams certify the confluence of a whole transition system from checks on pairs of diverging single steps, the without-loss-of-generality equivariant extension fixes an equivariant function on its whole domain from its values on canonical inputs.",
    },
    {
      type: "analogy",
      targetId: "logic-monotonicity-coordination-criterion",
      description: "Confluence frees a rewriting result from step order, which decreasing diagrams certify via well-founded labels; in the monotonicity coordination criterion, monotone tasks give distributed agents that freedom on partial histories, while non-monotone tasks need coordination.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
