/**
 * Cue-Driven Synchronization Recall try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/cue-driven-synchronization-recall
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const cueDrivenSynchronizationRecallSession: TrySessionDefinition = {
  id: "adaptive-systems-cue-driven-synchronization-recall-first-steps",
  title: "Cue-Driven Recall: Synchronize Into the Basin Head",
  description:
    "You compute how a driven system forgets its start, size a minimum cue from a synchronization rate and a basin-head radius, and use the uncertainty exponent to see why a long enough cue makes recall reliable even from riddled-like regions of a basin.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take the driven scalar response x_{t+1} = 0.5 x_t + u_t. Run two copies, one from x_0 = 1 and one from x_0 = 0, under the same input sequence u_t, and write their difference after t steps.",
      expectedOutcome:
        "The difference obeys d_{t+1} = 0.5 d_t, so d_t = 0.5^t whatever the inputs; after 10 steps it is about 0.00098. The state has forgotten where it started and become a function of the input history alone, generalized synchronization in its simplest form, at a rate of ln 2 ≈ 0.693 per step.",
      hint: "Subtract the two update equations: the shared input cancels.",
      conceptsExplored: ["adaptive-systems-cue-driven-synchronization-recall","adaptive-systems-graded-information-processing-capacity"],
    },
    {
      instruction:
        "Suppose every state within R = 0.01 of the cued attractor is safe, the basin head, and the cue starts the state at distance 1 from where it is driving it. Find the shortest cue length n with 0.5^n < 0.01. Repeat with R = 0.005, and with the contraction factor 0.25 in place of 0.5.",
      expectedOutcome:
        "n = 7, since 0.5^7 ≈ 0.0078 is below 0.01 and 0.5^6 ≈ 0.0156 is not. Halving the head radius adds one step (n = 8), and the faster rate ln 4 from factor 0.25 cuts the cue to n = 4. In this toy the minimum cue length is ln(start distance / head radius) divided by the synchronization rate, an illustration of the kind of relation at stake, not a formula taken from the paper.",
      hint: "Take logarithms: n > ln(1/R) / ln(1/0.5).",
      conceptsExplored: ["adaptive-systems-cue-driven-synchronization-recall"],
    },
    {
      instruction:
        "Let f(eps) be the fraction of starting states whose final attractor changes when the start is perturbed by eps, with f proportional to eps^alpha (alpha is the uncertainty exponent). Compare a smooth basin boundary, alpha = 1, with a region where alpha = 0.1: by what factor does f fall when eps shrinks tenfold, and by how much must eps shrink to halve f?",
      expectedOutcome:
        "With alpha = 1, a tenfold gain in precision cuts f tenfold and halving eps halves f. With alpha = 0.1, a tenfold gain cuts f only by a factor 10^0.1 ≈ 1.26, and halving f needs eps to shrink by 2^10 = 1024. An exponent near zero means extra precision barely helps: from such starts the attractor reached is effectively unpredictable at finite precision.",
      hint: "Solve (eps2/eps1)^alpha = 1/2 for the ratio eps1/eps2.",
      conceptsExplored: ["adaptive-systems-cue-driven-synchronization-recall","adaptive-systems-lorenz-predictability-limit"],
    },
    {
      instruction:
        "Combine steps 2 and 3. Explain why a start in a region with alpha near zero does not defeat recall once the cue lasts long enough, and what goes wrong when the cue is cut short.",
      expectedOutcome:
        "During the cue the state forgets its start at the synchronization rate, so after enough steps it lies within the head radius wherever it began, and the final attractor no longer depends on the start's unpredictable position. A cue shorter than the minimum can leave the state outside the head, possibly in a tentacle, where the outcome remains at the mercy of finite-precision differences in the start.",
      hint: "Ask which quantity the final attractor depends on after the cue: the start or the cue.",
      conceptsExplored: ["adaptive-systems-cue-driven-synchronization-recall","adaptive-systems-attractor-bifurcation-memory-formation"],
    },
    {
      instruction:
        "In numpy, build a 200-unit echo-state network r_{t+1} = tanh(W r_t + W_in u_t) with W scaled so its largest singular value is 0.8. Drive two copies from different random starts with the same random cue for 30 steps and plot the log of the distance between them against time.",
      expectedOutcome:
        "The log-distance stays below a straight line of slope ln 0.8 ≈ -0.223 per step: because tanh is 1-Lipschitz, each step shrinks the gap by at least a factor 0.8, so after 20 steps it is at most 0.8^20 ≈ 0.0115 of its starting value. The fitted synchronization rate is therefore at least 0.223 per step; this contraction is what a cue uses to erase the start.",
      hint: "|tanh(a) - tanh(b)| <= |a - b| componentwise, and the shared input term cancels inside the difference.",
      conceptsExplored: ["adaptive-systems-cue-driven-synchronization-recall","adaptive-systems-internal-model-principle-observers"],
    },
    {
      instruction:
        "Read the abstract of arXiv 2609.01914 and map your toy pieces onto its findings: the basin shape, the uncertainty exponent in the tentacles, the role of the cue, the relation it derives, and the networks it checks beyond reservoir computing.",
      expectedOutcome:
        "The paper finds an octopus-like basin, a robust head near the attractor and thin, intertwined tentacles spanning state space; tentacular initial states yield near-zero uncertainty exponents, making the recalled memory effectively unpredictable at finite precision. Cue-driven generalized synchronization bypasses this by driving the system into the robust basin head, yielding a quantitative relation linking minimum cue duration, synchronization rate and basin-head radius, and trained recurrent neural networks exhibit similar geometry.",
      hint: "Your step 2 count plays the role of the minimum cue duration; the paper's own relation is stated only in words in the abstract.",
      conceptsExplored: ["adaptive-systems-cue-driven-synchronization-recall","adaptive-systems-eigenphase-decoherence-dynamical-memory-capacity"],
    },
  ],
};
