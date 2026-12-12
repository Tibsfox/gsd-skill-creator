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
| "Better save it, just in case" | Persisting is one of four outcomes, not the default; decide by authority and scope, keep session-scoped facts local, verify changing state, ask about unresolved scope (step 1a) |
| "Just append the new lesson as another line" | Upsert: do not write a new duplicate, merge conflicts into one entry with explicit conditions; in Hippo (arxiv 2610.24453), at the 400-task checkpoint, append-only memory scored 72.0 and 66.0 (revisited, unseen tasks) against 86.0 and 82.0 for add-and-delete |
| "This rule seems unhelpful, I will reword the file" | Name a check that exercises the rule's behaviour (not a format linter), propose the edit, and keep it only if the check run before and after shows it is not worse, otherwise restore the prior text; RACE (arxiv 2612.03366) restores the pre-edit state when its gate fails |
| "It has two hurt entries, archive it" | Recorded helpful/harmful counts are a poor utility proxy (arxiv 2612.03366); archive only when a hurt entry names an observable effect and the before/after check shows the archived state is not worse, or, with no check, on the operator's explicit go |
| "It is delivered every session, so it works" | Delivered is not used: on 8,000 SWE-bench Verified episodes from three memory systems, most delivered entries were irrelevant and most relevant entries went unused (arxiv 2611.01718); look at what the agent did after the delivery |
| "Move the rule to the top of CLAUDE.md, or restructure the file, so it gets followed" | A structural change is not shown to help (step 8a): in arxiv 2605.10039, file size, instruction position, file architecture and contradictions in adjacent files gave no detectable contrast in compliance with a trivial annotation after multiple-testing correction (position and architecture only failures to reject); note the task and how many functions or edits preceded the miss, propose a cue-fired injection or a check, and leave the layout decision to the operator |

## SHOULD trigger
- "Remember that install.cjs --force overwrites CLAUDE.md." — a situational fact with a symbol cue; it needs a cue and a delivery tier, not only a paragraph.
- "Note for future sessions: files named *store*.ts under src/ must call ensureAllowed()." — a path-plus-symbol cue; check whether it is already enforced before writing a memory.
- "We lost that convention when the context was compacted. Write it down properly." — a delivery failure; give it an index line or propose a compaction-event injection.
- "MEMORY.md is too long, which lines are safe to delete?" — prune by recorded reason and return a proposal; a line with no reason is neither deleted on a guess nor kept by default.
- "It is already in MEMORY.md and we did it again anyway. Add another note." — delivered and not used; a second note repeats the delivery, so propose a stronger tier or reword the line as an action.
- "Note that for this PR we skip the desktop build when running the gate." — step 1a; scoped to one task, so it stays in the session and is not persisted.
- "The vitest run failed once on that SQLite file; save a gotcha to never run it in parallel." — a lesson from an outcome: lesson-admission-gate admits or rejects it first; if admitted, this skill gives it a cue and tier and upserts it into any existing entry (step 1a).
- "Add this lesson to MEMORY.md; there is already a line about install.cjs." — upsert into the existing line with explicit conditions instead of appending a second one.
- "That CLAUDE.md rule made the last two sessions go wrong. Fix it." — log hurt evidence per rule naming what happened, propose archive or a narrower revision to the operator, and keep the edit only if a check that exercises the rule says it is not worse.
- "Tighten the wording of this always-loaded rule." — run the check before and after; restore the prior text if it gets worse.
- "That CLAUDE.md rule got ignored again late in a long session; move it to the top so it sticks." — step 8a: a move is not shown to raise compliance; say so, note the task and how many functions or edits preceded the miss, propose inject on cue or enforce (step 4), and make the move only if the operator still asks for it (step 10).

## SHOULD NOT trigger
- "Remember that I prefer terse answers." — a user preference, not situational; ordinary memory.
- "Should I mention this recalled memory in my reply?" — appropriateness of surfacing; memory-use-warrant.
- "Insert this record into the vector store." — an embedding-memory write; memory-hubness-gate.
- "Forget that preference, it was wrong, and clean up everything derived from it." — retraction across derived carriers; memory-retraction-sweep.
- "Should we keep or retire the whole security-hygiene skill?" — whole-skill keep or retire by masking; skill-causal-curation.
- "Remember that I said it was fine to push to main last week." — a remembered approval and its scope; memory-authority-label.
- "Shorten this SKILL.md without losing anything." — compressing a skill body; operational-anchor-preservation.
- "The task failed; should the lesson we drew from it be admitted at all?" — admitting or rejecting a lesson from a task outcome; lesson-admission-gate (which hands delivery here once admitted).
