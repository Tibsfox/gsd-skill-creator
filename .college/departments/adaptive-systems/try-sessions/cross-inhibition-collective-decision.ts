/**
 * Cross-Inhibition Collective Decision try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/cross-inhibition-collective-decision
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const crossInhibitionCollectiveDecisionSession: TrySessionDefinition = {
  id: "adaptive-systems-cross-inhibition-collective-decision-first-steps",
  title: "Deadlock or Decision: Two Opinion Rules Under Bias",
  description:
    "You write a small mean-field model of each opinion-change rule, add an individual bias, and compute where each one settles. The equations are this session's illustration of the two mechanisms, not the paper's generalised models.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Model direct-switch with two options. Let a be the fraction holding A and 1 - a the fraction holding B; a B-holder meeting an A-holder adopts A at rate qa, and the reverse happens at rate qb. Write da/dt, then take qa = 2, qb = 1 and find the fixed points and the rate at a = 0.5.",
      expectedOutcome:
        "da/dt = (qa - qb) a (1 - a) = a (1 - a). The fixed points are a = 0 and a = 1; the rate at a = 0.5 is 0.25, positive for every a strictly between 0 and 1, so the swarm reaches full consensus on the better option A. Without bias, direct-switch works.",
      hint: "Encounters between an A-holder and a B-holder occur in proportion to a(1 - a); count the gain and the loss for A.",
      conceptsExplored: ["adaptive-systems-cross-inhibition-collective-decision"],
    },
    {
      instruction:
        "Add an asocial bias: every agent, ignoring its peers, flips to the other opinion at rate eps. Write the new da/dt. Solve for the resting point when the options are equally good (qa = qb), and again when qa - qb = 1 and eps = 0.5.",
      expectedOutcome:
        "da/dt = (qa - qb) a (1 - a) + eps (1 - 2a). With equal qualities this is eps (1 - 2a): from any start the swarm goes to a = 0.5 and stays, a deadlock. With qa - qb = 1 and eps = 0.5 the equation is 0.5 - a^2 = 0, so a is about 0.707: a 71 to 29 split in place of a consensus, although A is better.",
      hint: "Flips move mass from A to B at rate eps a and from B to A at rate eps (1 - a).",
      conceptsExplored: ["adaptive-systems-cross-inhibition-collective-decision","adaptive-systems-conformity-induced-ergodicity-breaking"],
    },
    {
      instruction:
        "Now model cross-inhibition with equal qualities. Fractions a and b are committed and u = 1 - a - b is uncommitted. An uncommitted agent meeting a committed one is recruited (rate 1); a committed agent meeting one of the other opinion becomes uncommitted (rate 1). Write da/dt and db/dt and find the symmetric fixed point a = b.",
      expectedOutcome:
        "da/dt = a u - a b and db/dt = b u - a b. Setting a = b = x gives x (1 - 2x) - x^2 = x (1 - 3x) = 0, so the symmetric fixed point is a = b = u = 1/3: a third for each option and a third uncommitted.",
      hint: "Each committed fraction gains by recruiting from u and loses by being inhibited by the other.",
      conceptsExplored: ["adaptive-systems-cross-inhibition-collective-decision"],
    },
    {
      instruction:
        "Test whether that tie is stable. Subtract the two equations to get the dynamics of the difference d = a - b, and evaluate its growth rate at the symmetric point.",
      expectedOutcome:
        "The a b terms cancel and d' = u d. At the symmetric point u = 1/3, so any small lead grows exponentially at rate 1/3: the tie is unstable and the swarm commits to one option even though the two are equally good. The uncommitted pool is what amplifies a lead, since the majority recruits from it faster.",
      hint: "Compute (a u - a b) - (b u - a b) and factor.",
      conceptsExplored: ["adaptive-systems-cross-inhibition-collective-decision","adaptive-systems-higher-order-interaction-symmetry-breaking"],
    },
    {
      instruction:
        "Add the same asocial flips to cross-inhibition: da/dt = a u - a b + eps (b - a), and symmetrically for b. Recompute the growth rate of d at the tie, find the largest eps for which the tie is still unstable, and for eps = 0.05 solve for the asymmetric resting state.",
      expectedOutcome:
        "The symmetric fixed point is unchanged and d' = (u - 2 eps) d, so the rate at the tie is 1/3 - 2 eps, positive whenever eps is below 1/6. For eps = 0.05 the rate is about 0.233, and the resting state has u = 2 eps = 0.1, a + b = 0.9 and a b = 0.045, giving a about 0.847 and b about 0.053. The same bias that pins direct-switch at 50 to 50 leaves cross-inhibition with an 85 percent majority. At eps of 1/6 or more this toy also stays tied.",
      hint: "At the resting state d is not zero, so u must equal 2 eps; then use the sum equation (a + b) u = 2 a b.",
      conceptsExplored: ["adaptive-systems-cross-inhibition-collective-decision","adaptive-systems-tool-reliance-bistability"],
    },
    {
      instruction:
        "Confirm by simulation. Integrate both models with Euler steps of 0.01 from a slightly uneven start (a = 0.34, b = 0.33 for cross-inhibition; a = 0.9 for direct-switch), with equal qualities and eps = 0.05, to time 400.",
      expectedOutcome:
        "Direct-switch decays from 0.9 to a = 0.5. Cross-inhibition leaves the near-tie and settles at about (a, b, u) = (0.847, 0.053, 0.100), matching step 5. Starting cross-inhibition instead with b slightly ahead gives the mirror image, so which option wins is decided by the early lead when qualities are equal.",
      hint: "Update a and b from the same old values in each step, then recompute u = 1 - a - b.",
      conceptsExplored: ["adaptive-systems-cross-inhibition-collective-decision"],
    },
    {
      instruction:
        "Connect to the paper (arXiv 2509.07561, 2025). In two sentences, say which of your results agree in kind with its reported findings and what its study covers that your two-option toy does not.",
      expectedOutcome:
        "Your direct-switch model selects the best option without bias and stalls once flips are added, in line with the report that its performance deteriorates once asocial biases are introduced, often resulting in decision deadlocks; your cross-inhibition model keeps a clear majority over a range of bias, in line with the reported robustness across a wide range of biased conditions. The paper treats n discrete options, robots that frequently make sensing errors, and generalised mean-field models with asocial biases, and also reports speed, cohesion and scalability.",
      hint: "Your bias was one symmetric flip rate; the paper considers asocial biases more generally.",
      conceptsExplored: ["adaptive-systems-cross-inhibition-collective-decision","adaptive-systems-trust-weighted-bregman-consensus"],
    },
  ],
};
