/**
 * Sample Coverage ISS Certificate -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel B — Control-Theoretic Roots wing).
 *
 * Source: arXiv:2612.14397 (2026).
 *
 * @module departments/adaptive-systems/concepts/sample-coverage-iss-certificate
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 93 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const sampleCoverageIssCertificate: RosettaConcept = {
  id: "adaptive-systems-sample-coverage-iss-certificate",
  name: "Sample Coverage ISS Certificate",
  domain: 'adaptive-systems',
  description:
    "A learned Lyapunov function is trained on finite samples, yet stability must hold between them. Close the loop with a learned feedback law and require a positive definite V to decrease; the decrease residual is known at each sample, and elsewhere it differs from the residual at the nearest sample by a gap. Treat that gap as a scalar disturbance, and input-to-state stability (ISS) turns a bound on it into a bound on the state: trajectories stay in a sublevel set and settle in a region sized by the gap. The paper (arXiv 2612.14397, 2026) builds this for nonlinear plants with unknown dynamics, learning a neural correction to local linear feedback and a Lyapunov function positive definite by construction; a Lipschitz bound on this discrepancy and the maximum sampled violation yield a sufficient condition for forward invariance and an explicit ultimate state bound without a separate formal counterexample search. When the origin is an equilibrium and the prescribed decrease holds throughout an admissible sublevel, trajectories starting there converge exponentially, making the sublevel an inner estimate of the practical region of attraction. Distinct from recurrent Lyapunov functions, which let trajectories leave and re-enter sub-level sets, this concept treats imperfect coverage as an ISS disturbance.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python checks the certificate with NumPy: sample states on a grid, compute the residual r = grad V . xdot + alpha*V from measured derivatives, and take its maximum. scipy.spatial.cKDTree.query gives each test state its distance to the nearest sample; the largest such distance estimates the covering radius rho, exactly h*sqrt(d)/2 on a grid of spacing h. The program reports (max r + L*rho)/alpha as the ultimate level of V and checks that sublevels above it fit in the box.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ stores the samples as a std::vector of Eigen::VectorXd states with a parallel vector of residuals, and the header-only nanoflann k-d tree answers nearest-sample queries. The program takes a proven Lipschitz bound L for the residual as input, adds L times the covering radius to the worst sampled residual, divides by alpha, and prints the level above which sublevel sets inside the box are forward invariant.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "Lisp keeps each sample as a list (state residual), so the worst sampled violation is (reduce #'max samples :key #'second). A nearest-sample function walks the list with loop, minimizing squared distance to a query state, and the certificate itself is one arithmetic form, (/ (+ r-max (* l rho)) alpha), which returns the ultimate level of V for the learner to compare with a chosen sublevel set at the REPL.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-recurrent-lyapunov-functions",
      description: "Both certify stability from data instead of a model: recurrent Lyapunov functions let trajectories leave and re-enter sub-level sets, while the sample-coverage certificate keeps a decrease condition and bounds how far it can fail between sampled states.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-pac-bayes-controller-learning",
      description: "Both turn finite data into a guarantee for learned feedback: a PAC-Bayes bound certifies a randomized controller drawn from a distribution over a class, whereas the sample-coverage certificate gives a deterministic invariance condition from a Lipschitz constant.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-gain-bounded-online-controller-updates",
      description: "Each guards learned feedback against a gap that pointwise checks miss: gain-bounded updates handle switching between controllers that each stabilise the plant alone, and the sample-coverage certificate handles states lying between training samples.",
    },
    {
      type: "analogy",
      targetId: "math-computer-assisted-proof-newton-kantorovich",
      description: "Both turn finite numerical evidence into a rigorous statement through a Lipschitz-type bound: a Newton-Kantorovich argument certifies a true zero near a computed approximation, and the sample-coverage certificate certifies a decrease bound between grid points.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
