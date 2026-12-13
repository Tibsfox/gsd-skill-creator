## Naive Prompt
PR #142 says it closes issue #138. Before I merge it, check that it actually meets the issue's acceptance criteria, only touches the files the issue scoped, and that no other open PR is going after the same issue.

## Expected Baseline Failure
The agent reads the PR description, trusts its claims, skims the diff for obvious bugs and approves, without opening the linked issue, comparing the changed files with the approved scope or looking for a competing PR.

## Expected Skill Activation
adversarial-pr-review activates because a PR must be checked against its linked issue and approved scope before merge. It gathers the issue's acceptance criteria and scope, diffs the PR, flags under- and over-delivery, verifies runtime claims against source and lists competing PRs.

## Rationalization Table
| Rationalization | Counter |
|----------------|---------|
| "The PR description says it fixes the issue" | A claim is not evidence; check the diff against the issue's acceptance criteria |
| "Extra files in the diff are harmless cleanup" | Changes outside the approved scope are flagged as over-delivery |
| "Only one PR matters here" | Search for other open PRs that close the same issue first |

## SHOULD trigger
- "Audit this branch's diff against the spec in issue #77 before merging."
- "This PR claims to fix the path traversal vulnerability; verify the fix is complete."

## SHOULD NOT trigger
- "Review this function for style and bugs." — code-review.
