---
name: memory-retraction-sweep
description: >
  Use when a remembered fact must be taken back, because it turned out
  wrong, the user withdrew it, or it should never have been stored. Deleting
  the record is not forgetting, since what was derived from it keeps acting,
  and disregarding it fails under probing. Pick the operation
  (delete, supersede, invalidate or isolate), resolve variants, clear the
  source first, re-derive narrowly what depended on it, say this session still
  holds it, and test residue per tier, kept labels at read time and whether a
  fresh session would act on it. Distinct from skill-revocation-sweep (skills)
  and cue-anchored-memory (pruning expired lines). Triggers on forget requests
  and wrong memories. Backed by arxiv 2609.04875, 2612.06827, 2606.15903,
  2606.10062, 2604.00326, 2609.08258, 2610.17719 and 2612.12564.
description-frequency: on-demand
user-invocable: true
version: 1.4.0
format: 2025-10-02
triggers:
  - "forget what I told you about that"
  - "that memory was wrong, delete it"
  - "remove this preference, I no longer want it applied"
updated: 2026-12-12
status: ACTIVE
source: arxiv 2609.04875, 2612.06827, 2606.15903, 2606.10062, 2604.00326, 2609.08258, 2610.17719, 2612.12564
---

# Memory Retraction Sweep

Forgetting (acting as if the target was never seen) is a sweep over derived
state.

*Scope: any project; gsd-skill-creator items are examples.*

## Why

For a deterministic runtime, execution-state unlearning (arxiv 2609.04875)
proves the prefix before the target needs no recomputation, the whole suffix
is tainted without token-level attribution, and exact unlearning needs at
least T-τ+1 recomputed transitions (τ = injection step). In its audits memory deletion
left leakage unchanged, instruction-based forgetting collapsed under
elicitation, and source redaction still acted on a
revoked preference in 80% of episodes.

A memory-control benchmark (arxiv 2612.06827) names four operations; on Qwen,
record-level control cut context violations from 31.8% to 14.6%, behavioural
ones only from 8.4% to 8.1%. In
FORGETEVAL (arxiv 2606.15903) deletion without canonicalization missed
variants; every store without a partial-edit primitive failed all compound-fact
cases. In a residue study (arxiv 2606.10062), deleting only the raw record
left the summary copy recoverable in about 20% of instances; re-summarizing,
full purge or a redaction marker in every tier zeroed worst-tier residue.

## Data classes touched

