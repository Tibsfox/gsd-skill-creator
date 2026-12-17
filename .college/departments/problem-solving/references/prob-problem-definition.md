# Problem Definition -- Deep Reference

Deep tier for `prob-problem-definition`, the Problem Solving department's entry point. `CollegeLoader.loadDeep('problem-solving', 'prob-problem-definition')` returns this file. It is built only from material already in the College; the worked example and the cross-reference list name the concepts they draw on.

## The idea

Problem definition is working out what the actual problem is. The target is the root cause, not the surface symptom. How a problem is stated decides which solutions anyone will look for.

A well-defined problem is half-solved. Vague problem statements generate vague solutions, because every later step works from the statement. Brainstorming is focused by it. Trial and error takes its success criteria from it. Decomposition needs it to know what to break apart.

Two techniques support the work. The "5 Whys" asks why repeatedly to find root causes. Problem reframing restates the problem so that the space of solutions opens up instead of narrowing.

## Worked example: the faster horse (`prob-problem-definition`)

1. **Read the stated problem.** "We need a faster horse." This defines the problem as horse speed. Every solution it invites is some way of making a horse faster.
2. **Reframe it.** "We need to travel faster." The need behind the request is now the problem, and the statement no longer fixes the means. The solution space opens.
3. **Map the bounds.** Clarify constraints (what you cannot change: time, money, materials, rules) and resources (what you have: knowledge, tools, people, time). This is part of a thorough definition and comes before generating solutions.
4. **Fix the success test.** Clear success criteria come from the definition. Without them there is no way to tell whether a trial has succeeded or failed.
5. **Hand it on.** The defined problem can now be decomposed into sub-problems, and brainstorming can be focused on the new statement.

| Statement | Defines the problem as | Effect on the search |
|-----------|------------------------|----------------------|
| "We need a faster horse" | horse speed | limited to horses |
| "We need to travel faster" | travel speed | solution space opens |

## Where the same reasoning reappears

- **`prob-decomposition`**: decomposition needs a clear definition to know what to break apart. Once defined, a problem can be split into sub-problems, and the solutions to the pieces must fit back into a coherent whole.
- **`prob-constraints-resources`**: constraints and resources are clarified as part of thorough problem definition. Constraints are not always negative: imposed constraints can spark creativity by preventing obvious approaches.
- **`prob-trial-error`**: knowing when a trial has succeeded or failed takes clear success criteria, which come from the definition. Effective trial and error is guided by feedback from each attempt, not random.
- **`prob-brainstorming`**: effective brainstorming is focused by a well-defined problem statement. It generates many ideas with judgment suspended, and convergent thinking evaluates and selects afterwards.
- **`prob-wicked-problems`**: wicked problems resist a single agreed definition, which is part of what makes them wicked. In Rittel & Webber's terms they have no definitive formulation, no stopping rule and no test of correctness, and every solution changes the problem.

## Common mistakes

- **Solving the symptom.** A statement built around the surface symptom points effort at the wrong thing. Look for the root cause first.
- **Starting vague.** Vague statements generate vague solutions, and a definition without success criteria leaves no way to judge a trial.
- **Forcing a single definition on a wicked problem.** Poverty, climate change, healthcare reform and education have no definitive formulation. Recognizing a problem as wicked prevents false confidence in simplistic solutions; such problems need political and ethical judgment, not just technical solutions.

## Cross-References

- prob-decomposition
- prob-constraints-resources
- prob-trial-error
- prob-brainstorming
- prob-wicked-problems
