---
name: checkpoint-resume-long-job
description: "Persist progress for long-running jobs (batched LLM calls, large ingestions, multi-hour syncs) so that a context reset, crash, or interrupt doesn't lose work, and decide on restart whether saved progress may be reused. Use when a job loops over N items where finishing item K matters on its own, and when such a job restarts from a checkpoint. Provides a resumable.mjs library pattern plus the skill's invocation heuristics. Resume by replay needs idempotent, durably recorded items. Before skipping recorded IDs, choose a supported starting point and verify skipped outputs by a check independent of the checkpoint, or withhold automatic continuation and report. Distinct from recovery-obligation-carryover (one failed step and its hidden outcome) and completion-claim-ledger (claims that work is done). Backed by arxiv 2603.20942 (Accompanist) and arxiv 2609.13672 (recoverability). Triggers on long batch jobs and on resuming one from its checkpoint."
format: 2025-10-02
version: 1.1.0
status: ACTIVE
updated: 2026-12-12
triggers:
  - a job iterates over N items and completing item K matters independently
  - "the batch job died halfway, resume it from the checkpoint"
---

# Checkpoint & Resume for Long Jobs

Any job that takes longer than 5 minutes and iterates over N independent
items should checkpoint its progress. Context can reset, processes can
crash, users can Ctrl-C. A re-run shouldn't redo completed work.

## Triggers

Activate when a job:

- Iterates over **≥ 20 items** AND each item takes **≥ 5 seconds**, OR
- Is expected to run **≥ 10 minutes** total, OR
- Calls **external APIs** with rate limits or cost per call (LLM, HTTP), OR
- Is **not naturally idempotent** at the whole-job level, OR
- Is being **restarted** with a checkpoint already on disk (make the
  Resume Decision below first)

## Shape

The simplest checkpoint is a file listing completed item IDs. On job start:
read the file; on each item completion: append its ID; on job restart: skip
any ID in the file.
Skipping is a decision, not a default: make the Resume Decision below
before a restart skips anything.

### Reference library: `tools/checkpoint-resume/resumable.mjs`

```javascript
import { processBatches } from './tools/checkpoint-resume/resumable.mjs';

// first run: write a job-record line (no `key` field) before calling
// processBatches (Resume Decision check 1)
await processBatches({
  items: [...1713 lessons...],
  keyFn: l => l.id,
  checkpointFile: '.planning/sessions/tiebreaker-checkpoint.jsonl',
  batchSize: 5,
  async handler(batch) {
    // your per-batch work
    // write each item's output durably under its ID before returning
    // (Replay Preconditions 2-3; Resume Decision check 2 reads it)
    return batch.map(l => ({ id: l.id, status: 'done' }));
  },
  onProgress({ completed, total, skipped }) {
    console.error(`${completed + skipped}/${total} (${skipped} resumed)`);
  },
});
```

On first run, processes all items and appends IDs to the checkpoint file.
On resume, reads the file and skips already-processed items.

Know what a line in that file means. `processBatches` appends lines only
after `handler` returns for the whole batch, so every item of an interrupted
batch runs again on the next run (a kill or a throw inside the recording
loop that follows can leave part of a batch recorded). A batch whose handler
throws records nothing: it is counted in `errors`, the run moves on, and its
items stay pending until a later run, so a run that returns `errors > 0` is
not complete. It
writes a line for every key of a batch that returned, even when no result
came back for that key. `loadCheckpoint` drops malformed lines without a
warning, such as a line cut short by a crash. The `result` stored in a line
has each top-level string field longer than 200 characters cut to 200 plus
an ellipsis. So a key in the file says the
batch returned, not that the item's output exists or is whole.

## Replay Preconditions

Resume by re-running is replay: an item can run more than once, because a
crash can land after its effect and before its line is written. Before you
rely on resume, check the handler:

1. **Idempotent per item.** Running item K again leaves the same state as
   running it once: an upsert keyed by the item ID, a write-temp-then-rename
   to a path named by the ID, `processed_at` set under
   `WHERE processed_at IS NULL`. Appending to a shared output file or
   incrementing a counter is not: key the output by ID, or dedupe by ID when
   it is read.
