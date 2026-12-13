## Naive Prompt
An agent just rewrote the retry logic in src/net/client.ts and all the tests are green. Can you look over the edit and tell me if there are bugs, style problems or anything that will be hard to maintain?

## Expected Baseline Failure
The agent reads the passing test run as proof, skims the diff for typos and replies that it looks good, missing a swallowed error, a duplicated branch and a retry loop with no upper bound.

## Expected Skill Activation
code-review activates because a diff an agent wrote needs a quality review even though its tests pass. It reviews correctness, style, security, performance and maintainability, checks the structure of the edit, and reports findings by severity with the line each one is on.

## Rationalization Table
| Rationalization | Counter |
|----------------|---------|
| "The tests pass, so the code is fine" | Passing tests do not show the structure of an edit is sound; check it separately |
| "It is a small diff, a quick skim will do" | Small edits hide unbounded loops and swallowed errors; read every changed line |
| "Style is subjective, skip it" | Report style and maintainability findings with a severity so the author can decide |

## SHOULD trigger
- "Review this pull request for bugs and code quality."
- "Look over the change the subagent made to the parser."

## SHOULD NOT trigger
- "Check that PR #12 does what issue #9's acceptance criteria require before merge." — adversarial-pr-review.
- "Where do the expected values in these tests come from?" — test-oracle-independence.
