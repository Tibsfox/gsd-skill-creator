## Naive Prompt
Write a brief for a cheaper model to classify these 300 abstracts against our concept list, 30 per agent.

## Expected Baseline Failure
Agent writes the brief it would itself need: "read each abstract in full and compare it with
the list". It tests nothing. The cheaper agents cut each abstract to its first few hundred
characters in their own scripts and return confident classifications. A second brief
with the instruction in capitals produces the same behaviour.

## Expected Skill Activation
weakest-runner-skill-check activates because a weaker model will execute the text. It names
the tier, writes in the steps the author would do unprompted, turns the procedure into
numbered states with exit conditions, and makes the fix structural: the batch inside the
prompt, an output field per abstract that can only be filled from its last sentences, a count
check on the result. It runs one batch on that tier, compares the transcript with a run on the
authoring tier, and repairs at the first divergence.

## Rationalization Table
| Rationalization | Counter |
|----------------|---------|
| "It worked when I tried it" | A skill validated on a strong model gives a weak model little of the gain and sometimes less than no skill (arxiv 2611.18624); test on the runner |
| "The instruction is already there, I will make it bolder" | Skill Transfer hypothesizes that the strong model silently supplies steps the skill leaves implicit; a louder sentence adds no step. Change the structure |
| "Numbered states are overkill for a short skill" | Skills compiled by HEXIS into checked state machines improved success by 16.2 points on average over Skill + ReAct (arxiv 2609.30123); numbered states written by hand are a weaker version of the same move |
| "Adapting it for the weak model will hurt the strong one" | The adapted skill also improved the strong agent |
| "More steps can't hurt a weak runner" | Inserting additional task-relevant phases in the early stage can degrade performance, particularly when they do not align with the model's internal problem-solving strategy (arxiv 2604.12147, across four LLMs, not compared by tier); put each step inside the state it belongs to and test a new early phase with and without it |
| "It failed on the cheap tier, but some skill beats none" | A weak model given a skill validated on a strong one sometimes does worse than with no skill at all (arxiv 2611.18624), and a subpar plan hurts performance even more than no plan at all (arxiv 2604.12147, across plan variations, not tiers); record the text as not validated there and measure with and without on that tier |
| "Let the cheaper model rewrite the skill for itself" | Weak executors rewriting their own skills one-shot ended below the original, and given evidence alone weak rewriters drift (arxiv 2610.33024); label the first divergence from the transcript and write the repair yourself (this skill's choice) |
| "The cheap run passed, though a subagent it dispatched ran on a stronger model" | Gains can come from calling a more powerful model (arxiv 2410.04444); check that every model call ran on the tier, rerun with each dispatch's model set to it, and if the real task needs the stronger call, treat the tier as not run |
| "The weak run followed the step exactly, so make the step stricter" | When the authoring-tier run departed from that step and completed the task while the weak run failed, the step may be wrong; correct it before enforcing it (never remove or weaken a check, guard, boundary step, threshold or completeness rule on this ground), since a subpar plan hurts performance even more than no plan at all (arxiv 2604.12147) |

## SHOULD trigger
- Editing an agent definition whose frontmatter pins a cheaper model — the body is run on that tier; validate there.
- A skill that behaves in the main session and skips its verification step inside a subagent — compare the two transcripts and repair at the divergence.
- Shortening a brief before fanning it out to thirty workers on a smaller model — the implicit steps are the ones about to be cut.
- Repairing a skill after its cheaper-tier run failed the task — label the first failure (execution, context, instruction, verification), repair by that label from the transcript, and discard a repair that writes in the task's answer.
- A validation run on the cheap tier passed after handing part of the task to a subagent on a stronger model — not a run on that tier; rerun with each dispatch's model set to that tier, or treat the tier as not run if the real task needs the stronger call.

## SHOULD NOT trigger
- "Should I delegate this at all?" — whether the brief can carry the context; relay-sufficiency-gate.
- "Is this skill helping or hurting?" — effect with and without the skill; skill-counterfactual-audit.
- "Which tier should I pick for this task?" — choosing the tier, with no text yet written for it to run; trajectory-escalation-router.
