/**
 * Type Theory Internal Language -- logic concept (December-2026 arXiv, Formal Logic wing).
 *
 * Source: arXiv:2612.00624 (2026).
 *
 * @module departments/logic/concepts/type-theory-internal-language
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 60 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const typeTheoryInternalLanguage: RosettaConcept = {
  id: "logic-type-theory-internal-language",
  name: "Type Theory Internal Language",
  domain: 'logic',
  description:
    "A type theory is the internal language of a class of categories when its models and those categories correspond exactly: types become objects, a term of type B in a context of type A becomes a morphism from A to B, substitution becomes composition, and provable equality of terms becomes equality of morphisms. In the model case the simply typed lambda calculus with products is the internal language of cartesian closed categories, and extensional dependent type theory plays the same role for locally cartesian closed categories, where a dependent type is a map into its context. So an argument made inside the type theory is a theorem in every category of the class. The paper (arXiv 2612.00624, 2026) proves an exact correspondence of this kind: context localization induces an equivalence between the ∞-category of elementary ∞-toposes and the ∞-category of models of homotopy type theory with enough univalent universes. Distinct from semantical embedding, which writes an object logic's semantics as definitions inside higher-order logic, this concept is an exact equivalence between a type theory's models and a class of categories.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python makes the simply typed case concrete in the category of finite sets: a type is a frozenset, a function type B to C is the list of all dicts from B to C built with itertools.product, and a short program checks that curry and uncurry are inverse bijections between maps A x B to C and maps A to C^B, counting |C|^(|A||B|) on both sides. A tiny evaluator sends each lambda term to the function it denotes.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ shows the cartesian closed structure of its own types: std::pair gives products, std::function<C(B)> gives exponentials, and two templates curry and uncurry realise the bijection between maps from A x B to C and maps from A to C^B. An interpreter compiles a typed lambda term by structural recursion into composed lambdas, so beta-equal terms give functions that agree on every sampled input.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison is a typed functional language, so the correspondence is visible directly: tuples are products, functions A -> B are exponentials, and curry and uncurry definitions witness the bijection between maps out of a product and maps into a function type. A test> watch checks that uncurry (curry f) agrees with f on sample pairs, and since hashes ignore bound variable names, alpha-equivalent terms share one hash.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "logic-semantical-embedding-universal-metalogic",
      description: "Semantical embedding represents an object logic by defining its semantics inside higher-order logic, whereas an internal language is an exact equivalence between a type theory and a whole class of categories.",
    },
    {
      type: "cross-reference",
      targetId: "logic-quantum-logic-lambda-calculus",
      description: "The quantum lambda calculus reads proofs as typed terms in the Curry-Howard style; an internal language adds the third, categorical side, sending those terms to morphisms of a structured category.",
    },
    {
      type: "cross-reference",
      targetId: "logic-godel-modal-embedding-intuitionistic-logic",
      description: "The internal logic of an elementary topos is intuitionistic, so excluded middle can fail internally, which links it to the intuitionistic logic that the Gödel embedding translates into S4.",
    },
    {
      type: "analogy",
      targetId: "math-stone-duality-relational-extension",
      description: "Stone duality matches Boolean algebras exactly with Stone spaces; an internal-language theorem matches type theories with classes of categories in the same exact way, letting syntax and structure be exchanged freely.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
