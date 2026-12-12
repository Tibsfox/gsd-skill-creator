/**
 * Verdict-Only Messaging Echo Chambers -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel D — Biological Roots wing).
 *
 * Source: arXiv:2604.23408 (2026).
 *
 * @module departments/adaptive-systems/concepts/verdict-only-messaging-echo-chambers
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 82 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const verdictOnlyMessagingEchoChambers: RosettaConcept = {
  id: "adaptive-systems-verdict-only-messaging-echo-chambers",
  name: "Verdict-Only Messaging Echo Chambers",
  domain: 'adaptive-systems',
  description:
    "A group tracking a changing environment combines each member's private observations with social information from partners. When members see only their partners' discrete actions, verdicts that keep the direction of a belief and drop its strength, or attend to only a few partners at a time, a self-reinforcing loop can form: homogeneous messages are received and passed on, social input outweighs fresh private evidence, and the group stops following the world, much as in an information cascade. Kong, Leonard and Hein (arXiv 2604.23408, 2026) show with methods from nonlinear dynamics that either constraint can cause collective accuracy to become extremely sensitive to the weight individuals place on the information they receive from others, through the spontaneous formation of echo chamber-like states that lock collectives in and prevent them from tracking changes in the environment. The effect appears in generic models and in models of neural circuits, eusocial insect colonies and mobile animal groups, and the authors identify biologically plausible mechanisms through which individuals may reduce the risk without requiring fine-tuning parameters. Distinct from conformity-induced ergodicity breaking, which places lock-in above a critical strength of social imitation, this concept traces the knife-edge to the message format and the attention limit themselves.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python simulates the loop with numpy: agents on a ring hold a private log-likelihood ratio from a 70%-reliable signal, and each round sets verdict = np.sign(llr + w * neighbour_verdicts.sum(axis=1)). Flipping the true state halfway and sweeping w with np.linspace shows the knife-edge: below w = 0.424 agents follow their fresh signals, above it unanimous neighbours freeze the old verdict and accuracy collapses.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ stores verdicts in a std::vector<int8_t> of +1 and -1 and each agent's attention list in a std::vector<std::vector<int>>. Each step draws fresh signals with std::bernoulli_distribution, computes llr + w times the sum of attended verdicts, and writes the sign into a second buffer for synchronous updates. Counting rounds until the group follows a switched environment, as attention size k and weight w vary, maps where lock-in begins.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "Lisp makes a message a symbol, :left or :right, so the information loss is visible in the data: a verdict list carries no confidence. (count :right msgs) tallies verdicts while (reduce #'+ llrs) pools evidence; on the ratios (3.0 -0.5 -0.5) pooling gives +2.0, so :right, while the verdict majority is :left, the gap that lets homogeneous verdicts outvote private evidence and recirculate an old consensus.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-conformity-induced-ergodicity-breaking",
      description: "Conformity-induced ergodicity breaking places lock-in above a critical strength of peer imitation; verdict-only messaging adds that passing actions instead of evidence, or attending to few partners, itself creates the self-reinforcing states.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-trust-weighted-bregman-consensus",
      description: "Trust-weighted Bregman consensus lets agents exchange full estimates and average them under unequal trust; verdict-only messaging shows what goes wrong when only discrete verdicts travel, so homogeneous messages can outvote private evidence.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-tool-reliance-bistability",
      description: "Both are self-reinforcing loops: in tool reliance outsourcing erodes the competence that would end reliance, and here leaning on social verdicts silences the private evidence that would break an outdated consensus.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-majority-sample-time-tradeoff",
      description: "h-Majority treats convergence of sampled discrete opinions as the goal and trades sample size against rounds; verdict-only messaging shows the same lock-in becomes a failure once the environment changes after consensus.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
