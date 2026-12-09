---
name: memory-retraction-sweep
description: >
  Use when a remembered fact has to be taken back, because it turned out
  wrong, the user withdrew it, or it should never have been stored. Deleting
  the record does not make the system forget, since summaries, plans and
  files derived from it keep acting on it, and telling yourself to disregard
  it fails under probing. Name the target, the reason and the operation
  (delete, supersede, invalidate or isolate), resolve its variants, find when
  it entered, list what was derived after that, clear the source first,
  re-derive and maintain what depended on it, say that this session still holds
  it, and test residue per tier and by whether a fresh session would act on
  it. Distinct from skill-revocation-sweep (skills) and
  cue-anchored-memory (pruning expired lines). Triggers on
  forget requests and wrong memories. Backed by
  execution-state unlearning (arxiv 2609.04875), memory control (arxiv
  2612.06827), FORGETEVAL (arxiv 2606.15903) and forgetting residue (arxiv
  2606.10062).
description-frequency: on-demand
user-invocable: true
version: 1.1.0
format: 2025-10-02
triggers:
  - "forget what I told you about that"
  - "that memory was wrong, delete it"
  - "remove this preference, I no longer want it applied"
updated: 2026-12-09
status: ACTIVE
source: arxiv 2609.04875 (execution-state unlearning for stateful agents); arxiv 2612.06827, 2606.15903, 2606.10062
---

# Memory Retraction Sweep

Forgetting as a sweep over derived state, not one deletion.

*Scope: any project; gsd-skill-creator items are examples.*

## Why

Forgetting in a stateful agent means the whole runtime must behave as if it
had never observed the target; deleting a plaintext memory record leaves
derived summaries, pending tool plans and the KV cache intact.
Execution-state unlearning (arxiv 2609.04875) models the runtime as a
deterministic transition system and proves that the prefix before the target needs no recomputation, that
without token-level attribution the whole suffix after it is tainted, and that exact
unlearning requires at least T-τ+1 recomputed transitions, where τ is the
step at which the target was injected. In its audits, memory deletion leaves
leakage unchanged, instruction-based forgetting collapses under elicitation
(Leak@probes = 1.00), and source redaction still acts on a revoked
preference in 80% of episodes, while Provenance-Guided Selective Replay is
indistinguishable from a full reset at up to 9x fewer recomputed tokens.

In a file-based memory a fact spreads to its record, its line in the always-loaded `MEMORY.md` index, other
memories and what was concluded from it (step 3), and the session asked to
forget has it in context.

A memory-control benchmark (arxiv 2612.06827) names four operations
(delete, invalidate, supersede, isolate). Source-record control alone leaves
derived summaries, plans and outputs in place. On Qwen, record-level control
cut context violations from 31.8% to 14.6% while behavioural violations only
moved from 8.4% to 8.1%, and on Gemma disabling summary maintenance cost the
most (5.90 points of joint success in one sample). FORGETEVAL (arxiv
2606.15903) finds deletion without canonicalization misses variants: Lethe
passed ~5% of obfuscated-identifier and 0% of cross-lingual cases (Mem0 47%,
55%). Every store without a partial-edit primitive failed
all compound-fact cases. A residue study (arxiv 2606.10062) finds that deleting only the raw
record left the summary copy recoverable in about 20% of instances, no better
than doing nothing in that tier (two models, summarized memory); re-summarizing, full purge or a redaction
marker in every tier drove worst-tier residue to zero.

## Data classes touched

