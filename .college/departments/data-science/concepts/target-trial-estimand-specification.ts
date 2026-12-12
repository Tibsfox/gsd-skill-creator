/**
 * Target Trial Estimand Specification -- data-science concept (October-2026 arXiv, Statistical Inference wing).
 *
 * Source: arXiv:2610.28983 (2026).
 *
 * @module departments/data-science/concepts/target-trial-estimand-specification
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 63 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const targetTrialEstimandSpecification: RosettaConcept = {
  id: "data-science-target-trial-estimand-specification",
  name: "Target Trial Estimand Specification",
  domain: 'data-science',
  description:
    "A causal question is well posed only when its estimand, the quantity we want to estimate, is defined precisely enough that two analysts would be estimating the same number. The target trial approach needs no new statistical machinery: it asks for the protocol of the randomized trial that would answer the question, and that protocol fixes the estimand before any estimator is chosen. The cited paper compares three frameworks for describing causal estimands and translates across their terminologies (arXiv 2610.28983, 2026). PICO helps jumpstart a conversation about the causal question but does not encode sufficient information to fully characterize a causal estimand. The target trial framework specifies eligibility criteria, treatment strategies, assignment, outcome, start and end of follow-up, and causal contrast. E9(R1) starts from intercurrent events and lists strategies to address them, some of which describe estimators rather than estimands. The authors argue that the target trial framework subsumes the other two. Distinct from the existing concept on causal estimands for unstructured data, which defines an effect for text or image outcomes through a feature score, this concept specifies the causal question itself as a trial protocol.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python the protocol fits a frozen dataclass with one field per component: eligibility, strategies, assignment, outcome, follow-up start and end, contrast. A short pandas script emulates it: filter rows by the eligibility rule, start the clock where eligibility and assignment coincide, group by strategy and subtract the outcome risks. A field left as None shows at a glance that the estimand is not yet defined.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ the protocol is a struct whose constructor takes every component, so an under-specified question does not compile. Eligibility is a std::function<bool(const Patient&)> and the contrast an enum class with RiskDifference and RiskRatio. A program filters a std::vector<Patient> with std::copy_if, counts outcomes per strategy with std::count_if, and returns the chosen contrast as a double.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison the protocol is a record type with a field per component, and the causal contrast is a sum type such as RiskDifference | RiskRatio. A pure function from a protocol and a list of patients to a Float computes the contrast. Definitions are content-addressed, so an identical protocol always has the same hash, and changing any one component, for example the start of follow-up, yields a visibly different definition.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "data-science-causal-estimands-unstructured-data",
      description: "That concept defines an estimand for text or image outcomes and treatments through a feature score, taking the assignment mechanism as given; this one specifies the whole causal question as the protocol of a trial.",
    },
    {
      type: "dependency",
      targetId: "data-data-sources",
      description: "The contrast between observational studies and experiments is the starting point: a target trial names, component by component, the experiment that an observational analysis is trying to imitate.",
    },
    {
      type: "analogy",
      targetId: "data-responsible-practice",
      description: "Pre-registration fixes hypotheses and the analysis plan before the data are examined; a target trial protocol does a similar job one step earlier, fixing the quantity that the analysis is meant to estimate.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-parallel-trends-sensitivity-analysis",
      description: "Difference-in-differences targets the average treatment effect on the treated and is valid under parallel trends; writing the protocol first keeps that identifying assumption separate from the estimand it serves.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-identification-multiplicity-triangulation",
      description: "Target trial estimand specification defines an estimand precisely enough that two analysts would be estimating the same number; identification multiplicity triangulation notes that two analyses can disagree because their targets differ or because an identifying assumption fails for one of them.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-induced-distribution-evaluation-estimands",
      description: "Target trial estimand specification fixes the estimand through a trial protocol before any estimator is chosen; induced distribution evaluation estimands show offline benchmarks estimating a common-distribution effect and live A/B tests an induced-distribution effect, so the two can rank models differently.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-competing-risks-km-overestimation",
      description: "Target trial specification asks for an estimand precise enough that two analysts estimate the same number; competing risks KM overestimation measures how far two risk answers part, since one minus Kaplan-Meier with competing events censored never falls below the Aalen-Johansen cumulative incidence.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-epistemic-transfer-tool-removal-estimands",
      description: "Target trial specification fixes one estimand through protocol components such as treatment strategies, assignment and follow-up; epistemic transfer tool-removal estimands show that an assistive tool raises two questions, needing a transfer contrast and a removal contrast that each answer only their own question.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