2. **Deterministic, or its answer recorded.** An LLM handler is not
   deterministic, so a replayed item can get a different answer. That is
   harmless only when nothing outside the item's own keyed output used the
   first answer. Otherwise store each answer durably under its item ID and
   the job record of Resume Decision check 1 (not only in the checkpoint
   line, whose strings are cut), and have a replay under the same record
   read it instead of calling again.
3. **Durable before counted.** The line and any output it points to are on
   disk (append-only or write-temp-then-rename, see Anti-patterns) before
   the item counts as done.

An item whose effect leaves the project (a commit, a push, a post, a write to
a shared database) and is not idempotent is not a safe replay. After a crash
its outcome is unknown, and `recovery-obligation-carryover` step 1a decides it
before anything runs it again. If a check fails and you cannot fix the
handler, do not resume by replay: report which check fails and ask the
operator.

## Resume Decision

A checkpoint that loads cleanly is not by itself a safe place to resume.
Before a restart skips recorded IDs, choose one starting point and write
down the evidence for it:

- **Reuse all recorded keys**: the same checkpoint file.
- **Reuse a verified subset**: a new checkpoint file holding only the keys
  that passed check 2 below, with `checkpointFile` pointed at it; the keys
  left out get a fresh output location or `processed_at` reset, as under
  Start over.
