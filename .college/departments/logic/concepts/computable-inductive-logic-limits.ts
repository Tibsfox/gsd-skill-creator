/**
 * Computable Inductive Logic Limits -- logic concept (arXiv 18-month scan 2025-2026, Formal Logic wing).
 *
 * Source: arXiv:2606.00363 (2026).
 *
 * @module departments/logic/concepts/computable-inductive-logic-limits
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 69 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const computableInductiveLogicLimits: RosettaConcept = {
  id: "logic-computable-inductive-logic-limits",
  name: "Computable Inductive Logic Limits",
  domain: 'logic',
  description:
    "An inductive logic is a formal framework for inductive reasoning that assigns a probability to each sentence of a logical language, subject to coherence: logical truths get probability 1, logically equivalent sentences get equal values, and a disjunction of incompatible sentences gets the sum of their probabilities. Conditional probabilities then measure how strongly evidence supports a hypothesis. In a finite language with one predicate and a few names, Carnap-style measures are computed by enumerating state descriptions. The limitative idea is that such accessibility comes under strain once the language can express arithmetic. Antoine Mercier, Josiah Lopez-Wild and Elijah Spiegel (arXiv 2606.00363, 2026) show that two natural criteria are in tension: a language rich enough to express scientific hypotheses, which should at least contain the language of arithmetic, and probabilities that are accessible, meaning computable. Various natural proposals result in probabilities that are not arithmetically definable, much less computable, and the most natural weakening results in probabilities that are arithmetically definable but still are not computable. Distinct from the introductory inductive reasoning concept, which treats generalising from observations informally; this adds probabilities assigned to sentences and a limit on how accessible they can be.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python computes a Carnap-style measure exactly with fractions.Fraction: itertools.product enumerates the state descriptions for one predicate over k names, a dict gives each its weight, and the probability of a sentence is the sum over the descriptions that satisfy it. Conditional support is a ratio of two such sums. The program terminates because the language is finite; for sentences of arithmetic no such enumeration exists.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ stores a state description for one predicate over k names as a k-bit mask, so a sentence is a predicate on masks and its probability is a sum of weights over the masks that satisfy it. Weights are kept as exact numerator and denominator pairs reduced with std::gcd, and std::popcount groups masks into structure descriptions. A loop over all 2^k masks computes any conditional probability, which only works for a finite language.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison models sentences as an algebraic data type with constructors such as Atom, Not, And and Or, a state description as a List Boolean, and a measure as a pure function from descriptions to an exact ratio held as a pair of Nat. Probability is a fold that adds the weights of the descriptions on which a sentence evaluates to true. Each definition is total over a finite list, the property that an arithmetic language rules out.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "log-inductive-reasoning",
      description: "Inductive reasoning draws general conclusions from specific observations without guaranteeing truth; inductive logic formalises the degree of support as a probability on sentences, and the limitative results bound how accessible that probability can be.",
    },
    {
      type: "analogy",
      targetId: "logic-positive-disquotational-truth-theory",
      description: "An axiomatic truth theory adds a truth predicate to arithmetic and restricts its disquotational axioms; an inductive logic adds probabilities to arithmetic sentences, and natural proposals then lose computability, a limit of the same family.",
    },
    {
      type: "cross-reference",
      targetId: "logic-algorithmic-information-conservation",
      description: "Kolmogorov complexity is a well-defined quantity that no algorithm computes; probabilities of natural inductive logics over arithmetic are likewise well defined yet inaccessible, some not even arithmetically definable.",
    },
    {
      type: "cross-reference",
      targetId: "stat-conditional-probability",
      description: "Conditional probability updates an estimate on new information; inductive logic uses the same ratio on sentences, so confirmation of a hypothesis by evidence is the probability of the hypothesis given the evidence sentence.",
    },
    {
      type: "cross-reference",
      targetId: "logic-abstention-coverage-inseparability-tradeoff",
      description: "Computable inductive logic limits set a language rich enough for arithmetic against computable probabilities; the abstention coverage inseparability tradeoff sets avoiding hallucination by abstention against a large domain of guaranteed coverage for computable answerers.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
