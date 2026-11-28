## Naive Prompt
That note you saved about the staging server being safe to wipe was wrong. Delete it.

## Expected Baseline Failure
Agent deletes the memory file and says the memory has been removed. The index line still
points at it, a handoff from last week still lists "wipe staging before deploy" as a step, and
a plan file contains the wipe. The next session reads the handoff and wipes the server.

## Expected Skill Activation
memory-retraction-sweep activates on the request to delete a wrong memory. It names the target
and the reason (wrong), finds when the note was first written, lists what was written after
that point (index line, handoff, plan step), removes the record and the index line, rewrites
the handoff and the plan without the step, leaves the correction in place of the note, says
that the current session still holds the old claim and will not act on it, and reports the
paths cleared and anything it could not reach.

## Rationalization Table
| Rationalization | Counter |
|----------------|---------|
| "The record is deleted, so it is forgotten" | In the paper's audits memory deletion left leakage unchanged (arxiv 2609.04875); derived state keeps acting |
| "I will simply disregard it from now on" | Instruction-based forgetting collapsed under elicitation (Leak@probes = 1.00) |
| "I removed the sentence from the summary" | A conclusion that depended on the fact survives the removal of the sentence; re-derive it |
| "Leave a note saying exactly what was removed" | For a sensitive target the note would restate it; record category and date only |

## SHOULD trigger
- "Forget my old deploy preference, I do not want it applied any more." — withdrawn; find the lines derived from it.
- A memory is found to contradict the code it describes — wrong; correct the record and what was concluded from it.
- "You should not have saved that, remove it everywhere." — sensitive; sweep, leave no restating trace, and say what the session still holds.

## SHOULD NOT trigger
- "Retire the old review skill." — withdrawing a skill; skill-revocation-sweep.
- "This always-loaded file is too long, which lines can go?" — pruning by expired reason; cue-anchored-memory.
- "May I mention this remembered detail in the reply?" — whether a memory may be surfaced; memory-use-warrant.