- **Start over**: a new, empty checkpoint file path and a fresh output
  location (a new answer store, or `processed_at` reset for the job's rows),
  recorded with the job record of check 1, so the run reads no answer or
  output written under the old record.
- **Withhold automatic continuation**: stop and report (check 4 below).

Never remove or rewrite lines of a checkpoint file (the appends
`processBatches` makes are fine), and do not use the library's
`resetCheckpoint` to start over: it moves the old file, and does so
asynchronously, so a `processBatches` call right after it can still read the
old file. Leave the old file where it is and point `checkpointFile` at a new
path.

1. **Same job?** The code, prompt, model, input list and rules the job
   applies match those that wrote the checkpoint. Record them when the
   checkpoint file is created, including a new start-over or verified-subset
   file (a version string or hash, written by your own code as the first line
   with no `key` field, which `loadCheckpoint` ignores, or in a file beside
   the checkpoint), and compare them on restart. Any change means prior
   results are not trusted: start over, or reuse a verified subset that the
   change does not touch.
2. **Progress real?** For each key you will skip, check its output with
   evidence that is not the checkpoint file: the output file or row exists,
   parses, and belongs to that ID. Keep that evidence outside the
   checkpoint, so a stale or damaged checkpoint cannot vouch for itself.
3. **Action permitted?** Check the action as well as the starting point:
   what you do from it (skip, redo, finish a half-done item) must be within
   what the operator asked this job to do, on the same targets and with the
   same kinds of effect. An approval the first run had for an effect that
   leaves the project (a commit, a push, a post, a shared write) covers
   redoing that effect only if it said so; re-running items that meet the
   Replay Preconditions and whose effects stay in the project is within the
   original request. Redoing an item whose effect leaves the project goes
   through Replay Preconditions and `recovery-obligation-carryover` step 1a,
   whatever the checkpoint says.
4. **Otherwise withhold.** When check 1 cannot be run for a starting point
   that reuses keys, when check 3 cannot be run or fails, or when check 2
   cannot be run for the keys you would skip, do not continue on your own:
   report the checkpoint path, the counts (recorded, verified, failed) and
   the failing check, and let the operator choose. A change that check 1
   finds, or keys that fail check 2, do not by themselves mean you withhold:
   they move you to start over or to a verified subset, and that choice
   still has to pass check 3.
5. **Report the resume apart from the result.** A finished run does not
   show that the resume was right. In the final report, state the starting
   point you chose, how many keys were skipped, the check that verified
   them, and what was redone (`completion-claim-ledger` holds the "done"
   claim).

## Checkpoint Formats

| Format | When |
|--------|------|
| Append-only JSONL | Most jobs. One line = one completed item. Easy to read, easy to resume. |
| Database column | When items already live in a DB — add `processed_at TIMESTAMP` and `WHERE processed_at IS NULL` at start. |
| Snapshot file | When checkpoint state is a complex structure (progress trees, partial outputs). Write a whole-state JSON every N items. |

Prefer append-only JSONL. Crash-safe by design.

## The Trade-off

Checkpointing adds file I/O per item. Usually negligible compared to the work
itself. The cost of NOT checkpointing, however, is:

- Wasted LLM calls (money)
- Wasted API quota
- User has to manually figure out where the job stopped
- Worst case: job silently half-completes and corrupts DB state

## Anti-patterns

- **Checkpointing to in-memory arrays only.** If the process dies, so does
  the checkpoint.
- **Non-atomic writes.** Use append-only (fsync-safe) or write-temp-then-rename.
- **Checkpoint file in `/tmp`.** It WILL get cleaned up. Put it under
  `.planning/sessions/` or a project-local cache dir.
- **Not logging the checkpoint file path at start.** If the user needs to
  resume manually, they need to know where to look.
- **Skipping every recorded ID on restart without the Resume Decision.** The
  checkpoint can outlive the code, inputs or outputs it describes.
- **Reading a checkpoint line as the output.** It says the batch returned,
  not that the item's output exists.

## Invocation Heuristic

Before starting any long job, ask:

- "If my process dies halfway, is the user's work gone?"
- "If I'm Ctrl-C'd at item 500 of 1000, can I pick up at 501?"
- "Does item K depend on item K-1, or are they independent?"

If answers are "yes, no, independent" → use checkpointing.

Then ask one more: "If item K runs twice, is the end state the same?" If
not, meet the Replay Preconditions before relying on resume.

## Example — LLM Tiebreaker (v1.49 release-history work)

Situation: 681 lessons to classify via `claude -p`, 5 per batch, ~30 sec per
batch. Total: ~70 minutes. No checkpointing was in place.

Worst-case loss: 136 wasted LLM calls at batch 137 if context broke.
Actual loss: 0 — but only because the run happened to complete first time.

Fix: write each classification to a file keyed by lesson ID, then wrap the
batch loop in `processBatches()` from `resumable.mjs`. On resume, make the
Resume Decision first; then only unprocessed lessons get classified.

## Confidence / failure model

Accompanist (arxiv 2603.20942) is a runtime for the Choral choreographic
programming language that replays computation to mask faults in
decentralised saga transactions. Its key assumptions are that choreographic
programs are deterministic, transactions within a saga are idempotent, and
messages are written to a durable message queue; on them it builds a formal
model and proves its target code correct-by-construction. The proof covers
that model, not `resumable.mjs` or an LLM batch job. Reading its
assumptions as checks on a batch handler, with a recorded answer standing in
for a durable message, is this skill's mapping.

arxiv 2609.13672 holds that a saved state is not necessarily a suitable place
to resume, and makes reuse an explicit decision: a supported starting point
and a permitted recovery action, or no automatic continuation, bound to
supporting evidence and independent checks. Four deterministic and 20 paired
file challenges show that accurate restoration and successful completion can
conceal disallowed starting points, and event-time tests show that permission
must also constrain the action. Its contribution is stated within supplied
policies and a declared trust model. The starting points, the checks, the
version record and the evidence kept outside the checkpoint are this skill's
procedure; the abstract reports no test of them in this form.

The checks are the agent's own reads and judgment, a weaker control, in this
skill's judgment, than the reference architecture of arxiv 2609.13672, which
connects persistence, validation and control. Fail-closed: when you cannot
tell whether a check that your starting point needs has passed, treat the
starting point as unsupported and withhold (Resume Decision check 4).

## Related

- `session-observatory-live` — log a `checkpoint` event at every completion
- `decision-framework-invoker` — long jobs often produce irreversible state
- `batch-rewrite-pattern` — similar batching shape, different domain
- `recovery-obligation-carryover` — an item whose external effect a crash
  left unknown (step 1a)
- `completion-claim-ledger` — the "done" claim at the end of a resumed job
