/**
 * Hierarchy Depth Stability Responsiveness try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/hierarchy-depth-stability-responsiveness
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const hierarchyDepthStabilityResponsivenessSession: TrySessionDefinition = {
  id: "adaptive-systems-hierarchy-depth-stability-responsiveness-first-steps",
  title: "Hierarchy Depth: Buying Stability with Responsiveness",
  description:
    "Start from a one-line feedback loop whose gain decides between convergence, oscillation and divergence, let a crowd supply that gain, and see why layering the crowd restores stability at the price of a fading upward signal, the trade-off McCaul classifies (arXiv 2611.33566, 2026).",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take the discrete loop x(t+1) = x(t) - g*x(t), where x is the gap between the outcome and the population's expectation and g is how strongly the collective verdict corrects the rules. Start at x(0) = 1 and iterate three steps for g = 0.5, 1.5, 2 and 2.5.",
      expectedOutcome:
        "g = 0.5 gives 1, 0.5, 0.25, 0.125 (monotone decay); g = 1.5 gives 1, -0.5, 0.25, -0.125 (decaying alternation); g = 2 gives 1, -1, 1, -1 (a sustained two-cycle); g = 2.5 gives 1, -1.5, 2.25, -3.375 (growing alternation). The multiplier 1 - g decides everything: the loop is stable exactly when |1 - g| < 1, that is 0 < g < 2.",
      hint: "Every step multiplies x by the same number 1 - g; ask when repeated multiplication shrinks a value and when it flips its sign.",
      conceptsExplored: ["adaptive-systems-hierarchy-depth-stability-responsiveness","adaptive-systems-optimization-algorithms-as-feedback-systems"],
    },
    {
      instruction:
        "At g = 2 the multiplier passes through -1. Explain why this loss of stability is called a flip (period-doubling) bifurcation, and contrast it with a loss of stability in which the multiplier passes through +1.",
      expectedOutcome:
        "At multiplier -1 each correction overshoots by exactly the size of the gap, so the state alternates between +x and -x: a period-two orbit is born as the fixed point loses stability. A multiplier crossing +1 loses stability without alternation, as in saddle-node or pitchfork bifurcations. The failure here is overcorrection, not sluggishness: a verdict that corrects too hard makes the system swing.",
      hint: "Look at the sign of the multiplier: a negative multiplier reverses the gap at every step.",
      conceptsExplored: ["adaptive-systems-hierarchy-depth-stability-responsiveness"],
    },
    {
      instruction:
        "Let each of N agents read the gap with independent noise of standard deviation 1, and find the standard deviation of the crowd's average reading for N = 100 and N = 10,000. Then take a toy rule of your own, not the paper's normal form, in which a majority verdict gives loop gain g = 0.1*sqrt(N), and find g and the multiplier for N = 100, 400 and 900.",
      expectedOutcome:
        "The average's standard deviation is 1/sqrt(N): 0.1 for N = 100 and 0.01 for N = 10,000, the wisdom of the crowd. In the toy rule g = 1 at N = 100 (multiplier 0, the gap is corrected in one step), g = 2 at N = 400 (multiplier -1, the flip) and g = 3 at N = 900 (multiplier -2, growing alternation). The sharpening that makes the verdict reliable also makes it decisive, so a large enough crowd overcorrects.",
      hint: "A majority of N noisy votes swings from 'too low' to 'too high' across a band of gaps whose width shrinks like 1/sqrt(N), so its response to a small gap grows like sqrt(N).",
      conceptsExplored: ["adaptive-systems-hierarchy-depth-stability-responsiveness"],
    },
    {
      instruction:
        "Keep every aggregation group at m = 100 members, so that in the toy rule no single verdict has gain above 1, and stack groups of groups. Count the layers L needed to cover N = 10^4, 10^6 and 10^8 agents.",
      expectedOutcome:
        "L = log_100 N gives 2, 3 and 4 layers: one more layer each time the population grows a hundredfold, so the depth needed grows logarithmically in N. That is the same scaling the paper derives for its adaptive normal forms, which it offers as a dynamical justification of the logarithmic depth bounds used in organisational economics.",
      hint: "Each layer divides the number of units still to be aggregated by m.",
      conceptsExplored: ["adaptive-systems-hierarchy-depth-stability-responsiveness","adaptive-systems-pivotal-vote-credit-assignment"],
    },
    {
      instruction:
        "Suppose, again as a toy, that each layer passes upward only half of a deviation it receives. What fraction of a grassroots deviation reaches the top for L = 2, 3 and 4, and how does that fraction scale with N when L = log_100 N?",
      expectedOutcome:
        "The top receives 0.25, 0.125 and 0.0625 of the deviation. Exponential loss per layer combined with logarithmic depth gives a power law in N: 0.5^(log_100 N) = N^(log_100 0.5), about N^(-0.15), so each hundredfold growth of the population halves how strongly a grassroots signal registers at the top. Stability has been bought with responsiveness.",
      hint: "Use the identity a^(log_m N) = N^(log_m a), and log_100 0.5 = log10(0.5)/2.",
      conceptsExplored: ["adaptive-systems-hierarchy-depth-stability-responsiveness"],
    },
    {
      instruction:
        "Read the abstract of arXiv 2611.33566 and sort your toy results into what the paper derives for its adaptive normal forms and what it adds beyond them, including the role of renormalisation.",
      expectedOutcome:
        "The paper derives the critical gain analytically with its dependence on N, the loss of stability through a flip bifurcation, a required hierarchy depth that scales logarithmically with N, and upward signals suppressed exponentially with layer depth. It adds that treating each layer as a real-space renormalisation step leads to a general classification scheme for the dynamical phases of a hierarchical adaptive system, draws connections to Transformers and generative diffusion, and shows that the predicted phase transitions can be observed at finite sampling. Your toy rules reproduce the shape of the trade-off, not the paper's model.",
      hint: "Each layer replaces a block of agents by one effective agent, which is the move a real-space renormalisation step makes; iterating it asks where the effective dynamics flows.",
      conceptsExplored: ["adaptive-systems-hierarchy-depth-stability-responsiveness"],
    },
  ],
};
