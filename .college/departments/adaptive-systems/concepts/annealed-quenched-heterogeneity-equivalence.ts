/**
 * Annealed Quenched Heterogeneity Equivalence -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel A — Behavioural Roots wing).
 *
 * Source: arXiv:2507.03665 (2025).
 *
 * @module departments/adaptive-systems/concepts/annealed-quenched-heterogeneity-equivalence
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 96 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const annealedQuenchedHeterogeneityEquivalence: RosettaConcept = {
  id: "adaptive-systems-annealed-quenched-heterogeneity-equivalence",
  name: "Annealed Quenched Heterogeneity Equivalence",
  domain: 'adaptive-systems',
  description:
    "Agents each hold one of two states, can switch by more than one update rule, and differ in how often they use each rule. That preference can be quenched, fixed for each agent, or annealed, redrawn at every update. In a mean-field description annealed diversity averages out: every agent acts like one with the mean preference, so the fraction of agents in a state obeys a single equation. Quenched diversity in general does not, because each preference class carries its own fraction and the population average need not close; the extra dimensions are what can let oscillations appear. Jędrzejewski and Mendes build a framework for binary-choice dynamics in which agents select between two mechanisms by a preference drawn from an arbitrary distribution (arXiv 2507.03665, 2025). They identify a constraint on transition probabilities that makes annealed and quenched dynamics equivalent, and show that when it holds the quenched dynamics reduces to a one-dimensional system, ruling out oscillatory behavior that may otherwise emerge. Distinct from conformity-induced ergodicity breaking, which finds a social-sensitivity threshold in a homogeneous imitating population, this concept makes heterogeneity of agent preferences the variable and says when it can be averaged away.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python a NumPy array holds each agent's chance of using mechanism A, drawn once with rng.beta for the quenched run and redrawn every sweep for the annealed run, and a boolean array holds the states. scipy.integrate.solve_ivp integrates one rate equation per preference class; the script reports whether the class average matches the single annealed equation and whether np.ptp of the late-time fraction is near zero.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ the population is a std::vector<uint8_t> of states beside a std::vector<double> of preferences; std::mt19937 with std::bernoulli_distribution picks the mechanism at each update, redrawing the preference in annealed mode. A second routine builds the Jacobian of the K-class rate equations as an Eigen::MatrixXd and uses EigenSolver to look for complex eigenvalue pairs, the linear sign of possible oscillation.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp each mechanism is a pair of rate closures, (lambda (x) ...) for switching up and for switching down, and a preference class is a cons of weight and preference. A short function maps over the classes to build each class's rate equation as an s-expression, sums them, and checks whether the sum depends on the classes only through the population fraction x, comparing (+ a-up a-down) with (+ b-up b-down) on a grid.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-conformity-induced-ergodicity-breaking",
      description: "Conformity-induced ergodicity breaking studies two-opinion agents balancing peer imitation against a noisy signal in a homogeneous population; this concept keeps the binary choice and asks when differences between agents change the collective outcome.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-mean-field-phase-transition-order",
      description: "Both rest on a mean-field picture in which the population average feeds back on every agent; this concept asks when per-class averages in a heterogeneous population collapse into one aggregate equation.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-exact-oscillator-population-reduction",
      description: "Both ask when a large population's dynamics reduces exactly to very few variables: coupled oscillators for suitable couplings, binary-choice agents with quenched preferences when the transition probabilities satisfy an equivalence constraint.",
    },
    {
      type: "dependency",
      targetId: "math-sharp-propagation-of-chaos",
      description: "The per-class rate equations used to compare annealed and quenched dynamics are a mean-field description, and propagation of chaos is the principle that justifies replacing many interacting agents by such a description.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
