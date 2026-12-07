/**
 * Kamp Temporal Expressive Completeness -- logic concept (December-2026 arXiv, Formal Logic wing).
 *
 * Source: arXiv:2612.07264 (2026).
 *
 * @module departments/logic/concepts/kamp-temporal-expressive-completeness
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 59 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const kampTemporalExpressiveCompleteness: RosettaConcept = {
  id: "logic-kamp-temporal-expressive-completeness",
  name: "Kamp Temporal Expressive Completeness",
  domain: 'logic',
  description:
    "A temporal logic is expressively complete for first-order logic over words when every property definable by quantifying over positions with the order x < y is also definable with temporal operators, and conversely. Kamp's theorem states that linear temporal logic with the operators until (future) and since (past) is expressively complete, and Gabbay's separation theorem sharpens it: every such formula splits into pure-past, present and pure-future parts, so evaluated at the first position future operators alone define every first-order sentence. Verification loses no first-order specification by using variable-free temporal notation. The paper (arXiv 2612.07264, 2026) proves semiring-weighted counterparts over finite words: over arbitrary semirings, including noncommutative ones, weighted FO formulas with one free variable are expressively equivalent to separated weighted LTL formulas, and over commutative semirings full weighted LTL is expressively equivalent to weighted FO. It also proves limits: over noncommutative semirings non-separated weighted LTL can exceed weighted FO, and even over the natural numbers Boolean past tests cannot in general be eliminated. Distinct from finite and infinite trace semantics, which covers what verdict a monitor can give from a finite prefix, this concept measures how much LTL can say against first-order logic and where weights break the match.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python checks the theorem on small cases: itertools.product enumerates every word over {a,b} up to length 6, an FO formula is evaluated by nested loops over positions, and an LTL formula by a right-to-left pass computing until as holds[i] = psi[i] or (phi[i] and holds[i+1]). Swapping bool for a semiring class with plus and times gives the weighted version, and numpy 2x2 matrices with @ show why order of multiplication matters.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ evaluates LTL on a std::string word by filling one std::vector per subformula in a single linear pass, backward for until and forward for since. Templating the evaluator on a semiring type with zero, one, plus and times turns truth into weights: std::uint64_t gives counting, while Eigen::Matrix2d gives a noncommutative semiring where a product over positions must keep word order.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison represents formulas as a structural type with constructors such as Atom, Not, And, Until and Since, and evaluation as a pure recursive function over a List Char and a position. A Semiring record of zero, one, plus and times makes the evaluator generic, and test> watches compare a first-order evaluator with the temporal one on every word up to length 4, caching results by content hash.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "logic-ltl-finite-infinite-trace-semantics",
      description: "Kamp's theorem takes the future operators defined there, adds the past operator since, and asks a different question: which first-order properties of words those operators can express, rather than which verdicts a monitor can give from a finite prefix of an infinite trace.",
    },
    {
      type: "dependency",
      targetId: "log-predicate-logic",
      description: "The first-order side of the theorem is predicate logic over words, with one unary predicate per letter, the order relation x < y, and quantifiers ranging over positions.",
    },
    {
      type: "cross-reference",
      targetId: "logic-gaifman-locality-normal-form",
      description: "Both results characterise what first-order logic can express: Gaifman locality bounds it by neighbourhoods in a structure, while Kamp matches it exactly on words with a variable-free temporal logic.",
    },
    {
      type: "cross-reference",
      targetId: "logic-formula-size-games-succinctness",
      description: "Kamp settles that LTL and first-order logic define the same word properties; succinctness then asks how long the defining formulas must be in each logic, a separate axis of comparison.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
