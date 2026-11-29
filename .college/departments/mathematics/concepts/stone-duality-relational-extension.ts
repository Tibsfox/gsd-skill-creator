/**
 * Stone Duality Relational Extension -- mathematics concept (October-2026 arXiv, Algebra wing).
 *
 * Source: arXiv:2610.07695 (2026).
 *
 * @module departments/mathematics/concepts/stone-duality-relational-extension
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 66 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const stoneDualityRelationalExtension: RosettaConcept = {
  id: "math-stone-duality-relational-extension",
  name: "Stone Duality Relational Extension",
  domain: 'mathematics',
  description:
    "Stone duality is a dual equivalence between Boolean algebras and Stone spaces, the compact Hausdorff spaces with a basis of clopen sets: a space is sent to its algebra of clopen sets, an algebra to its space of ultrafilters, and continuous maps correspond to homomorphisms in the opposite direction. Priestley duality does the same for bounded distributive lattices and Priestley spaces, Stone spaces carrying a compatible order. Both are zero-dimensional: a connected space such as the unit interval has too few clopen sets to be recovered this way. The construction of (arXiv 2610.07695, 2026) builds continuous dualities from zero-dimensional ones in three steps: extend a duality from functional to relational morphisms, split idempotents, restrict to maps. On the space side, quotienting by a preorder turns zero-dimensional spaces into continuous ones, and distributive lattices with a proximity relation are their algebraic duals; the cases worked are Stone to compact Hausdorff spaces and Priestley to compact ordered Hausdorff spaces, organised by double categories. Distinct from the coherent functor concept, which presents one additive functor between abelian categories; this concept is a dual correspondence between spaces and lattices with a recipe for lifting it.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python a finite Stone space is a frozenset of points and its dual Boolean algebra is the family of all subsets, built with itertools.combinations. A function f stored as a dict gives the homomorphism sending B to {x for x in X if f[x] in B}; a relation stored as a set of pairs gives the same formula with any(), keeping unions but not intersections. A script counts 9 homomorphisms and 64 union-preserving maps for |X| = 2, |Y| = 3.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ encodes a subset of an n-point space as the bits of an unsigned integer, so union, intersection and complement are |, & and ~, and a relation is a std::vector of std::uint32_t row masks. Composing two relations is a double loop of mask tests, and checking that R composed with R equals R enumerates the idempotent relations; the program prints how many of them are reflexive, which are exactly the preorders.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp a relation is a list of pairs and composition is a short function over two such lists, so idempotence is a set comparison of (compose r r) with r. Subsets are lists or bit-vectors with union and intersection built in. Because functions are data, the dual of a map is (lambda (b) (preimage f b)), and a generic (dualize morphism) dispatches on whether its argument is a function or a relation.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "mathematics-coherent-functor",
      description: "A coherent functor is one additive functor between abelian categories given by a presentation; Stone duality is a contravariant equivalence between categories of spaces and of lattices, here extended to relational morphisms and lifted to continuous spaces.",
    },
    {
      type: "cross-reference",
      targetId: "math-functorial-dynamics-semantics",
      description: "Functorial dynamics semantics uses categorical composition to unify open dynamical systems; here double categories, holding functional and relational morphisms in one structure, play the organising role for dualities between spaces and lattices.",
    },
    {
      type: "analogy",
      targetId: "math-dual-space-interpolation",
      description: "Dual-space interpolation treats point evaluations as functionals on a function space; Stone duality likewise recovers the points of a space as ultrafilters, the two-valued homomorphisms on its algebra of clopen sets.",
    },
    {
      type: "cross-reference",
      targetId: "log-propositional-logic",
      description: "Formulas of propositional logic modulo provable equivalence form a Boolean algebra, and Stone duality turns that algebra into a space whose points are the truth assignments, so the duality links syntax to semantics.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
