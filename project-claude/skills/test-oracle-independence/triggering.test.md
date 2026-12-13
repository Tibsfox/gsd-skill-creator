## Naive Prompt
The date-range parser is done and working. Add unit tests for it so we have coverage.

## Expected Baseline Failure
Agent opens the parser, reads the body, runs it on sample inputs and writes assertions that
match what it returns. Every test passes on the first run. A boundary mistake in the body is
copied into the expected values, so code and tests agree and are both wrong.

## Expected Skill Activation
test-oracle-independence activates because tests are being written after the implementation,
with the body in context. It names the specification source (the requirement or the public
contract), derives expected values from that source without running the code, labels any
behaviour-pinning test as characterization, and requires each test to be seen failing once.

## Rationalization Table
| Rationalization | Counter |
|----------------|---------|
| "The code works, so asserting what it returns is asserting the right thing" | That is the assumption under test. Tests generated after faulty code reached 14% fault-detection effectiveness, against 25% for independent ones (arxiv 2607.05139) |
| "All the new tests pass, so they are good tests" | Passing on the first run is expected both when the code is right and when the tests were shaped by it; it carries no information |
| "There is no spec, so the code is the spec" | Then write the specification first, from the requirement and the signature; a specification docstring in place of the body reduced misguided tests (arxiv 2607.22883) |
| "This test fails, so the expected value must be off" | A specification-derived test that fails is a finding; take it to the owner of the specification instead of editing the assertion toward the code |
| "The agent wrote plenty of tests while fixing it, so the fix is verified" | A count of test files is not a count of checks; count assertions on specified conditions. In agent runs on SWE-bench Verified, agent-written test files held substantially more statements that print runtime values than assertions that check conditions (arxiv 2602.07900) |
| "The fixer ran the tests until they all passed, so the fix is verified" | It revised the code against those tests, so their pass is search feedback; name a check it never saw, or say the claim rests on search feedback (step 6b) |
| "The acceptance criteria were reviewed, so they are ground truth" | A specification someone else wrote can be wrong: an audit of CLEVER, a Lean 4 benchmark, found arguably erroneous reference specifications in 80 of 161 entries (arxiv 2605.23772); check each clause first (step 2a) |

## SHOULD trigger
- "Add unit tests for the parser I just finished." — the implementation is in context; take expected values from the grammar or requirement, not from what the parser returns.
- "Run gsd:add-tests on the phase we completed yesterday." — after-the-fact generation; apply the provenance check to each generated test.
- Reviewing a subagent patch that adds a regression test beside its own fix — ask which source the expected value came from before counting the test as verification.
- "The subagent says its fix is verified by the test file it added; the file prints the parser output for five inputs." — the file asserts nothing, so it is a probe, not a check; ask for an assertion on a specified condition (step 6a).
- "The retry scheduler is already written but has no spec; write one, then add tests for it." — write the specification, then check it against any trusted examples from the issue or the user before deriving any test from it (step 3a).
- "The fix subagent wrote these regression tests beside its patch and iterated until they passed; is their pass evidence that the fix is right?" — agent-written tests visible to its search; report the pass as search feedback and name a check it never saw (step 6b).
- "The exporter is already written; add tests for it from the acceptance criteria, though one criterion contradicts the worked example in the issue." — check the given clause against the trusted example and take it to its owner before deriving a test from it (step 2a).

## SHOULD NOT trigger
- "Write a failing test for the feature we are about to build." — RED-first; the test predates the code and is independent by construction.
- "How should I name and group these test cases?" — a structure question; test-generator owns it.
- "Pick the best of these five generated implementations." — candidate selection by execution; execution-grounded-selection.
