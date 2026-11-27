/**
 * Algorithmic Information Conservation -- logic concept (July-2026 arXiv, Applied Logic wing).
 *
 * Source: arXiv:2607.23830 (2026).
 *
 * @module departments/logic/concepts/algorithmic-information-conservation
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 28 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const algorithmicInformationConservation: RosettaConcept = {
  id: "logic-algorithmic-information-conservation",
  name: "Algorithmic Information Conservation",
  domain: 'logic',
  description:
    "The algorithmic (Kolmogorov) complexity K(x) of a finite string x is the length of the shortest program that makes a fixed universal machine print x. Changing the machine changes K by at most an additive constant, so K measures the information in one individual object, with no probability distribution assumed. Fewer than 2^n programs are shorter than n bits, so most strings are nearly incompressible; these are called algorithmically random. Conservation is the principle that computation cannot create this information: for a computable map f, K(f(x)) exceeds K(x) by at most a constant depending on f. One article develops the theory further (arXiv 2607.23830, 2026): the definition of randomness is modified to satisfy strong invariance properties, the conservation inequalities, which allows concepts such as mutual information to be defined for individual infinite sequences. It reports that probability theory, the theory of algorithms and intuitionistic logic are simplified substantially by the postulate that their objects are independent of, that is have small mutual information with, any sequence specified by a mathematical property. Distinct from information geometry, which treats information statistically over families of distributions, this concept measures information in single objects and what processing preserves.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python cannot compute K(x), which is uncomputable, but any compressor gives an upper bound: 8 * len(zlib.compress(x)) bounds the description length in bits, up to the fixed size of the decompressor. A short script compares os.urandom(1000) with bytes(1000), then estimates shared information as C(x) + C(y) - C(x + y), which is near zero for independent random inputs and near C(x) when y is a copy of x.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ makes the counting argument executable. A loop over all values of a uint32_t below 2^n enumerates every n-bit string, and a std::unordered_map from output to shortest program length, filled by running a small fixed interpreter on every program shorter than n bits, shows that at most 2^n - 1 strings get a shorter description. For real data the zlib compress function gives a computable upper bound on description length.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison defines a toy description language as a data type, type Prog = Lit [Boolean] | Repeat Nat Prog | Concat Prog Prog, with a pure run function and a size function; searching programs in order of size finds the shortest description on that toy machine. Conservation appears as composition: wrapping a program in a fixed pure function adds only a constant to its size, whatever the program being wrapped.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "math-information-geometry",
      description: "Information geometry measures information statistically across a family of probability distributions; algorithmic information measures it inside one individual string by shortest description length, with no distribution assumed at all.",
    },
    {
      type: "cross-reference",
      targetId: "log-inductive-reasoning",
      description: "Induction generalises from specific observations; preferring the shortest program that reproduces those observations is its formal simplicity principle, with algorithmic complexity as the measure of how simple a hypothesis is.",
    },
    {
      type: "cross-reference",
      targetId: "logic-local-completeness-abstract-interpretation",
      description: "Both are shaped by computability limits: description complexity cannot be computed and the locally complete programs cannot be computably enumerated, yet each admits effective approximation from outside, by compressors or by decidable coverings.",
    },
    {
      type: "analogy",
      targetId: "data-science-decision-induced-uncertainty-measures",
      description: "That concept derives matched measures of uncertainty, discrepancy and dependence for probability distributions; algorithmic information supplies corresponding measures, complexity and mutual information, for individual objects without any distribution.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
