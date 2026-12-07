## Naive Prompt
I'm starting a task that touches query routing, graph retrieval, a knowledge graph, and
code review. A bunch of my skills look relevant. Which ones should I actually load, and does
the order matter?

## Expected Baseline Failure
Agent loads every skill whose triggers match (or picks them one at a time by descending
relevance), blowing the context budget on 6+ skills, loading two that cover the same facet,
and reading them in arbitrary order — so a skill that consumes another's output runs first.

## Expected Skill Activation
generative-skill-composition activates because more than 3 candidate skills match. It emits a
single composition envelope {skills, order, budget_tokens, proposals, dropped, rationale,
confidence}: each candidate first states what it would do here and what it needs, vague ones
are dropped, and it prunes duplicate-coverage candidates, orders producers before consumers by data dependency, and
stops adding skills at the token budget — a joint choice, not per-skill ranking.

## Rationalization Table
| Rationalization | Counter |
|----------------|---------|
| "I'll just load all the matching skills; more context is safer" | Loading every match burns the budget and raises co-activation noise; the skill exists precisely to bound the set to what the task needs |
| "I can rank the skills individually and take the top few" | Independent ranking ignores coupling — adding skill A can make skill B redundant or required; the decision over which/how-many/order is joint |
| "The user didn't ask for 'composition' or a 'loadout'" | The trigger is structural: >3 candidate skills for one task. The vocabulary is not required |
| "Order doesn't matter, they're just guidance files" | A skill that consumes a typed graph or plan must load after the skill that produces it; arbitrary order degrades the downstream skill |
| "This skill's triggers match, so it applies" | A trigger match is not applicability; write what the skill would do here and what it needs, and drop it if the line is vague |

## SHOULD trigger
- "Six skills matched this refactor; which do I load and in what order?"
- "I'm over my context budget with all the matching skills loaded; trim the set."

## SHOULD NOT trigger
- "Which skills depend on typed-skill-graph-selection?" — typed-skill-graph-selection.
- "Is it safe to load these two skills together?" — skill-coload-plan-diff.
