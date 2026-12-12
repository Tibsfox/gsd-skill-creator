/**
 * Coherent Information Deletion try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/data-science/try-sessions/coherent-information-deletion
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const coherentInformationDeletionSession: TrySessionDefinition = {
  id: "data-science-coherent-information-deletion-first-steps",
  title: "Coherent Information Deletion: Taking Data Back Out of a Belief",
  description:
    "Delete records by hand from a conjugate posterior, a loss-based generalized posterior and a possibilistic belief state, and check each time that the result matches never having seen them.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "A coin has unknown heads probability theta and a uniform Beta(1, 1) prior. Ten flips give 7 heads and 3 tails. Write the posterior, its density up to a constant, and its mean.",
      expectedOutcome:
        "The posterior is Beta(1 + 7, 1 + 3) = Beta(8, 4), with density proportional to theta^7 (1 - theta)^3 and mean 8/12, about 0.667. It is the uniform prior times the likelihood of the ten flips, renormalized.",
      hint: "A Beta(a, b) prior with h heads and t tails gives Beta(a + h, b + t), whose mean is (a + h)/(a + b + h + t).",
      conceptsExplored: ["data-science-coherent-information-deletion"],
    },
    {
      instruction:
        "Two records must be deleted: one head and one tail. Divide the posterior density by the likelihood of those two flips, theta (1 - theta), renormalize, and compare with the posterior from the 8 retained flips (6 heads, 2 tails) and the same prior.",
      expectedOutcome:
        "Dividing theta^7 (1 - theta)^3 by theta (1 - theta) leaves theta^6 (1 - theta)^2, the Beta(7, 3) law with mean 0.7. The retained flips alone give Beta(1 + 6, 1 + 2) = Beta(7, 3), the same law. With conditionally independent records, deletion means dividing out exactly the deleted records' likelihood.",
      hint: "Write the full posterior as prior x L(kept) x L(deleted) / constant; renormalizing fixes the constant, so only the deleted factor has to go.",
      conceptsExplored: ["data-science-coherent-information-deletion","data-science-birnbaum-likelihood-principle"],
    },
    {
      instruction:
        "Check coherence under sequential removal: delete the head first and then the tail, then the tail first and then the head, recording each intermediate posterior.",
      expectedOutcome:
        "Head first: Beta(8, 4), then Beta(7, 4), then Beta(7, 3). Tail first: Beta(8, 4), then Beta(8, 3), then Beta(7, 3). Both orders and the one-shot deletion end at Beta(7, 3): removing records one at a time gives the same belief as removing them together.",
      hint: "Dividing by likelihood factors commutes, which is why the order of exact deletions cannot matter.",
      conceptsExplored: ["data-science-coherent-information-deletion"],
    },
    {
      instruction:
        "Try a shortcut that ignores which records left: temper the full posterior by the retained fraction 8/10, raising its density to the power 0.8 and renormalizing. Compare its mean with the leave-data-out posterior.",
      expectedOutcome:
        "theta^7 (1 - theta)^3 raised to the power 0.8 is theta^5.6 (1 - theta)^2.4, the Beta(6.6, 3.4) law with mean 0.66, not 0.7. The shortcut discounts an average amount of information rather than the information the deleted records carried, so it does not reproduce the posterior on the retained data.",
      hint: "Deleting one head and one tail raises the mean because the remaining flips are more head-heavy; a blanket discount cannot know that.",
      conceptsExplored: ["data-science-coherent-information-deletion"],
    },
    {
      instruction:
        "Replace the likelihood by a loss. For a location theta take a flat prior and the generalized posterior proportional to exp(-w times the sum of (x_i - theta)^2), with w = 0.5 and data 1, 2, 3, 6. Find its mean and variance, then delete the record 6 by multiplying by exp(+w (6 - theta)^2).",
      expectedOutcome:
        "The exponent equals -w n (theta - xbar)^2 plus a constant, so the generalized posterior is normal with mean xbar and variance 1/(2wn): mean 3 and variance 0.25 for the four records. Multiplying by exp(0.5 (6 - theta)^2) cancels that record's loss term and leaves mean 2 and variance 1/3, exactly the generalized posterior built from 1, 2, 3 alone.",
      hint: "The sum of (x_i - theta)^2 equals n (theta - xbar)^2 plus the sum of (x_i - xbar)^2, and the second term does not involve theta.",
      conceptsExplored: ["data-science-coherent-information-deletion","data-science-robust-bayes-contamination-inference"],
    },
    {
      instruction:
        "In a possibilistic belief state the largest value is 1 instead of the total being 1. As an illustration (not the paper's possibilistic rule), take parameter values a, b, c, start from the flat possibility (1, 1, 1), combine by multiplication with evidence L1 = (1, 0.5, 0.2) and L2 = (0.4, 1, 0.5), and rescale so the maximum is 1. Then delete L2 by dividing it out and rescaling again.",
      expectedOutcome:
        "The product is (0.4, 0.5, 0.1); rescaled by its maximum 0.5 it becomes (0.8, 1, 0.2). Dividing by L2 gives (2, 1, 0.4), which rescales to (1, 0.5, 0.2), the state built from L1 alone. Under product combination the rescaling constants cancel, so deletion again removes exactly the deleted evidence.",
      hint: "Division fails wherever the deleted evidence was 0, because the full state then holds 0 there and has lost what it was before.",
      conceptsExplored: ["data-science-coherent-information-deletion"],
    },
    {
      instruction:
        "Read what the paper adds. Explain why the Bayesian and generalized-Bayes deletions above are the targets the paper derives, and what it says about the possibilistic case, which your step 6 example only illustrated.",
      expectedOutcome:
        "You state that for ordinary Bayesian inference the information deletion objective is uniquely minimized by the leave-data-out posterior; that requiring deletion to be coherent under sequential removal of loss contributions yields a rule that exactly recovers the generalized posterior based only on the retained information; that an axiomatic theory of possibilistic deletion leads to a principled rule for exact possibilistic unlearning; and that restricting these exact deletion principles to tractable families leads to variational Bayesian, generalized Bayesian and maxitive possibilistic unlearning (arXiv 2602.09061, 2026).",
      hint: "Hitting the exact target says nothing about privacy: a deletion that exactly emulates retraining can still leak the records that remain. An approximation inside a tractable family can be judged by how close it lands to the exact target.",
      conceptsExplored: ["data-science-coherent-information-deletion","data-science-undeleted-data-deletion-leakage"],
    },
  ],
};
