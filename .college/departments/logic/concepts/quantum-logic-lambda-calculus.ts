/**
 * Quantum Logic Lambda Calculus -- logic concept (October-2026 arXiv, Formal Logic wing).
 *
 * Source: arXiv:2610.34266 (2026).
 *
 * @module departments/logic/concepts/quantum-logic-lambda-calculus
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 46 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const quantumLogicLambdaCalculus: RosettaConcept = {
  id: "logic-quantum-logic-lambda-calculus",
  name: "Quantum Logic Lambda Calculus",
  domain: 'logic',
  description:
    "Quantum logic replaces the Boolean algebra of propositions with an orthomodular lattice, such as the closed subspaces of a Hilbert space under intersection, closed span and orthogonal complement. Distributivity fails; only the weaker orthomodular law remains: if a lies below b, then b = a or (not-a and b). The usual implication is the Sasaki hook, a -> b = not-a or (a and b), equal to top exactly when a lies below b. Discharging one of several assumptions is then unsound: a and c can jointly entail b although c does not entail a -> b. A Lambda Calculus Based on Quantum Logic (arXiv 2610.34266, 2026) gives a natural deduction system with the Sasaki hook, proved sound and complete with respect to orthomodular lattices, and a typed lambda calculus connected to it through the Curry-Howard correspondence, proved strongly normalizing. Only one assumption is available in the premise of lambda-abstraction, so ordinary currying is not available in general; multiple assumptions are combined into a single argument of product type. Distinct from justification logic, which makes proofs explicit as terms inside formulas, this concept changes the lattice laws and shows how that restricts abstraction.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python models the six-element orthomodular lattice MO2 with a dict for the orthocomplement and a leq predicate, computing meet and join by search over the elements. With hook = lambda a, b: join(neg[a], meet(a, b)), itertools.product checks that the orthomodular law holds on every comparable pair, that distributivity fails on 24 of 216 triples, and that hook(a, b) is the top element exactly on the 15 pairs with a below b.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ fixes MO2 at compile time: an enum class with six values and constexpr std::array tables for meet, join and orthocomplement, so static_assert establishes the orthomodular law and one failing distributive triple before the program runs. Terms of the calculus form a std::variant of variable, abstraction, application and pair nodes, and a type checker rejects any abstraction whose context holds more than one assumption.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison declares the lattice as a sum type with six constructors and defines meet, join, complement and the Sasaki hook as pure functions by pattern matching; a test folds over all 36 pairs and confirms the hook is top exactly when the first element lies below the second. Terms are a second sum type, and a typing function returning Optional Type accepts an abstraction only when its context holds a single assumption.",
    }],
  ]),
  relationships: [
    {
      type: "analogy",
      targetId: "logic-justification-logic",
      description: "Justification logic writes proofs as explicit terms t:A inside formulas; the quantum lambda calculus also pairs each deduction with a term through Curry-Howard, but over a non-distributive logic where only one assumption is available in the premise of abstraction.",
    },
    {
      type: "cross-reference",
      targetId: "logic-many-valued-logic",
      description: "Many-valued logic departs from classical logic by enlarging the set of truth values while its connectives typically stay lattice meet and join; quantum logic keeps meet and join and gives up the distributive law instead.",
    },
    {
      type: "dependency",
      targetId: "logic-weak-normalization-of-proofs",
      description: "Normalization removes detours, in which an introduction is at once followed by the matching elimination; under Curry-Howard such detours correspond to reducible subterms, and the paper proves its typed lambda calculus for quantum logic strongly normalizing.",
    },
    {
      type: "dependency",
      targetId: "log-formal-proof-systems",
      description: "Formal proof systems derive conclusions from premises by explicit inference rules; the natural deduction system for quantum logic is one such system, and the paper proves it sound and complete with respect to orthomodular lattices.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
