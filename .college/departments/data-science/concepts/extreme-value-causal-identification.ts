/**
 * Extreme-Value Causal Identification -- data-science concept (October-2026 arXiv, Statistical Inference wing).
 *
 * Source: arXiv:2610.34002 (2026).
 *
 * @module departments/data-science/concepts/extreme-value-causal-identification
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 60 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const extremeValueCausalIdentification: RosettaConcept = {
  id: "data-science-extreme-value-causal-identification",
  name: "Extreme-Value Causal Identification",
  domain: 'data-science',
  description:
    "Tail behaviour can identify a causal effect that unobserved confounding hides in the bulk of the data, because a sum of independent power-law variables is extreme mainly when one term is extreme. Juraj Bodik and Nikolaj Thams assume extreme propagation: when an unobserved confounder takes an extreme value, some observed variable in the system, called a safeguard, becomes extreme with large probability. Selecting extreme treatment observations while safeguards remain non-extreme, which they call certification, then makes confounding asymptotically negligible relative to the treatment, and geometrically it isolates the extremal ray whose slope equals the causal effect (arXiv 2610.34002, 2026). They derive graphical conditions for which latent confounders safeguards must monitor and distributional conditions for effective certification; valid-instrument and double-proxy structures are special cases, as are confounded instruments that are invalid in most approaches that do not exploit heavy tails. Simulations demonstrate performance gains under nonlinear confounding and heavy tails while revealing limitations in light-tailed regimes, where cancellation can conceal extreme confounding from the safeguards. Distinct from proximal causal inference, which identifies a treatment effect despite an unmeasured confounder from two proxy sets through bridge functions; this adds identification from tail behaviour in heavy-tailed data.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "With numpy a learner simulates a toy system: draw h, ex, ey, es as rng.pareto(2.0, n) + 1, set x = h + ex, y = 2*x + 3*h + ey and s = h + es, keep the rows where x exceeds np.quantile(x, 0.999) and s is below np.quantile(s, 0.9), and print np.median(y / x) over them, close to the causal slope 2. Without the safeguard filter the same rows mix ratios near 2 with ratios near 5.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ holds the sample as a std::vector of a struct with fields x, y and s; std::nth_element finds the tail cut for x and the cut for s without a full sort, std::copy_if keeps rows above the first and below the second, and one more std::nth_element takes the median of y / x as the slope estimate. Heavy-tailed noise comes from std::mt19937_64 through the inverse-CDF transform pow(1 - u, -1 / alpha).",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison the selection is a pure pipeline over a list of records: List.filter keeps rows whose treatment exceeds a tail cut and whose safeguard does not, List.map takes outcome divided by treatment, and a sort yields the median as the slope estimate. Noise arrives through a Random ability, so one handler swaps power-law draws for Gaussian ones and the same definition, same hash, stops returning the causal slope.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "data-science-proximal-causal-inference-bridge-functions",
      description: "Proximal inference identifies a treatment effect despite an unmeasured confounder from two proxy sets through bridge functions; here observed safeguards monitor the confounder in the tails, and the abstract lists double-proxy structures as a special case.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-invalid-instrument-plurality-identification",
      description: "Both keep identification when an instrument is not valid: plurality identification relies on agreement among candidate instruments, while the extreme-value route admits confounded instruments by exploiting heavy tails.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-d-separation",
      description: "D-separation reads conditional independence off a causal graph's topology; the extreme-value route also states its requirement graphically, as conditions on which latent confounders must be monitored by a safeguard.",
    },
    {
      type: "dependency",
      targetId: "math-tail-integral-moment-representation",
      description: "A heavy tail is a survival function that decays slowly, the same object that decides which moments exist; that slow decay is what lets a single extreme shock dominate a sum.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-causal-tail-coefficient-ancestry",
      description: "Extreme-value causal identification selects extreme treatment observations whose safeguards remain non-extreme, isolating an extremal ray whose slope equals the causal effect; causal tail coefficient ancestry measures how far one variable's extreme value drags another into its upper tail, revealing causal ancestry.",
    },
    {
      type: "analogy",
      targetId: "data-science-best-of-n-tail-competition",
      description: "Extreme-value identification relies on a sum of independent power-law variables being extreme mainly when one term is extreme; Best-of-N tail competition likewise reasons from extremes, asking whether correct or incorrect responses own the upper tail of rewards as N grows.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
