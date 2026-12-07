/**
 * Type Theory Internal Language try-session (December-2026 arXiv).
 *
 * @module departments/logic/try-sessions/type-theory-internal-language
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const typeTheoryInternalLanguageSession: TrySessionDefinition = {
  id: "logic-type-theory-internal-language-first-steps",
  title: "Type Theory as the Internal Language of Categories",
  description:
    "Interpret typed terms as maps between finite sets, see dependent types as maps into a context, count identifications in a univalent universe, and meet a topos whose internal logic is not classical.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Work in the category of finite sets. Let A = {0,1}, B = {x,y,z} and C = {p,q}. Count the maps from A x B to C, then the maps from A to C^B, the set of all maps from B to C.",
      expectedOutcome:
        "A x B has 6 elements, so there are 2^6 = 64 maps from A x B to C. C^B has 2^3 = 8 elements, so there are 8^2 = 64 maps from A to C^B. The counts agree because currying is a bijection, which is what makes finite sets cartesian closed and a model of the simply typed lambda calculus.",
      hint: "The number of maps from a set of size m to a set of size n is n^m.",
      conceptsExplored: ["logic-type-theory-internal-language"],
    },
    {
      instruction:
        "Read terms in context as morphisms. The term x + 1 in context x : N is the map f(n) = n + 1, and the term 2 * y in context y : N is the map g(n) = 2n. Substitute 2 * y for x in x + 1, then evaluate the result at y = 3 and compare it with f(g(3)).",
      expectedOutcome:
        "Substitution gives 2 * y + 1, which is 7 at y = 3, and f(g(3)) = f(6) = 7. Substituting a term into another is the same as composing the morphisms they denote.",
      hint: "Under the internal-language reading, every syntactic operation must match a categorical one; substitution matches composition.",
      conceptsExplored: ["logic-type-theory-internal-language","log-formal-proof-systems"],
    },
    {
      instruction:
        "A dependent type over a context G = {1,2,3} is a family B(n) = {0, ..., n-1}. Count the dependent pairs (the total space) and the dependent functions, which pick one element of B(n) for each n. Then restrict the family along the inclusion of {2,3} into G and count its total space.",
      expectedOutcome:
        "There are 1 + 2 + 3 = 6 dependent pairs and 1 x 2 x 3 = 6 dependent functions. Restricted to {2,3} the total space has 2 + 3 = 5 elements. The family is a single map from the 6-element total space onto G, and restricting it is pulling that map back, as in a locally cartesian closed category.",
      hint: "Dependent sums add the fibre sizes and dependent products multiply them.",
      conceptsExplored: ["logic-type-theory-internal-language"],
    },
    {
      instruction:
        "Univalence says that for types A and B in a universe U, identifications of A with B in U correspond to equivalences between A and B. Count the equivalences from a 2-element type to itself, and from a 3-element type to itself.",
      expectedOutcome:
        "A 2-element type has 2 self-equivalences, the identity and the swap, so a univalent universe holds 2 distinct identifications of that type with itself. A 3-element type has 3! = 6. Extensional type theory would allow at most one identification between any two elements, so univalence is what lets identity carry structure.",
      hint: "A self-equivalence of a finite set is a permutation.",
      conceptsExplored: ["logic-type-theory-internal-language"],
    },
    {
      instruction:
        "The internal logic of a topos need not be classical. For sheaves on the Sierpinski space, with points {0,1} and open sets the empty set, {1} and {0,1}, the truth values are the three open sets, and the negation of an open set U is the largest open set disjoint from U. Compute m or not m for m = {1}.",
      expectedOutcome:
        "The largest open set disjoint from {1} is the empty set, so not m is empty and m or not m = {1}, which is not the top value {0,1}. Excluded middle fails internally, so only arguments valid in intuitionistic logic transfer to every topos.",
      hint: "{0} is not open in the Sierpinski space, so it cannot serve as the negation.",
      conceptsExplored: ["logic-type-theory-internal-language","logic-godel-modal-embedding-intuitionistic-logic"],
    },
    {
      instruction:
        "Connect to the paper (arXiv 2612.00624, 2026). Using its abstract, state how it defines an elementary ∞-topos and what equivalence it proves.",
      expectedOutcome:
        "An elementary ∞-topos is a finitely complete, locally cartesian closed ∞-category in which every morphism belongs to a pullback-stable class S_p that is classified by a univalent morphism p, contains the identity of the terminal object and the relative diagonal of p, and is closed under composition and dependent products. Context localization induces an equivalence between the ∞-category of elementary ∞-toposes and the ∞-category of models of homotopy type theory with enough univalent universes, and it extends to models with a specified universe.",
      hint: "Steps 3 and 4 supply the ingredients: locally cartesian closed structure for dependent types, and univalent classifiers for universes.",
      conceptsExplored: ["logic-type-theory-internal-language"],
    },
  ],
};
