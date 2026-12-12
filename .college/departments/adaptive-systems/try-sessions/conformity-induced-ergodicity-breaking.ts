/**
 * Conformity-Induced Ergodicity Breaking try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/conformity-induced-ergodicity-breaking
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const conformityInducedErgodicityBreakingSession: TrySessionDefinition = {
  id: "adaptive-systems-conformity-induced-ergodicity-breaking-first-steps",
  title: "When Agreement Stops Listening: A Conformity Threshold by Hand",
  description:
    "Iterate a one-line mean-field map for a group's average opinion and watch it stop following an external signal once peer imitation is strong enough. The map m <- tanh(s m + h) and all numbers are this session's illustration, not the cited paper's model.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Let m in [-1, 1] be the group's average opinion, h the external signal and s the social sensitivity, with update m <- tanh(s m + h). Start with no peer influence, s = 0, and compute the opinion for h = 0.2 and then for h = -0.2.",
      expectedOutcome:
        "With s = 0 the opinion is tanh(h): 0.197 for h = 0.2 and -0.197 for h = -0.2. The group mirrors the signal immediately and keeps no trace of its previous state.",
      hint: "For small arguments tanh(z) is close to z.",
      conceptsExplored: ["adaptive-systems-conformity-induced-ergodicity-breaking"],
    },
    {
      instruction:
        "Set s = 0.5 and h = 0.2. Iterate from m = 0.9 and from m = -0.9 until the value settles. Then reverse the signal to h = -0.2 and take one more step, then iterate to the new limit.",
      expectedOutcome:
        "Both starts converge to the same value, m = 0.365: peers amplify the signal (0.365 against 0.197 alone) but the limit is unique. After the reversal one step already gives m = -0.018, and the limit is -0.365. The sign of m follows the sign of h whatever the history.",
      hint: "The first iterate from m = 0 is 0.197, the second 0.290; keep going.",
      conceptsExplored: ["adaptive-systems-conformity-induced-ergodicity-breaking"],
    },
    {
      instruction:
        "Remove the signal, h = 0, and study m <- tanh(s m). Use the slope of the map at m = 0 to find the value of s at which m = 0 stops being stable, and find the limits reached from m = 0.1 and m = -0.1 when s = 2.",
      expectedOutcome:
        "The slope at 0 is s, so m = 0 is stable for s < 1 and unstable for s > 1: in this toy map the critical social sensitivity at vanishing signal is s = 1. For s = 2 the iteration converges to 0.958 from 0.1 and to -0.958 from -0.1. Two consensus states now exist with nothing external choosing between them.",
      hint: "A fixed point of a one-dimensional map is stable when the absolute slope there is below 1.",
      conceptsExplored: ["adaptive-systems-conformity-induced-ergodicity-breaking","adaptive-systems-mean-field-phase-transition-order"],
    },
    {
      instruction:
        "Keep s = 2 and apply h = 0.2 starting from m = 0.5; record the limit. Then reverse the signal to h = -0.2 and continue from that limit. Separately, start from m = -0.5 with h = -0.2.",
      expectedOutcome:
        "Under h = 0.2 the group settles at 0.973. After the reversal it moves only to 0.930: still strongly positive, now against the signal. The run started at -0.5 settles at -0.973 under the same h = -0.2. Same rule, same signal, two long-run answers fixed by history: this dependence on the starting state is what ergodicity breaking means here.",
      hint: "At m = 0.973 the peer term s m = 1.946 outweighs the signal -0.2 almost tenfold.",
      conceptsExplored: ["adaptive-systems-conformity-induced-ergodicity-breaking","adaptive-systems-tool-reliance-bistability"],
    },
    {
      instruction:
        "Measure adaptability. Alternate h between 0.2 and -0.2 every 50 steps for 400 steps, starting from the h = 0.2 limit, and count the fraction of steps on which m and h have the same sign, for s = 0.5 and for s = 2.",
      expectedOutcome:
        "For s = 0.5 the fraction is 1.0: m changes sign on the first step after every reversal. For s = 2 it is 0.5: m stays positive throughout, agreeing with the signal only during the half of the time the signal happens to be positive. The locked group is right exactly as often as a stopped clock.",
      hint: "A few lines of code suffice: one loop, Math.tanh or np.tanh, and a counter.",
      conceptsExplored: ["adaptive-systems-conformity-induced-ergodicity-breaking"],
    },
    {
      instruction:
        "Ask how strong a signal would unlock the s = 2 consensus. The positive state disappears where the map is tangent to the diagonal: s(1 - m^2) = 1. Solve for m, then compute the opposing signal size h_c = s m - atanh(m), and test h = -0.5 and h = -0.6 from the 0.973 state.",
      expectedOutcome:
        "Tangency is at m = sqrt(1/2) = 0.707, giving h_c = 1.414 - 0.881 = 0.533. With h = -0.5 the group stays positive (limit 0.802); with h = -0.6 it flips to -0.989. In this toy map the lock-in threshold therefore depends on signal strength: a group at s = 2 ignores signals weaker than about 0.53.",
      hint: "atanh(0.7071) = 0.8814.",
      conceptsExplored: ["adaptive-systems-conformity-induced-ergodicity-breaking","adaptive-systems-tool-reliance-bistability"],
    },
    {
      instruction:
        "Connect to the cited paper. State which features of the toy map correspond to its two phases, and list what the paper adds that a deterministic one-line map cannot show.",
      expectedOutcome:
        "Steps 2 and 5 at s = 0.5 show the ergodic phase, where agents collectively track the external signal; steps 4 and 5 at s = 2 show the non-ergodic phase of persistent consensus and reduced adaptability to external changes. The paper (arXiv 2507.06661, 2025) studies a stochastic imitation-based model in memory-less and memory-based implementations, finds that memory in decision-making smooths the transition and lowers the critical threshold, confirms the transition on various network structures, and discusses empirical methodologies for estimating the critical threshold.",
      hint: "The toy has no randomness, no memory and no network; those are exactly the paper's additions.",
      conceptsExplored: ["adaptive-systems-conformity-induced-ergodicity-breaking"],
    },
  ],
};