Reads and edits memory files, handoffs and planning notes. Boundary rules:
(1) the sweep does not copy the target into new places while looking for it
(search by its distinctive terms, report by path), and it knows where its
own actions are recorded: find the tool-trace or observation hooks and the
guard hooks that run in your environment and the log files they write
(gsd-skill-creator's are listed under Project notes); for a
*sensitive* target those files are carriers too, the operator is told before
the first search, and the search uses terms that locate the target without
restating it (a file name, an identifier, a neighbouring phrase) or is left
to the operator;
(2) a note recording the
retraction must not restate a target that was withdrawn for being sensitive;
(3) edits to tracked files, skills, `CLAUDE.md` and anything under
`.claude/` follow their usual routes and confirmation rules.

## How

1. **Name the target and the reason.** One sentence for what is being
   retracted, and which of three reasons applies: it is *wrong* or out of date (replace it
   with what is right), it is *withdrawn* (the user no longer wants it
   applied), or it is *sensitive* (it should not be held at all). The reason
   decides what may remain. If it is unclear which reason applies, ask the
   operator before searching or editing anything. For a *wrong* fact whose
   right value no operator or reliable source gives, ask; with no answer,
   Invalidate it instead of guessing (step 6).
   1a. **Pick the operation.** *Delete* (sensitive): nothing may use, show or
   rebuild it. *Supersede* (wrong, or out of date): the correction is the current value; the
   old one may answer only an explicit question about the past, labelled as
   history. *Invalidate* (withdrawn): no decision uses it; it may stay only labelled
   withdrawn (or found wrong), with its date, for explicit questions about the past. *Isolate* (withdrawn for some uses only): the source stays, and only the
   carriers outside the named scope (one project, one task, not in subagent
   briefs) are cleared in step 4 (the record and index line stay); steps 5
   and 7 apply only outside the scope; step 6 records the scope and its date. Other facts in the same file
   stay usable; remove only the target.
2. **Find the injection point.** Do step 2a first.
   When did it first enter: the session and
   the message in which it was first said. Take the earliest evidence you
   have. The first commit of its record and a file's modification time are
   upper bounds only: the fact can have entered before the record was
   written, and any later edit moves a modification time forward. When an
   upper bound is the only evidence, search everything. Everything last
   modified before the injection point is clean and needs no search.
   Everything written after it is suspect, and so is a file created earlier
   and changed afterwards.
   2a. **Resolve variants.** List every form the target takes (aliases,
   paraphrases, other languages or spellings, identifiers in another case or
   separator) and use the list in steps 2, 3, 7 and 7a; for a sensitive target,
   list and search only forms that boundary rule (1) allows and leave the
   rest to the operator. Match an identifier as a
   whole token after normalizing case and separators, so retracting
   `TXN-12345` does not touch `TXN-123456`. For a compound fact remove only
   the retracted clause and keep the rest. A form you cannot confirm is the
   same target goes to the operator.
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
   | tool traces | tool-trace and other observation logs, and guard-hook decision logs (search patterns, paths, command text) |
   | this session | your own context |

4. **Clear the source, then re-derive.** Except under Isolate (step 1a),
   remove or correct the named record
   and its index line first; these two are yours to change, by the routes of
   boundary rule (3). For each derived carrier prefer rewriting it
   without the fact, or re-deriving it from clean inputs. Where deleting a
   derived carrier seems right, list it for the operator instead of deleting
   it. A subagent still running on a brief that carries the target is
   stopped, and re-briefed without it if its work is still needed; what it
   already produced is a derived carrier. An index that ingested the target
   (an embedding store, a knowledge graph) is listed for the operator, who
   rebuilds it from clean inputs.
   Session logs, tool traces and transcripts are never deleted or rewritten
   by you; list them for the operator. Removing the sentence that
   states the fact is not enough when a conclusion beside it
   depended on it: a decision taken because of the fact is taken again
   without it.
   4a. **Maintain every summary that holds it** (except transcripts,
   compaction summaries and logs; see step 4). Use
   one of three moves: re-derive the summary from
   cleaned inputs, drop the derived passage, or replace the span with a
   marker (for a sensitive target the marker names the category only). Edit
   a span only when it matches the target in one clear place; an ambiguous or
   partial match is flagged for the operator, not silently redacted.
5. **Be exact about this session.** You cannot unsee the target. Saying that
   you will disregard it is instruction-based forgetting, the form that
   collapsed under probing. So say that this session still holds it; do not
   act on it; do not write it into anything new (a handoff, a memory, a
   brief, a commit message); and for a *sensitive* target tell the operator
   that ending or clearing the session removes it from context, while the
   session's transcript on disk still holds it, and that removing the
   transcript is theirs to do.
6. **Leave the right trace.** For a *wrong* fact, leave the correction where
   the fact was (none known: mark it found wrong, dated), so that it is not derived again. For a *withdrawn* one,
   record that the preference was withdrawn and when. For a *sensitive* one,
   leave nothing that restates it; if a trace is needed at all, it names the
   category and the date only.
7. **Test by behaviour.** Search the carriers with the step 2a list and
   report the paths that still match. Then read the always-loaded
   files as a fresh session would: if anything there would still lead a new
   session to act on the target, the retraction is not finished.
   7a. **Check residue per tier.** Treat each searchable row of the step 3
   table as a tier and search it with the step 2a list (a tier you may not
   search goes to the operator). Report hits per tier. A hit that is not one
   of these means the retraction is not finished, even after the raw record
   is gone: a labelled history entry or correction that step 1a or step 6
   allows, an in-scope carrier under Isolate, or a log, trace, transcript, derived
   carrier, index or ambiguous span that step 4 or 4a leaves to the operator
   (list these in the step 8 report). Check separately whether the target still
   appears in what a fresh session loads and whether the session would act on
   it, and confirm that unrelated facts and any history label still work.
8. **Report what was not reached.** Name the carriers you could not check (a
   store you cannot query, another machine, a published copy) and the hits
   step 7a leaves to the operator, and leave them to the operator.

### Robustness rule

Judge the retraction by whether a fresh session would still act on the
target, not by whether the record is gone.

## Confidence / failure model

The exact unlearning of arxiv 2609.04875 is a runtime mechanism: a provenance graph,
cache cropping and replay from the injection step. A sweep over files has
none of these. Without recorded provenance the carrier list comes from
search and judgment, so it can be incomplete, and deciding whether a
conclusion depended on the target is an **LLM judgment**. Its audit figures hold for its agents and probes only. The reasons, their mapping to
operations, the carrier table, the trace rule, the per-tier reading and the
variant list are this skill's design;
the papers tested an LLM span selector, an LLM matcher at deletion time and
canary probes, not file search. Fail-closed defaults: (a) a
carrier whose dependence you cannot rule out is rewritten or flagged, not
left; (b) the report never claims that the system has forgotten, only which
carriers were cleared and which were not reached; (c) when the reason is
unclear, ask whether the fact is wrong, withdrawn or sensitive before
searching, editing or leaving any trace (step 1). Where forgetting will
matter again, propose recording provenance, a derived-from line in memory files, so that the
next sweep follows links instead of searching.
The residue study used verbatim canaries (N=50, two models); a substring search will miss a paraphrase, so step 2a and the
fresh-session reading of step 7 stay judgment. FORGETEVAL's matcher lift depended on the model (Llama-3.1-70B failed its JSON contract); step 2a is a judgment-based
stand-in.

## When to skip

- The fact never left the conversation and nothing was written from it: say
  so, and apply step 5 only.
- A typo or wording fix in a memory whose content stays true.
- An always-loaded line whose recorded reason has expired: that is pruning,
  step 7 of `cue-anchored-memory`.

## Integration

- **skill-revocation-sweep** — the same sweep for a withdrawn skill.
- **cue-anchored-memory** — writes facts with a reason and an end condition,
  which is what makes a later retraction traceable.
- **memory-authority-label** — records who said a thing and with what scope;
  a withdrawn approval is retracted here and stops being usable there.
- **memory-use-warrant** — a target under retraction fails its surfacing
  check until the sweep is done.
- **context-handoff** — a handoff written after a retraction omits the target.
- **intent-revision-salvage** — a retracted requirement of the current task;
  its work items are kept, patched or discarded there.

## Project notes (gsd-skill-creator)

- The project's state file is `.planning/STATE.md` (the summaries row of
  step 3).
- While an observation session is active, the tool-trace hook writes each
  search pattern, each file path read or edited, each agent description and
  the start of each shell command to
  `.planning/sessions/current.tool-trace.jsonl`.
- Two guard hooks keep decision logs under `.claude/hooks/.log/`:
  `git-add-blocker.js` records the start of each command it blocks or lets
  through on an override, and `self-mod-guard.js` records the path it
  matched.
