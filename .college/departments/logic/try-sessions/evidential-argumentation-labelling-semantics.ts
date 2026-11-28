/**
 * Evidential Argumentation Labelling Semantics try-session (August-2026 arXiv scan).
 *
 * @module departments/logic/try-sessions/evidential-argumentation-labelling-semantics
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const evidentialArgumentationLabellingSemanticsSession: TrySessionDefinition = {
  id: "logic-evidential-argumentation-labelling-semantics-first-steps",
  title: "Labelling Arguments: Attacks, Evidence and Support Cycles",
  description:
    "Label small attack graphs by hand, turn the labelling rule into three-valued equations, then add evidence-rooted support and watch a local reading and a well-founded reading split on a support cycle.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Draw two arguments with a attacking b. Apply the complete-labelling rule: an argument is in when all of its attackers are out, out when at least one attacker is in, and undecided otherwise. Then add a third argument c that b attacks, and label again.",
      expectedOutcome:
        "For the single attack from a to b there is exactly 1 complete labelling: a is in, since it has no attackers and so all of them are out vacuously, and b is out. With c added there is again exactly 1: a in, b out, c in. The argument c is reinstated, because its only attacker b is defeated by a.",
      hint: "Start from the unattacked arguments and propagate along the arrows.",
      conceptsExplored: ["logic-evidential-argumentation-labelling-semantics","log-argument-structure"],
    },
    {
      instruction:
        "Label the mutual attack, where a attacks b and b attacks a, by testing all 9 candidate labellings. Then do the same for the three-cycle in which a attacks b, b attacks c and c attacks a, which has 27 candidates.",
      expectedOutcome:
        "The mutual attack has 3 complete labellings: a in with b out, a out with b in, and both undecided, so the complete extensions are {a}, {b} and the empty set. The three-cycle has exactly 1 complete labelling, all three undecided, because assuming any argument in or out forces a contradiction once you follow the cycle round.",
      hint: "In the three-cycle, suppose a is in: then b is out, so c is in, so a must be out. Supposing a is out fails the same way.",
      conceptsExplored: ["logic-evidential-argumentation-labelling-semantics"],
    },
    {
      instruction:
        "Recode the labels as numbers: in = 1, undecided = 1/2, out = 0. Use negation 1 - x, conjunction as minimum (the empty conjunction is 1) and the Lukasiewicz biconditional 1 - |x - y|. Encode each argument x by the formula 'x if and only if the conjunction of the negations of its attackers', and find the assignments over {0, 1/2, 1} that give every formula the value 1, for the mutual attack and for the three-cycle.",
      expectedOutcome:
        "The biconditional equals 1 only when its two sides are equal, so the formulas become the equations a = 1 - b and b = 1 - a. Over {0, 1/2, 1} they have 3 solutions: (1, 0), (0, 1) and (1/2, 1/2), which are the 3 complete labellings found before. For the three-cycle the equations a = 1 - c, b = 1 - a and c = 1 - b reduce to a = 1 - a, so the only solution is a = b = c = 1/2. On these graphs the models of the encoding and the complete labellings coincide.",
      hint: "With two or more attackers the choice of conjunction matters: minimum keeps an argument undecided when all of its attackers are undecided, which is what the labelling rule asks for.",
      conceptsExplored: ["logic-evidential-argumentation-labelling-semantics","logic-many-valued-logic"],
    },
    {
      instruction:
        "Add evidence. Mark one element e as prima facie, draw support edges from e to a and from a to b, and add an argument u that nothing supports and nothing attacks. Under the evidential requirement that an accepted argument needs a chain of support rooted in prima-facie evidence, which of a, b and u are accepted? Compare with what the attack-only rule says about u.",
      expectedOutcome:
        "a is accepted through the chain from e to a, and b through the chain from e to a to b. u has no chain back to evidence, so it is not accepted, even though the attack-only rule would label it in for having no attackers. So 2 of the 3 arguments pass: evidential acceptance adds a positive requirement, and being unattacked is no longer enough.",
      hint: "Trace each argument backwards along support edges and ask whether you ever arrive at e.",
      conceptsExplored: ["logic-evidential-argumentation-labelling-semantics","log-argument-structure"],
    },
    {
      instruction:
        "Draw a support cycle: c supports d and d supports c, with no evidence and no attacks. Read it two ways. Local reading (a simplification made for this exercise): a prima-facie element is in, and an argument that is not prima facie is in when some supporter is in, out when all its supporters are out, and undecided otherwise. Well-founded reading: accept only arguments reachable from prima-facie evidence along support edges. Count the outcomes under each reading.",
      expectedOutcome:
        "The local reading only compares neighbours, so 3 of the 9 candidate labellings satisfy it: both in, both out, both undecided. The well-founded reading gives 1 outcome: neither c nor d is accepted, because no chain reaches evidence. The readings disagree on a support cycle. This toy split has the shape the abstract of arXiv 2608.27824 reports: its labelling semantics admits true, false and undecided for arguments in support cycles, while its extension-based semantics accepts only arguments with well-founded support chains.",
      hint: "In the cycle each argument's label is justified only by the other's, so any label the two share is locally consistent.",
      conceptsExplored: ["logic-evidential-argumentation-labelling-semantics","logic-many-valued-logic"],
    },
    {
      instruction:
        "Break the cycle: delete the support from d to c and add a support from a prima-facie element e to c, leaving the chain from e to c to d. Apply both readings from the previous step again.",
      expectedOutcome:
        "Locally, c is in because its supporter e is in, and then d is in because c is in: exactly 1 labelling. The well-founded reading accepts c and d through the chains from e. With the cycle gone the two readings agree. The paper proves a statement of this shape for its own framework: its two complete semantics are equivalent under support-acyclicity and diverge in the presence of support cycles.",
      hint: "Without a cycle every label is forced from the evidence outward, which leaves no room for a free choice.",
      conceptsExplored: ["logic-evidential-argumentation-labelling-semantics"],
    },
    {
      instruction:
        "Go continuous. Solve the mutual-attack equations a = 1 - b and b = 1 - a over the whole interval from 0 to 1, keeping the Lukasiewicz negation 1 - x. Then ternarise each solution, for this exercise, by sending 1 to true, 0 to false and every value strictly between to undecided.",
      expectedOutcome:
        "Every pair (t, 1 - t) with t between 0 and 1 is a solution, for example (0.3, 0.7), so there are infinitely many. Ternarising gives (true, false) for t = 1, (false, true) for t = 0 and (undecided, undecided) for every t strictly between: the same 3 labellings as in the three-valued case. The abstract reports results of this kind for the full framework: a continuous fuzzy normal encoded semantics for Gödel, Product and Lukasiewicz logics that satisfies continuity, monotonicity, boundary conditions and solution existence, and whose ternarisation recovers the adjacent complete labellings under natural t-norm conditions.",
      hint: "This exercise fixes one negation and one ternarisation; the paper states its own conditions on the t-norm, which this toy case does not explore.",
      conceptsExplored: ["logic-evidential-argumentation-labelling-semantics","logic-many-valued-logic"],
    },
  ],
};
