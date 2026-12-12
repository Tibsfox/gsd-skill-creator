/**
 * Monotonicity Coordination Criterion try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/logic/try-sessions/monotonicity-coordination-criterion
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const monotonicityCoordinationCriterionSession: TrySessionDefinition = {
  id: "logic-monotonicity-coordination-criterion-first-steps",
  title: "Monotone Tasks Need No Coordination",
  description:
    "Test small task specifications for monotonicity by hand, see why a monotone task lets agents answer from partial histories while a non-monotone one makes them wait, and connect the test to Ju's decision rule for organizational tasks.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "A history is a set of reported links between nodes. Task F asks for every node that has no incoming link among the nodes mentioned so far. Compute F on history I = {a->b} and on the larger history J = {a->b, c->a}. Is F(I) contained in F(J)?",
      expectedOutcome:
        "F(I) = {a}, since only a and b are mentioned and only b has an incoming link. F(J) = {c}, since a now has an incoming link from c. The conclusion a was drawn from I and lost on J, so F(I) is not contained in F(J) and F is non-monotone.",
      hint: "Monotone means that I contained in J implies F(I) contained in F(J). One counterexample pair is enough to show that a task is non-monotone.",
      conceptsExplored: ["logic-monotonicity-coordination-criterion"],
    },
    {
      instruction:
        "Task R asks for every pair (x, z) such that z can be reached from x by following links. Compute R on I = {a->b} and on J = {a->b, b->c}. Then argue in one sentence why R can never lose a pair when links are added.",
      expectedOutcome:
        "R(I) = {(a,b)} and R(J) = {(a,b), (b,c), (a,c)}, which contains R(I). A new link only adds paths and never removes one, so every reachable pair stays reachable: R is monotone.",
      hint: "Reachability is defined by 'there exists a path', with no 'there is no' in its definition. Positive, existential definitions like this are monotone; negation, and 'for all' over the facts seen so far, are where monotonicity usually breaks.",
      conceptsExplored: ["logic-monotonicity-coordination-criterion"],
    },
    {
      instruction:
        "Give the facts to two agents. For R, agent A holds {a->b} and agent B holds {b->c}; for F, agent A holds {a->b} and agent B holds {c->a}. Let each agent output conclusions from what it holds, then compute the task on the pooled facts. Which agent outputs a conclusion that turns out wrong, and does the order in which pooled facts arrive change R?",
      expectedOutcome:
        "For R, A outputs (a,b) and B outputs (b,c); both stay true, and (a,c) appears once the facts are pooled, in either arrival order. For F, A outputs a and B outputs c, but F on the pooled set {a->b, c->a} is {c}, so A's conclusion a is wrong. A could answer F correctly only after learning it had seen every link, and establishing that is coordination.",
      hint: "Coordination means any step where an agent waits for, or agrees with, others about the state of the whole input, such as a barrier or an end-of-input message. Order-independence of the result is the same shape as confluence in rewriting.",
      conceptsExplored: ["logic-monotonicity-coordination-criterion","logic-decreasing-diagrams-confluence"],
    },
    {
      instruction:
        "Five voters each cast one ballot, yes or no. Task P: approve once at least 3 yes ballots have arrived. Task Q: report that fewer than 3 yes ballots have arrived. Evaluate both on the history {yes, yes} and on its extension {yes, yes, yes}.",
      expectedOutcome:
        "P is false on {yes, yes} and true on {yes, yes, yes}, and once true it stays true whatever ballots follow, so P is monotone and any agent may approve the moment it counts 3 yes ballots. Q is true on {yes, yes} and false on {yes, yes, yes}, so Q is non-monotone: its early conclusion is invalidated, and it is safe to report only once later ballots can no longer change it, when all five ballots are in or, because the electorate is known to be five, once three no ballots have arrived.",
      hint: "A threshold of the form 'at least k' is monotone; 'fewer than k', 'exactly k' and 'within budget' are not, because more input can cross the bound. A resource limit shared by agents, as in dual-variable consensus, is of the second kind.",
      conceptsExplored: ["logic-monotonicity-coordination-criterion","adaptive-systems-dual-variable-consensus-constraint-coordination"],
    },
    {
      instruction:
        "Compare two reasoners. The first uses classical logic: from {p, p->q} it infers q, then the premise r is added. The second uses a closed-world default: from a flight database with no record of flight 12 it infers 'there is no flight 12', then a record of flight 12 is added. Which conclusion survives the extra information?",
      expectedOutcome:
        "The classical conclusion q still follows from {p, p->q, r}, because classical consequence is monotone. The closed-world conclusion must be withdrawn once the record arrives, so this default reasoning is non-monotone, and in a distributed setting it is safe only after the database is known to be complete.",
      hint: "Concluding 'not X' because X is absent is negation as failure, the usual logical source of non-monotone tasks; belief revision studies what to give up when a new sentence contradicts what is held.",
      conceptsExplored: ["logic-monotonicity-coordination-criterion","log-validity-soundness","logic-multi-agent-agm-belief-revision"],
    },
    {
      instruction:
        "Classify four organizational tasks as monotone or non-monotone: (1) collect every expense receipt submitted; (2) approve purchases while total spending stays under budget; (3) raise an alert when any inspector finds a defect; (4) certify that no inspector found a defect. Then split task 4 into a part that can run without coordination and a part that cannot.",
      expectedOutcome:
        "Tasks 1 and 3 are monotone; tasks 2 and 4 are non-monotone. In task 4, gathering inspection reports and raising alerts runs without coordination; only the final certificate needs a barrier confirming that every inspector has reported, so coordination is confined to one step.",
      hint: "Most of a non-monotone task is often monotone; coordination need only be paid at the points where a conclusion depends on the input being complete.",
      conceptsExplored: ["logic-monotonicity-coordination-criterion"],
    },
    {
      instruction:
        "Connect the exercise to Ju (arXiv 2602.18673, 2026), which maps Thompson's classic taxonomy of interdependence to this criterion in a bridge theorem and applies the resulting decision rule to 65 APQC workflows and 13,417 O*NET tasks. Read its headline result and say what 'unnecessary for correctness' does and does not claim.",
      expectedOutcome:
        "Under the paper's decompositions, 74% of workflows and 42% of O*NET tasks are monotonic, implying that up to 24-57% of coordination spending is unnecessary for correctness. The bound concerns correctness alone, so coordination kept for other reasons lies outside it, and the estimate depends on how the tasks were decomposed.",
      hint: "Your classification in the previous step is the kind of judgment the decision rule makes at scale; 'under our decompositions' matters because a different split of a task can move work between its monotone and non-monotone parts.",
      conceptsExplored: ["logic-monotonicity-coordination-criterion"],
    },
  ],
};
