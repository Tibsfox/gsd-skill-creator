/**
 * Propositional Dynamic Logic Program Costs try-session (November-2026 arXiv).
 *
 * @module departments/logic/try-sessions/propositional-dynamic-logic-program-costs
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const propositionalDynamicLogicProgramCostsSession: TrySessionDefinition = {
  id: "logic-propositional-dynamic-logic-program-costs-first-steps",
  title: "Dynamic Logic: Programs as Modalities, With a Budget",
  description:
    "Evaluate program modalities on a three-state model, check a reduction axiom and a while loop, then attach natural-number costs and ask what is reachable within a budget.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take states 0, 1, 2 with the proposition goal true only at 2. Atomic program a has the transitions 0 to 1, 1 to 2 and 0 to 2; atomic program b has the single transition 0 to 2. Read <a>P as 'some a-step ends where P holds' and [a]P as 'every a-step ends where P holds'. Evaluate <a>goal and [a]goal at each state.",
      expectedOutcome:
        "<a>goal is true at 0 (via 0 to 2) and at 1 (via 1 to 2), and false at 2, which has no a-step. [a]goal is false at 0 (the step to 1 misses goal), true at 1, and true at 2 vacuously. So <a>goal holds on {0, 1} and [a]goal holds on {1, 2}: the two modalities differ as 'possibly' and 'necessarily' do.",
      hint: "A box over a state with no outgoing step is true for lack of a counterexample; a diamond there is false for lack of a witness.",
      conceptsExplored: ["logic-propositional-dynamic-logic-program-costs"],
    },
    {
      instruction:
        "Compute the relations of two compound programs: the sequence a;a (an a-step followed by an a-step) and the choice a U b (an a-step or a b-step). Then check the reduction axiom <a;a>goal <-> <a><a>goal at states 0 and 1.",
      expectedOutcome:
        "a;a relates only 0 to 2 (through 1; after 0 to 2 or 1 to 2 no second step exists). a U b relates 0 to 1, 1 to 2 and 0 to 2, the same 3 pairs as a, since b's pair is already among them. <a;a>goal is true at 0 and false at 1. On the other side, <a>goal holds on {0, 1}, so <a><a>goal is true at 0 (step to 1) and false at 1 (its only step goes to 2). Both sides agree at both states.",
      hint: "Sequence is relational composition and choice is union. For the right-hand side, first mark where <a>goal holds, then ask which states can step into a marked state.",
      conceptsExplored: ["logic-propositional-dynamic-logic-program-costs","log-logical-connectives"],
    },
    {
      instruction:
        "Encode a loop. The program 'while not goal do a' is written (~goal?; a)*; goal?, where a test P? stays in place if P holds and blocks otherwise, and * repeats zero or more times. List every complete execution of this program from state 0.",
      expectedOutcome:
        "From 0 the test ~goal passes and a leads to 1 or to 2. At 2 the loop test blocks and the exit test goal? passes, giving the execution 0, 2. At 1 the loop test passes, a leads to 2, and the exit test passes, giving 0, 1, 2. Zero rounds is not an execution because goal? blocks at 0. So there are exactly 2 executions, both ending at 2, and [while not goal do a]goal is true at 0.",
      hint: "Follow the program text literally: each round begins with the test ~goal?, and the whole program can finish only through the final test goal?.",
      conceptsExplored: ["logic-propositional-dynamic-logic-program-costs","logic-nonstandard-models-hoare-logic"],
    },
    {
      instruction:
        "Attach natural-number costs: a costs 3 on 0 to 1, 3 on 1 to 2 and 10 on 0 to 2; b costs 5 on 0 to 2. The cost of an execution is the sum of its step costs, and tests cost 0. From state 0, decide: does a reach goal within budget 9? Does a;a reach it within budget 6? Does b reach it within budget 4?",
      expectedOutcome:
        "The only a-step from 0 that ends at goal costs 10, so a within budget 9 fails. a;a has the single execution 0, 1, 2 with cost 3 + 3 = 6, so budget 6 succeeds. b costs 5, so budget 4 fails and budget 5 would succeed. Without budgets <a>goal, <a;a>goal and <b>goal are all true at 0; only the cost bound tells the three programs apart.",
      hint: "A bounded claim needs one execution that both ends at goal and has total cost at most the budget.",
      conceptsExplored: ["logic-propositional-dynamic-logic-program-costs"],
    },
    {
      instruction:
        "Find the least cost of reaching goal from 0 under the iteration a*, then under the choice a* U b. Compare the cheapest a*-execution with the shortest one, and say how sequence, choice and iteration combine costs in this reading.",
      expectedOutcome:
        "Under a* the executions from 0 that end at goal are 0, 2 with cost 10 and 0, 1, 2 with cost 6, so the least cost is 6: goal is reachable within budget 6 but not within budget 5. The shortest execution (1 step, cost 10) is not the cheapest (2 steps, cost 6). Under a* U b the least cost is min(6, 5) = 5. Sequence adds costs, choice takes the minimum, and iteration takes the minimum over all numbers of rounds, a shortest-path computation. In this reading an unreachable target has cost infinity, so costs live in the natural numbers extended with infinity.",
      hint: "Zero rounds of a* stays at 0, where goal is false, so it does not count. Then compare one round with two.",
      conceptsExplored: ["logic-propositional-dynamic-logic-program-costs"],
    },
    {
      instruction:
        "See why plain PDL is decidable. The Fischer-Ladner closure of a formula collects the formulas needed to evaluate it: from [a*]p it takes p and the unfolding [a][a*]p. Count the closure of [a*]p, then bound the number of states of a model in which states agreeing on every closure formula are merged.",
      expectedOutcome:
        "The closure is {[a*]p, [a][a*]p, p}: 3 formulas, because the formula under the box in [a][a*]p is [a*]p again. States are merged when they agree on all 3, so the filtered model has at most 2^3 = 8 states. A satisfiable formula therefore has a model of bounded finite size, and searching the finitely many candidates decides satisfiability.",
      hint: "Each state is summarised by which closure formulas it makes true: a subset of a 3-element set.",
      conceptsExplored: ["logic-propositional-dynamic-logic-program-costs","logic-decidable-first-order-fragments"],
    },
    {
      instruction:
        "Connect to arXiv 2611.02971. Using the cost steps and the closure step, say what a formula gains when it may state reachability within a cost constraint, and list what the paper establishes for its logic NPDL.",
      expectedOutcome:
        "Formulas can now separate programs that plain PDL treats alike, as budgets 4, 5 and 6 did above. The paper interprets non-deterministic choice, sequential composition, iteration and tests over transition systems weighted by extended natural numbers and establishes the validity of the corresponding reduction axioms. Its main results are decidability and completeness for NPDL, proved with an appropriate adaptation of the Fischer-Ladner filtration technique, together with upper and lower complexity bounds obtained from translations between standard PDL and NPDL.",
      hint: "Keep two lists apart: what you computed by hand on the three-state model, and what the abstract says the paper proves.",
      conceptsExplored: ["logic-propositional-dynamic-logic-program-costs","logic-nonstandard-models-hoare-logic"],
    },
  ],
};
