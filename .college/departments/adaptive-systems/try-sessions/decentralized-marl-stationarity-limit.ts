/**
 * Decentralized MARL Stationarity Limit try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/decentralized-marl-stationarity-limit
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const decentralizedMarlStationarityLimitSession: TrySessionDefinition = {
  id: "adaptive-systems-decentralized-marl-stationarity-limit-first-steps",
  title: "Stationary but Not Optimal: Two Agents, One Shared Reward",
  description:
    "You build the smallest shared-reward game in which independent gradient learners stop at a joint policy that is stationary and not optimal, then watch an entropy term remove that stopping point. The game is this session's illustration, not the paper's model.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Start with what local information means. Put 5 agents on a line, numbered 1 to 5, each linked to its immediate neighbours. Count how many agents (itself included) agent 3 and agent 1 can see within k = 1 hop, and then within k = 2 hops.",
      expectedOutcome:
        "With k = 1, agent 3 sees 3 agents (2, 3, 4) and agent 1 sees 2 agents (1, 2). With k = 2, agent 3 sees all 5 and agent 1 sees 3 (1, 2, 3). With k = 1 no agent sees the whole network, and with k = 2 only the middle agent does, although the reward being maximized is the whole network's.",
      hint: "A k-hop neighbourhood is every agent reachable along at most k links.",
      conceptsExplored: ["adaptive-systems-decentralized-marl-stationarity-limit"],
    },
    {
      instruction:
        "Define a two-agent shared-reward game. Each agent picks action A or B; both receive 1 if both pick A, 2 if both pick B, and 0 if they differ. Let p1 and p2 be the probabilities that agents 1 and 2 pick B. Write the expected shared reward J(p1, p2) and evaluate it at the four corners.",
      expectedOutcome:
        "J = (1 - p1)(1 - p2) + 2 p1 p2 = 1 - p1 - p2 + 3 p1 p2. The corners give J(0,0) = 1, J(1,1) = 2 and J(1,0) = J(0,1) = 0, so the global optimum is both agents playing B with reward 2.",
      hint: "Multiply the probability of each joint action by its reward and add.",
      conceptsExplored: ["adaptive-systems-decentralized-marl-stationarity-limit"],
    },
    {
      instruction:
        "Compute each agent's own partial derivative of J and find the points where no agent can improve by a small change of its own probability, remembering that probabilities are confined to [0, 1].",
      expectedOutcome:
        "dJ/dp1 = 3 p2 - 1 and dJ/dp2 = 3 p1 - 1. At (1,1) both derivatives are 2, pushing against the upper bound: stationary. At (0,0) both are -1, pushing against the lower bound: also stationary. The interior point (1/3, 1/3) has zero gradient and J = 2/3. So (0,0) is stationary with reward 1, half the optimum.",
      hint: "At a boundary, a derivative that points out of the interval cannot be followed, so the point counts as stationary.",
      conceptsExplored: ["adaptive-systems-decentralized-marl-stationarity-limit","adaptive-systems-equilibrium-guarantees-versus-learning-dynamics"],
    },
    {
      instruction:
        "Run independent gradient ascent with step 0.1, clipping to [0, 1], from (0.2, 0.2) and from (0.5, 0.5). Write the first two iterates of each run and the limit. Then check what a single agent gains by leaving (0,0) alone.",
      expectedOutcome:
        "From (0.2, 0.2) the iterates are (0.16, 0.16), then (0.108, 0.108), and the run ends at (0,0). From (0.5, 0.5) they are (0.55, 0.55), then (0.615, 0.615), ending at (1,1). At (0,0) a lone deviation gives J(p1, 0) = 1 - p1, a loss; only a joint move to (1,1) reaches 2. Each agent optimizing independently cannot make that move.",
      hint: "The first gradient at (0.2, 0.2) is 3(0.2) - 1 = -0.4 for each agent; at (0.5, 0.5) it is +0.5.",
      conceptsExplored: ["adaptive-systems-decentralized-marl-stationarity-limit","adaptive-systems-soft-update-equilibrium-selection"],
    },
    {
      instruction:
        "See why a small gradient norm does not certify optimality. Parametrize p_i = 1/(1 + exp(-theta_i)), so dJ/dtheta_i = p_i (1 - p_i) dJ/dp_i. Evaluate the gradient norm and J at p1 = p2 = 0.01.",
      expectedOutcome:
        "Each component is 0.01 x 0.99 x (0.03 - 1) = -0.009603, so the gradient norm is about 0.0136, while J = 1 - 0.02 + 0.0003 = 0.9803, about 1.02 below the optimum 2. An approximate stationary point with small gradient norm can sit far from the best joint policy.",
      hint: "The norm of a two-component vector with equal entries g is |g| times the square root of 2.",
      conceptsExplored: ["adaptive-systems-decentralized-marl-stationarity-limit"],
    },
    {
      instruction:
        "Reshape the objective. Add an entropy bonus tau [H(p1) + H(p2)] with H(p) = -p ln p - (1 - p) ln(1 - p) and tau = 1. On the symmetric line p1 = p2 = p the stationarity condition is f(p) = 3p - 1 + tau ln((1 - p)/p) = 0. Show f is decreasing for tau = 1 and locate its root by bisection.",
      expectedOutcome:
        "f'(p) = 3 - tau/(p(1 - p)), and 1/(p(1 - p)) is at least 4, so with tau = 1 f is strictly decreasing and has one root, at p about 0.804. The stationary point near (0,0) is gone and every start reaches the same profile. Its original reward is J about 1.33: above the trapped value 1, below 2, the price of the bonus. With tau = 0.2 a root near p = 0.007 survives, so too little regularization leaves the trap.",
      hint: "The derivative of H is ln((1 - p)/p), which goes to plus infinity as p goes to 0, so the corner can no longer be stationary.",
      conceptsExplored: ["adaptive-systems-decentralized-marl-stationarity-limit","adaptive-systems-optimization-algorithms-as-feedback-systems"],
    },
    {
      instruction:
        "Connect the toy to the paper (arXiv 2611.04072, 2026). State in two sentences which part of your experiment mirrors its impossibility claim and which mirrors its remedy, and name what the paper proves that your toy does not.",
      expectedOutcome:
        "Steps 3 to 5 mirror the claim that decentralized policy optimization can generally be certified only up to stationarity; step 6 mirrors the claim that adding fixed-state entropy regularization reshapes the objective landscape. The paper works with networked average-reward MARL and k-hop information, and proves finite-sample convergence guarantees for a decentralized actor-critic algorithm with linear function approximation, none of which the two-agent toy establishes.",
      hint: "Your toy has one state and exact gradients; the paper's setting has sampled data and limited visibility into the global state.",
      conceptsExplored: ["adaptive-systems-decentralized-marl-stationarity-limit","adaptive-systems-transport-separation-cooperative-marl"],
    },
  ],
};
