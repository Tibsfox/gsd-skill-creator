/**
 * Induced Distribution Evaluation Estimands try-session (November-2026 arXiv).
 *
 * @module departments/data-science/try-sessions/induced-distribution-evaluation-estimands
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const inducedDistributionEvaluationEstimandsSession: TrySessionDefinition = {
  id: "data-science-induced-distribution-evaluation-estimands-first-steps",
  title: "Induced-Distribution Estimands: Why a Benchmark and an A/B Test Can Disagree",
  description:
    "Work a two-prompt-type example by hand: a model that wins on every prompt type still loses a live A/B test once users adapt, and the gap splits into a fixed-mix effect and a mix shift.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take two prompt types, easy and hard. Model A answers easy prompts correctly 90% of the time and hard prompts 60%; model B scores 80% and 50%. Score both on a benchmark that is half easy and half hard and take the difference in means, A minus B. Repeat with a benchmark that is 20% easy.",
      expectedOutcome:
        "On the 50/50 benchmark A scores 0.75 and B scores 0.65, a difference of +0.10. On the 20% easy benchmark A scores 0.66 and B scores 0.56, again +0.10. Because A is 10 points better on each type, every shared mix gives +0.10: this is a common-distribution effect, and it ranks A first whatever the mix.",
      hint: "A common-distribution effect uses one prompt mix for both models, so it is a weighted average of the per-type gaps.",
      conceptsExplored: ["data-science-induced-distribution-evaluation-estimands","data-science-target-trial-estimand-specification"],
    },
    {
      instruction:
        "Now let users adapt. Users of A, seeing strong answers, bring harder work: A's live prompts are 20% easy and 80% hard. Users of B stay with what works: B's live prompts are 80% easy and 20% hard. Compute each model's mean score on its own live mix and the A/B difference in means, A minus B.",
      expectedOutcome:
        "A scores 0.2 x 0.9 + 0.8 x 0.6 = 0.66 on its own mix; B scores 0.8 x 0.8 + 0.2 x 0.5 = 0.74. The live difference is 0.66 - 0.74 = -0.08, so the A/B test ranks B first although A is better on every prompt type. This is the induced-distribution effect, and its sign is opposite to the benchmark's +0.10.",
      hint: "Neither estimator is broken. Each difference in means does its job; the two are aimed at different quantities.",
      conceptsExplored: ["data-science-induced-distribution-evaluation-estimands"],
    },
    {
      instruction:
        "Split the live gap into two pieces. First compute A's score on B's live mix. Then write the induced effect as (A on A's mix minus A on B's mix) plus (A on B's mix minus B on B's mix) and evaluate each bracket.",
      expectedOutcome:
        "A on B's mix is 0.8 x 0.9 + 0.2 x 0.6 = 0.84. The first bracket is 0.66 - 0.84 = -0.18, the change due only to the harder prompts A attracts. The second is 0.84 - 0.74 = +0.10, a common-distribution effect on B's mix. They sum to -0.08, so the reversal comes entirely from the mix shift that the model induced.",
      hint: "The second bracket holds the prompt mix fixed, so it is what an offline benchmark built from B's traffic would estimate.",
      conceptsExplored: ["data-science-induced-distribution-evaluation-estimands"],
    },
    {
      instruction:
        "Keep B's live mix at 80% easy (score 0.74). Let p be the easy share of A's live prompts, so A scores 0.6 + 0.3p. Find the values of p for which the live test still ranks A first, then say what happens when users do not adapt at all.",
      expectedOutcome:
        "A leads when 0.6 + 0.3p exceeds 0.74, that is when p exceeds 0.14 / 0.3, about 0.467. In this toy the two rankings agree while A's easy share stays above roughly 47% and reverse below it. With no adaptation both mixes are equal and the induced effect equals the common effect, +0.10.",
      hint: "Agreement depends on how far the induced mixes move apart relative to the per-type gap. The paper characterizes when reversals occur and gives a sufficient condition for agreement; the abstract does not state that condition, so treat your threshold as a toy.",
      conceptsExplored: ["data-science-induced-distribution-evaluation-estimands"],
    },
    {
      instruction:
        "Adaptation also links prompts within a user session, because each prompt depends on earlier responses. Suppose a live arm has 100 sessions of 10 prompts and scores within a session have correlation 0.2. Use the textbook design-effect formula 1 + (m - 1) x rho for m equally correlated observations per cluster to compare the variance of the arm mean with that of 1,000 independent prompts.",
      expectedOutcome:
        "The design effect is 1 + 9 x 0.2 = 2.8, so the variance of the arm mean is 2.8 times that of 1,000 independent prompts and the standard error grows by the square root, about 1.67. The effective sample size is 1,000 / 2.8, about 357 prompts. Dependence created by adaptation makes a live estimate noisier than its prompt count suggests.",
      hint: "This clustering calculation is a standard illustration, not the paper's derivation. The paper shows, in a stylized linear model of interactions, that user adaptivity can increase variance in estimation.",
      conceptsExplored: ["data-science-induced-distribution-evaluation-estimands","data-sampling-methods"],
    },
    {
      instruction:
        "Write a three-line evaluation report for the toy: the offline contrast, the live contrast, and the change in user behavior. Then say which number answers \"is A the better model on a fixed workload\" and which answers \"what happens to measured success if we deploy A\".",
      expectedOutcome:
        "Report: common-distribution effect +0.10 (A is better on any fixed mix); induced-distribution effect -0.08 (measured success is lower under A); easy share of prompts 20% under A against 80% under B, a 60-point shift. The first number answers the fixed-workload question and the second the deployment question. This matches the paper's conclusion that one must measure both model performance and the changes in user behavior that the model induces.",
      hint: "The paper shows that the standard difference-in-means estimators of offline benchmark evaluation and live A/B testing converge to the common-distribution and induced-distribution effects respectively, and that adaptivity is a common mechanism behind challenges such as reward hacking and novelty effects.",
      conceptsExplored: ["data-science-induced-distribution-evaluation-estimands","data-science-target-trial-estimand-specification","agent-user-simulator-fidelity-confound"],
    },
  ],
};
