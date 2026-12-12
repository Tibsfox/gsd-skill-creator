/**
 * Trust Weighted Bregman Consensus -- adaptive-systems concept (Q4-2026 arXiv picks scan, Panel B — Control-Theoretic Roots wing).
 *
 * Source: arXiv:2609.35930 (2026).
 *
 * @module departments/adaptive-systems/concepts/trust-weighted-bregman-consensus
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 30 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const trustWeightedBregmanConsensus: RosettaConcept = {
  id: "adaptive-systems-trust-weighted-bregman-consensus",
  name: "Trust Weighted Bregman Consensus",
  domain: 'adaptive-systems',
  description:
    "Agents hold separate estimates of the same parameters, agree on one Bregman divergence to measure disagreement, and trust each other unequally. In each round every agent replaces its estimate with the trust-weighted barycenter of all current estimates, the point that minimises the weighted divergence to them; for squared Euclidean distance that barycenter is the weighted average, and the rounds become repeated averaging. Soklakov shows that such revisions naturally lead to an iterative algorithm which converges to a unique consensus estimate of the parameters, and that, since the consensus estimate is itself a barycenter with computable weights, the group emerges as a collective super-agent with a well-formed opinion regarding the ability of each individual agent (arXiv 2609.35930, 2026). The guarantee is one shared answer rather than endless revision; in the averaging case the weights say how much each member's starting estimate counts in that answer. Distinct from Frechet barycenters, which locate one weighted centre of a fixed set of points, this concept iterates the barycenter as a feedback rule among agents and reads the weights of its limit as the group's verdict on each member.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python holds the trust weights in a row-stochastic NumPy matrix W and the estimates in an array; for squared Euclidean divergence each round is x = W @ x, and when the barycenter varies a divergence's first argument a round maps to gradient coordinates, averages there, and maps back. numpy.linalg.eig on W.T gives the left eigenvector for eigenvalue 1, scaled to sum to one, which predicts the consensus weights before any iteration.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ stores the trust matrix as an Eigen::MatrixXd whose rows sum to one and the estimates as an Eigen::VectorXd, iterating x = W * x until x.maxCoeff() - x.minCoeff() falls below a tolerance. For the first-argument generalized KL barycenter it averages in log coordinates with x.array().log() and maps back with exp(); Eigen::EigenSolver on W.transpose() gives the eigenvector for eigenvalue 1, which, normalised to sum to one, holds the member weights.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp an estimate list and a trust matrix as nested lists suffice: (barycenter weights estimates) is a reduce over paired weights and values, and a Bregman generator enters as two function arguments, its gradient map and the inverse, such as #'log and #'exp for generalized KL. A recursive (consensus trust estimates tol) applies the barycenter for every row until the spread drops below tol and returns the shared value.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "math-frechet-barycenters-cat-kappa-spaces",
      description: "A Frechet barycenter is the weighted centre of fixed points; Bregman consensus recomputes trust-weighted barycenters every round as all agents move, and its limit is again a barycenter with computable weights.",
    },
    {
      type: "dependency",
      targetId: "math-bregman-projection",
      description: "Each revision minimises a weighted sum of one shared Bregman divergence, so the barycenter's form, an average in original or gradient coordinates depending on which argument varies, comes from Bregman geometry.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-optimization-algorithms-as-feedback-systems",
      description: "Both read an iterative update as a feedback system: revision feeds the group's current estimates into each agent's next estimate, and convergence to a unique fixed point is the stability question posed there.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-soft-update-equilibrium-selection",
      description: "Both model agents revising toward a target computed from the others; trust-weighted Bregman consensus has a unique limit, while soft-updated learners in a game share several equilibria and the update rate picks one.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-cross-inhibition-collective-decision",
      description: "Trust-weighted Bregman consensus guarantees one shared answer, the unique limit of repeated barycenter revisions, whereas cross-inhibition collective decision shows a discrete-choice group where asocial biases often stall direct switching in deadlock, while an uncommitted state enables faster, more accurate agreement.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-dual-variable-consensus-constraint-coordination",
      description: "Trust-weighted Bregman consensus reads the weights of its limit as the group's verdict on each member, whereas dual variable consensus constraint coordination has agents agree on a price for a shared resource limit, its constraint violation bound decreasing with graph connectivity and consensus rounds.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-multi-hop-relay-resilient-consensus",
      description: "Trust-weighted Bregman consensus pools every agent's current estimate by trust into one shared answer; multi-hop relay resilient consensus lets normal agents agree or track a leader while some neighbours send false values, under an exact graph condition that relaying relaxes.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
