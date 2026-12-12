/**
 * Attractor Bifurcation Memory Formation -- adaptive-systems concept (arXiv 18-month scan 2025-2026, Panel C — Physical-Systems Roots wing).
 *
 * Source: arXiv:2508.10765 (2025).
 *
 * @module departments/adaptive-systems/concepts/attractor-bifurcation-memory-formation
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 65 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const attractorBifurcationMemoryFormation: RosettaConcept = {
  id: "adaptive-systems-attractor-bifurcation-memory-formation",
  name: "Attractor Bifurcation Memory Formation",
  domain: 'adaptive-systems',
  description:
    "A recurrent network that learns is a dynamical system whose parameters, the connection weights, move slowly while its state settles quickly onto attractors. A memory is an attractor and the inputs it recognises form its basin, so learning is a path through parameter space and memories are made and lost only where that path crosses a bifurcation: a new attractor is born with its basin, or an old one collides with a saddle and vanishes. An attractor lost at a fold does not fade, so such forgetting is abrupt. Essex, Janson, Norris and Balanov analyse an 81-neuron Hopfield network undergoing Hebbian learning (arXiv 2508.10765, 2025) and show that the applied stimuli induce a pitchfork and then a cascade of saddle-node bifurcations creating new attractors with their basins that can code true or spurious memories, and an abrupt disappearance of old memories (catastrophic forgetting); memorisation and forgetting are two manifestations of the same mechanism. Distinct from tool-reliance bistability, which covers two coexisting attractors with hysteresis as a parameter is swept; this concept adds learning itself as the path through the bifurcations, linking the weight view of memory to the attractor view.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, treat the weights as a parameter path and find the fixed points along it: for each weight snapshot saved during Hebbian training, run scipy.optimize.root from many starts, keep the distinct ones, and classify each by the eigenvalues of the Jacobian from numpy.linalg.eigvals. Plotting the fixed points against training time gives a bifurcation diagram on which attractors appear in pairs with saddles and old ones end abruptly.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++, hold the state as an Eigen::VectorXd and the weights as an Eigen::MatrixXd, and follow one fixed point as the weights change by Newton iteration with the previous solution as the starting guess. Eigen::EigenSolver on the Jacobian at each step gives the largest real part of the eigenvalues; the program reports the training step at which that value reaches zero, which is where the tracked attractor is lost.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp, write the network as a function that takes a weight table and returns the update function, so learning is a list of weight tables and the dynamics a list of closures made from it. Iterating each closure to convergence from a fixed list of start states returns, per training step, an association list from start state to attractor. Comparing consecutive lists shows which start states changed basin and at which step.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "adaptive-systems-tool-reliance-bistability",
      description: "Tool-reliance bistability supplies the picture of two coexisting attractors with hysteresis under a parameter sweep; here the swept parameters are the weights, moved by learning, and the attractors gained and lost are memories.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-lyapunov-gradient-stability",
      description: "Both read the training of a recurrent network as a question about its dynamics: Lyapunov gradient stability treats exploding and vanishing gradients as a stability question, while this concept follows the attractors that the changing weights create and destroy.",
    },
    {
      type: "analogy",
      targetId: "math-equivariant-hopf-wave-selection",
      description: "Both classify a qualitative change by its bifurcation: a Hopf bifurcation gives birth to an oscillation when an eigenvalue pair crosses the imaginary axis, and pitchfork and saddle-node bifurcations give birth to point attractors that serve as memories.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-short-term-plasticity-trampoline-recall",
      description: "Both study Hopfield memories whose couplings change over time; trampoline recall uses a fast temporary change to trap a state near a lost memory, while this concept follows the slow learned change that creates and removes attractors.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-eigenphase-decoherence-dynamical-memory-capacity",
      description: "Attractor bifurcation memory formation shows Hebbian learning creating memory attractors through pitchfork and saddle-node bifurcations and abruptly destroying old ones; eigenphase decoherence dynamical memory capacity asks how many limit cycles or chaotic orbits nonreciprocal couplings store, with uniformly distributed eigenphases amplifying capacity.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-latching-memory-transitions",
      description: "Attractor bifurcation memory formation shows memorisation and forgetting arising from one mechanism as Hebbian learning drives weights through bifurcations; latching memory transitions studies hops between stored memories once slow adaptive thresholds destabilize the current one, possible only within certain overlap ranges.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-self-modifying-energy-landscapes",
      description: "Attractor bifurcation memory formation makes memorisation and catastrophic forgetting two outcomes of bifurcations crossed during learning; self-modifying energy landscapes generate differentiation trees and self-organize toward flip bifurcations, suggested as a generic mechanism for binary cell-fate decisions.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
