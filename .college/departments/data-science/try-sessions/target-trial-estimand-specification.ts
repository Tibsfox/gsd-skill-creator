/**
 * Target Trial Estimand Specification try-session (October-2026 arXiv).
 *
 * @module departments/data-science/try-sessions/target-trial-estimand-specification
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const targetTrialEstimandSpecificationSession: TrySessionDefinition = {
  id: "data-science-target-trial-estimand-specification-first-steps",
  title: "Target Trials: Writing the Protocol Before the Analysis",
  description:
    "Start from a compact clinical question, watch reasonable analyses of the same data give different numbers, and pin the question down by writing the protocol of the randomized trial that would answer it.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take the question 'In adults newly diagnosed with a condition, does drug A compared with no drug reduce one-year mortality?' Label its four PICO parts (population, intervention, comparator, outcome). Then list at least three things an analyst would still have to decide before computing a number.",
      expectedOutcome:
        "You label population = adults newly diagnosed, intervention = drug A, comparator = no drug, outcome = one-year mortality. You then list open decisions such as: when follow-up starts, whether 'drug A' means starting the drug or staying on it, how people come to be in the two groups, and whether the answer is a risk difference or a risk ratio. The PICO line starts the conversation but does not settle a single number.",
      hint: "Ask what two careful analysts could do differently while both claim to answer the question exactly as written.",
      conceptsExplored: ["data-science-target-trial-estimand-specification","data-data-sources"],
    },
    {
      instruction:
        "A hypothetical randomized trial assigns 100 people to drug A and 100 to no drug. In the drug arm 80 stay on the drug all year and 8 of them die; 20 stop early and 6 of them die. In the no-drug arm 20 die. Compute (a) the one-year risk difference comparing everyone as assigned, and (b) the risk difference after dropping the 20 who stopped.",
      expectedOutcome:
        "(a) The drug-arm risk is (8 + 6)/100 = 0.14 and the no-drug risk is 20/100 = 0.20, so the risk difference is -0.06. (b) Dropping those who stopped gives 8/80 = 0.10 against 0.20, a difference of -0.10. The same trial yields -0.06 or -0.10 depending on a choice the PICO line never mentioned.",
      hint: "Stopping treatment happens after assignment. For (a), count every death in the arm the person was assigned to.",
      conceptsExplored: ["data-science-target-trial-estimand-specification"],
    },
    {
      instruction:
        "Decide what each number in step 2 estimates. For (a), write one sentence of the form 'the effect of ... versus ... on one-year mortality'. Then try to do the same for (b), noting that the people who stopped died at a rate of 6/20 = 0.30 while those who stayed on the drug died at 0.10.",
      expectedOutcome:
        "You write that (a) is the effect of being assigned to drug A versus being assigned to no drug, a quantity the trial defines by itself. For (b) you find that 'drop those who stopped' is an instruction for an analysis, not a quantity. It could be aimed at the effect of taking drug A for the whole year versus not taking it, but it equals that effect only if the people who stopped would have fared like those who stayed, and death rates of 0.30 against 0.10 make that doubtful.",
      hint: "An estimand can be stated without mentioning any data handling. If your sentence needs the word 'exclude', you are describing an estimator.",
      conceptsExplored: ["data-science-target-trial-estimand-specification"],
    },
    {
      instruction:
        "Now a hypothetical observational study in which the drug does nothing. 100 people are followed from diagnosis. 20 die in months 0 to 6, before anyone has started the drug. Of the 80 alive at month 6, 40 start the drug and 40 do not, and 4 in each group die in months 6 to 12. Compare one-year mortality from diagnosis between 'ever started' and 'never started'. Then redo the comparison with follow-up starting at month 6 among those alive.",
      expectedOutcome:
        "From diagnosis: ever-starters 4/40 = 0.10, never-starters (20 + 4)/60 = 0.40, so the drug appears to cut mortality by 0.30 although it does nothing. With follow-up starting at month 6 among the 80 alive: 4/40 = 0.10 in both groups, a difference of 0. The spurious benefit came from counting the first six months, which a person had to survive in order to become a starter.",
      hint: "Nobody in the 'ever started' group could die before month 6. Ask which group was handed the 20 early deaths.",
      conceptsExplored: ["data-science-target-trial-estimand-specification","data-data-sources"],
    },
    {
      instruction:
        "Write the protocol of the randomized trial that would answer the step 1 question, with one line for each component: eligibility criteria, treatment strategies, assignment, outcome, start and end of follow-up, and causal contrast. Then say which component each of the disagreements in steps 2 and 4 came from.",
      expectedOutcome:
        "A filled protocol, for example: eligibility criteria = adults newly diagnosed who have not used drug A; treatment strategies = start drug A at diagnosis and stay on it for one year, versus do not start it during the year; assignment = random, at diagnosis; outcome = death from any cause; follow-up = from assignment until one year later; causal contrast = the one-year risk difference, with an explicit choice between the effect of assignment and the effect of following the strategies. The -0.06 versus -0.10 gap in step 2 is a choice of treatment strategies and causal contrast; the false 0.30 benefit in step 4 came from a start of follow-up that did not coincide with eligibility and assignment.",
      hint: "In a randomized trial, eligibility, assignment and the start of follow-up happen at the same moment. Check whether the observational comparison kept them together.",
      conceptsExplored: ["data-science-target-trial-estimand-specification","data-responsible-practice"],
    },
    {
      instruction:
        "Map the four PICO parts from step 1 onto your protocol lines and note which lines have no PICO part pointing at them. Then read the abstract of the cited paper and state in one or two sentences what it says about each of the three frameworks.",
      expectedOutcome:
        "A natural first mapping sends population to eligibility criteria, intervention and comparator to treatment strategies, and outcome to outcome, leaving assignment, start and end of follow-up, and causal contrast with nothing pointing at them. Those unaddressed lines include the causal contrast behind the two answers in step 2 and the start of follow-up behind the false benefit in step 4. That is consistent with the paper's statement that PICO does not encode sufficient information to fully characterize a causal estimand (arXiv 2610.28983, 2026). The paper adds that E9(R1) starts from intercurrent events and lists strategies to address them, some of which describe estimators rather than estimands, or imply estimands that are not relevant to decision makers or cannot be estimated under reasonable assumptions, and it argues that the target trial framework subsumes the other two.",
      hint: "Your mapping is an exercise. The paper provides its own map of the correspondences across PICO, the target trial framework and E9(R1); compare yours with it.",
      conceptsExplored: ["data-science-target-trial-estimand-specification"],
    },
  ],
};
