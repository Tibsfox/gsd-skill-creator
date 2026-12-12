/**
 * Strategic Ability Dynamic Action Grants try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/logic/try-sessions/strategic-ability-dynamic-action-grants
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const strategicAbilityDynamicActionGrantsSession: TrySessionDefinition = {
  id: "logic-strategic-ability-dynamic-action-grants-first-steps",
  title: "Strategic Ability When the Action Table Changes",
  description:
    "Build a one-shot matching game for two agents, decide by hand what each coalition can enforce, then revoke and grant actions and watch the answers change. The last steps add an agent's uncertainty about which action is required and connect to ATL with Dynamic Actions.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Draw a game with states s0, win and lose. At s0 agent a chooses L or R and agent b chooses L or R at the same moment; if the two choices match the next state is win, otherwise lose. List every joint action at s0 with its successor.",
      expectedOutcome:
        "You list 4 joint actions: (L,L) and (R,R) lead to win, (L,R) and (R,L) lead to lose. So 2 of the 4 joint actions reach win and 2 reach lose.",
      hint: "A joint action is one choice per agent; with 2 choices each there are 2 x 2 of them.",
      conceptsExplored: ["logic-strategic-ability-dynamic-action-grants"],
    },
    {
      instruction:
        "Read <<A>>X p as: coalition A has a choice of actions such that p holds at the next state whatever the agents outside A choose. Evaluate at s0: <<a>>X win, <<b>>X win, <<a>>X lose, and <<a,b>>X win.",
      expectedOutcome:
        "<<a>>X win is false, because b can answer L with R and R with L. <<b>>X win is false for the symmetric reason. <<a>>X lose is false, because b can copy a's choice. <<a,b>>X win is true, because together they can play (L,L). Alone, a can force neither outcome.",
      hint: "For a single agent, try each of its 2 actions and ask whether the other agent has a reply that spoils the goal.",
      conceptsExplored: ["logic-strategic-ability-dynamic-action-grants","logic-ltl-finite-infinite-trace-semantics"],
    },
    {
      instruction:
        "Revoke action R from agent b at s0, so b can only play L. List the joint actions again and re-evaluate <<a>>X win, <<a>>X lose and <<b>>X win.",
      expectedOutcome:
        "Only 2 joint actions remain: (L,L) to win and (R,L) to lose. <<a>>X win is now true (a plays L) and <<a>>X lose is now true (a plays R), while <<b>>X win stays false because a can play R. Taking an action from b made a able to force either outcome.",
      hint: "The formulas did not change; the table of available actions did.",
      conceptsExplored: ["logic-strategic-ability-dynamic-action-grants"],
    },
    {
      instruction:
        "Restore b's action R. Now grant agent a a new action M at s0 with (M,L) and (M,R) both leading to win. Count the joint actions and re-evaluate <<a>>X win.",
      expectedOutcome:
        "There are 3 x 2 = 6 joint actions, of which 4 reach win: (L,L), (R,R), (M,L) and (M,R). <<a>>X win is true, because M wins against both replies of b. A grant turned a false ability statement into a true one.",
      hint: "An ability needs only one good action for the coalition, but it must be good against every reply.",
      conceptsExplored: ["logic-strategic-ability-dynamic-action-grants"],
    },
    {
      instruction:
        "Argue in general, for a fixed goal p and assuming every agent keeps at least one action: if an action is revoked from agent i, how can the truth of <<A>>X p change when i is in A, and when i is not in A?",
      expectedOutcome:
        "If i is in A, the coalition has fewer choices and the others have the same replies, so <<A>>X p can go from true to false but never from false to true. If i is not in A, the coalition's choices are unchanged and there are fewer replies to beat, so <<A>>X p can go from false to true but never from true to false. Step 3 is an instance of the second case.",
      hint: "Write the ability as: there exists a coalition choice such that for all replies. Revoking shrinks one of the two ranges.",
      conceptsExplored: ["logic-strategic-ability-dynamic-action-grants"],
    },
    {
      instruction:
        "Add knowledge. Let agent a act alone from one of two start states it cannot tell apart: in s0 action L leads to win and R to lose; in t0 action R leads to win and L to lose. A uniform strategy must pick the same action in states the agent cannot distinguish. Count a's uniform strategies and say in how many of the two states each one wins.",
      expectedOutcome:
        "There are 2 uniform strategies: play L in both states, or play R in both. Each wins in exactly 1 of the 2 states. In each state a winning action exists, and a knows that one exists, but a does not know which action is the required one, so no uniform strategy guarantees win.",
      hint: "Compare 'a knows there is a winning action' with 'there is an action a knows to be winning'.",
      conceptsExplored: ["logic-strategic-ability-dynamic-action-grants","logic-dynamic-epistemic-logic"],
    },
    {
      instruction:
        "Connect to the cited paper (arXiv 2604.26053). Using only its abstract, name the logic that models steps 3 and 4 as a process, the extension that addresses the issue of step 6, and the three kinds of technical result the abstract announces.",
      expectedOutcome:
        "ATL with Dynamic Actions (ATL-D) models the process of granting and revoking actions; its extension ATEL-D captures how such updates affect agents' knowledge. The abstract announces an analysis of the expressivity of the logic in relation to ATL, a study of its relation to normative systems, and complexity results for relevant computational problems. It does not state what those results are.",
      hint: "The toy game here is an illustration of the durable idea, not an example taken from the paper.",
      conceptsExplored: ["logic-strategic-ability-dynamic-action-grants","logic-deontic-logic"],
    },
  ],
};
