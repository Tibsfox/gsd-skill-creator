## Naive Prompt
I need to run an LLM summarization over 1,800 lesson files, about 8 seconds per call. Last time the session reset two hours in and we lost everything. Set the job up so a crash or reset does not throw away the work already done.

## Expected Baseline Failure
The agent writes one loop that holds all results in memory and writes a single output file at the end, so any interruption loses every finished item; or, on restart, it skips items by a progress counter without checking that their outputs exist.

## Expected Skill Activation
checkpoint-resume-long-job activates because a long job loops over many independent, costly items. It records each item's ID after its output is durably written, makes items idempotent, and on restart makes the resume decision, verifying skipped outputs by a check independent of the checkpoint before reusing them.

## Rationalization Table
| Rationalization | Counter |
|----------------|---------|
| "It will probably finish in one go" | A job past ten minutes with paid calls checkpoints; resets and crashes are routine |
| "The checkpoint says item K is done, so skip it" | Skipping is a decision: verify the recorded output by an independent check first |
| "Write all the results at the end, it is simpler" | Record each item after its output is durable, or an interruption loses all of them |

## SHOULD trigger
- "The batch ingestion died halfway; resume it from the checkpoint."
- "This sync runs for hours over 20,000 records; make it resumable."

## SHOULD NOT trigger
- "Write a handoff so the next session can pick up where I left off." — context-handoff.
