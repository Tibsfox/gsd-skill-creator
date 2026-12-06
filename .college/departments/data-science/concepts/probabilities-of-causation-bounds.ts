/**
 * Probabilities of Causation Bounds -- data-science concept (August-2026 arXiv scan, Statistical Inference wing).
 *
 * Source: arXiv:2608.12657 (2026).
 *
 * @module departments/data-science/concepts/probabilities-of-causation-bounds
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 46 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const probabilitiesOfCausationBounds: RosettaConcept = {
  id: "data-science-probabilities-of-causation-bounds",
  name: "Probabilities of Causation Bounds",
  domain: 'data-science',
  description:
    "Probabilities of causation put a number on a claim about one unit's counterfactual response. For a binary exposure and outcome, the probability of necessity (PN) is the chance that an exposed unit showing the outcome would not have shown it unexposed; the probability of sufficiency (PS) is the chance that an unexposed unit without the outcome would have shown it if exposed; the probability of necessity and sufficiency (PNS) is the chance that the outcome occurs under exposure and not otherwise. Assuming only that each unit has both potential outcomes and reveals the one for the exposure received, these quantities are partially identified: experimental and observational frequencies confine each to an interval, and the interval is sharp when both endpoints are attained by populations consistent with the data. General Probabilities of Causation with Causal Knowledge (arXiv 2608.12657, 2026) derives tighter bounds for multivalued probabilities of causation by incorporating causal information encoded in covariates and mediators, with simulation studies showing the proposed bounds are tighter than existing nonbinary bounds. Distinct from invalid-instrument plurality identification, which point-identifies a population-level effect through instruments, this concept covers individual-level counterfactual probabilities that data can only bound.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In numpy the binary bounds are a few max and min calls over the trial rates P(y_x) and P(y_x') and the 2x2 observational table of X and Y. A short script returns the PNS interval, computes the PN interval from its own two numerators divided by P(x,y), and confirms sharpness with scipy.optimize.linprog by minimizing and then maximizing PNS over the eight-cell distribution of (X, Y_x, Y_x') subject to the observed margins.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ holds the observational joint in a std::array of four doubles and the two trial rates as doubles; each bound is std::max or std::min over an initializer list, returned in a small struct Interval with fields lo and hi. With multivalued variables the response types form a larger probability simplex, so the program writes the margin constraints as matrix rows and calls a linear-programming solver twice, to minimize and to maximize.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison writes a bound as a pure function from a record of trial and observational frequencies to an Interval record, folding max over the lower candidates and min over the upper ones. A stratified variant maps that function over covariate strata and sums the weighted endpoints. Definitions are content-addressed, so the two variants have separate hashes, and a test asserts the stratified interval lies inside the unstratified one.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "data-science-invalid-instrument-plurality-identification",
      description: "Invalid-instrument plurality point-identifies one population-level causal effect through instruments; probabilities of causation concern individual counterfactual responses, which experimental and observational data can only confine to an interval.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-causal-density-ratio",
      description: "The causal density ratio compares the observational law with the interventional law; bounds on probabilities of causation take both laws as inputs, and the mismatch between them is what narrows the interval.",
    },
    {
      type: "dependency",
      targetId: "log-causal-reasoning",
      description: "Causal reasoning introduces necessary and sufficient causes and counterfactual questions informally; probabilities of causation turn those notions into defined quantities whose admissible range can be computed from data.",
    },
    {
      type: "cross-reference",
      targetId: "data-confidence-intervals",
      description: "Both report an interval, but a confidence interval shrinks as the sample grows, while a partial-identification interval keeps its width with unlimited data and narrows only when new kinds of information are added.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-dynamic-treatment-regime-sharp-bounds",
      description: "Probabilities of causation bounds call an interval sharp when populations consistent with the data attain both endpoints; dynamic treatment regime sharp bounds hold a regime's value to that standard, its endpoints attained by causal models reproducing the data.",
    },
    {
      type: "analogy",
      targetId: "data-science-parallel-trends-sensitivity-analysis",
      description: "Probabilities of causation bounds confine an individual-level counterfactual probability to an interval using experimental and observational frequencies; parallel trends sensitivity analysis reaches its bounds by a different route, making the gap between two untreated changes a free parameter.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-support-restriction-joint-outcome-identification",
      description: "Probabilities of causation bounds assume only that each unit has both potential outcomes and reveals one, so data confine each quantity to an interval, whereas support restriction joint outcome identification declares some potential-outcome strata impossible, so observed margins may determine the remaining probabilities.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
