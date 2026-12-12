/**
 * Uncoupled Learning Simultaneous Stabilization try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/uncoupled-learning-simultaneous-stabilization
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const uncoupledLearningSimultaneousStabilizationSession: TrySessionDefinition = {
  id: "adaptive-systems-uncoupled-learning-simultaneous-stabilization-first-steps",
  title: "Learning a Mixed Equilibrium as Decentralized Stabilization",
  description:
    "Starting from matching pennies, see why plain replicator learning circles the mixed equilibrium, how one auxiliary state can damp the circling, and why one fixed controller cannot always stabilize two plants. The session ends at the existence and non-universality results of Toonsi and Shamma (arXiv 2506.10874, 2025).",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "In matching pennies player 1 wins +1 when the coins match and -1 otherwise, and player 2 receives the negative. Let x and y be the probabilities that players 1 and 2 play Heads. Compute each player's payoff advantage of Heads over Tails and find the Nash equilibrium.",
      expectedOutcome:
        "Player 1's advantage of Heads is (2y - 1) - (1 - 2y) = 4y - 2 and player 2's is 2 - 4x. Each player is indifferent only when the other mixes evenly, so the unique equilibrium is x = y = 1/2: isolated and completely mixed.",
      hint: "In a completely mixed equilibrium each player's mix makes the other indifferent between its actions.",
      conceptsExplored: ["adaptive-systems-uncoupled-learning-simultaneous-stabilization"],
    },
    {
      instruction:
        "Write first-order replicator dynamics x' = x(1 - x)(4y - 2), y' = y(1 - y)(2 - 4x). Linearize at (1/2, 1/2), find the eigenvalues, and check that V = ln x + ln(1 - x) + ln y + ln(1 - y) is constant along solutions.",
      expectedOutcome:
        "With x(1 - x) = 1/4 at the equilibrium the Jacobian is [[0, 1], [-1, 0]] with eigenvalues +i and -i. dV/dt = (1 - 2x)(4y - 2) + (1 - 2y)(2 - 4x) = 0, so trajectories stay on closed level curves of V and circle the equilibrium without converging.",
      hint: "Each player's rule uses only its own payoff advantage, so the learner is uncoupled; what it lacks is any internal state beyond the strategy itself.",
      conceptsExplored: ["adaptive-systems-uncoupled-learning-simultaneous-stabilization","adaptive-systems-equilibrium-guarantees-versus-learning-dynamics"],
    },
    {
      instruction:
        "Give player 1 alone a higher-order rule that adds derivative action on its own payoff signal, x' = x(1 - x)[(4y - 2) + kappa d/dt(4y - 2)], with the derivative estimated by an auxiliary filter state; player 2 keeps the plain replicator. Treating the estimate as exact, linearize at (1/2, 1/2) and find the eigenvalues for kappa = 1.",
      expectedOutcome:
        "In deviations from 1/2, x' = y + kappa y' and y' = -x, so x' = y - kappa x. The matrix [[-kappa, 1], [-1, 0]] has characteristic polynomial lambda^2 + kappa lambda + 1, and for kappa = 1 the eigenvalues are -0.5 ± 0.866i: the equilibrium is now locally asymptotically stable, and it is still a rest point because the added term vanishes there.",
      hint: "Player 1 observes only its own payoff stream, whose rate of change carries information about player 2's motion; reading it needs memory, which the auxiliary state supplies. With a first-order filter of time constant tau in place of the exact derivative, the linearization has three states and characteristic polynomial lambda^3 + lambda^2/tau + (1 + kappa/tau) lambda + 1/tau, which is Hurwitz for every kappa, tau > 0.",
      conceptsExplored: ["adaptive-systems-uncoupled-learning-simultaneous-stabilization"],
    },
    {
      instruction:
        "Recast the loop in control terms. Name the plant, the controllers, the controller states and the information constraint, and say what 'the dynamics learn the equilibrium' means in this language.",
      expectedOutcome:
        "The plant is the game's payoff map from the strategy profile to each player's payoff signal; each player's rule is a controller whose states are its strategy plus auxiliary states; the constraint is block-diagonal, since controller i reads only player i's payoffs. Learning the mixed equilibrium means it is a locally asymptotically stable rest point of the closed loop: decentralized feedback stabilization.",
      hint: "Uncoupled means no access to the opponents' utilities, the same restriction as a decentralized controller that sees only its local measurement.",
      conceptsExplored: ["adaptive-systems-uncoupled-learning-simultaneous-stabilization","adaptive-systems-optimization-algorithms-as-feedback-systems","adaptive-systems-decentralized-marl-stationarity-limit"],
    },
    {
      instruction:
        "Test one controller on two plants, P1(s) = 1/(s - 1) and P2(s) = -1/(s - 1), under negative feedback. First try a static gain k, then any proper controller C = n/d, whose closed-loop characteristic polynomials are (s - 1)d + n and (s - 1)d - n.",
      expectedOutcome:
        "A static gain gives closed-loop poles 1 - k and 1 + k, so P1 needs k > 1 and P2 needs k < -1: impossible. For a proper C both polynomials share the leading coefficient of (s - 1)d, yet at s = 1 they take the values n(1) and -n(1); a stable polynomial is nonzero at s = 1 with the sign of its leading coefficient, so both cannot be stable. No proper linear controller stabilizes both plants.",
      hint: "Factor a stable polynomial over its roots r with Re r < 0: real roots give 1 - r > 0 and complex pairs give |1 - r|^2 > 0. This toy is textbook material, not the paper's construction.",
      conceptsExplored: ["adaptive-systems-uncoupled-learning-simultaneous-stabilization"],
    },
    {
      instruction:
        "Combine steps 3 to 5. Why does a rule that learns the equilibrium of one game carry no promise for another game, and what would a universal learning rule have to achieve in control terms?",
      expectedOutcome:
        "A learning rule is a fixed controller and each game is a different plant, so a universal rule would have to stabilize the mixed equilibria of all games at once: a simultaneous-stabilization problem. Step 5 shows such a problem can be infeasible even when each plant alone is stabilizable.",
      hint: "Each plant in step 5 is stabilizable by itself, with k > 1 or k < -1; only the demand for one shared controller fails.",
      conceptsExplored: ["adaptive-systems-uncoupled-learning-simultaneous-stabilization"],
    },
    {
      instruction:
        "Compare your conclusions with what the cited paper proves.",
      expectedOutcome:
        "The abstract establishes a link between uncoupled learning and feedback stabilization with decentralized control, shows that for any finite game with an isolated completely mixed-strategy NE there exist higher-order uncoupled learning dynamics that lead (locally) to that NE, and constructs two games such that any higher-order dynamics that learn the completely mixed-strategy NE of one can never learn that of the other. It also relates the Asymptotic Best Response property to an internal stability condition and treats a bandit version of higher-order replicator dynamics.",
      hint: "Step 3 is a per-game design of the kind the existence result guarantees; the paper reaches its non-universality result through simultaneous stabilization, the concept that steps 5 and 6 illustrate.",
      conceptsExplored: ["adaptive-systems-uncoupled-learning-simultaneous-stabilization","adaptive-systems-equilibrium-guarantees-versus-learning-dynamics"],
    },
  ],
};
