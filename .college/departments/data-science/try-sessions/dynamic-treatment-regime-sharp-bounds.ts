/**
 * Dynamic Treatment Regime Sharp Bounds try-session (September-2026 arXiv).
 *
 * @module departments/data-science/try-sessions/dynamic-treatment-regime-sharp-bounds
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const dynamicTreatmentRegimeSharpBoundsSession: TrySessionDefinition = {
  id: "data-science-dynamic-treatment-regime-sharp-bounds-first-steps",
  title: "Dynamic Treatment Regime Sharp Bounds: Backward Induction on Sets",
  description:
    "Work a two-stage treatment problem with an unmeasured confounder by hand: bound each transition, propagate the sets backward, test sharpness, and choose treatments by worst case. The last step ties the recursion to what the cited paper proves.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Start with one stage. Patients in a bad state B either get a treatment (a=1) or not (a=0), and an unmeasured factor may drive both that choice and recovery Y. The records show P(a=1 | B) = 0.2 and P(Y=1 | B, a=1) = 0.9. Compute the share of all B patients who were treated and recovered, then the smallest and largest recovery rate that treating every B patient could produce.",
      expectedOutcome:
        "Treated and recovered: 0.2 * 0.9 = 0.18. The other 0.8 were never seen under treatment, so their recovery rate under it could be anything from 0 to 1. Treating everyone therefore gives a rate between 0.18 and 0.18 + 0.8 = 0.98. The naive reading 0.9 is one point inside that interval, and the interval's width 0.8 is exactly the untreated share.",
      hint: "Split the B patients into those observed under a=1 and those not; only the first group's outcomes under a=1 are in the data. This is the textbook no-assumption bound, and it uses no sensitivity parameter.",
      conceptsExplored: ["data-science-dynamic-treatment-regime-sharp-bounds","data-science-probabilities-of-causation-bounds"],
    },
    {
      instruction:
        "Fill in the other three local intervals the same way. In B: P(a=0 | B) = 0.8 with P(Y=1 | B, a=0) = 0.5. In a good state G: P(a=0 | G) = 0.8 with P(Y=1 | G, a=0) = 0.75, and P(a=1 | G) = 0.2 with P(Y=1 | G, a=1) = 0.5. Which treatment has the narrower interval in each state, and why?",
      expectedOutcome:
        "B with a=0: [0.40, 0.60]. G with a=0: [0.60, 0.80]. G with a=1: [0.10, 0.90]. From step 1, B with a=1: [0.18, 0.98]. In both states a=0 has the narrow interval (width 0.2) because 80% of patients were observed taking it, while the rarely given a=1 has width 0.8. Each interval is the set of recovery probabilities compatible with the records for one state-treatment pair.",
      hint: "Lower end = P(a | state) * P(Y=1 | state, a). Upper end = lower end + 1 - P(a | state).",
      conceptsExplored: ["data-science-dynamic-treatment-regime-sharp-bounds"],
    },
    {
      instruction:
        "Add a first stage. Everyone starts in one state and treatment a1 leads to G or B, again with a possible unmeasured factor behind the choice and the next state. The records show P(a1=1) = 0.5 with P(G | a1=1) = 0.6, so under a1=1 the observed joint masses are 0.30 for G and 0.20 for B, with 0.5 unobserved. Evaluate the regime d: give a1=1, then a=0 in G and a=1 in B. By backward induction compute its lower bound, its upper bound, and the naive value that treats observed frequencies as causal.",
      expectedOutcome:
        "Lower stage-2 values under d are 0.60 in G and 0.18 in B, so the unobserved 0.5 goes to B: 0.30 * 0.60 + 0.20 * 0.18 + 0.5 * 0.18 = 0.306. Upper stage-2 values are 0.80 in G and 0.98 in B, so the unobserved 0.5 goes to B again: 0.30 * 0.80 + 0.20 * 0.98 + 0.5 * 0.98 = 0.926. Naive: 0.6 * 0.75 + 0.4 * 0.9 = 0.81. The value of d lies in [0.306, 0.926]. Both ends use P(G) = 0.30: the upper bound is not built from the upper end of every ingredient.",
      hint: "The causal probability of reaching G under a1=1 lies between 0.30 and 0.80, and P(B) = 1 - P(G). Which end is the extreme one depends on which state has the larger continuation value.",
      conceptsExplored: ["data-science-dynamic-treatment-regime-sharp-bounds"],
    },
    {
      instruction:
        "Test whether 0.306 is sharp. First try a careless bound: use the lowest possible P(G) = 0.30 together with the lowest possible P(B) = 0.20 and recompute. Then describe a population that matches every recorded frequency and in which regime d achieves exactly 0.306.",
      expectedOutcome:
        "Careless: 0.30 * 0.60 + 0.20 * 0.18 = 0.216. It sits below every possible value, so it is a valid bound, but P(G) = 0.30 with P(B) = 0.20 sums to 0.5, not 1, so no model produces it: valid, not sharp. For 0.306, suppose every patient who took a1=0 would have landed in B under a1=1, every untreated B patient would have failed under a=1, and every G patient given a=1 would have failed under a=0. All recorded frequencies are unchanged and d yields 0.30 * 0.60 + 0.70 * 0.18 = 0.306. A bound is sharp when it is valid and attained.",
      hint: "A local set is a set of probability distributions over next states, not a box of independent intervals.",
      conceptsExplored: ["data-science-dynamic-treatment-regime-sharp-bounds","data-science-probabilities-of-causation-bounds"],
    },
    {
      instruction:
        "Now choose treatments instead of evaluating a fixed regime. At stage 2 pick, in each state, the treatment with the larger lower bound. For stage 1 you also need a1=0: P(a1=0) = 0.5 with P(G | a1=0) = 0.4, so joint masses 0.20 for G and 0.30 for B. Compute the worst-case value of a1=1 and of a1=0 and state the maximin regime. Compare it with the regime picked by the naive recursion that trusts observed frequencies.",
      expectedOutcome:
        "Stage 2: G takes a=0 (0.60 against 0.10) and B takes a=0 (0.40 against 0.18). Stage 1: a1=1 gives 0.30 * 0.60 + 0.20 * 0.40 + 0.5 * 0.40 = 0.46; a1=0 gives 0.20 * 0.60 + 0.30 * 0.40 + 0.5 * 0.40 = 0.44. The maximin regime is a1=1, then a=0 in both states, guaranteeing 0.46. The naive recursion picks a=1 in B (0.9 against 0.5) and a1=0 (0.4 * 0.75 + 0.6 * 0.9 = 0.84 against 0.81); the worst case of that regime is 0.20 * 0.60 + 0.30 * 0.18 + 0.5 * 0.18 = 0.264.",
      hint: "Maximin favours treatments that were often observed, because their intervals are narrow. A treatment that looks excellent on few patients carries a wide interval.",
      conceptsExplored: ["data-science-dynamic-treatment-regime-sharp-bounds","adaptive-systems-consistent-model-chasing"],
    },
    {
      instruction:
        "Suppose instead that treatment had been randomized at both stages, so no unmeasured factor links treatment to the next state and each transition probability equals its observed conditional frequency. Replace every local set by that single point and rerun both recursions: the bounds for regime d, and the choice of regime.",
      expectedOutcome:
        "Every interval collapses to a point: B with a=1 becomes 0.9, G with a=0 becomes 0.75, and P(G | a1=1) becomes 0.6. Lower and upper bounds for d coincide at 0.6 * 0.75 + 0.4 * 0.9 = 0.81, the g-formula value. The maximin recursion becomes ordinary backward induction and returns 0.84 with a1=0, a=0 in G and a=1 in B, which is the recursion that Q-learning estimates. The naive numbers of steps 3 and 5 are guaranteed to be the right answers only in the identified case.",
      hint: "A minimum and a maximum over a one-point set are the same number, so the two bound recursions merge into one.",
      conceptsExplored: ["data-science-dynamic-treatment-regime-sharp-bounds"],
    },
    {
      instruction:
        "Connect the exercise to the cited paper (arXiv 2609.06397). From its abstract, state the confounding structure it assumes, what its local sets are built from, how they are combined, what is proved about the endpoints, and which classical methods are recovered.",
      expectedOutcome:
        "The paper assumes contemporaneous confounding: at each stage an unmeasured factor may affect both treatment and the next observed state, but has no further direct effect on later stages. At each state-treatment pair it constructs the set of transition probabilities compatible with the observational distribution, the causal graph and specified structural restrictions on possible next states; these local sets require no sensitivity parameter. Backward induction combines them into lower and upper bounds for any given regime, and the main result is that these bounds are sharp. The same method gives a maximin rule, and when the local transition probabilities are identified the two recursions reduce to the g-formula of Robins (1986) and the Q-learning framework of Murphy (2003).",
      hint: "Your example used no structural restriction on next states. A restriction that rules some next states out can only shrink a local set.",
      conceptsExplored: ["data-science-dynamic-treatment-regime-sharp-bounds","data-science-probabilities-of-causation-bounds"],
    },
  ],
};
