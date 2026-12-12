/**
 * Linear Regime Intensional Semantics try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/logic/try-sessions/linear-regime-intensional-semantics
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const linearRegimeIntensionalSemanticsSession: TrySessionDefinition = {
  id: "logic-linear-regime-intensional-semantics-first-steps",
  title: "Where Vector Semantics Stops Being Linear",
  description:
    "Encode a tiny model as vectors and matrices, test which functionals respect linearity, and rewrite quantifiers and modal necessity as a linear count followed by a threshold decision.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take the domain D = {a, b, c} with basis vectors e_a = (1,0,0), e_b = (0,1,0) and e_c = (0,0,1). Encode f: a->b, b->b, c->a and g: a->c, b->a, c->c as 3x3 0/1 matrices whose column for d is the basis vector of the image of d. Multiply M_g M_f and compare it with the matrix of g after f.",
      expectedOutcome:
        "M_f has columns e_b, e_b, e_a and M_g has columns e_c, e_a, e_c. The product M_g M_f has columns M_g e_b = e_a, M_g e_b = e_a and M_g e_a = e_c, which is the matrix of g after f: a->a, b->a, c->c. Composition of functions is preserved as matrix multiplication.",
      hint: "Multiplying a matrix by a basis vector picks out one column, so M_g M_f e_d = M_g e_f(d) = e_g(f(d)).",
      conceptsExplored: ["logic-linear-regime-intensional-semantics"],
    },
    {
      instruction:
        "Encode a subset S of D = {a, b, c} by the 2x3 matrix M_S of its characteristic function, with rows true and false: column d is (1,0) when d is in S and (0,1) when it is not. Write M_{a}, M_{b}, M_{a,b} and M_(empty) and check that M_{a} + M_{b} = M_{a,b} + M_(empty). Then test I_a (1 when a is in S) and its negation N_a (1 when a is not in S) against F({a}) + F({b}) = F({a,b}) + F(empty).",
      expectedOutcome:
        "M_{a} = [[1,0,0],[0,1,1]] and M_{b} = [[0,1,0],[1,0,1]] sum to [[1,1,0],[1,1,2]], and so do M_{a,b} = [[1,1,0],[0,0,1]] and M_(empty) = [[0,0,0],[1,1,1]], so any linear functional F must satisfy F(S) + F(T) = F(S union T) + F(S intersect T). I_a gives 1 + 0 = 1 + 0 and N_a gives 0 + 1 = 0 + 1, so both pass; I_a reads the true-row entry of column a and N_a the false-row entry, both linear. In Montague's terms I_a is the individual a seen as the set of properties a has.",
      hint: "Column by column, the number of 1s in the true row counts how many of S and T contain d, and that count is the same for S union T and S intersect T. A constant functional also passes, since every column of M_S sums to 1.",
      conceptsExplored: ["logic-linear-regime-intensional-semantics"],
    },
    {
      instruction:
        "Fix the restrictor A = {a, b}. Evaluate EVERY_A(S), which is 1 when A is a subset of S, and SOME_A(S), which is 1 when A and S share an element, on {a}, {b}, {a,b} and the empty set, and test F({a}) + F({b}) = F({a,b}) + F(empty). Then shrink the restrictor to A = {a} and repeat.",
      expectedOutcome:
        "EVERY_A gives 0, 0, 1 and 0, so 0 + 0 on the left against 1 + 0 on the right; SOME_A gives 1, 1, 1 and 0, so 1 + 1 against 1 + 0. Both fail the identity, so neither is linear. With A = {a}, both EVERY_A and SOME_A equal I_a, which passes: the break comes exactly when the restrictor has two or more elements.",
      hint: "One failed identity is enough to rule out linearity, because a linear map must respect the matrix equation M_{a} + M_{b} = M_{a,b} + M_(empty).",
      conceptsExplored: ["logic-linear-regime-intensional-semantics"],
    },
    {
      instruction:
        "For A = {a, b}, rewrite EVERY_A and SOME_A as a linear accumulation followed by a decision: first compute the count c(S) of elements of A in S, the sum of the true-row entries of M_S in columns a and b, then compare it with a threshold. Evaluate on S = {a}, {a,b} and {b,c}.",
      expectedOutcome:
        "c({a}) = 1, c({a,b}) = 2 and c({b,c}) = 1. EVERY_A is the decision c = 2, giving 0, 1 and 0; SOME_A is the decision c >= 1, giving 1, 1 and 1. The count is linear in M_S, and all the nonlinearity sits in the final threshold.",
      hint: "Write the threshold as a step function applied to the count; the step function is the decision.",
      conceptsExplored: ["logic-linear-regime-intensional-semantics"],
    },
    {
      instruction:
        "Take worlds w1, w2, w3, where w1 accesses w2 and w3 (accessibility row (0,1,1)) and p is true only at w2 (p = (0,1,0)). Compute necessarily-p and possibly-p at w1 as a count followed by a decision. Then change p to (0,1,1), and finally let w1 access only w2.",
      expectedOutcome:
        "The count is (0,1,1) . (0,1,0) = 1 out of 2 accessible worlds, so necessarily-p is false (1 is not 2) and possibly-p is true (1 >= 1). With p = (0,1,1) the count is 2, so necessarily-p becomes true. With w2 as the only accessible world, necessarily-p is just the value of p at w2, a linear coordinate read-off, matching the two-or-more boundary.",
      hint: "The paper defines modality over measure frames, where continuous measures make necessity truth almost everywhere; under counting measure only the empty set has measure zero, and counting measure recovers Kripke semantics.",
      conceptsExplored: ["logic-linear-regime-intensional-semantics","logic-dynamic-epistemic-logic"],
    },
    {
      instruction:
        "On a finite set every ultrafilter of the power set is principal: the family of all subsets that contain one fixed element. List the ultrafilters on the power set of {a, b}, compare their indicators with I_a from step 2, and then read the characterization in Quigley (arXiv 2602.02940).",
      expectedOutcome:
        "There are two, U_a = {{a}, {a,b}} and U_b = {{b}, {a,b}}, with indicators I_a and I_b. The paper shows that a Boolean-valued functional of a power set acts linearly on operator encodings exactly when it is constant, an ultrafilter indicator, or the complement of one, so on finite domains the nonconstant ones are Montague's individuals and their negations, while determiners over a restrictor of two or more elements, modal operators over two or more accessible indices and attitude operators over two or more alternatives take the form of a linear accumulation followed by a decision, as in steps 3 to 5.",
      hint: "Steps 2 and 3 used a necessary condition in an encoding chosen for this session; the paper's characterization concerns its operator encodings, and constants, ultrafilter indicators and their complements all pass the step-2 identity.",
      conceptsExplored: ["logic-linear-regime-intensional-semantics","math-stone-duality-relational-extension"],
    },
  ],
};
