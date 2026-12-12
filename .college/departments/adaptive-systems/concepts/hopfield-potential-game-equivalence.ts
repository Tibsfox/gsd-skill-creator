/**
 * Hopfield Potential Game Equivalence -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel C — Physical-Systems Roots wing).
 *
 * Source: arXiv:2611.05706 (2026).
 *
 * @module departments/adaptive-systems/concepts/hopfield-potential-game-equivalence
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 66 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const hopfieldPotentialGameEquivalence: RosettaConcept = {
  id: "adaptive-systems-hopfield-potential-game-equivalence",
  name: "Hopfield Potential Game Equivalence",
  domain: 'adaptive-systems',
  description:
    "A Hopfield network of binary units with symmetric couplings (w_ij = w_ji, no self-coupling) updates one unit at a time, each unit taking the sign of its local field, and every such update leaves the energy E = -(1/2) s·Ws - b·s unchanged or lower, so the state settles in a configuration that no single flip improves. A finite potential game has the same shape: each player's gain from a unilateral switch equals the change in one shared potential, so best-response dynamics climbs the potential and stops at a pure Nash equilibrium. Neary (arXiv 2611.05706, 2026) establishes an exact equivalence between symmetric binary Hopfield networks and binary-action games that admit a quadratic potential: stable network configurations are the pure-strategy Nash equilibria, and asynchronous neural updating is best-response dynamics. More broadly, the storage and retrieval of memories correspond, respectively, to the design and selection of equilibria in games. Distinct from soft-update equilibrium selection, which asks which Nash equilibrium learners reach under a given update rule, this concept identifies the equilibria with the memories themselves, so writing couplings is designing equilibria and recall from a cue is equilibrium selection.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, hold the couplings in a symmetric NumPy array W with zero diagonal and the state in an array s of +1 and -1. An asynchronous loop picks a unit i and sets s[i] to the sign of W[i] @ s + b[i], keeping s[i] on a tie: player i's best response for payoff s[i] * (W[i] @ s + b[i]). Filtering itertools.product over all profiles for those where no flip raises a payoff lists the pure Nash equilibria, the single-flip-stable states.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++, store the couplings in an Eigen::MatrixXd checked for symmetry and the state in an Eigen::VectorXd of +1 and -1 entries. A best-response sweep computes each field W.row(i).dot(s) + b(i), flips a unit only when the field strictly opposes its sign, and records the potential 0.5 * s'Ws + b's after each flip to confirm it never decreases. A loop over all 2^n bitmasks decodes each profile and keeps those where no unit wants to flip.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp, a configuration is a list of 1 and -1 and the couplings a 2-D array. (field i s) sums (* (aref w i j) (nth j s)) over j; (best-response i s) returns a copy of s with element i set to the sign of the field, unchanged on a tie. (nash-p s) uses every over the indices to check that no flip raises (* (nth i s) (field i s)), and remove-if-not over all profiles collects the equilibria, the fixed points of iterated best response.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-soft-update-equilibrium-selection",
      description: "Soft-update equilibrium selection asks which Nash equilibrium learners reach depending on how they update their values; in the Hopfield dictionary the same selection question becomes which stored memory a cue retrieves under best-response updating.",
    },
    {
      type: "dependency",
      targetId: "adaptive-systems-attractor-bifurcation-memory-formation",
      description: "Builds on reading a recurrent network's memories as attractors of its fast state dynamics; the game equivalence relabels those single-flip-stable attractors as pure Nash equilibria and the settling dynamics as best response.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-bounded-synapse-memory-horizon",
      description: "Bounded synapse memory horizon contrasts the Hopfield network's all-at-once failure beyond a critical number of stored patterns with bounded couplings, under which recent patterns overwrite the oldest; read as a game, that overload is failed equilibrium design, where the equilibria no longer sit at the stored patterns.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-social-gradient-incentive-flow",
      description: "Social gradient incentive flow tunes incentives so the induced Nash equilibrium minimises a social cost; storing a Hopfield memory is the same equilibrium-design move, choosing couplings so a target configuration becomes a pure equilibrium.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
