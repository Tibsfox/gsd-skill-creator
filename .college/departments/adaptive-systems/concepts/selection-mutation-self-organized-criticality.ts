/**
 * Selection-Mutation Self-Organized Criticality -- adaptive-systems concept (arXiv 18-month scan 2025-2026, Panel C — Physical-Systems Roots wing).
 *
 * Source: arXiv:2604.15669 (2026).
 *
 * @module departments/adaptive-systems/concepts/selection-mutation-self-organized-criticality
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 51 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const selectionMutationSelfOrganizedCriticality: RosettaConcept = {
  id: "adaptive-systems-selection-mutation-self-organized-criticality",
  name: "Selection-Mutation Self-Organized Criticality",
  domain: 'adaptive-systems',
  description:
    "Self-organized criticality is a system reaching a critical point without anyone tuning a parameter. Picture a population of learners in which one agent's change perturbs others, so changes spread as cascades with a branching ratio, the mean number of further changes each change triggers. Below one, cascades die quickly; above one, a cascade may never stop; at one, cascade sizes follow a power law with no typical scale. The paper (arXiv 2604.15669, 2026) introduces EvoSK, in which agents learn on a Sherrington-Kirkpatrick landscape while the least fit are replaced, and reports that it self-organizes to the edge of ergodicity breaking, with scale-free avalanches (τ ≈ -1.5) and rewards beating any tuned non-evolutionary regime. In EvoSK the cascade's branching ratio is the spectral radius of the learning dynamics' Jacobian, so critical branching and ergodicity breaking are one marginal-stability condition fixing the exponent, and the selection-mutation balance explains the attraction: subcritical cascades decay too fast to dislodge frozen agents, supercritical cascades shield them from selection, and only the critical power-law tail supplies the polynomial rate the balance requires. Distinct from Lyapunov gradient stability, where a designer engineers marginal stability into a network; this adds a population that reaches the marginal point by itself through selection.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python checks the marginal condition with NumPy: np.abs(np.linalg.eigvals(J)).max() is the spectral radius of a Jacobian J, and for a non-negative mean-offspring matrix M, np.linalg.inv(np.eye(n) - M).sum(axis=0) gives the expected total cascade from each seed when M's spectral radius is below one. A simulation draws avalanche sizes from a branching process with np.random.poisson and plots their histogram with plt.loglog: a straight line appears only at branching ratio one.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ simulates avalanches with a std::queue<int> of active agents: pop one, draw its number of triggered agents from std::poisson_distribution with mean sigma, push them, and count pops until the queue is empty or a cap is hit. Sizes go into a std::map<long, long> histogram with logarithmic bins. Eigen::EigenSolver on the Jacobian gives eigenvalues whose largest modulus is compared with sigma measured from the runs.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp an avalanche is a recursion on a tree: (size sigma) returns 1 plus the sum of (size sigma) over a random number of children with mean sigma, with a depth cap to stop supercritical runs. (loop repeat n collect (size 1.0)) gathers sizes and a hash table tallies them; printing counts at sizes 10, 100 and 1000 shows the slow power-law fall at sigma 1.0 against the fast cut-off at 0.8.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-lyapunov-gradient-stability",
      description: "Both place good learning at marginal stability of a Jacobian spectrum; that concept has a designer hold gradients there, while here replacement of the least fit drives the population there unaided.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-two-time-scale-population-selection",
      description: "Both couple learners to selection and mutation acting on the population; the two-time-scale concept reduces that coupling to a replicator-mutator equation, while this one shows the balance settling at a critical point.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-conformity-induced-ergodicity-breaking",
      description: "Both concern a population at the boundary where its dynamics stop exploring and lock in; there a social-sensitivity parameter is set from outside, here the system moves to the boundary itself.",
    },
    {
      type: "dependency",
      targetId: "math-perron-frobenius-centrality",
      description: "A cascade with several agent types has a non-negative mean-offspring matrix whose branching ratio is its leading Perron-Frobenius eigenvalue; for an irreducible matrix the same theorem gives that eigenvalue a strictly positive eigenvector, which is what makes eigenvector centrality well posed.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-local-homeostatic-criticality-regulation",
      description: "In selection-mutation self-organized criticality a learner population reaches the edge of ergodicity breaking with rewards beating any tuned non-evolutionary regime, whereas local homeostatic criticality regulation, steering a deep network to criticality by local plasticity, finds that regulation competing with task optimization.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
