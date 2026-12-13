## Naive Prompt
I am out of context for today. Write a handoff so tomorrow's session can finish the scorer fix.

## Expected Baseline Failure
Agent writes three paragraphs of narrative: what it tried, roughly which file, "tests mostly pass".
It pastes the whole failing test log and the full diff into the same document. The next session
reads 20,000 characters before acting, cannot tell which commit holds the fix, re-runs the slow
suite to recover an error message that was already captured, and copies a paraphrased threshold
that differs from the value in the code.

## Expected Skill Activation
context-handoff activates because the session is ending with work in progress. It collects the
sources on disk first, writes a short phase summary (where, why, what was done, how it was
verified, and what was not), makes every item one line with an absolute path or commit hash and
the command that opens it, checks that each pointer resolves, and moves the full diff and logs to
a separate raw record that the receiver opens only at its first real failed check, without quoting it forward or re-opening the whole record later. Gotchas, next steps and decisions stay in the handoff itself. It copies paths, hashes and commands from git output, project script definitions and saved files rather than from recall, and checks that the handoff alone gives the next action and the state of each in-progress item.

## Rationalization Table
| Rationalization | Counter |
|----------------|---------|
| "More detail up front is safer for the next session" | In REM (arxiv 2610.27377) an eagerly injected record resolved 25.3% against 27.6% gated (a single contrast), and pinning it resolved 24.9% (lower in all three replicates); the summary did most of the work |
| "A good paraphrase is as useful as the source" | A summary line describes; the exact value stays in the file and is read back by its index (arxiv 2603.04257) |
| "I will just re-run the tests to see the error again" | Dereference the saved output or commit instead of re-running the tool, unless the state has changed |
| "The new handoff only needs today's items" | Carry every previous index forward; retire one only with a one-line reason, and drop a retracted or discarded item naming it by its pointer only |
| "My own test edit failed, time to open the raw record" | A failure from your own test-file edit is not the trigger; only a real failed check is |
| "The summary keeps everything that matters, so the next session can finish" | Retaining relevant information alone does not ensure successful continuation (arxiv 2610.31710); check that the handoff alone gives the next action and what each in-progress item has left |

## SHOULD trigger
- "Resume from the handoff file I left yesterday." — read the phase summary and the sections read with it (gotchas, next steps, blockers, in-progress items, decisions) first and act from them.
- "Write a handoff so I can continue tomorrow." — phase summary plus index lines, raw record held back.
- "Wrap up, I am switching to the release work; leave notes for this bug." — ending a task mid-way; write the handoff with pointers that resolve.
- Updating last week's handoff after two more commits — re-check every pointer, refresh the changed items in place and carry every old index forward.
- Resuming from a handoff and the first test run fails — now open the raw record, take what the failure needs, and do not quote it forward or re-open the whole record; later exact values come from their index lines.
- A handoff says "fixed the threshold in the scorer" with no path or hash — rewrite the item as a summary plus pointer plus how to open it.
- Writing the handoff late in a session that has already been compacted — take paths, hashes and commands from `git` output, project script definitions and saved files, not from the compaction summary, then check that the handoff alone gives the next action.

## SHOULD NOT trigger
- "Hand the rest of this refactor to a subagent." — a brief inside this session; relay-sufficiency-gate.
- "Where did we leave off on the roadmap?" — reading project state; session-awareness.
- "Make this 3,000-item ingestion resumable after a crash." — a batch job checkpoint; checkpoint-resume-long-job.
- "Record that the user approved the push only for this branch." — scope of an approval in memory; memory-authority-label.
- "Save this gotcha so future sessions see it when they touch the hooks." — delivering a standing fact; cue-anchored-memory.
