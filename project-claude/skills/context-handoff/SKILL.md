---
name: context-handoff
description: >
  Use when ending or pausing work with tasks open and handing it to a later
  session or another developer, or when reading or updating an existing
  handoff. Write a small phase-structured summary (where the work is, why,
  what was done, how it was verified) that the receiver always reads first,
  keep the large raw record on disk and open it only at the first concrete
  failure, and make every item an index line (one-line summary plus a path or
  hash and how to open it), never lossy prose standing in for the source.
  Distinct from session-awareness (reading project state at session start),
  relay-sufficiency-gate (subagent briefs and reports),
  checkpoint-resume-long-job (resumable batch jobs), memory-authority-label
  (who authorized what) and cue-anchored-memory (standing gotchas). Triggers on
  pausing work with tasks open, on resuming from a handoff and on updating
  one. Backed by REM
  experience memory (arxiv 2610.27377) and Memex indexed memory (arxiv
  2603.04257).
description-frequency: on-demand
user-invocable: true
version: 1.1.0
format: 2025-10-02
triggers:
  - "wrap up and leave notes for whoever continues this"
  - "write a handoff so the next session can continue"
  - "resume from the handoff file I left yesterday"
updated: 2026-12-09
status: ACTIVE
source: arxiv 2610.27377 (REM, store-recall-forget experience memory), arxiv 2603.04257 (Memex, indexed summary with external full-fidelity store)
---

# Context Handoff

Capture everything needed to resume work with zero context loss.

## Template

```markdown
# Context Handoff: [Task Name]

**Status:** in-progress | blocked | paused
**Created:** [date]

## What We're Building
[One paragraph: goal, success criteria]

## Current State
### Completed
- [x] [Task] — [file/commit]
### In Progress
- [ ] [Task] — [how far, what remains]
### Not Started
- [ ] [Task]

## Key Files
| File | Role | Status |
|------|------|--------|

## Decisions Made
| Decision | Rationale |
|----------|-----------|

## Blockers / Open Questions
- [Blocker/question with context]

## What to Do Next
1. [Specific action with details]
2. [Specific action with details]

## Gotchas
- [Non-obvious things that will trip you up]
```

## Rules

- Use absolute paths (no relative paths)
- Include exact test/build commands (copy-pasteable)
- Capture WHY for decisions, not just WHAT
- Write as if reader knows nothing about recent work
- Update as last action before stopping
- Never let a summary line stand in for a source you can point to: give the path or hash (index rule below)
- Read the raw record only on the first concrete failure, once (staged disclosure below)

## Data classes touched

Reads git history, changed files, test and build output, and any plan or
memory files the project keeps (here, `.planning/` plans and MEMORY.md topic
files). Writes one handoff file and its raw-record file(s) at an absolute path
the user or project names, in a git-ignored location (in this project,
`.planning/`, which is gitignored; check with `git check-ignore <path>`). Writes no settings, hooks or
deployed `.claude/` files.

## How

### Writing procedure

The template above is the long form and stays in the handoff, below the
phase summary. Gotchas, What to Do Next, Blockers and the Decisions table are
read with the summary. Only bulk material (full diff, long logs, transcript
excerpts) goes to the raw record.

1. **Collect the sources first.** Take the handoff path from the user or the
   project convention; if neither names one, ask before writing. Confirm the
   path is ignored (`git check-ignore <path>` prints it); if not, ask before
   writing there. List what is on disk: changed files, commits
   (`git log --oneline`), the current `git rev-parse HEAD` and
   `git status --short` (record both in the summary), test and build output, plan
   or memory files if the project keeps them. Save long output you will
   cite to a file. Each source becomes an index item, not a paragraph.

2. **Write the phase summary.** Four parts, in order:
   - **Where**: the files, functions or skill paths the work is in.
   - **Why**: the cause or goal, and what was ruled out.
   - **What was done**: the change made, by item, with commit hash or path.
   - **How it was verified**: the exact command that was run and its result,
     and what was not checked.
   Keep it to a few hundred tokens. In REM (arxiv 2610.27377) the
   phase-structured document averaged 270 tokens, "more than two orders of
   magnitude smaller than the transcript", and the authors found the stored
   form drove most of the gain.

3. **Apply the index rule to every item.** Each item is one line: a summary,
   then a stable pointer (absolute path, path plus line, commit hash, test id),
   then how to open it (`git show <hash>`, `sed -n 40,80p <path>`, the test
   command). Pointers (paths, hashes, test ids), copy-pasteable commands and a short
   pass/fail result appear verbatim. Other exact values (error text, logs,
   measured numbers) stay in the source or an archived file; the summary only
   describes them. This is the Memex pattern (arxiv 2603.04257): a compact indexed summary in context,
   the full-fidelity records outside it under those indices, read back by
   dereferencing the index instead of re-running tools.

