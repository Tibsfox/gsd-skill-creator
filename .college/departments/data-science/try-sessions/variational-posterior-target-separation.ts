/**
 * Variational Posterior Target Separation try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/data-science/try-sessions/variational-posterior-target-separation
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const variationalPosteriorTargetSeparationSession: TrySessionDefinition = {
  id: "data-science-variational-posterior-target-separation-first-steps",
  title: "Which Objective Recovers the Posterior? Likelihood Plus KL Versus the Rest",
  description:
    "Use a two-state hidden variable to verify the likelihood-plus-KL identity by hand, then see how restricting the candidates, tempering the likelihood or rewarding squared error each changes the target. Natural logarithms throughout.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "A hidden state X is 1 with prior probability 0.2 and 0 with probability 0.8. An observation y has likelihood p(y|X=1) = 0.9 and p(y|X=0) = 0.3. Compute the evidence p(y) and the posterior P(X=1|y).",
      expectedOutcome:
        "p(y) = 0.2*0.9 + 0.8*0.3 = 0.42, and P(X=1|y) = 0.18/0.42 = 3/7, about 0.429, so P(X=0|y) = 4/7, about 0.571. Minus the log evidence is -ln 0.42, about 0.8675.",
      hint: "Bayes' rule: posterior = prior times likelihood divided by the evidence.",
      conceptsExplored: ["data-science-variational-posterior-target-separation"],
    },
    {
      instruction:
        "Take the candidate law q equal to the prior, q(1) = 0.2. Compute J(q) = E_q[-ln p(y|X)] + KL(q||prior), then compute KL(q||posterior) - ln p(y) and compare.",
      expectedOutcome:
        "E_q[-ln p(y|X)] = 0.2*0.10536 + 0.8*1.20397 = 0.98425 and KL(q||prior) = 0, so J = 0.98425. KL(prior||posterior) = 0.11675, and 0.11675 + 0.86750 = 0.98425: the two sides agree.",
      hint: "-ln 0.9 is about 0.1054 and -ln 0.3 about 1.2040; KL(q||r) = sum of q ln(q/r).",
      conceptsExplored: ["data-science-variational-posterior-target-separation"],
    },
    {
      instruction:
        "Now set q to the posterior, q(1) = 3/7, and compute J again. Then evaluate J on a grid of q(1) values such as 0.1, 0.3, 0.5 and 0.8 and find the smallest.",
      expectedOutcome:
        "At the posterior the likelihood term is 0.7331 and the KL term 0.1344, so J = 0.8675, exactly -ln 0.42. The grid gives about 1.1308, 0.9026, 0.8778 and 1.1569, all larger: the minimum value is minus the log evidence and it is attained only at the posterior.",
      hint: "Because J(q) = KL(q||posterior) - ln p(y), J minus 0.8675 is the KL gap to the posterior.",
      conceptsExplored: ["data-science-variational-posterior-target-separation"],
    },
    {
      instruction:
        "Restrict the admissible candidates to point masses, putting all probability on X=0 or on X=1, and compute J for each. Compare the winner with the state that maximizes prior times likelihood.",
      expectedOutcome:
        "The point mass on 0 gives 1.2040 + 0.2231 = 1.4271 and the one on 1 gives 0.1054 + 1.6094 = 1.7148, so the point mass on 0 wins, and 0 is the MAP state (0.24 against 0.18). For a point mass J equals -ln p(x|y) - ln p(y), so this restricted class yields a MAP estimate, not the posterior, which still gives X=1 a probability of 3/7.",
      hint: "The posterior is not a point mass, so it is outside this class; the identity then picks the member closest to it in KL.",
      conceptsExplored: ["data-science-variational-posterior-target-separation","data-science-data-assimilation-4dvar","data-science-variational-tangent-space-functional-bias"],
    },
    {
      instruction:
        "Weight the likelihood term by 2, minimizing E_q[-2 ln p(y|X)] + KL(q||prior), as a mismatched temperature would. Find the minimizer, which is proportional to prior times likelihood squared.",
      expectedOutcome:
        "q(1) is proportional to 0.2*0.81 = 0.162 and q(0) to 0.8*0.09 = 0.072, so q(1) = 0.162/0.234, about 0.692, against the posterior's 0.429. A mismatched weight yields a pseudo-posterior, not the Bayesian one.",
      hint: "Minimizing E_q[c(X)] + KL(q||p) gives q proportional to p times exp(-c).",
      conceptsExplored: ["data-science-variational-posterior-target-separation","adaptive-systems-tempered-bayes-filter"],
    },
    {
      instruction:
        "Replace the objective with a squared-error reward: pick one number a to minimize the expected value of (X - a) squared under the posterior. Compute the best a and its expected squared error, and say what this output can and cannot tell you.",
      expectedOutcome:
        "The best a is the posterior mean, 3/7, about 0.429, with expected squared error equal to the posterior variance, (3/7)(4/7) = 12/49, about 0.245. The output is a point estimator; it does not return the posterior law, so it cannot answer other questions about the state.",
      hint: "The mean minimizes expected squared error; the minimum is the variance.",
      conceptsExplored: ["data-science-variational-posterior-target-separation","data-science-amortized-inference-learned-bayes-rules"],
    },
    {
      instruction:
        "Connect the exercise to filtering. Read the prior as the forecast law and the posterior as the analysis law at one assimilation step, and match each step above to the paper's classification of methods.",
      expectedOutcome:
        "Hammoud (arXiv 2604.12158, 2026) proves the identity at each step, J_t(q_t) = KL(q_t||p_t^a) - log p(y_t|y_{0:t-1}), and for whole paths. Steps 3 to 6 then mirror its separation: the posterior is the unique minimizer when it is admissible, 4D-Var is a MAP estimator under the stated Gaussian assumptions, KL-regularized control needs matched temperature among other conditions, and RMSE-based rewards may define effective estimators or pseudo-posteriors but not exact posterior recovery unless they realize the likelihood-plus-KL objective.",
      hint: "In the linear-Gaussian case the same minimization yields the Kalman analysis exactly.",
      conceptsExplored: ["data-science-variational-posterior-target-separation","data-science-data-assimilation-4dvar"],
    },
  ],
};
