/**
 * Verdict-Only Messaging Echo Chambers try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/verdict-only-messaging-echo-chambers
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const verdictOnlyMessagingEchoChambersSession: TrySessionDefinition = {
  id: "adaptive-systems-verdict-only-messaging-echo-chambers-first-steps",
  title: "Verdict-Only Messaging: How a Group Stops Listening",
  description:
    "Compare pooling evidence with counting verdicts, find the social weight at which unanimous neighbours override a private signal, and watch a toy ring of agents lock in after its environment changes. You finish at the paper's finding that action-only messages or limited attention can make collective accuracy extremely sensitive to social weight (arXiv 2604.23408, 2026).",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Three agents hold private log-likelihood ratios for the state right versus left (positive favours right): +3.0, -0.5 and -0.5. Pool the evidence by adding the ratios, then aggregate verdicts instead by the majority of their signs. Which answer does each method give?",
      expectedOutcome:
        "Pooled evidence is 3.0 - 0.5 - 0.5 = +2.0, so right; the verdicts are right, left, left, so the majority says left. A verdict keeps the direction of a belief and drops its strength, so counting verdicts can reverse what the evidence says.",
      hint: "A verdict is the sign of the log-likelihood ratio.",
      conceptsExplored: ["adaptive-systems-verdict-only-messaging-echo-chambers"],
    },
    {
      instruction:
        "Each agent sees a binary signal that is correct with probability 0.7. Compute the log-likelihood ratio of one signal, ln(0.7/0.3). Let an agent decide by the sign of its own ratio plus w times the sum of its two neighbours' verdicts (each +1 or -1). For which w do two unanimous neighbours override any single private signal?",
      expectedOutcome:
        "ln(0.7/0.3) = ln(2.333) = 0.847 (to three decimals). Two unanimous neighbours contribute 2w in size, which outweighs the private signal when 2w > 0.847, that is w > 0.424. Above that weight an agent with unanimous neighbours repeats their verdict whatever it observed, so the message it sends carries no new evidence.",
      hint: "Compare the size of the social term, 2w, with the size of one signal's ratio.",
      conceptsExplored: ["adaptive-systems-verdict-only-messaging-echo-chambers"],
    },
    {
      instruction:
        "Put agents on a ring, each attending to its two neighbours, all showing right after a long period in which right was true. The true state flips to left. Each agent gets a fresh signal, correct with probability 0.7, and all update together. Compare w = 0.4 with w = 0.5.",
      expectedOutcome:
        "At w = 0.5 the social term is +1.0, larger than 0.847, so every agent stays right whatever its signal and the group is locked into a state that no longer tracks the environment. At w = 0.4 the social term is +0.8, so an agent whose signal says left computes -0.847 + 0.8 = -0.047 and switches, which happens for 70% of agents on average in the first round. A change of 0.1 in w separates tracking from lock-in.",
      hint: "Only the sign of own ratio plus social term matters; check it for each of the two possible signals.",
      conceptsExplored: ["adaptive-systems-verdict-only-messaging-echo-chambers","adaptive-systems-conformity-induced-ergodicity-breaking"],
    },
    {
      instruction:
        "Replace verdicts with evidence: each agent passes on its fresh signal's ratio (+0.847 or -0.847) instead of its verdict and decides by the sign of its own ratio plus w times the sum of its two neighbours' ratios. Use w = 1, the weight Bayes' rule gives independent signals, which would also lock the verdict ring since 2 x 1 > 0.847. After the flip, does this ring lock?",
      expectedOutcome:
        "No. Each agent now decides by the sign of three independent fresh ratios, which is the majority of its own and its two neighbours' signals; after the flip that majority says left with probability 0.7^3 + 3 x 0.7^2 x 0.3 = 0.343 + 0.441 = 0.784, better than 0.7 alone. The weight that pools fresh evidence well freezes the verdict ring, because verdicts recirculate the old consensus while fresh evidence carries the new state.",
      hint: "Three ratios of equal size can never sum to zero, so the decision is a majority vote of the three signals.",
      conceptsExplored: ["adaptive-systems-verdict-only-messaging-echo-chambers","adaptive-systems-trust-weighted-bregman-consensus"],
    },
    {
      instruction:
        "Now model limited attention. An agent's ten neighbours are split five right and five left, but it attends to only k of them, drawn at random with replacement. Compute the probability that the attended sample is unanimous for k = 1, 2 and 4.",
      expectedOutcome:
        "A unanimous sample has probability 2 x (1/2)^k: 1 for k = 1, 1/2 for k = 2 and 1/8 for k = 4. Attending to fewer partners makes the incoming social message homogeneous even when the population is evenly split, so the unanimous social input that triggered the override in step 2 arises far more often.",
      hint: "The sample is unanimous if it is all right or all left; each has probability (1/2)^k.",
      conceptsExplored: ["adaptive-systems-verdict-only-messaging-echo-chambers"],
    },
    {
      instruction:
        "State what Kong, Leonard and Hein add beyond this toy ring, using only what their abstract reports.",
      expectedOutcome:
        "You state that, with methods from nonlinear dynamics, they show either constraint, observing only neighbours' discrete actions or attending to only a subset of partners, can make collective accuracy extremely sensitive to the weight placed on social information, through spontaneous echo chamber-like states that lock collectives in and prevent them from tracking environmental change. They find this in generic models and in models of neural circuits, eusocial insect colonies and mobile animal groups, and identify biologically plausible mechanisms through which individuals may reduce the risk without requiring fine-tuning parameters.",
      hint: "Contrast with conformity-induced ergodicity breaking, where lock-in is set by the strength of imitation; here the message format and the attention limit create it.",
      conceptsExplored: ["adaptive-systems-verdict-only-messaging-echo-chambers","adaptive-systems-conformity-induced-ergodicity-breaking"],
    },
  ],
};
