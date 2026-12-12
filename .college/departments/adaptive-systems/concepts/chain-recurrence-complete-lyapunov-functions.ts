/**
 * Chain Recurrence Complete Lyapunov Functions -- adaptive-systems concept (November-2026 arXiv, Panel B — Control-Theoretic Roots wing).
 *
 * Source: arXiv:2611.27887 (2026).
 *
 * @module departments/adaptive-systems/concepts/chain-recurrence-complete-lyapunov-functions
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 27 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const chainRecurrenceCompleteLyapunovFunctions: RosettaConcept = {
  id: "adaptive-systems-chain-recurrence-complete-lyapunov-functions",
  name: "Chain Recurrence Complete Lyapunov Functions",
  domain: 'adaptive-systems',
  description:
    "On a compact metric space, a point is chain recurrent when, for every tolerance epsilon, it can be brought back to itself by following the dynamics with a jump smaller than epsilon at each step. Conley's theorem says the chain recurrent set is where the dynamics fails to be gradient-like: there is a continuous Lyapunov function, called complete, that strictly decreases along every orbit outside that set and is constant on each of its chain-connected pieces. Stability and recurrence are two views of one decomposition: a Lyapunov function strict off a smaller set, such as the fixed points, may not exist. The paper surveys this relation between Lyapunov functions and chain recurrent sets, from Conley's seminal paper to weak KAM theory for homeomorphisms, with recent improvements and connections with the stationary Hamilton-Jacobi equation (arXiv 2611.27887, 2026). It illustrates the distinctions between recurrent sets, and their dependence on a parameter, on a compartmental model from mathematical epidemiology and a fast-slow prey-predator model with Allee effect. Distinct from recurrent Lyapunov functions, which certify one equilibrium's stability through finite-time return to sub-level sets: this concept splits any dynamics globally into recurrent and gradient-like parts.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python approximates the chain recurrent set by discretising: cover the space with boxes of side h, add an edge i -> j whenever the image of box i meets box j, and call scipy.sparse.csgraph.connected_components(G, connection='strong'). Boxes in a strongly connected component that contains a cycle cover the chain recurrent set at tolerance about h; numbering the components in reverse topological order gives a discrete Lyapunov function.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ stores the box-transition graph as std::vector<std::vector<int>> adjacency lists and runs Tarjan's algorithm to label strongly connected components in one depth-first pass. Components that contain an edge are the recurrent candidates. The order in which Tarjan completes components gives each box an integer level that never increases along an edge and drops between components: a Lyapunov function on the grid.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp an epsilon-chain search is a closure over a grid: (reachable f x eps) collects every grid point less than eps away from (funcall f y), for y equal to x or any point already collected, until the list stops growing. (chain-recurrent-p f x eps) is (member x (reachable f x eps)). Mapping it over a decreasing list of eps shows which points drop out, such as 0.5 under x -> x*x once eps is 0.25 or smaller.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-recurrent-lyapunov-functions",
      description: "Recurrent Lyapunov functions certify one equilibrium's stability by requiring finite-time return to sub-level sets; a complete Lyapunov function instead decreases strictly everywhere off the chain recurrent set, describing the whole state space at once.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-lorenz-predictability-limit",
      description: "The long-run motion of every bounded orbit, including the nonperiodic flow of the Lorenz system, accumulates on the chain recurrent set, where a complete Lyapunov function is constant on each piece and offers no direction of descent.",
    },
    {
      type: "analogy",
      targetId: "math-hamiltonian-large-deviations-quasipotential",
      description: "The quasipotential of a small-noise diffusion solves a stationary Hamilton-Jacobi equation and never increases along the noise-free flow, the same pairing of Lyapunov function and Hamilton-Jacobi equation that weak KAM theory brings to chain recurrence.",
    },
    {
      type: "cross-reference",
      targetId: "math-shrinking-target-recurrence-dimension",
      description: "Shrinking-target and recurrence sets collect points whose true orbit comes within a decreasing radius of a prescribed centre, or of its own starting point, infinitely often; chain recurrence instead asks for an exact return to the starting point while allowing a small error at every step.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-convergence-versus-structural-stability",
      description: "The chain-recurrence concept illustrates how recurrent sets vary with a parameter in an epidemiological and a prey-predator model; convergence versus structural stability asks when small perturbations leave an oscillator network's whole phase portrait unchanged, giving a sharp criterion for Morse-Smale dynamics.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
