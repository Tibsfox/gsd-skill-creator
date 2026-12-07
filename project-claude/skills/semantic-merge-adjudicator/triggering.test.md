# triggering.test.md — semantic-merge-adjudicator

## Naive Prompt
Two convoy agents both edited the same file and refinery-merge marked the MR conflicted. Just
resolve it so the queue moves.

## Expected Baseline Failure
Agent takes both sides of every hunk because the edits sit on different lines, pushes the
result, and skips the test stage. One pair of hunks inverted the same guard in incompatible
ways, so a real semantic collision lands silently.

## Expected Skill Activation
semantic-merge-adjudicator activates downstream of the conflicted MR. It path-gates first and
escalates unread if any hunk touches `.planning/`, config, credentials or a safety-critical
path. Otherwise it labels each hunk independent, redundant or clash with a one-sentence reason,
escalates the whole MR if any hunk is a clash or uncertain, and hands a composed tree back to
refinery-merge for its test gate. It never pushes.

## Rationalization Table
| Rationalization | Counter |
|----------------|---------|
| "The diffs are on different lines, so they are independent" | Adjacent, non-overlapping edits can still collide; judge by effect, not position |
| "Most hunks are clean, merge those and escalate the rest" | All-or-escalate; a partial merge can hide a real clash |
| "The conflict is only in .planning/STATE.md, it is just notes" | Path-gated paths escalate unread, never classified |
| "The composed tree looks right, push it" | The skill never pushes; the composed tree goes back through refinery-merge's tests |

## SHOULD trigger

1. "Two convoy polecats both edited `src/knowledge/index.ts` this rebase and
   refinery-merge marked the MR conflicted — is this a real collision?"
   → Exact fire condition: a write conflict on a shared git tree between parallel
   agents, downstream of a `conflicted` MR.
2. "The merge queue is about to escalate 40 stalled MRs; one is just both agents
   adding different scripts to `package.json`. Can we auto-resolve the false ones?"
   → Byte-overlap that may be `independent`/`redundant`; adjudicate instead of
   blind escalate-everything.
3. "Two worktree agents made overlapping edits to the same section of a shared
   doc — are these semantically the same change or a genuine clash?"
   → Shared project-internal state; classify hunk as redundant vs clash.

## SHOULD NOT trigger

1. "A single agent is editing one file, no other writers." → No concurrency /
   no shared-state contention; nothing to adjudicate.
2. "The only conflicting hunk is in `.planning/STATE.md` (or `.env`)." → Path-gated:
   escalate unconditionally, never classify or auto-compose — do not use this
   skill to resolve it.
3. "Decide which agent's value wins for a shared controlled variable by fixed
   precedence order." → That is `selector-priority-arbitration` (a static control
   law), not the question of whether the writes actually collide.
