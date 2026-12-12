/**
 * Graded Knowledge of Strategies try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/logic/try-sessions/graded-knowledge-of-strategies
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const gradedKnowledgeOfStrategiesSession: TrySessionDefinition = {
  id: "logic-graded-knowledge-of-strategies-first-steps",
  title: "Graded Knowledge of Strategies: From Guessing to Common Knowledge",
  description:
    "Work through a matching game and a one-hint signalling game to see how first-order, higher-order and common knowledge of strategies change what agents can secure, ending with what the cited paper shows about consensus.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Two agents, Ann and Bob, each choose Left or Right at the same moment, and both win if the choices match. List all pure strategy profiles, mark the winning ones, and decide whether Ann has a strategy that wins against every choice Bob might make, which is what she needs under an uninformed reading where she does not know Bob's strategy.",
      expectedOutcome:
        "There are 4 profiles (LL, LR, RL, RR) and 2 of them win (LL and RR). Each of Ann's 2 strategies loses against one of Bob's choices, so under the uninformed reading Ann alone cannot guarantee a win, although the two agents together can.",
      hint: "For each of Ann's choices, one choice of Bob that defeats it is enough to show it is not a guaranteed win.",
      conceptsExplored: ["logic-graded-knowledge-of-strategies","logic-strategic-ability-dynamic-action-grants"],
    },
    {
      instruction:
        "Now give Ann first-order knowledge of Bob's strategy: she knows that Bob plays Left. Which choice should she make, and does it win in every situation consistent with what she knows?",
      expectedOutcome:
        "Ann plays Left and wins in the only situation she considers possible, securing the profile LL. Neither agent's available actions changed; only what Ann knows about Bob's strategy did, which is the gap between the uninformed and the informed readings.",
      hint: "Knowing a strategy removes the opponent choices that a guarantee would otherwise have to survive.",
      conceptsExplored: ["logic-graded-knowledge-of-strategies"],
    },
    {
      instruction:
        "Make it a hint game in the spirit of Hanabi. Ann sees a card that is Red or Blue, which Bob cannot see; Ann taps the table once or twice; Bob then names a colour, and both win if he names the card's colour. A strategy for Ann maps each colour to a number of taps, and a strategy for Bob maps each number of taps to a colour. Count each agent's strategies, the strategy profiles, and the profiles that win for both possible cards.",
      expectedOutcome:
        "Ann has 2 x 2 = 4 strategies and Bob has 4, giving 16 profiles. Exactly 2 profiles win for both cards: Ann must give the two colours different tap counts (2 such strategies), and for each of them only one decoding by Bob, its inverse, names both colours correctly.",
      hint: "If Ann taps the same number for both colours, Bob's answer cannot depend on the card, so he is wrong for one of the two cards.",
      conceptsExplored: ["logic-graded-knowledge-of-strategies"],
    },
    {
      instruction:
        "Fix Ann's strategy as Red to one tap and Blue to two taps. First let Bob know this strategy and find his winning reply. Then suppose Bob wrongly believes Ann uses the opposite code and decodes accordingly. On how many of the two cards does he name the right colour?",
      expectedOutcome:
        "Knowing Ann's strategy, Bob reads one tap as Red and two taps as Blue and is right on both cards. Decoding with the opposite code (one tap Blue, two taps Red), he is wrong on both cards: 0 of 2. The same taps carry opposite meanings depending on which strategy Bob attributes to Ann.",
      hint: "A hint informs only as far as the receiver knows the giver's strategy, and a giver who chooses the hint by how it will be read also needs to know what the receiver knows: a second level.",
      conceptsExplored: ["logic-graded-knowledge-of-strategies","logic-dynamic-epistemic-logic"],
    },
    {
      instruction:
        "Model uncertainty about the code with three worlds w1, w2, w3. The fact c, 'the code in use is Red-one, Blue-two', holds at w1 and w2 but not at w3. Ann cannot tell w1 from w2 (her cells are {w1, w2} and {w3}); Bob cannot tell w2 from w3 (his cells are {w1} and {w2, w3}). An agent knows c at a world when c holds throughout her cell there. Find where Ann knows c, where Bob knows c, where both know it, where Ann knows that Bob knows it, and where c is common knowledge.",
      expectedOutcome:
        "Ann knows c at w1 and w2; Bob knows c only at w1; both know c only at w1. Ann knows that Bob knows c at no world, because her cell at w1 contains w2, where Bob's cell {w2, w3} reaches w3. Linking cells gives the single chain w1, w2 (Ann), w3 (Bob), so c is common knowledge at no world, even though at w1 everyone knows it.",
      hint: "A fact is common knowledge at a world when it holds at every world reachable by alternating the agents' cells; here the chain ends at w3, where c fails.",
      conceptsExplored: ["logic-graded-knowledge-of-strategies","logic-dynamic-epistemic-logic"],
    },
    {
      instruction:
        "Tie the levels together. Name the level of knowledge about strategies that each earlier step relied on, then compare with what Sierra Miranda and Studer add: a model in which knowledge of strategies can be specified on a fine-grained level, distinguishing first-order, higher-order and common knowledge of strategies, with the effect of higher-order knowledge illustrated on the game Hanabi.",
      expectedOutcome:
        "Steps 2 and 4 used first-order knowledge (an agent knows another's strategy); the hint-giver's view in step 4 and the computation in step 5 needed higher-order knowledge (knowing what the other knows); and step 5 showed that everyone knowing the code still falls short of common knowledge. You then state the paper's results in its own terms: common knowledge of strategies is necessary to solve the consensus problem, and the decidability of the model checking problem is studied (arXiv 2510.19298).",
      hint: "The textbook coordinated-attack problem has the same shape for knowledge of facts: simultaneous agreement requires common knowledge, which no finite exchange of unreliable messages produces. The paper's consensus result concerns knowledge of strategies.",
      conceptsExplored: ["logic-graded-knowledge-of-strategies","logic-simplicial-models-distributed-knowledge","logic-belief-versus-reasoning-depth"],
    },
  ],
};
