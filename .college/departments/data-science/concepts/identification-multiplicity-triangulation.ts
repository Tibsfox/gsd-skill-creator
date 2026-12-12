/**
 * Identification Multiplicity Triangulation -- data-science concept (November-2026 arXiv, Statistical Inference wing).
 *
 * Source: arXiv:2611.29908 (2026).
 *
 * @module departments/data-science/concepts/identification-multiplicity-triangulation
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 70 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const identificationMultiplicityTriangulation: RosettaConcept = {
  id: "data-science-identification-multiplicity-triangulation",
  name: "Identification Multiplicity Triangulation",
  domain: 'data-science',
  description:
    "Identification multiplicity means that one causal question often has several translations into observed-data quantities, each valid under its own assumptions, such as different adjustment sets, comparison groups or instruments. An analysis is guaranteed to recover a causal target only if its identifying assumptions hold, so two analyses can disagree because their targets differ or because an assumption fails for one of them. The cited paper describes such a collection by three structures: the causal target that each analysis identifies under its assumptions, the assumptions that the analyses share, and the sampling dependence among their estimates; a single decomposition separates identification discrepancies from differences in causal targets, made explicit in fourteen examples (arXiv 2611.29908, 2026). Comparisons within a collection can reveal differential violations of assumptions but not a bias common to all analyses, so agreement is evidence about the assumptions that differ, not about those that are shared. Averaging retains a causal interpretation in three ways, which precision weights, regression-implied weights and hierarchical models do not supply by themselves. Distinct from target trial estimand specification, which fixes one estimand through a trial protocol, this concept states what a collection of different identification strategies can and cannot show.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "With numpy, stack k estimates in a vector est with covariance matrix V, whose off-diagonal terms carry sampling dependence from shared data. For analyses that identify one target, the efficient combination uses weights proportional to np.linalg.solve(V, np.ones(k)), scaled to sum to one. A pairwise difference est[i] - est[j], with its variance read from V, tests only the assumptions the two analyses do not share.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ with Eigen, a VectorXd holds the k estimates and a MatrixXd their covariance, including off-diagonal sampling dependence. V.ldlt().solve(ones), divided by its sum, gives the efficient weights for analyses that share one target. A struct with a target label and a std::set of assumption names lets std::set_symmetric_difference list the assumptions on which two analyses differ, the only ones their agreement speaks to.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison each analysis is a record with a target, a Set of assumption names and an estimate, stored as immutable, content-addressed data. A pure function takes two analyses and returns the assumptions held by exactly one of them together with the difference of their estimates. The rule that agreement bears only on non-shared assumptions thus becomes an explicit, typed computation over sets, reproducible from its inputs.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "data-science-target-trial-estimand-specification",
      description: "Target trial specification pins down a single causal target; identification multiplicity starts from that target and asks how several observed-data translations of it relate when their assumptions differ.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-invalid-instrument-plurality-identification",
      description: "Plurality identification handles many candidate instruments inside one design when some may be invalid; identification multiplicity poses the same question across whole study designs and warns that agreement cannot expose a shared bias.",
    },
    {
      type: "analogy",
      targetId: "data-science-debiased-inference-multiple-measurements",
      description: "Several error-prone measurements of one hidden label can calibrate each other without an answer key; several identification strategies for one effect check each other likewise, but only on assumptions they do not share.",
    },
    {
      type: "cross-reference",
      targetId: "stat-multiple-testing",
      description: "Multiple testing controls error rates when many different hypotheses are tested at once, whereas identification multiplicity concerns many analyses of one causal question, and the paper explicitly distinguishes the two.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-multiverse-decision-importance",
      description: "Identification multiplicity describes a collection of analyses by their causal targets, shared assumptions and sampling dependence; multiverse decision importance studies another collection, every plausible combination of an analyst's judgment calls, and estimates how much of the outcome spread each call drives.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-specification-agreement-band",
      description: "Identification multiplicity separates identification discrepancies from differences in causal targets across analyses; the specification agreement band lets each specification target its own population effect and gives simultaneous confidence bounds for the width of the smallest interval holding a prescribed weight of those effects.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
