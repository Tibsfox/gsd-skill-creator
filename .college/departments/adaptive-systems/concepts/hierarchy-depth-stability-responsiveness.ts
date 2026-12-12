/**
 * Hierarchy Depth Stability Responsiveness -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel B — Control-Theoretic Roots wing).
 *
 * Source: arXiv:2611.33566 (2026).
 *
 * @module departments/adaptive-systems/concepts/hierarchy-depth-stability-responsiveness
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 90 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const hierarchyDepthStabilityResponsiveness: RosettaConcept = {
  id: "adaptive-systems-hierarchy-depth-stability-responsiveness",
  name: "Hierarchy Depth Stability Responsiveness",
  domain: 'adaptive-systems',
  description:
    "A population that compares its environment with its expectations, and whose collective verdict revises the rules producing the next state, closes a feedback loop whose gain is how strongly a verdict moves the rules. In a discrete-time loop, a gain large enough to push the correction multiplier through minus one makes every correction overshoot, so the state alternates and stability is lost. McCaul builds adaptive normal forms, global macroscale dynamics coupled to a population of stochastic agents, and shows that the same statistics responsible for 'the wisdom of the crowd' also supply this loop gain (arXiv 2611.33566, 2026). The paper derives the critical gain analytically and shows its dependence on the population size N; beyond it, the system loses stability through a flip bifurcation. Hierarchialising the system avoids the instability with a required depth that scales logarithmically with N, but signals travelling up the hierarchy are suppressed exponentially with layer depth, so stability is bought with responsiveness; treating each layer as a real-space renormalisation step classifies its dynamical phases. Distinct from conformity-induced ergodicity breaking, where a critical social sensitivity locks a group into consensus, this concept treats crowd aggregation as a destabilising loop gain and hierarchy depth as its remedy.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python makes the loop a few lines of NumPy: a state x, N agents drawing noisy readings from numpy.random.default_rng, a majority verdict from np.sign of the summed votes, and an update x -= step*verdict. Sweeping N and plotting late-time orbits with matplotlib shows a noisy fixed point giving way to period-two alternation, and plotting the depth needed against np.log10(N), with the product of per-layer pass fractions, shows the trade-off.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ the verdict loop is a tight iteration over a std::vector<double> of agent readings filled from std::normal_distribution, the verdict counted with std::count_if and the next state set by one multiply-add. A function returning the multiplier 1 - g lets a test assert stability when |1 - g| < 1, and a recursive Layer struct over m children computes depth as ceil(log(N)/log(m)) and the upward signal as std::pow(a, depth).",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the hierarchy is a nested list: a leaf is an agent's vote, a node is a list of m children, and a recursive (verdict tree) returns the majority of its children's verdicts, so depth is the nesting level. Iterating (lambda (x) (- x (* g x))) from x = 1 shows decay, damped alternation, a two-cycle at g = 2 and growth beyond it, and (expt a depth) gives the attenuation reaching the top.",
    }],
  ]),
  relationships: [
    {
      type: "analogy",
      targetId: "adaptive-systems-conformity-induced-ergodicity-breaking",
      description: "Both find a critical feedback strength in a population loop: positive peer feedback past its threshold locks a group into consensus, while here the aggregated verdict's gain past its critical value makes the loop overshoot and flip.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-pivotal-vote-credit-assignment",
      description: "Both study opinions aggregated recursively up a hierarchy: pivotal-vote credit assignment rewards members whose vote decides every group above them, while this concept weighs the stability that hierarchy depth buys against the upward signal it attenuates.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-optimization-algorithms-as-feedback-systems",
      description: "Gradient descent on a quadratic of curvature L has multiplier one minus step times L, alternates in sign once the step exceeds 1/L and diverges in growing oscillation once it exceeds 2/L; the crowd loop flips the same way when its aggregation gain passes critical.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-delay-connectivity-oscillation-threshold",
      description: "Both locate where a feedback network starts to oscillate: there coupling strength and delay jointly set the threshold, while here the gain supplied by aggregating a population sets a critical value that depends on its size N.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
