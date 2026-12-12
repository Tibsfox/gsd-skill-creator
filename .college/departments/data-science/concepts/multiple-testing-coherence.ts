/**
 * Multiple Testing Coherence -- data-science concept (October-2026 arXiv, Statistical Inference wing).
 *
 * Source: arXiv:2610.18205 (2026).
 *
 * @module departments/data-science/concepts/multiple-testing-coherence
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 64 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const multipleTestingCoherence: RosettaConcept = {
  id: "data-science-multiple-testing-coherence",
  name: "Multiple Testing Coherence",
  domain: 'data-science',
  description:
    "A multiple testing procedure is coherent when it is logically consistent: if a hypothesis is rejected, then all hypotheses that imply it are also rejected. An intersection hypothesis, the claim that several nulls all hold, implies each of them, so a coherent procedure that rejects one null also rejects every intersection containing it. A method controlling the familywise error rate that is not coherent can be made coherent without increasing that error rate. The cited paper examines the generalization to all methods that provide simultaneous confidence bounds for false discovery proportions, defined to be coherent if they cannot be further improved through a process called interpolation (arXiv 2610.18205, 2026). It shows that such a coherent procedure can sometimes be further improved by exploiting remaining logical inconsistencies, giving what the authors call a perfectly coherent method; it provides conditions under which interpolation does lead to perfect coherence, and many methods based on interpolation turn out to be perfectly coherent. Distinct from the existing multiple testing concept, which teaches error-rate corrections applied to p-values, this concept requires a procedure's conclusions to be logically consistent with one another.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python each intersection hypothesis is a frozenset of indices, and H_I implies H_J when J is a subset of I. A script enumerates subsets with itertools.combinations, applies a Bonferroni local test (min p <= alpha/len(I)) and checks coherence: every superset of a rejected set must be rejected. Keeping only sets whose supersets all pass is closed testing; its elementary rejections match statsmodels multipletests(method='holm').",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ the 2^m - 1 intersection hypotheses are bitmasks indexing a std::vector<char> of local rejections, and mask a implies mask b when (a & b) == b. A closure pass visits each b and walks its supersets with a = (a + 1) | b, keeping the rejection only if all of them were rejected; std::popcount(b) supplies the divisor for a Bonferroni local test. Coherence is then an assertion over the same loop.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison a hypothesis is a Set Nat of elementary null indices and a procedure is a pure function from p-values to the list of rejected sets. Coherence is a predicate over that list: for each rejected set, every candidate set that contains it is rejected too. A second pure function closes a rejection list under this rule; because both are deterministic, the property can be checked exhaustively for a small number of hypotheses.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "stat-multiple-testing",
      description: "Corrections such as Bonferroni, Holm and Benjamini-Hochberg control an error rate over a family of p-values; coherence adds the requirement that the resulting rejections also respect which hypotheses imply which.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-local-false-discovery-rate",
      description: "The local false discovery rate gives each test its own posterior probability of being null in the two-groups model, whereas coherence concerns simultaneous statements about sets of hypotheses and whether they agree logically.",
    },
    {
      type: "dependency",
      targetId: "data-hypothesis-testing",
      description: "Each hypothesis in the family is still judged by a formal test against its null; coherence is a constraint on how the decisions of many such tests must fit together.",
    },
    {
      type: "analogy",
      targetId: "log-propositional-logic",
      description: "Coherence is modus tollens applied to test decisions: when A implies B and B is rejected as false, propositional reasoning obliges the rejection of A as well.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-e-closure-principle",
      description: "Multiple testing coherence shows a coherent procedure can sometimes be improved further by exploiting remaining logical inconsistencies; the e-Closure Principle obtains uniform improvements by writing expected-loss methods such as e-Benjamini-Hochberg as closed testing on e-values.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
