/**
 * Forgetting as Predictive Inconsistency try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/data-science/try-sessions/forgetting-as-predictive-inconsistency
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const forgettingAsPredictiveInconsistencySession: TrySessionDefinition = {
  id: "data-science-forgetting-as-predictive-inconsistency-first-steps",
  title: "Adapting Without Forgetting: What an Exact Bayesian Learner Keeps",
  description:
    "Compare an exact Bayesian coin learner with learners that overwrite or reweight old evidence, separate adaptation from forgetting, and see why training on your own outputs loses information about the original data.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Start a coin learner at the prior Beta(1, 1). Batch D1 has 8 heads in 10 flips; batch D2 has 2 heads in 10 flips. Update on D1, read the predictive probability of heads, then update on D2. Repeat with D2 first, and once more with both batches pooled.",
      expectedOutcome:
        "After D1 the posterior is Beta(9, 3), predictive 9/12 = 0.75; after D2 it is Beta(11, 11), predictive 0.5. D2 first gives Beta(3, 9) (predictive 0.25) and then Beta(11, 11); pooling 10 heads in 20 flips gives Beta(11, 11) directly. Sequential, reversed and pooled updates agree, so the state after D2 still carries all of D1.",
      hint: "For Beta(a, b), heads add to a, tails add to b, and the predictive probability of heads is a/(a + b).",
      conceptsExplored: ["data-science-forgetting-as-predictive-inconsistency"],
    },
    {
      instruction:
        "Check one consistency property of the exact learner at Beta(9, 3). Under its own predictive, the next flip is heads with probability 0.75. Compute its predictive after a head and after a tail, and average them with weights 0.75 and 0.25.",
      expectedOutcome:
        "After a head, Beta(10, 3) gives 10/13; after a tail, Beta(9, 4) gives 9/13. The average is 0.75 x 10/13 + 0.25 x 9/13 = 9.75/13 = 0.75, the current predictive. This is the textbook martingale property of Bayesian updating: here the predictive equals the posterior mean of the coin's bias, so an exact Bayesian learner does not expect, by its own lights, to change its prediction.",
      hint: "This identity is the law of total expectation: the posterior mean of a fixed parameter is a martingale under the learner's own predictive, and for this coin model the predictive probability of heads is that posterior mean.",
      conceptsExplored: ["data-science-forgetting-as-predictive-inconsistency","data-science-martingale-posterior-predictive-resampling"],
    },
    {
      instruction:
        "Score the old batch D1 with the exact learner's predictive before and after it sees D2: compute the average log loss in bits per flip, -(8 log2 p + 2 log2(1 - p))/10, at p = 0.75 and at p = 0.5. Loss on old data went up. Did the learner forget D1?",
      expectedOutcome:
        "At p = 0.75 the loss is (8 x 0.415 + 2 x 2)/10 = about 0.732 bits per flip; at p = 0.5 it is exactly 1 bit. Loss on D1 rose, yet nothing was forgotten: Beta(11, 11) is exactly what all 20 flips warrant. A drop in old-task performance can be legitimate adaptation, so it cannot by itself define forgetting.",
      hint: "log2(0.75) = -0.415 and log2(0.25) = -2.",
      conceptsExplored: ["data-science-forgetting-as-predictive-inconsistency"],
    },
    {
      instruction:
        "Now two learners that do lose information. Learner R refits to the newest batch only, predicting heads at that batch's frequency. Learner E starts at 0.5 and moves its estimate halfway toward each new flip, m <- m + 0.5(x - m). Compute R's prediction after D1 and after D2 and its D1 log loss at each. Run E on the flips (head, tail) and on (tail, head), and compare with Beta(1, 1) updated on the same two flips.",
      expectedOutcome:
        "R predicts 0.8 after D1 (D1 loss about 0.722 bits per flip) and 0.2 after D2 (about 1.922 bits), well above the 1 bit that all 20 flips warrant: its state keeps nothing of D1. E ends at 0.375 after (head, tail) and at 0.625 after (tail, head), while the exact learner reaches Beta(2, 2), predictive 0.5, either way. E's final state depends on the order of identical evidence, so it no longer summarizes that evidence.",
      hint: "The exact learner's predictive moves by (x - m)/(a + b + 1) per flip, a step that shrinks as counts grow; E's step stays at 0.5.",
      conceptsExplored: ["data-science-forgetting-as-predictive-inconsistency","data-science-learner-confidence-axioms"],
    },
    {
      instruction:
        "Look two flips ahead. Learner E at m = 0.5 predicts future flips as independent with heads probability m, so it gives two heads probability m^2. Compute that now, then the average of the same quantity after E updates on one flip drawn from its own predictive. Do the same for the exact learner at Beta(9, 3), where P(two heads) = a/(a + b) x (a + 1)/(a + b + 1).",
      expectedOutcome:
        "E now: 0.5^2 = 0.25. After one self-drawn flip E sits at 0.75 or 0.25 with probability 0.5 each, giving 0.5625 or 0.0625, an average of 0.3125: what E predicts now disagrees with what it expects to predict after its own next update. Exact learner now: (9/12)(10/13) = 15/26; after a head Beta(10, 3) gives 55/91, after a tail Beta(9, 4) gives 45/91, and 0.75 x 55/91 + 0.25 x 45/91 = 15/26. The exact learner's predictive distribution is self-consistent; E's is not.",
      hint: "Any update of the form m <- m + a(x - m) passes the one-step check of step 2, because that check sees only the mean of a single flip; the distribution over two flips is what separates the learners. This is a standard coherence check used as an illustration, not the cited paper's own measure.",
      conceptsExplored: ["data-science-forgetting-as-predictive-inconsistency","data-science-martingale-posterior-predictive-resampling"],
    },
    {
      instruction:
        "Train a model on its own outputs. Generation 0 fits a Gaussian by maximum likelihood to 10 real points; each later generation draws 10 points from the previous fit and refits, with the variance estimate dividing by n. Using E[maximum likelihood variance] = (n - 1)/n x the variance of the distribution sampled, compute the expected variance after 10 refitting generations as a fraction of the generation-0 fitted variance.",
      expectedOutcome:
        "Each refit multiplies the expected variance by 9/10, so after 10 generations it is 0.9^10 = about 0.349 of the generation-0 fit (and 0.9^11 = about 0.314 of the variance of the real data's distribution). After generation 0 no new information about the real data enters; each fit sees only its predecessor's outputs, and the spread of the original data fades from its predictions.",
      hint: "Apply the factor once per generation, conditioning on the previous fit each time.",
      conceptsExplored: ["data-science-forgetting-as-predictive-inconsistency","adaptive-systems-temperature-sharpening-spectral-collapse"],
    },
    {
      instruction:
        "Connect to the cited paper (arXiv 2511.04666, 2025). State how it characterises forgetting, what it proves about exact Bayesian inference, what it explains about generative models trained on their own synthetic outputs, and what its experiments found. Say why one learner-independent definition is worth having.",
      expectedOutcome:
        "The paper characterises forgetting as a lack of self-consistency in a learner's predictive distribution, manifesting as a loss of predictive information; it yields a general measure of an algorithm's propensity to forget, proves that exact Bayesian inference allows for adaptation without forgetting, and gives a tautological explanation for why generative models forget when trained on their own synthetic outputs. Its experiments span classification, regression, generative modelling and reinforcement learning, and show forgetting is present across all deep learning settings and plays a significant role in determining learning efficiency. One definition lets different algorithms be compared on one scale instead of by task-specific accuracy drops.",
      hint: "Steps 1 and 3 show why a definition based on old-task accuracy alone mixes up adaptation and forgetting.",
      conceptsExplored: ["data-science-forgetting-as-predictive-inconsistency","data-science-coherent-information-deletion"],
    },
  ],
};
