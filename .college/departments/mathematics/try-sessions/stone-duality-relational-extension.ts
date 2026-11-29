/**
 * Stone Duality Relational Extension try-session (October-2026 arXiv).
 *
 * @module departments/mathematics/try-sessions/stone-duality-relational-extension
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const stoneDualityRelationalExtensionSession: TrySessionDefinition = {
  id: "math-stone-duality-relational-extension-first-steps",
  title: "Stone Duality by Hand: From Functions to Relations to Quotients",
  description:
    "Count the morphisms on both sides of finite Stone duality, extend from functions to relations, find the idempotent relations, and see why a quotient of the Cantor space needs a proximity relation on the algebra side.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Let X = {a, b, c} with the discrete topology, a finite Stone space. List its clopen sets and identify the atoms of the resulting Boolean algebra. An ultrafilter here is the family of all subsets containing one fixed point; how many are there?",
      expectedOutcome:
        "Every subset is clopen, so the algebra is the power set, with 2^3 = 8 elements and 3 atoms {a}, {b}, {c}. There are 3 ultrafilters, one for each point, so the space is recovered from the algebra as its set of ultrafilters. A finite Boolean algebra with n atoms has 2^n elements.",
      hint: "On a finite set every ultrafilter is principal: it consists of the sets that contain one chosen point.",
      conceptsExplored: ["math-stone-duality-relational-extension"],
    },
    {
      instruction:
        "Let X = {1, 2} and Y = {a, b, c}. Count the functions f from X to Y. Each gives a preimage map from subsets of Y to subsets of X. Check that preimage preserves union, intersection and complement (the or, and, not of propositional logic), and count the Boolean homomorphisms from the power set of Y to the power set of X.",
      expectedOutcome:
        "There are 3^2 = 9 functions. Preimage preserves all the Boolean operations, so each f gives a homomorphism in the opposite direction. A homomorphism is fixed by sending the three atoms {a}, {b}, {c} to disjoint subsets of X whose union is X, that is by assigning each of the 2 points of X to one atom, so there are 3^2 = 9 homomorphisms. Functions and homomorphisms correspond one to one, with the direction reversed.",
      hint: "The images of {a}, {b}, {c} must partition X, with empty blocks allowed.",
      conceptsExplored: ["math-stone-duality-relational-extension","log-propositional-logic"],
    },
    {
      instruction:
        "Now allow relations R between X and Y, meaning any set of pairs (x, y). Count them. Send a subset B of Y to the set of x related to at least one element of B. Which operations does this map preserve? Test R = {(1, a), (1, b)} on B = {a} and C = {b}. Then count the maps between the two power sets that preserve unions and the empty set.",
      expectedOutcome:
        "There are 2^6 = 64 relations. The induced map preserves unions and the empty set but not intersections: for R = {(1, a), (1, b)} both {a} and {b} go to {1}, while their intersection, the empty set, goes to the empty set and not to {1}; also Y goes to {1} and not to X. A union-preserving map is fixed by the images of the 3 atoms, each of which may be any of the 4 subsets of X, so there are 4^3 = 64 of them. Relations correspond to union-preserving maps, and the 9 functions sit inside as the relations that are total and single-valued.",
      hint: "A map that preserves unions is determined by its values on singletons.",
      conceptsExplored: ["math-stone-duality-relational-extension"],
    },
    {
      instruction:
        "Compose relations on the two-point set {a, b}: (x, z) is in the composite of R and S when some y has (x, y) in R and (y, z) in S. A relation E is idempotent when E composed with E equals E. Of the 16 relations on {a, b}, how many are idempotent, and how many of those are preorders (reflexive and transitive)? Why is every preorder idempotent?",
      expectedOutcome:
        "11 of the 16 relations are idempotent and 4 of those are preorders: equality, a below b, b below a, and the relation that relates everything. A preorder is idempotent because transitivity puts E composed with E inside E and reflexivity puts E inside E composed with E. The other 7 idempotents are not reflexive.",
      hint: "Write each relation as a 2 by 2 matrix of 0s and 1s and square it, using OR in place of plus and AND in place of times.",
      conceptsExplored: ["math-stone-duality-relational-extension"],
    },
    {
      instruction:
        "Take the Cantor space of infinite binary sequences and the map sending x_1 x_2 x_3 ... to the real number given by the sum of x_i / 2^i. Compute the images of 0111... and 1000.... How many clopen cylinder sets, fixing the first n digits, does the Cantor space have? How many clopen subsets does the interval [0, 1] have?",
      expectedOutcome:
        "Both sequences map to 1/2, so the map glues sequences together: [0, 1] is the quotient of a zero-dimensional space by an equivalence relation, which is a symmetric preorder. The Cantor space has 2^n clopen cylinders fixing the first n digits, so its clopen algebra is infinite and separates points. The interval is connected, so it has only 2 clopen subsets, the empty set and itself; that two-element algebra is dual to a one-point space. Clopen sets alone cannot dualise a continuous space.",
      hint: "1/4 + 1/8 + 1/16 + ... = 1/2.",
      conceptsExplored: ["math-stone-duality-relational-extension"],
    },
    {
      instruction:
        "On the open subsets of [0, 1] say U is well inside V when the closure of U is contained in V. Decide: is (0.2, 0.4) well inside (0.1, 0.5)? Well inside (0.2, 0.5)? Well inside itself? Find an open W with (0.2, 0.4) well inside W and W well inside (0.1, 0.5). In a Stone space, is a clopen set well inside itself?",
      expectedOutcome:
        "Yes, no, no: the closure [0.2, 0.4] lies in (0.1, 0.5), but it contains 0.2, which belongs neither to (0.2, 0.5) nor to (0.2, 0.4). W = (0.15, 0.45) interpolates. The relation is transitive and interpolative, which makes it idempotent under composition, yet it is not reflexive. A clopen set equals its closure, so it is always well inside itself: on the clopen sets of a Stone space the relation collapses to inclusion. A proximity relation of this kind is the extra structure a lattice needs when its space is continuous.",
      hint: "Idempotent here means: U is related to V exactly when some W has U related to W and W related to V.",
      conceptsExplored: ["math-stone-duality-relational-extension"],
    },
    {
      instruction:
        "Line your steps up with the three-step construction of arXiv 2610.07695: extend a duality from functional to relational morphisms, split idempotents, restrict to maps. Which step of this session illustrates each move, and what do the two sides look like in the cases the paper works out?",
      expectedOutcome:
        "Step 3 is the extension: 9 functions and homomorphisms grow to 64 relations and union-preserving maps. Steps 4 to 6 supply idempotents to split: the abstract names a preorder on the space side and a proximity relation on the lattice side, and steps 4 and 6 checked that relations of these two kinds are idempotent. Restricting to maps picks out the functional morphisms again, as the 9 inside the 64. In the paper, quotienting by a preorder turns zero-dimensional spaces into continuous ones and distributive lattices with a proximity relation are their algebraic duals; it focusses on the move from Stone spaces to compact Hausdorff spaces and from Priestley spaces to compact ordered Hausdorff spaces, with double categories organising functional and relational morphisms in the same structure.",
      hint: "Splitting an idempotent e means writing e as s after r, where r after s is the identity on a new object; the new object behaves as the image of e.",
      conceptsExplored: ["math-stone-duality-relational-extension"],
    },
  ],
};
