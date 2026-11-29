/**
 * Compactness Theorem Ultraproducts try-session (October-2026 arXiv).
 *
 * @module departments/logic/try-sessions/compactness-theorem-ultraproducts
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const compactnessTheoremUltraproductsSession: TrySessionDefinition = {
  id: "logic-compactness-theorem-ultraproducts-first-steps",
  title: "Compactness: Finite Pieces, Ultraproducts and Łoś's Theorem",
  description:
    "A guided pass through the compactness theorem: satisfy finite pieces of an infinite theory, meet the nonstandard element compactness promises, build it as an ultraproduct with Łoś's theorem, and read how the cited paper carries the proof to enriched logic.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Work in the natural numbers with a new constant symbol c, and let T be the infinite set of sentences c > 0, c > 1, c > 2, and so on. Take the finite subset {c > 3, c > 7, c > 12} and find the smallest natural number that c can name to make all three true. Then say how to satisfy an arbitrary finite subset of T, and whether any natural number satisfies all of T.",
      expectedOutcome:
        "The smallest value is 13, since c must exceed 12. A finite subset of T has a largest bound m, and interpreting c as m + 1 makes every sentence in it true, so every finite subset of T has a model in the natural numbers. No natural number k satisfies all of T, because T contains the sentence c > k.",
      hint: "A finite set of bounds has a maximum; the infinite set does not.",
      conceptsExplored: ["logic-compactness-theorem-ultraproducts","log-predicate-logic"],
    },
    {
      instruction:
        "Let T+ be T together with every first-order sentence that is true in the natural numbers. Check that each finite subset of T+ has a model, apply the compactness theorem, and describe the element named by c in the model you obtain.",
      expectedOutcome:
        "A finite subset of T+ contains finitely many sentences c > n and some true sentences of arithmetic; the natural numbers with c read as a large enough number satisfy it, as in step 1. By compactness T+ has a model. That model satisfies every first-order sentence true in the natural numbers, yet its element c is greater than 0, 1, 2 and every other standard number, so it is a nonstandard model of arithmetic.",
      hint: "Compactness gives no description of the model; it only says that one exists. Steps 3 to 5 build one.",
      conceptsExplored: ["logic-compactness-theorem-ultraproducts","logic-nonstandard-models-hoare-logic","log-predicate-logic"],
    },
    {
      instruction:
        "An ultrafilter on a set I is a family U of subsets of I that is closed under supersets and under intersection of two members, and that contains exactly one of X and its complement for every subset X. List all ultrafilters on I = {1, 2, 3}.",
      expectedOutcome:
        "There are exactly 3, one for each element k: U_k is the family of the 4 subsets that contain k, out of the 8 subsets of I. For example U_1 = {{1}, {1,2}, {1,3}, {1,2,3}}. No other family works. Two different singletons cannot both be in U, because their intersection is empty and the empty set is excluded (its complement I is in U). If none of {1}, {2}, {3} were in U, their complements {2,3}, {1,3}, {1,2} would be, and intersecting them would again give the empty set. Ultrafilters of this form are called principal.",
      hint: "The empty set cannot be in U: I is in U by superset closure, and only one of the two may be. Then ask which singleton is in U.",
      conceptsExplored: ["logic-compactness-theorem-ultraproducts"],
    },
    {
      instruction:
        "Form the ultraproduct of three copies of the two-element set {0, 1} over the principal ultrafilter U_2 of step 3: two sequences (x1, x2, x3) and (y1, y2, y3) are identified when the set of positions where they agree belongs to U_2. Count the sequences and the classes.",
      expectedOutcome:
        "There are 8 sequences. The agreement set belongs to U_2 exactly when it contains 2, that is when x2 = y2, so the sequences fall into 2 classes of 4, one for each value of the second coordinate. The ultraproduct is a copy of the second factor. A principal ultrafilter therefore builds nothing new, and since every ultrafilter on a finite set is principal, the construction needs an infinite index set and a nonprincipal ultrafilter, one that contains no finite set and so contains every set with finite complement.",
      hint: "Membership in U_k only looks at position k.",
      conceptsExplored: ["logic-compactness-theorem-ultraproducts"],
    },
    {
      instruction:
        "Let U be a nonprincipal ultrafilter on the index set {0, 1, 2, ...} and take the ultraproduct of copies of the natural numbers with their order. Łoś's theorem says a first-order statement about sequences holds in the ultraproduct exactly when the set of indices where it holds coordinatewise belongs to U. Let c be the sequence (0, 1, 2, 3, ...) and let 5* be the constant sequence (5, 5, 5, ...). Compute the set of indices i where c_i > 5 and decide whether c > 5* holds in the ultraproduct. Then replace 5 by any n.",
      expectedOutcome:
        "The indices with c_i > 5 are 6, 7, 8, ..., a set whose complement {0, 1, 2, 3, 4, 5} has 6 elements. It has finite complement, so it belongs to U and c > 5* holds in the ultraproduct. For any n the set is {n+1, n+2, ...} with a complement of n + 1 elements, so the class of c lies above every constant sequence: it is the nonstandard element that compactness promised in step 2, now produced by a construction.",
      hint: "c_i is just i, so the question is which indices exceed n.",
      conceptsExplored: ["logic-compactness-theorem-ultraproducts","logic-nonstandard-models-hoare-logic"],
    },
    {
      instruction:
        "Now the general proof. Given a set T of sentences whose finite subsets all have models, use the finite subsets of T as the index set and pick a model M_s of each finite subset s. For a sentence φ in T let A_φ be the set of indices s that contain φ. Name an index that lies in A_φ1, A_φ2 and A_φ3 at once, and explain how Łoś's theorem finishes the proof once an ultrafilter U contains every A_φ.",
      expectedOutcome:
        "The finite subset {φ1, φ2, φ3} contains all three sentences, so it lies in all three sets; the same works for any finite number of sentences, which is what allows the sets A_φ to be extended to an ultrafilter U. If s contains φ then M_s satisfies φ, so the set of indices where φ holds includes A_φ and belongs to U. By Łoś's theorem the ultraproduct satisfies φ, for every φ in T, so it is a model of all of T.",
      hint: "A family of sets extends to an ultrafilter when every finite intersection of its members is non-empty.",
      conceptsExplored: ["logic-compactness-theorem-ultraproducts","log-predicate-logic"],
    },
    {
      instruction:
        "Read the statement of the cited paper (arXiv 2610.23278): a set of V-enriched sequents has a model (internal to V) if every finite subset has a model. Match its ingredients to steps 3 to 6, say what plays the role of sets, and name what the paper builds on top of compactness.",
      expectedOutcome:
        "The paper works in enriched logic, which extends positive (coherent) logic from sets to structures internal to a symmetric monoidal closed category V, with arities of function and relation symbols that are objects in V. It defines ultraproducts of enriched structures and proves enriched versions of Łoś's theorem, the tools of steps 4 to 6, and obtains compactness from them; taking V = Set recovers the classical case. It then gives an enriched version of the method of diagrams and combines it with compactness to prove amalgamation results. Its examples of V include the categories of posets and pseudometric spaces and the category of abelian groups.",
      hint: "Look for three terms from this session in the abstract: ultraproducts, Łoś, finite subset.",
      conceptsExplored: ["logic-compactness-theorem-ultraproducts"],
    },
  ],
};