4. **Check every pointer resolves.** Each path exists, each hash is in
   `git log`, and each open command is read-only and resolves (for example
   `git show <hash>` prints). Do not run build, deploy or state-changing
   commands just to check a pointer. A pointer that does not resolve is
   lossy prose with a label: fix it or mark it missing.

5. **Hold the raw record back.** Put the bulk material (full diff, long test
   logs, transcript excerpts, long design discussion) in a separate file named
   in the summary as `Raw record (open on first failure): <absolute path>`.
   Do not paste it into the summary or the handoff file. Cap: 12,000
   characters (REM capped its record there); split anything larger into its own
   files and index them from the record. Decisions with their rationale and
   gotchas stay in the handoff, not here.

6. **On update, carry every index forward.** When you revise a handoff, the new
   index list is a superset of the old one unless an item is retired with a
   one-line reason. Memex requires each new summary to include all previous
   indices. An item retracted (`memory-retraction-sweep`) or discarded after
   an intent revision (`intent-revision-salvage`) is dropped, and its retire
   line names it by its pointer (path or hash) only, without restating the withdrawn content.

   6a. **Re-check, then update in place.** Re-run the step 4 pointer check on
   every carried item, including ones whose text stays unchanged. Rewrite only
   items whose source changed or whose pointer no longer resolves.

### Reading a handoff (receiver side)

7. Read the phase summary first and act from it.

8. Open the raw record only at the first concrete failure: a test, build or
   check you ran fails. A failure from your own edit to a test file does not
   count. Open it at that point, take what the failure needs,
   and do not paste it into your working summary, quote it forward, or re-open
   the whole record later in the run. Later exact values are read by their index line (step 9),
   not by re-reading the whole record.

9. To recover an exact value, dereference its index (open the path, show the
   commit) instead of re-running the tool that first produced it, unless the
   state has changed since: if the current `git rev-parse HEAD` differs from
   the recorded commit, or `git status --short` differs from the recorded
   status, re-run the tool.

## Why staged and indexed

- In REM, on SWE-ContextBench Lite with Sonnet 4.5, the gated record resolved
  27.6% against 25.3% when the record was injected eagerly at the first source edit
  (a single contrast), and 24.9% when the record was pinned to the end of the run
  (lower in all three replicates). Summary only, never injecting the record,
  was within 0.7 points (26.9%): the summary does most of the work, and in that setting the gate and
  eviction mainly stopped the long record from doing harm.
- The headline gain over no memory (27.6% against 24.9%; no memory and the
  pinned record both scored 24.9%) was "not significant
  (exact McNemar p = 0.22)", and the strongest models lost resolution with
  memory (Opus 4.8 from 47.5% to 39.4%). Treat this procedure as harm
  avoidance, not as a proven accuracy gain. Whether memory helps depends on the
  receiver: in REM the strongest models lost resolution under every memory
  condition, so do not assume more handoff context helps a strong receiver.
- In Memex, on a modified ALFWorld built to force memory use, task success
  rose from 24.22% to 85.61% after RL training of the write and read
  operations, compared only with the same agent before training.

## Robustness rule

If a pointer cannot be resolved, or the raw record exceeds the cap and was not
split, say so in the summary (`MISSING: <item>`). Never fill a value in from
memory or paraphrase it as if it had been checked.

## Confidence / failure model

- REM measured automatic, gated injection of a related trajectory's record
  into a coding agent within one task (SWE-ContextBench Lite, Sonnet 4.5).
  Memex measured RL-trained compress and read tools on one modified ALFWorld
  with one model. Neither tested a handoff between sessions or people.
- This skill's own design, untested by either paper: the pointer check
  (step 4), carry-forward with retire-with-reason (step 6), handoffs to a human
  developer, and a receiver choosing for itself when to open the raw record.
- Failure modes: a summary that drops a gotcha (keep gotchas in the handoff,
  not the raw record); stale pointers after later commits (re-check on
  update); a paraphrased value that differs from the source (index rule).

## When to skip

- A brief for a subagent in this session: use `relay-sufficiency-gate`.
- Reading where the project stands at session start: `session-awareness`.
- A resumable batch job over N items: `checkpoint-resume-long-job`.
- A handoff that records an approval or instruction: write it here and apply
  `memory-authority-label` to that item (source, kind, scope); a label is
  never widened in the summary.
- A standing gotcha or convention for all future sessions, not tied to this
  piece of work: `cue-anchored-memory`.

## Integration

- `memory-authority-label`: apply it to any approval or instruction the
  handoff records; the handoff carries the label unchanged.
- `completion-claim-ledger`: the receiver treats "done" items in a handoff as
  descriptive until re-checked.
- If an older handoff template exists elsewhere (here,
  `project-claude/commands/context-handoff.md`), follow this skill's Writing
  procedure for staged disclosure and the index rule.
