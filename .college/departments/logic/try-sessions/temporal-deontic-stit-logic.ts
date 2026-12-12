/**
 * Temporal Deontic STIT Logic try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/logic/try-sessions/temporal-deontic-stit-logic
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const temporalDeonticStitLogicSession: TrySessionDefinition = {
  id: "logic-temporal-deontic-stit-logic-first-steps",
  title: "Seeing To It: Agency, Time and Duty",
  description:
    "Build a two-agent choice model by hand, evaluate the agency operator alone and jointly, then add discrete time and obligation to write down a duty that persists and a power that creates a duty.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "At one moment Ann chooses to open the window (O) or keep it closed (K), and Bob chooses to turn the heater on (H) or leave it off (C). List the histories as pairs of choices, then write Ann's choices and Bob's choices as sets of histories.",
      expectedOutcome:
        "There are 4 histories: h1 = (O,H), h2 = (O,C), h3 = (K,H), h4 = (K,C). Ann's choices are the cells {h1,h2} (open) and {h3,h4} (closed); Bob's are {h1,h3} (heater on) and {h2,h4} (heater off). Each agent's choices partition the four histories.",
      hint: "A choice does not pick one history; it only narrows the possibilities to those consistent with what the agent does.",
      conceptsExplored: ["logic-temporal-deontic-stit-logic"],
    },
    {
      instruction:
        "Check independence of agents: intersect each choice of Ann with each choice of Bob and count the histories in every intersection.",
      expectedOutcome:
        "There are 2 x 2 = 4 intersections and each contains exactly one history: {h1}, {h2}, {h3}, {h4}. None is empty, so whatever Ann chooses, Bob can still make either of his choices.",
      hint: "Independence would fail if some pair of choices had no history in common, meaning one agent's choice blocked another's.",
      conceptsExplored: ["logic-temporal-deontic-stit-logic"],
    },
    {
      instruction:
        "Let 'open' be true on h1 and h2. Read [i stit]A at a history h as 'A holds on every history in the choice of i that contains h'. Evaluate [Ann stit]open and [Bob stit]open at h1.",
      expectedOutcome:
        "[Ann stit]open is true at h1: her cell {h1,h2} contains only histories where the window is open. [Bob stit]open is false at h1: his cell {h1,h3} contains h3, where the window is closed. The window is open on h1 either way, but only Ann sees to it.",
      hint: "The operator asks whether the agent's own choice guarantees A, not whether A happens to be true.",
      conceptsExplored: ["logic-temporal-deontic-stit-logic","logic-dynamic-epistemic-logic"],
    },
    {
      instruction:
        "Let 'warm' be true only on h3 (window closed, heater on). Evaluate at h3: [Ann stit]warm, [Bob stit]warm, and the joint [Ann,Bob stit]warm, whose cell is the intersection of the two agents' cells.",
      expectedOutcome:
        "[Ann stit]warm is false (her cell {h3,h4} contains h4), [Bob stit]warm is false (his cell {h1,h3} contains h1), and the joint operator is true because the intersection is {h3}. Neither agent alone sees to it that the room is warm; together they do.",
      hint: "Joint agency intersects choices, so a group can guarantee more than any member.",
      conceptsExplored: ["logic-temporal-deontic-stit-logic","logic-strategic-ability-dynamic-action-grants"],
    },
    {
      instruction:
        "Add discrete time. Ann owes a debt and on each of days 1, 2, 3 chooses to pay (P) or not (N); a history is a string such as NPN. Take as this session's reading of a persistent duty: on every day on which she has not yet paid, she ought to see to it that she pays. Count the histories on which the duty is still in force on day 2, on day 3, and the history that violates it every day.",
      expectedOutcome:
        "There are 2^3 = 8 histories. The duty is still in force on day 2 on the 4 histories beginning with N, and on day 3 on the 2 histories beginning with NN. Exactly 1 history, NNN, violates it on all three days; the other 7 contain a payment.",
      hint: "A plain obligation operator says only that paying is ideal; persistence needs a temporal operator to say that the duty carries over to the next day when unmet.",
      conceptsExplored: ["logic-temporal-deontic-stit-logic","logic-deontic-logic","logic-ltl-finite-infinite-trace-semantics"],
    },
    {
      instruction:
        "Model a Hohfeld-style power as this session's illustration: on day 1 Ann chooses to make an offer or stay silent; on the histories where she offers, Bob is obliged on day 2 to see to it that the goods are delivered, and on the others he is not. Is Bob's day-2 duty guaranteed by Ann's day-1 choice to offer? Is it guaranteed before she chooses?",
      expectedOutcome:
        "On every history in Ann's 'offer' cell Bob has the duty on day 2, so Ann sees to it that next Bob ought to see to it that the goods are delivered: an agency operator, a 'next' and an obligation nested in one formula. Before she chooses, the duty is not guaranteed, because the 'silent' cell has no such duty. A power is the ability to change who owes what.",
      hint: "A duty is a normative position; a power is an agent's ability to alter normative positions, which is why it needs agency and time as well as obligation.",
      conceptsExplored: ["logic-temporal-deontic-stit-logic","logic-deontic-logic"],
    },
    {
      instruction:
        "Read the abstract of arXiv 2510.22175 and state which ingredients of your model its logic combines and what it proves about that logic.",
      expectedOutcome:
        "The paper presents a STIT logic with discrete temporal operators and deontic operators in which legal concepts such as persistent duty and the dynamic concept of power from Hohfeld can be formalized. Its main technical contribution is that the logic is sound and complete with respect to the semantics based on interpreted systems and is decidable.",
      hint: "Decidable means an algorithm can determine, for any formula of the logic, whether it is valid.",
      conceptsExplored: ["logic-temporal-deontic-stit-logic","logic-deontic-logic"],
    },
  ],
};
