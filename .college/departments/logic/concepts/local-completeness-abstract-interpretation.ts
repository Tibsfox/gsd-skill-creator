/**
 * Local Completeness Abstract Interpretation -- logic concept (July-2026 arXiv, Applied Logic wing).
 *
 * Source: arXiv:2607.09128 (2026).
 *
 * @module departments/logic/concepts/local-completeness-abstract-interpretation
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 26 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const localCompletenessAbstractInterpretation: RosettaConcept = {
  id: "logic-local-completeness-abstract-interpretation",
  name: "Local Completeness Abstract Interpretation",
  domain: 'logic',
  description:
    "Abstract interpretation analyses a program by executing it over an abstract domain of properties, such as signs or intervals, each standing for a set of concrete states. Soundness means the abstract result over-approximates the abstraction of the concrete result. Completeness is the stronger demand that nothing is lost: abstract computation yields exactly the abstraction of the concrete computation. Global completeness requires this for every input; local completeness requires it only for one specific precondition, which enables compositional reasoning and rules out false positives in verification. A recursion-theoretic study (arXiv 2607.09128, 2026) proves that the class of programs inducing a predicate transformer that is locally complete for a given non-trivial abstract domain is a productive set, hence not computably enumerable, and under mild hypotheses the same holds for its complement; the first class lies in Π^0_2 and the second in Σ^0_2. Yet the classes of locally complete programs admit decidable coverings, so program transformation gives an effective enumeration of a representative subset that covers the class. Distinct from formal proof systems, which define soundness and completeness for a deduction calculus, this concept treats completeness of a program-analysis abstraction and its computability limits.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python models a finite abstract domain as a few named elements, with alpha written as a function from a set of ints to the least element covering it. The best abstract transformer is alpha after f after gamma, tabulated over a bounded range. A short script takes a precondition P as a frozenset, computes alpha(f(P)) and the abstract result on alpha(P), and reports whether they agree: a brute-force local completeness check.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ encodes the sign domain as an enum class with Bot, Neg, Zero, Pos and Top, a constexpr join table in a std::array, and abstract transformers as constexpr functions, so static_assert confirms table entries at compile time. Concrete preconditions live in a std::set of int; std::accumulate folds join over the image of the statement, and one equality test against the abstract result decides local completeness there.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison writes the domain as type Sign = Bot | Neg | Zero | Pos | Top with pure functions alpha, join and step. A fold over a List of Int abstracts the concrete image, and comparing it with the abstract result checks one precondition. Because definitions are content-addressed, a transformed program is a new hash beside the original, so a rewritten representative never overwrites the program it stands for.",
    }],
  ]),
  relationships: [
    {
      type: "analogy",
      targetId: "log-formal-proof-systems",
      description: "Formal proof systems define soundness and completeness of a deduction calculus against its semantics; local completeness applies the same pair to a program analysis measured against concrete execution, one precondition at a time.",
    },
    {
      type: "cross-reference",
      targetId: "log-validity-soundness",
      description: "A sound analysis never misses a real error, as a valid argument never leads from true premises to a false conclusion; completeness adds the converse guarantee that every reported alarm is real.",
    },
    {
      type: "cross-reference",
      targetId: "logic-algorithmic-information-conservation",
      description: "Both meet a computability barrier: shortest-description length is uncomputable and the locally complete programs are not computably enumerable, so each theory works with what stays effective around an undecidable core.",
    },
    {
      type: "cross-reference",
      targetId: "agent-static-agent-dependency-graph",
      description: "A statically recovered dependency graph with taint tracking is an abstraction of agent code; local completeness names the condition under which such a static abstraction reports no spurious flow for a given input condition.",
    },
    {
      type: "analogy",
      targetId: "logic-stochastic-workflow-substitution-equivalence",
      description: "Local completeness asks that abstract computation yield exactly the abstraction of the concrete computation at one precondition, enabling compositional reasoning; stochastic workflow substitution equivalence is a probabilistic analogue, where compatible Markov kernels descend to quotient classes and descent commutes with composition.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
