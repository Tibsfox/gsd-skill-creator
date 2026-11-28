/**
 * Birnbaum Likelihood Principle try-session (September-2026 arXiv).
 *
 * @module departments/data-science/try-sessions/birnbaum-likelihood-principle
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const birnbaumLikelihoodPrincipleSession: TrySessionDefinition = {
  id: "data-science-birnbaum-likelihood-principle-first-steps",
  title: "Same Likelihood, Same Evidence? Birnbaum's Theorem on Twelve Coin Tosses",
  description:
    "Use one coin-tossing record under two stopping rules to see what the sufficiency, conditionality and likelihood principles each demand, walk Birnbaum's chain of equalities, and place the paper's strict-containment result.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "A coin with heads probability p is tossed and the record shows 9 heads and 3 tails, the last toss a tail. Under experiment E1 the number of tosses was fixed at 12; under experiment E2 tossing continued until the third tail. Write the probability of the observed count under each experiment as a function of p, and take the ratio.",
      expectedOutcome:
        "E1 is binomial: C(12, 9) p^9 (1-p)^3 = 220 p^9 (1-p)^3. E2 is negative binomial: the last toss is a tail and the other 2 tails fall among the first 11 tosses, giving C(11, 2) p^9 (1-p)^3 = 55 p^9 (1-p)^3. The ratio is 4 for every p, so the two likelihood functions are proportional. Each pair of an experiment and an observation is an inference base, and these two bases share one likelihood function up to a constant.",
      hint: "A likelihood function is defined only up to a positive constant factor; what matters is its shape in p.",
      conceptsExplored: ["data-science-birnbaum-likelihood-principle"],
    },
    {
      instruction:
        "Test H0: p = 1/2 against p > 1/2 with a one-sided p-value, the probability under H0 of at least 9 heads. Compute it under E1 and under E2.",
      expectedOutcome:
        "E1: (220 + 66 + 12 + 1)/4096 = 299/4096 = 0.0730. E2: at least 9 heads before the third tail means at most 2 tails in the first 11 tosses, (1 + 11 + 55)/2048 = 67/2048 = 0.0327. The same tosses are significant at the 5% level under one stopping rule and not under the other, although the likelihood functions are proportional. A p-value depends on outcomes that did not occur, and those differ between the experiments.",
      hint: "Under E2 the tail event is that the third tail has not yet appeared after 11 tosses.",
      conceptsExplored: ["data-science-birnbaum-likelihood-principle","data-hypothesis-testing"],
    },
    {
      instruction:
        "Sufficiency principle. Toss the coin twice and let p be either 0.25 or 0.75. Tabulate the probability of each outcome HH, HT, TH, TT under both values of p. Which outcomes must carry the same evidence if evidence may depend on the data only through a sufficient statistic?",
      expectedOutcome:
        "Under p = 0.25 the probabilities are 1/16, 3/16, 3/16, 9/16; under p = 0.75 they are 9/16, 3/16, 3/16, 1/16. HT and TH have identical columns, the number of heads is sufficient, and the sufficiency principle says Ev(E, HT) = Ev(E, TH). This relation links two observations inside one experiment.",
      hint: "Given one head in two tosses, HT and TH are equally likely whatever p is; that p-free conditional distribution is what sufficiency means.",
      conceptsExplored: ["data-science-birnbaum-likelihood-principle"],
    },
    {
      instruction:
        "Conditionality principle. Build a mixture experiment E*: a fair coin unrelated to p chooses whether to run E1 or E2 from step 1, and the outcome records which was run together with its result. Write the likelihood of the outcome (E1 was run, 9 heads in 12 tosses). What does the conditionality principle say its evidence equals?",
      expectedOutcome:
        "The likelihood is (1/2) * 220 p^9 (1-p)^3 = 110 p^9 (1-p)^3: the selection coin contributes a factor free of p. The conditionality principle says Ev(E*, (E1, x)) = Ev(E1, x): the experiment that might have been run but was not is irrelevant. This relation links an observation in a mixture to the same observation in its component, so it crosses between experiments.",
      hint: "Cox's example of two measuring instruments of different precision, chosen by a coin toss, is the classic motivation.",
      conceptsExplored: ["data-science-birnbaum-likelihood-principle"],
    },
    {
      instruction:
        "Birnbaum's chain. In E* consider the two outcomes a = (E1, 9 heads in 12 tosses) and b = (E2, 9 heads before the third tail). Compute their likelihoods and the conditional probability of a given that the outcome is a or b. Then chain the two principles to relate Ev(E1, x1) and Ev(E2, x2).",
      expectedOutcome:
        "The likelihoods are 110 p^9 (1-p)^3 and 27.5 p^9 (1-p)^3, so P(a | a or b) = 110/137.5 = 0.8 for every p. A statistic that merges a and b and leaves every other outcome alone is therefore sufficient in E*, and sufficiency gives Ev(E*, a) = Ev(E*, b). Conditionality gives Ev(E*, a) = Ev(E1, x1) and Ev(E*, b) = Ev(E2, x2). Chaining the three equalities yields Ev(E1, x1) = Ev(E2, x2), which is the likelihood principle for this pair.",
      hint: "Three links: conditionality, sufficiency, conditionality. Evidential equality is passed along the chain.",
      conceptsExplored: ["data-science-birnbaum-likelihood-principle"],
    },
    {
      instruction:
        "Now the easy direction. Assume the likelihood principle and check that it forces the equalities of steps 3 and 4. Then compute one summary that does respect it: the likelihood ratio of p = 0.75 to p = 0.5 for 9 heads and 3 tails, under E1 and under E2.",
      expectedOutcome:
        "HT and TH have identical likelihood columns, and the mixture multiplies a likelihood by the constant 1/2, so proportional likelihoods already imply the sufficiency and conditionality equalities. The likelihood ratio is 0.75^9 * 0.25^3 / 0.5^12 = 3^9/2^12 = 19683/4096, about 4.81, under both experiments, because the constants 220 and 55 cancel. Unlike the p-values 0.0730 and 0.0327, it does not depend on the stopping rule.",
      hint: "A Bayes factor between two point hypotheses is exactly this likelihood ratio.",
      conceptsExplored: ["data-science-birnbaum-likelihood-principle","data-science-jeffreys-approximate-bayes-factor","data-science-sequential-testing-by-betting"],
    },
    {
      instruction:
        "Connect to the paper. Read the abstract of arXiv 2609.26776: how does it reformulate the theorem, what does the proof reduce to, and what containment does it state between classes of procedures? Then look again at the one-sided p-value of step 2, with p restricted to the two-point set {0.5, 0.75}, as a procedure with values in [0, 1].",
      expectedOutcome:
        "The paper reformulates the theorem as a statement about classes of statistical procedures that preserve statistical relations, and shows the proof reduces to the propagation of evidential equality along chains of conditionality-related inference bases. It states that for finite parameter spaces with at least two points the class of likelihood-invariant procedures with codomain [0,1] is strictly contained in the class of sufficiency-invariant procedures. The p-value illustrates such a gap in the plain sense of step 3, taking the two experiments separately and not the mixture of step 5: within each experiment it depends only on the sufficient count of heads, yet it gives 0.0730 and 0.0327 on two likelihood-related bases.",
      hint: "The p-value illustration is this session's own, not the paper's worked finite example, which exhibits one pair of inference bases related by conditionality but not by sufficiency and another related by sufficiency but not by conditionality.",
      conceptsExplored: ["data-science-birnbaum-likelihood-principle","data-hypothesis-testing","log-formal-proof-systems"],
    },
  ],
};
