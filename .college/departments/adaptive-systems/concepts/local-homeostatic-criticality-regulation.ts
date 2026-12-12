/**
 * Local Homeostatic Criticality Regulation -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel D — Biological Roots wing).
 *
 * Source: arXiv:2608.28431 (2026).
 *
 * @module departments/adaptive-systems/concepts/local-homeostatic-criticality-regulation
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 100 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const localHomeostaticCriticalityRegulation: RosettaConcept = {
  id: "adaptive-systems-local-homeostatic-criticality-regulation",
  name: "Local Homeostatic Criticality Regulation",
  domain: 'adaptive-systems',
  description:
    "A deep network carries activity and perturbations through many layers: if the layers amplify them on average the network is supercritical and perturbations grow with depth, if they damp them it is subcritical and signals fade, and at the critical point between, activity is passed on at constant size. Homeostatic plasticity is negative feedback holding a neuron's activity near a set point. Simon Vock and Christian Meisel (arXiv 2608.28431, 2026) show that the global dynamical state of a deep neural network can be autonomously regulated by purely local homeostatic plasticity: individual synapses are strengthened or weakened using only the activity of their postsynaptic neuron, and without measuring any global network property this rule drives networks from both subcritical and supercritical initial conditions toward a common critical state, characterized by conserved activity propagation and a vanishing largest finite-time Lyapunov exponent. Combined with gradient-based learning, it counteracts the training-induced drift toward supercritical dynamics, while revealing a competition between dynamical regulation and task optimization. Distinct from selection-mutation self-organized criticality, where a population reaches the critical point because the least fit are replaced, this concept reaches it inside one network through local feedback, with no selection.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, a list of numpy weight matrices defines the layers; a forward pass over a batch of inputs gives each neuron's mean activity, and each row of a layer's matrix, the synapses onto one neuron, is scaled by a factor depending only on that neuron's activity versus a target. The log of the top singular value from np.linalg.svd of the product of layer Jacobians, divided by depth, tracks the finite-time Lyapunov exponent.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++, std::vector<Eigen::MatrixXd> stores the layer weights and a forward pass fills a vector of postsynaptic activities. The homeostatic update loops over rows, multiplying row i by (1 + eta*(target - r[i])), so no line of the update reads another neuron. Multiplying the layer Jacobians and taking the log of the largest singular value from Eigen::JacobiSVD, divided by depth, gives the exponent to log during training.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp, a toy chain is a list of layer gains and a forward pass is a fold that returns the list of activities. The homeostatic step is a mapcar over gains and activities whose lambda sees only its own pair, so locality is visible in the code. Summing (log gain) over the list and dividing by its length gives the chain's finite-time Lyapunov exponent, which repeated steps drive toward zero.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-selection-mutation-self-organized-criticality",
      description: "Both reach a critical point without anyone tuning a parameter; there a population of learners gets there because the least fit are replaced, here one network's synapses get there through postsynaptic homeostatic feedback.",
    },
    {
      type: "dependency",
      targetId: "adaptive-systems-lyapunov-gradient-stability",
      description: "Pascanu, Mikolov and Bengio read exploding and vanishing gradients as a question of dynamical stability; the homeostatic rule steers the largest finite-time Lyapunov exponent to zero, the marginal case between growth and decay.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-infinitesimal-period-homeostasis",
      description: "Infinitesimal homeostasis checks whether a function of the state stays approximately constant as an input parameter varies; here each neuron's activity is held near a set point, and that local constancy pins the network's global regime.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-living-circuits-adaptive-dissipation",
      description: "A living circuit sets its own coupling by strengthening or weakening each edge according to the energy dissipated in that edge; homeostatic regulation is likewise local, with each synapse adjusted from its postsynaptic neuron's activity and no global measurement.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
