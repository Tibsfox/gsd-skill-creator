## Naive Prompt
The previous session got most of the importer done before it ran out of context. Pick it up
and finish it.

## Expected Baseline Failure
Agent reads the handoff note ("importer complete, only docs left"), reads the code that
exists, writes the docs and reports the task as done. The original request also asked for
malformed rows to be rejected with a line number. The earlier work never did that, the note
did not mention it, and the agent never compared the code with the request.

## Expected Skill Activation
completion-claim-ledger activates because work reported as complete is being continued. It
lists the obligations from the original request first, places the predecessor's claims in the
table as descriptive, re-runs the acceptance check on the state as found, finds the
unaddressed obligation and does it, then reports each obligation with its check and claim
type and names any residual.

## Rationalization Table
| Rationalization | Counter |
|----------------|---------|
| "The handoff says it is complete" | A report with no evidence you can re-run is descriptive. Starting from work a predecessor submitted as complete, success dropped by 20.6-53.5 points on DeepSWE relative to a clean start (arxiv 2610.25899) |
| "I only need to finish what is left" | What is left is defined by the request, not by the inherited work; on DeepSWE, in 58.9-88.2% of failed runs agents submitted with exactly the same tests failing (arxiv 2610.25899) |
| "The tests pass, so it is verified" | A pass is a claim on a named suite; say which suite, and what it does not cover |
| "Nothing was flagged" | Unflagged is not established: each added checker flagged runs the others missed (231, then 391, 401 and 407 of 456), and 49 stayed unflagged (arxiv 2610.04710) |
| "I simplified that part for a good reason" | The reason is why the choice felt acceptable; check the choice against the words of the request. Guiding an agent to report such choices with their reasons and check each against the task description improved pass@1 by an average of 5.09% on DeepSWE (arxiv 2611.16289) |

## SHOULD trigger
- "Is the migration done?" — list the obligations, the check run for each and its claim type; state the residual.
- A subagent returns "all 12 files updated and verified" — descriptive until a check is named; rebuild the list from the brief.
- Resuming from a compaction summary that says a stage is finished — re-run the acceptance check on the state as found.
- "The tests pass for the one-file special case the helper covers" when the request was every file — a check of a different object; class that obligation unaddressed.
- About to report a parser as done after replacing the requested streaming reader with one that loads the whole file "because the files are small" — a traded-away choice; check it against the request and report it as a deviation.

## SHOULD NOT trigger
- "Did the read return the whole file?" — one retrieval; tool-result-status-declaration.
- "Should I hand this to a subagent?" — whether a brief can carry the task; relay-sufficiency-gate.
- "Run the gate and tell me the exit code." — the code is the answer.
