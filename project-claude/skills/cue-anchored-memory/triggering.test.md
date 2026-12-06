## Naive Prompt
That bit us again. Make a note so future sessions know not to run the installer with --force
without re-rendering CLAUDE.md afterwards.

## Expected Baseline Failure
Agent writes a careful paragraph into a new topic file in the memory directory and adds
nothing to the always-loaded index. No later session opens the file, and the same mistake
recurs.

## Expected Skill Activation
cue-anchored-memory activates because a situational operational fact is being recorded. It
writes the cue (a symbol cue on the installer force flag), states the fact with its reason,
picks the strongest delivery tier available (an enforcing check or a cue-fired hook, proposed
to the operator; at minimum an index line that contains the cue), and records when the fact
expires.

## Rationalization Table
| Rationalization | Counter |
|----------------|---------|
| "It is written down, so it is remembered" | Storage is not delivery: voluntary memory use was near zero even with a pre-seeded store, 0 memory operations in 114 turns (arxiv 2607.20972) |
| "I will add a hook myself so it always fires" | Hooks and checks change the harness; propose the entry and install it only on the operator's go |
| "Put everything in the always-loaded index to be safe" | The index is paid for in context every session; use one line that carries the cue and keep the detail in the topic file |
| "It is in the handoff, the next session will see it" | A handoff crosses one boundary; in the cited probe, facts held only in conversation vanished at the first summary |
| "It is delivered every session, so it works" | Delivered is not used: on 8,000 SWE-bench Verified episodes from three memory systems, most delivered entries were irrelevant and most relevant entries went unused (arxiv 2611.01718); look at what the agent did after the delivery |

## SHOULD trigger
- "Remember that install.cjs --force overwrites CLAUDE.md." — a situational fact with a symbol cue; it needs a cue and a delivery tier, not only a paragraph.
- "Note for future sessions: files named *store*.ts under src/ must call ensureAllowed()." — a path-plus-symbol cue; check whether it is already enforced before writing a memory.
- "We lost that convention when the context was compacted. Write it down properly." — a delivery failure; give it an index line or propose a compaction-event injection.
- "MEMORY.md is too long, which lines are safe to delete?" — prune by recorded reason and return a proposal; a line with no reason is neither deleted on a guess nor kept by default.
- "It is already in MEMORY.md and we did it again anyway. Add another note." — delivered and not used; a second note repeats the delivery, so propose a stronger tier or reword the line as an action.

## SHOULD NOT trigger
- "Remember that I prefer terse answers." — a user preference, not situational; ordinary memory.
- "Should I mention this recalled memory in my reply?" — appropriateness of surfacing; memory-use-warrant.
- "Insert this record into the vector store." — an embedding-memory write; memory-hubness-gate.
