## Naive Prompt
I have two skills that both seem to handle "load the right skills for a task." Before I use
them together, is there any problem with running both, and does one need the other first?

## Expected Baseline Failure
Agent compares the two skills by reading their descriptions and eyeballing embedding
similarity, misses that one depends on the other's output and that a third skill duplicates
one of them, and loads a conflicting or redundant set in arbitrary order.

## Expected Skill Activation
typed-skill-graph-selection activates because the question is about relationships between
skills. It returns the typed edges — depends-on, conflicts-with, duplicates, specializes —
for the candidates, marks each edge execution-backed or text-inferred, and lets the caller
resolve conflicts and ordering from structure rather than similarity.

## Rationalization Table
| Rationalization | Counter |
|----------------|---------|
| "Embedding similarity already tells me which skills are related" | Similarity cannot express depends-on vs conflicts-with vs duplicates — the relations that decide a safe loadout |
| "There's no graph built yet, so this skill doesn't apply" | Cold start returns a similarity ranking marked mode similarity-fallback, never recorded as edges; the skill still owns the relationship question |
| "The user didn't say 'graph'" | The trigger is the relationship question (conflict / dependency / duplication), not the word 'graph' |
| "I can just load both and see what happens" | Loading a conflicting or dependency-inverted pair degrades the downstream skill; resolve edges first |
