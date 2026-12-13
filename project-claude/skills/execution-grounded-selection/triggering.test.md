## Naive Prompt
Generate five candidate implementations of the parser and take the one most of them agree on.

## Expected Baseline Failure
Agent compares the five outputs as text, or votes on their final answers, and returns the
majority. Two candidates that print the same string for the one example differ on empty input;
nobody ran them. When the result is still wrong the agent asks for twenty candidates instead of
five and votes again.

## Expected Skill Activation
execution-grounded-selection activates because several candidates need disambiguation. It runs
each candidate on diverse inputs, clusters by behavioural fingerprint and picks the largest
cluster. Before raising N it checks, on a small sample, whether more candidates add coverage
(at least one right more often) and whether the selector converts it; it raises N only where
both hold. When the candidates share one approach and coverage is flat, it samples by distinct
approach and re-measures before raising N. It breaks ties by behaviour against the specification
first, then by cost, never by confidence.

## Rationalization Table
| Rationalization | Counter |
|----------------|---------|
| "Most candidates agree, so that is the answer" | Any execution-based selector beats output-majority voting by 19-52pp (arxiv 2605.08680v1) |
| "More samples will fix it" | From three to thirty calls accuracy rose by up to 17 points on some tasks and by at most four on others, for every architecture (arxiv 2609.36104) |
| "With thirty agents one of them will be right" | On disjunctive tasks the chance that at least one agent is right grew by 5-20 points, and plurality voting over direct answers realised almost none of it (arxiv 2609.31563) |
| "Ten agents searching will find it faster than four" | Independent agents already succeed with probability 1-(1-p)^N; a coordinated swarm beat same-budget independent agents only at small N and by nothing once independent search neared its ceiling (arxiv 2611.08615) |
| "Take the chain the model is most confident in" | In Best-of-N selection, probability-based confidence lost only marginal accuracy when the links between reasoning steps were broken; the authors read this as evidence that such metrics mainly capture surface-level fluency or in-distribution priors (arxiv 2601.13735) |
| "All twenty samples fail the same way, so sample forty" | Samples that fail together add no coverage (step 1); sample by approach and re-measure first (step 1a). arxiv 2609.31571 starts from the premise that many methods built on repeated sampling benefit only when the responses meaningfully differ; its result is about self-training data (models trained on strategically diverse data outperformed IID-trained counterparts on difficult tasks), not about selecting among inference samples |
| "A dominant cluster proves correctness" | Candidates can collapse onto one coherent wrong reading of an underspecified prompt (arxiv 2607.01953) |

## SHOULD trigger
- "Pick the best of these five generated patches." — run them; cluster by behaviour.
- "Let us sample twenty answers instead of five and vote." — check coverage headroom and conversion first.
- A fixer proposes three fixes for one finding — select by execution, not by which reads best.
- "Split the bug hunt across eight subagents." — ask whether one agent could finish alone; compare with independent agents at the same budget; share claims and coverage-listed reports.
- "Pick the reasoning chain with the highest model confidence." — the chains cannot be run; do not pick by confidence; test any scorer on broken copies first.
- "All twenty candidate patches take the same approach and fail on the same inputs; generate forty and pick the best." — sample by distinct approach, re-measure coverage, then decide N.

## SHOULD NOT trigger
- "Add a second reviewer to double-check the plan." — independence of a checker; redundancy-independence-check.
- "Write tests for the function I just implemented." — oracle independence; test-oracle-independence.
- "Summarize these five articles." — nothing is being selected among candidates.
