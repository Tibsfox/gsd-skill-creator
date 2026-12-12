/**
 * Overlap Obstruction to Hypothesis Testability -- data-science concept (arXiv 18-month scan 3 2025-2026, Statistical Inference wing).
 *
 * Source: arXiv:2602.24165 (2026).
 *
 * @module departments/data-science/concepts/overlap-obstruction-hypothesis-testability
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 109 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const overlapObstructionHypothesisTestability: RosettaConcept = {
  id: "data-science-overlap-obstruction-hypothesis-testability",
  name: "Overlap Obstruction to Hypothesis Testability",
  domain: 'data-science',
  description:
    "A test sees only data, so it can only separate the sets of distributions that two hypotheses induce. Assume a model maps each parameter value to a distribution; a hypothesis is a set of parameter values, and a test is uniformly consistent when its worst-case type I and type II error probabilities both tend to zero as the sample grows. If one distribution is induced by both hypotheses, any test rejects it with the same probability under either label, so the two worst-case errors sum to at least 1 at every sample size. Plummer (arXiv 2602.24165, 2026) shows that the fundamental obstruction to testing in singular models is not singularity itself but the formulation of hypotheses on non-identifiable parameter quantities, which necessarily fail in this overlap sense, while hypotheses over identifiable observables reduce entirely to classical testing theory. When those regimes are separated in Hellinger distance, uniformly consistent tests exist and posterior contraction follows; near singular boundaries separation may collapse locally, so detectability is governed jointly by sample size and distance to the singular stratum. Distinct from support-restriction identification, which states when a support restriction point-identifies a joint outcome distribution, this concept makes identifiability a precondition for testing itself.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python with numpy and scipy.stats, encode each hypothesis as the set of distributions it induces by mapping a parameter grid through the model, for N(a+b, 1) the mean a+b, and check whether the two image sets share a point. For separated simple hypotheses, compute the Bhattacharyya coefficient exp(-d**2/8) of two unit-variance normals and confirm by simulation that the likelihood-ratio test's summed error stays below its n-th power.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++, a parameter is a small struct and the model is a function from it to a canonical key of the induced distribution, such as the mean a+b for N(a+b, 1); inserting each hypothesis's keys into a std::set and testing for a common element detects overlap. A simulation with std::normal_distribution from <random> then estimates both error rates of the likelihood-ratio test for separated hypotheses as n grows.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison, a hypothesis can be a record pairing a list of parameter values with a pure function to an induced-distribution key, and overlap is a pure check, written with List.filter and a membership test, that some key lies in both images. A test watch expression can pin the hand result that the overlapping pair always has summed error 1, and simulated error rates for separated hypotheses can use the Random ability.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "data-science-support-restriction-joint-outcome-identification",
      description: "Support-restriction identification states when a restriction pins down the joint distribution of potential outcomes; the overlap obstruction adds that a hypothesis about a quantity left unidentified has no uniformly consistent test at any sample size.",
    },
    {
      type: "dependency",
      targetId: "data-hypothesis-testing",
      description: "Builds on the type I and type II error framework of hypothesis testing, asking when both worst-case error probabilities can be driven to zero together, which fails whenever the two hypotheses share a distribution.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-ternary-tests-partial-identification",
      description: "Ternary tests add a third outcome when data only partially identify a causal query; the overlap obstruction is why a binary test fails there, since 'effect positive' and 'effect not positive' share every distribution whose identified interval straddles zero.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-functional-identifiability",
      description: "Functional identifiability asks whether distinct dynamics of a differential-equation model yield distinct outputs before any estimator can learn them; the overlap obstruction is the same precondition for testing, where hypotheses must induce distinct sets of distributions.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