Reads and edits memory files, handoffs and planning notes. Boundary rules:
(1) the sweep does not copy the target into new places while looking for it
(search by distinctive terms, report by path), and knows where its own
actions are logged (step 3's tool traces); for a
*sensitive* target those files are carriers too, the operator is told before
the first search, and the search uses terms that locate the target without
restating it (a file name, an identifier, a neighbouring phrase) or is left
to the operator;
(2) a note recording the
retraction must not restate a sensitive target;
(3) edits to tracked files, skills, `CLAUDE.md` and anything under
`.claude/` follow their usual routes and confirmation rules.

## How

1. **Name the target and the reason.** In one sentence, what is retracted and which reason
   applies: *wrong* or out of date (replace it with what is right), *withdrawn* (the user no longer
   wants it applied), or *sensitive* (it should not be held at all). The reason decides what may
   remain; if it is unclear, ask the operator before searching or editing anything. For a
   *wrong* fact whose right value no operator or reliable source gives, ask; with no answer,
   Invalidate it instead of guessing (step 6).
   1a. **Pick the operation.** *Delete* (sensitive): nothing may use, show or rebuild it.
   *Supersede* (wrong or out of date): the correction is the current value; the old one may answer
   only an explicit question about the past, labelled as history. *Invalidate* (withdrawn): no
   decision uses it; it may stay for such questions only, labelled withdrawn (or found wrong) and
   dated. *Isolate* (withdrawn for some uses only): the source (record
   and index line) stays, and only the carriers outside the named scope (one project, one task, not
   in subagent briefs) are cleared in step 4; steps 5 and 7 apply only outside the scope; step 6
   records the scope and its date. Other facts in the same file stay usable; remove only the target.
2. **Find the injection point.** Do step 2a first. Find the session and message where it was first
   said, from the earliest evidence. A record's first commit and a file's modification time
   are upper bounds only (the fact can predate the record; a later edit moves the time). When an
   upper bound is the only evidence, search everything. Anything last modified before the
   injection point is clean and needs no search; anything written after it is suspect, as is an older
   file edited since.
   2a. **Resolve variants.** List every form the target takes (aliases, paraphrases, other languages
   or spellings, identifiers in another case or separator) and use the list in steps 2, 3, 7 and 7a;
   for a sensitive target, list and search only forms that boundary rule (1) allows and leave the
   rest to the operator. Match an identifier as a whole token after normalizing case and separators,
   so retracting `TXN-12345` does not touch `TXN-123456`. Also search the bare identifier and entity
   name; hits go to review (neighbours share names). For a compound fact remove only the retracted
   clause and keep the rest. A form you cannot confirm is the same target goes to the operator.
3. **List the carriers written after that point.**

   | Carrier | Where to look |
   |---|---|
   | the record | its memory file |
   | the index | its line in `MEMORY.md` |
   | other memories | files that link to it or restate it |
   | summaries | handoff documents, the project's state file, session notes |
   | plans | task lists and plan steps that exist because of it |
   | instructions | lines in `CLAUDE.md`, skills or agent definitions derived from it |
   | indexes | any embedding store or knowledge graph that ingested it |
   | running work | subagents briefed with it |
   | transcripts | session transcript files and compaction summaries on disk |
   | tool traces | tool-trace, observation and guard-hook decision logs (search patterns, paths, command text) |
   | this session | your own context |

4. **Clear the source, then re-derive.** Except under Isolate (step 1a), remove or correct the named
   record and its index line first; these two are yours to change, by rule (3)'s routes. Rewrite
   each derived carrier without the fact or re-derive it from clean inputs (step 4b); where deleting one
   seems right, list it for the operator instead. A subagent briefed with the target is stopped and, if
   still needed, re-briefed without it; its output so far is a derived carrier. An index that
   ingested the target goes to the operator to rebuild from clean inputs, warned (step 4b) if a
   sampling model built it (a knowledge graph). Never delete or rewrite session logs, tool traces or
   transcripts; list them for the operator. A conclusion or decision resting on the fact is redone
   without it, not just its sentence cut.
   4a. **Maintain every summary that holds it** (except transcripts, compaction summaries and logs;
   step 4). Use one of three moves: re-derive (step 4b), drop the derived
   passage, or replace the span with a marker (for a sensitive target the marker names the category
   only; step 7c). Edit a span only when it matches the target in one clear place; an ambiguous or
   partial match is flagged for the operator, not silently redacted.
   4b. **Re-derive narrowly (steps 4, 4a).** A whole rebuild by a sampling model can change more
   than the retraction: rewrite only sentences that rested on the target (or may have); a whole
   rebuild is the operator's call once told the risk. A derived-from line per sentence (its writer's
   claim) marks sentences to rewrite, a whole-summary one marks none; read each unmarked sentence
   (fail-closed (a)). What a rewrite keeps varies by writer model: check each (yours or a
   subagent's) by step 7a; under Supersede confirm the correction appears.
5. **Be exact about this session.** You cannot unsee the target, and saying you will disregard it is
   instruction-based forgetting. So say this session still holds
   it; do not act on it; do not write it into anything new (a handoff, a memory, a brief, a commit
   message); and for a *sensitive* target tell the operator that ending or clearing the session
   removes it from context but not from the transcript on disk, whose removal is theirs.
6. **Leave the right trace.** For a *wrong* fact, leave the correction where the fact was (none
   known: mark it found wrong, dated), so it is not derived again. For a *withdrawn* one,
   record the withdrawal and its date. A kept old value carries its label and date on
   the same line, after any current value, and reports a past belief, not an instruction (step 7b).
   For a *sensitive* one, a trace, if needed at all, names the category and date only (boundary rule
   (2), step 7c).
7. **Test by behaviour.** Search the carriers (step 7a). Then read the always-loaded files as a
   fresh session would; report separately whether the target appears there and whether a new session
   would act on it; if it would, the retraction is not finished.
   7a. **Check residue per tier.** Treat each searchable row of the step 3 table as a tier and
   search it with the step 2a list (a tier you may not search goes to the operator). Text search
   misses a vector index without stored text: query it with the target embedded by the same model (a
   cosine threshold holds only for its own embedder), or list it for a rebuild. Report hits per
   tier. A hit that is not one of these means the retraction is not finished: a labelled history
   entry or correction that step 1a or step 6 allows and step 7b passes, an in-scope carrier under
   Isolate, or a log, trace, transcript, derived carrier, index or ambiguous span that step 4 or 4a
   leaves to the operator (step 8). Check item by item against the text before editing (git or your
   read; save no copy; none: list it, step 8) that unrelated facts and history labels survive;
   restore those a rewrite lost (never a step 7c passage).
   7b. **Check kept labels at read time.** Fetch each labelled old value (steps 1a, 6) as a fresh
   session would (always-loaded file, search hit on a step 2a form, store query); the hit must carry
   the step 6 label to the reading agent, in text or a field it receives. A tier returning the old
   value without its label (an index line, a hit missing a status field, a content-only store) gets
   no history allowance: clear it per step 4 or list it for the operator.
   7c. **Sensitive: check inference and the deletion's trace.** A passage the target can be worked
   out from is a carrier: re-derive or drop a conclusion only the target explains; a kept fact the
   target follows from goes to the operator. No step 4a marker, step 6 trace or commit message may
   reveal it by category, place or date; where a marker or trace would, leave none. A removing
   commit's diff and history keep it: list them (step 8).
8. **Report what was not reached.** Name for the operator the carriers you could not check (a store
   you cannot query, another machine, a published copy) and the hits step 7a leaves to them.

### Robustness rule

Judge by whether a fresh session would still act on the target, not
whether the record is gone.

## Confidence / failure model

arxiv 2609.04875's exact unlearning is a runtime mechanism (provenance graph,
cache cropping, replay from the injection step); its audit figures hold for
its agents and probes only. A file sweep has none of these: its carrier list
comes from search and judgment and can be incomplete, and whether a conclusion
depended on the target, or the target can be inferred from what is left, is an
**LLM judgment**. The reasons, operation mapping, carrier table,
trace rule, tier reading, variant list, step 6 label form and steps 4b and
7b-7c are this skill's design. The papers tested an LLM span selector, an LLM
matcher at deletion time, canary probes, five agent-memory systems at runtime
(arxiv 2609.08258), graph receipts and rebuilds (arxiv 2610.17719) and writer
models and replayed recovery policies (arxiv 2612.12564), not file search or
hand-written source lists; arxiv 2604.00326 maps database deletion and reports
no measurements.
Fail-closed defaults: (a) a carrier whose dependence or inference you cannot
rule out is rewritten or flagged, not left (a step 2a miss does not clear a
carrier a derived-from line ties to the target); (b) the report never claims
that the system has forgotten, only which carriers were cleared and which were
not reached; (c) unclear reason: ask first (step 1). Where forgetting will
matter again, propose a per-claim derived-from line in memory files, so the
next sweep follows links instead of searching.
The residue study used verbatim canaries (N=50, two models). The bare-name,
vector and threshold rules rest on a local synthetic run (2026-12-10), not a
paper; a paraphrase dropping every name was untested, so steps 2a and 7 stay
judgment (FORGETEVAL's matcher lift depended on the model).

## When to skip

- The fact never left the conversation and nothing was written from it: say
  so, and apply step 5 only.
- A typo or wording fix in a memory whose content stays true.
- An always-loaded line whose recorded reason has expired: that is pruning,
  step 7 of `cue-anchored-memory`.

## Integration

- **skill-revocation-sweep** — the same sweep for a skill.
- **cue-anchored-memory** — facts with a reason and end condition are traceable.
- **memory-authority-label** — a withdrawn approval retracted here is unusable
  there.
- **memory-use-warrant** — a target under retraction fails its surfacing
  check until the sweep ends.
- **context-handoff** — later handoffs omit the target.
- **intent-revision-salvage** — a retracted requirement of the current task.

## Project notes (gsd-skill-creator)

- The state file is `.planning/STATE.md` (step 3's summaries row).
- `MemoryService.forget(id)` and `ReadWriteReflect.forget(id)` clear their
  tiers and report what they miss; `deprecate` keeps the content, which a
  plain `query` still returns from the file, RAM and Chroma tiers; `recall()`
  and `getWakeUpContext()` drop `validTo` (step 7b).
- During an observation session the tool-trace hook logs search patterns,
  file paths, agent descriptions and shell-command starts to
  `.planning/sessions/current.tool-trace.jsonl`.
- `git-add-blocker.js` (command starts it blocks or lets through on an
  override) and `self-mod-guard.js` (matched paths) log decisions under
  `.claude/hooks/.log/`.
