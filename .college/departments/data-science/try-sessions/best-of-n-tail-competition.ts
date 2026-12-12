/**
 * Best-of-N Tail Competition try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/data-science/try-sessions/best-of-n-tail-competition
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const bestOfNTailCompetitionSession: TrySessionDefinition = {
  id: "data-science-best-of-n-tail-competition-first-steps",
  title: "When More Samples Hurt: Best-of-N as a Tail Race",
  description:
    "Compute Best-of-N accuracy with a perfect verifier and then with a reward model that sometimes ranks a wrong answer highest, and see why the upper tails of the two reward distributions decide whether extra samples help.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Each sampled answer is correct with probability p = 0.2, and an oracle selector always returns a correct answer when one was drawn. Compute Best-of-N accuracy 1 - (1 - p)^N for N = 1, 5 and 10. How does the failure probability shrink?",
      expectedOutcome:
        "Accuracy is 0.2, 0.672 (1 - 0.8^5 = 0.67232) and about 0.893 (1 - 0.8^10). Failure is 0.8^N, which shrinks by the same factor with every extra sample: exponential convergence.",
      hint: "The oracle fails only if all N answers are wrong.",
      conceptsExplored: ["data-science-best-of-n-tail-competition","data-probability-basics"],
    },
    {
      instruction:
        "Now a reward model scores every correct answer 1, and scores an incorrect answer 2 with probability 0.05 (a reward hack) and 0 otherwise. Best-of-N returns the highest score. Show that the winner is correct exactly when no hacked answer is drawn and at least one correct answer is, so accuracy is 0.96^N - 0.76^N, and evaluate it at N = 1, 5, 20 and 50.",
      expectedOutcome:
        "Per sample the chances are 0.2 correct, 0.8 x 0.05 = 0.04 hacked and 0.76 plain incorrect. Accuracy is 0.2 at N = 1, about 0.562 at N = 5, about 0.438 at N = 20 and about 0.130 at N = 50: it rises, then falls toward 0, because the incorrect class owns the highest reward.",
      hint: "P(no hack) is 0.96^N; subtract P(no hack and no correct answer), which is 0.76^N.",
      conceptsExplored: ["data-science-best-of-n-tail-competition","data-probability-basics","ai-computation-finite-evaluation-hacking-equilibrium"],
    },
    {
      instruction:
        "Tabulate 0.96^N - 0.76^N for N = 5 to 10. Where does accuracy peak, and what does each extra sample do after that point?",
      expectedOutcome:
        "About 0.562, 0.590, 0.605, 0.610, 0.608 and 0.601, a peak at N = 8 near 0.610. Beyond it each extra draw adds more chance of a hack than of a first correct answer, so additional sampling becomes harmful.",
      hint: "Compare the gain from 0.76^N shrinking with the loss from 0.96^N shrinking as N increases by one.",
      conceptsExplored: ["data-science-best-of-n-tail-competition"],
    },
    {
      instruction:
        "Set the hack probability to 0 so no incorrect answer can outscore a correct one. What accuracy curve do you get, and which class owns the top of the reward scale in each version?",
      expectedOutcome:
        "Accuracy becomes 1 - 0.8^N, the oracle curve of step 1, rising toward 1, because the correct class owns the top reward. With hacks the incorrect class owns it and accuracy tends to 0. The chance of drawing a correct answer, 0.2, is the same in both versions; only the upper tail changed.",
      hint: "With no hacks the first term becomes 1^N = 1 and the plain-incorrect share rises to 0.8, so the second term becomes 0.8^N.",
      conceptsExplored: ["data-science-best-of-n-tail-competition"],
    },
    {
      instruction:
        "Let correct answers have normal rewards with mean 1 and standard deviation 1, and incorrect answers normal rewards with mean 0 and standard deviation 2. Using a standard normal table, compute the chance that one reward from each class exceeds 1, 2 and 3. Which class supplies the largest of many draws?",
      expectedOutcome:
        "Above 1: correct 0.5, incorrect 1 - Phi(0.5) = 0.309. Above 2: both 1 - Phi(1) = 0.159. Above 3: correct 1 - Phi(2) = 0.023, incorrect 1 - Phi(1.5) = 0.067, nearly three times as much. Beyond 2 the lower-mean, higher-variance class has more tail mass, and as N grows the maximum reward moves into that region, so the incorrect class wins selection more and more often.",
      hint: "Convert each threshold to a z-score, (threshold - mean)/standard deviation, for each class.",
      conceptsExplored: ["data-science-best-of-n-tail-competition","data-normal-distribution"],
    },
    {
      instruction:
        "Compare the oracle failure rate 0.8^N with a polynomial failure rate, taking 1/N for illustration, at N = 10, 20 and 40. How many extra samples does each need to halve its error?",
      expectedOutcome:
        "Oracle: about 0.107, 0.0115 and 0.000133; 1/N: 0.1, 0.05 and 0.025. The exponential rate halves its error every ln 2 / ln 1.25, about 3.1 samples, while the 1/N rate must double N to halve it, so gains slow sharply.",
      hint: "The 1/N curve only illustrates a polynomial rate; the abstract does not give the exponent.",
      conceptsExplored: ["data-science-best-of-n-tail-competition"],
    },
    {
      instruction:
        "Connect the exercise to the paper. Name its three regimes, state its claims about Gaussian rewards and about convergence, and say what its tail-tension criterion is for.",
      expectedOutcome:
        "Yano, Ishibashi and Oyamada use extreme value theory to characterize correct-tail-dominant, incorrect-tail-dominant and critical regimes, explaining both monotonic gains and reward-hacking-induced degradation. Under Gaussian rewards, incorrect responses with sufficiently large variance can dominate selection even when their mean reward is lower, and convergence with an incomplete selector can be polynomial rather than exponential. The tail-tension criterion estimates when additional sampling may become harmful.",
      hint: "The discrete hack model and the numbers in this session are illustrations, not results from the paper.",
      conceptsExplored: ["data-science-best-of-n-tail-competition","data-science-extreme-value-causal-identification"],
    },
  ],
};
