/**
 * Plasmode Benchmark Validity Limits -- data-science concept (August-2026 arXiv scan, Statistical Inference wing).
 *
 * Source: arXiv:2609.26186 (2026).
 *
 * @module departments/data-science/concepts/plasmode-benchmark-validity-limits
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 49 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const plasmodeBenchmarkValidityLimits: RosettaConcept = {
  id: "data-science-plasmode-benchmark-validity-limits",
  name: "Plasmode Benchmark Validity Limits",
  domain: 'data-science',
  description:
    "A plasmode simulation benchmarks estimators on semi-synthetic data: covariates, and often treatment, are resampled from a real cohort and the outcome is regenerated from a model with an injected effect, so the truth is known. It can test a universal claim, such as nominal coverage over a class of data laws: failure on one simulated law in that class refutes it, while success certifies nothing unless the benchmark's difficulty carries over to the target population, which the analyst cannot verify. M. Ehsan Karim argues that two separable design choices set that difficulty (arXiv 2609.26186, 2026): regularity, whether the simulated law preserves the overlap that inverse-weighting and targeted-learning theory require, and projection, the injected outcome model handing a matching estimator the right answer by construction. Resampling the real treatment with fine-grained covariates destroys overlap, and the resulting coverage failure falls on flexible, machine-learning-based estimators while parametric-nuisance ones stay near nominal; projection survives the regularity fix and can reverse estimator rankings even when overlap is intact. The abstract concludes: a plasmode is a filter against estimators, not a warrant for them. Distinct from Monte Carlo test validity, which governs p-values computed from simulated copies, this concerns what a simulation benchmark of estimators can and cannot establish.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In pandas and NumPy a plasmode is a loop: boot = cohort.sample(n, replace=True) resamples covariates, a = rng.binomial(1, np.clip(e_hat, 0.05, 0.95)) regenerates treatment from a bounded propensity, and y = mu_hat + tau * a + rng.choice(resid, n) injects the effect tau. Each replicate stores every estimator's interval; coverage is the share of intervals containing tau, and e_hat.min() and e_hat.max() show whether overlap held.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ the cohort is an Eigen::MatrixXd of covariates and a std::mt19937_64 drives the design: std::uniform_int_distribution draws row indices to resample covariates, std::bernoulli_distribution(std::clamp(e, 0.05, 0.95)) regenerates treatment with bounded propensity, and std::normal_distribution adds noise to the fitted mean plus the injected effect. Intervals covering the effect, divided by replicates, give the coverage.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison the two design choices are data: a sum type with one constructor for resampled treatment and one for treatment regenerated from a propensity bounded by a Float, plus a function value for the injected outcome model. A plasmode is a function from a design and a cohort list to replicates that draws through a Random ability, so a seeded handler reproduces every run; comparing designs is a fold over a list of them.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "data-science-monte-carlo-test-validity",
      description: "Both ask when simulated data can support a statistical claim: Monte Carlo test validity bounds the error of p-values from simulated copies, while a plasmode benchmark can refute an estimator's guarantee but not certify it.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-causal-density-ratio",
      description: "The causal density ratio is defined only where the observational law has support, the positivity or overlap assumption; a plasmode's regularity choice decides whether its simulated law keeps that overlap for the weighting estimators it benchmarks.",
    },
    {
      type: "dependency",
      targetId: "data-confidence-intervals",
      description: "The benchmark's usual verdict is interval coverage, the share of simulated replicates whose nominal 95% interval contains the injected effect, which is the repeated-experiment reading of a confidence interval made literal.",
    },
    {
      type: "analogy",
      targetId: "log-inductive-reasoning",
      description: "The refute-but-not-certify asymmetry is the limit of induction applied to simulations: one counterexample law defeats a universal claim, while any number of favorable benchmark laws cannot establish it.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-benchmark-convergent-discriminant-validity",
      description: "Plasmode validity limits show a design choice, an injected outcome model handing a matching estimator the right answer, can reverse estimator rankings; convergent and discriminant validity finds benchmarks sharing design elements like score format sometimes correlate more strongly than those sharing an assigned concept.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
