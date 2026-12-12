---
name: cue-anchored-memory
description: >
  Use when about to record a situational operational fact for future
  sessions, or to change or prune a rule in an always-loaded file. Decide
  first whether to persist it; upsert, do not append. Such facts fail by not
  being delivered; give each a cue (path, symbol, event, temporal or
  semantic), its reason, and the most deterministic delivery (a proposed
  enforcing check or cue-fired hook, at minimum an index line). Never leave a
  load-bearing fact where it is read only by choice, and never install a hook
  without the operator's go. Keep per-rule evidence; apply each edit only on a
  go; keep it only if a check shows it is not worse or, with none, on an
  explicit go. Distinct from lesson-admission-gate, memory-hubness-gate and
  memory-use-warrant.
  Triggers on saving a gotcha and on editing or pruning an always-loaded file.
  Backed by arxiv 2607.20972, 2608.11095, 2609.25686, 2608.19564, 2610.24453,
  2612.03366, 2608.11248, 2611.01718 and 2605.10039.
description-frequency: on-demand
user-invocable: true
version: 1.5.0
format: 2025-10-02
triggers:
  - "remember this gotcha for next time"
  - "save a note about what to do when touching this file"
  - "this convention got lost after compaction"
  - "this always-loaded rule is too long or keeps causing trouble"
updated: 2026-12-11
status: ACTIVE
source: arxiv 2607.20972, 2608.11095, 2609.25686, 2611.01718, 2608.19564, 2610.24453, 2612.03366, 2608.11248, 2605.10039
---

# Cue-Anchored Memory

*Any project; gsd-skill-creator items are examples.*

## Why

Cue-anchored memory (arxiv 2607.20972) treats memory as delivery:
situational facts need a harness-owned tier with deterministic triggers. On a
real coding task with a pre-seeded store, voluntary use was near zero (0
memory operations in 114 turns); deterministic injection delivered in every
seeded run with zero false alarms, and its facts survived all 138
compact-resumes; the same facts held only in conversation vanished at the
first summary.

`CLAUDE.md` and the `MEMORY.md` index are always loaded; blocking hooks and
tests enforce (in gsd-skill-creator: `git-add-blocker.js`,
the commit-message hook, the chokepoint audit tests).

Delivery is the floor; judge what the agent does. In MemUse (arxiv
2611.01718), on 8,000 SWE-bench Verified episodes from three memory systems,
resolve rates stay within 0.4 points of a no-memory baseline, yet most
delivered entries were irrelevant, most relevant entries went unused, and in
two systems most deliveries restated content still in view.

## Data classes touched

Project-internal notes. A cue record never holds credentials or
`never-surface` content (marked PRIVATE); it points to where they live. What a hook or always-loaded
file delivers must be safe in every matching session.

## How

Two rules hold throughout. **Propose, apply on a go:** a check, hook,
test or settings change, and any removal, archive or rewrite of an
always-loaded line, goes to the operator with evidence and is applied only
on an explicit go (routes in step 5); a new index line is the one tier you
write directly. **One record per fact:** never write a fact twice;
change the existing record.

Before step 1, look for the fact (index, topic files, hooks, instruction
file). Recorded with a cue and tier (steps 2 to 4) and not missed: say where
and stop. Not found: step 1. Only where an agent must choose to look (an
unindexed topic file, a handoff): steps 2 to 4. Overlapping or conflicting:
merge by step 1a. Missed anyway: step 8.

1. **Decide whether the fact is situational.** It is if it applies only when a
   specific thing is touched or happens: a path, a command, an identifier, a
   lifecycle event, a date window. User-profile facts, project status and
   external references are not: after step 1a's persist gate, store them as
   ordinary memory (topic file and index line) and stop.

   1a. **Decide whether to persist it.** Persisting is one of four outcomes,
   not the default (arxiv 2608.19564's gate; its tie-break is an assumed
   cost preference). Decide by authority and scope, not by words like
   "always" or "today". Persist a deliberate standing convention, an
   authorized constraint, a stable project fact. Keep in the session what is
   scoped to one artifact, task or window. Verify changing state or one
   noisy failure against its source first. Ask the user about an unresolved
   referent, scope, durability or precedence, or a convention reported
   second-hand. On a tie, take the weaker commitment. To persist, upsert:
   for an overlap or conflict draft one entry with explicit conditions
   ("when A, do X; when B, do Y") to replace the old one; leave the rest
   untouched; never rewrite the whole file. In Hippo (arxiv 2610.24453), at
   400 tasks append-only scored 72.0/66.0 (revisited/unseen) against
   86.0/82.0 for add-and-delete; free rewriting 54.57 against 72.90 (WebArena).
2. **Write the cue.** One or more conditions, joined with AND:

   | Kind | Fires when | Example |
   |---|---|---|
   | path | a file matching a glob is read or edited | `src/**/*store*.ts` |
   | symbol | an identifier appears in the edit or command | `child_process`, `install.cjs --force` |
   | semantic | the task matches a described intent | "publishing release notes" |
   | event | a harness event occurs | `SessionStart`, `PreCompact`, before `git commit` |
   | temporal | a date or window is reached | "during a release freeze" |

   Aim it where the fact changes an action. Before adding a fact, check it
   is not already in view where the cue fires (a block message, a header
   comment, a `CLAUDE.md` line); if it is, say where and stop.
3. **Write the fact** in at most two lines: the action to take when the cue
   fires (so compliance can be read off the session), then the reason. The
   reason lets a later reader retire it: across 247,694 instruction lifetimes
   in 1,867 repositories, agentic prompts such as `CLAUDE.md` grow nearly
   monotonically, more than tripling, because deleting an instruction whose
   reasoning is gone is exponentially costly without risking a regression; in
   worlds built by inverting IFEval, comments that record the reasoning remove
   99.3% of the excess size (arxiv 2608.11095).
4. **Choose the delivery tier, strongest available first.** Per arxiv
   2609.25686, displayed state is unreliable, directives help in proportion
   to obedience, enforcement needs none.
   - **Enforce.** If the fact can be a deterministic check (a test, a lint
     rule, a blocking hook), propose it; an enforced fact need not be
     remembered. A check is only as good as its state and matcher: a gate
     compiled from an airline policy raised a 235B agent's pass^1 from 0.39
     to 0.54 and changed nothing for a 35B agent that rarely violated it,
     and elsewhere enforcing the matcher's judgement dropped a 35B agent
     below its raw transcript. Propose it where the failure is decidable from
     state the check sees and frequent; say what it matches and wrongly
     refuses. In gsd-skill-creator,
     `git-add-blocker.js` treats a file-rewriting command (`sed`, `cp`, `rm`,
     an interpreter, an editor) given `.gitignore` as an ignore-rule change
     and every add on the line as forced, so it refuses
     `sed -n '1,20p' .gitignore && git add -A`, which changes nothing. A
     matcher also passes what it does not parse: its silence is not
     permission. A rule needing judgment goes to the next tier.
   - **Inject on cue.** For advice or a judgment rule, propose a hook that
     adds the fact when the cue fires (a `PreToolUse` matcher on the path or
     command, `SessionStart`, the compaction events). Hooks match path,
     symbol, event and temporal cues; a semantic cue is not deterministic and
     falls to the index line unless the harness matches intents.
   - **Index line.** At minimum, one `MEMORY.md` line with cue, instruction
     and short reason (paid every session); the full cue record goes in
     the topic file it points to.
5. **Propose, do not install.** Output the cue record and the proposed check
   or hook entry. On the operator's explicit go, author the hook in the
   project's tracked hook source (in gsd-skill-creator: `project-claude/hooks/`
   and `project-claude/settings-hooks.json`); deploying it
   (`node project-claude/install.cjs`, which deploys all project-claude)
   needs its own go naming that run. With no source tree, propose it
   for the harness's `update-config` skill.
6. **Give it an end.** Put when the fact stops being true (a version, a fix,
   a date) in `expires`, not in the cue. When met, withdraw an unaccepted
   proposal; propose removing an index line (step 7) or a check or hook
   (step 5).
7. **Prune by reason.** Asked to trim an always-loaded file, return a
   line-by-line proposal. Reason recorded and end condition verifiably met:
   propose removal, with the evidence. Reason still true: keep (except steps
   8, 9). A guard
   (MUST, NEVER, fail closed) or a recorded user instruction is listed for the
   operator, never removed on your own reading. No reason: neither delete on a
   guess nor keep by default; recover it (topic file, session, or the commit
   that added the line) and put it in the proposal and in the line's topic
   file or cue record (create one if none), or mark it "reason unknown" and ask.
8. **A recorded fact that was missed anyway is a use failure.** Was it in
   context in that session? If not, delivery failed: give the existing
   record a cue and a tier (steps 2 to 4). If it was, judge from the
   actions that followed, not the outcome: delivered and not followed,
   propose a stronger tier (step 4) or reword it as an action (step 3); fired
   where it did not apply, narrow the cue; restates what is in view, propose
   removal, showing where it is in view. Name the session; log it by step 9.

   8a. **Not followed: a structural change to the file is not shown to fix
   it.** In arxiv 2605.10039, file size, instruction position, file
   architecture and contradictions in adjacent files gave no detectable
   contrast in compliance with a trivial annotation after multiple-testing
   correction (position and architecture only failures to reject); each added
   generated function was associated with about 5.6% lower odds of compliance
   (OR = 0.944, non-monotonic, in tested session lengths). Say so; apply a
   change the operator still asks for by step 10; in the rule's step 9 entry note the
   task and how many functions or edits preceded the miss; route it by step 8.
9. **Keep evidence per rule.** For a rule in an always-loaded file that a
   session exercised, add a `helped:` or `hurt:` entry to its cue record or
   topic file naming the session and what happened (a test, a hook firing,
   a repeated mistake), not your sense of it. On negative evidence, propose to archive it (moved with its evidence to the topic
   file) or revise it (a narrower or corrected rule replaces it, the old one
   archived; a rephrasing is not a revision).
   No evidence is not negative evidence, nor is one hurt entry proof;
   step 7's guard rule still holds. RACE (arxiv 2612.03366) found recorded
   helpful/harmful counts a poor utility proxy: pruning ACE's Negative and
   Unmarked bullets cut tokens but degraded GDVBench results. So archive
   only when the hurt entry names an observable effect, then by step 10.
   EvoGraph-Mem (arxiv 2608.11248) keeps both evidence kinds and an archived state per insight.
10. **Keep an edit only if a check says it is not worse.** It covers any
   change to an existing always-loaded line, upserts (step 1a) and removals
   (steps 7 to 9) included. First name a check that exercises the behaviour
   the line governs (a test or hook on its cue; a replay of its session only
   if deterministic or repeated enough to beat noise, else no check; not a
   format linter). Run it, propose the edit naming it, apply on the go, rerun
   it on the same input. Not worse: keep. Worse: restore the prior
   text exactly (covered by the edit's go) and report it. No check:
   say so; apply only on an explicit go. Make the smallest edit.

### Cue record

From gsd-skill-creator, a fact whose existing check fires too late:

```yaml
cue:
  - kind: path
    when: "src/**/*store*.ts"
  - kind: symbol
    when: "node:fs"
fact: "Call ensureAllowed() before any fs access in files matching this cue."
why: "The loader-context audit test fails otherwise, but only a full vitest run shows it; the proposed check fails before that run."
delivery: enforce  # enforce | inject | index-line
proposed: "<the test, hook entry or index line, verbatim>"
expires: "<condition or date>"
helped: []  # session: what happened (step 9)
hurt: []
```

## Confidence / failure model

Choosing a cue is an **LLM judgment** (too narrow never fires, too broad is
noise). Each figure holds only in its paper's setting (zero false alarms: that
paper's cues; the enforcement ladder: task state in a run; MemUse: an agentic
judge; arxiv 2608.19564: a reuse-time benchmark where nothing was stored;
Hippo, RACE, EvoGraph-Mem: scored task streams; arxiv 2605.10039: Claude Code
CLI sessions, the session effect found in analysis; RACE's gate, which helped only with tree
rollouts, commits only if a deterministic re-run beats the seed score or
solves the sample, 3 retries, then restore). Keeping a not-worse edit,
write-time gating (step 1a), memory files, hooks, one-session use judgments
(step 8), step 8a's routing, the step 9 log and checks standing in for a score
are this skill's extension. Fail-closed (load-bearing: its absence leads to a
wrong action): (a) a load-bearing fact not covered by a deployed check or hook
gets at least an index line, even while a proposal is pending; (b) no hook,
test or settings change without the operator; (c) a fact exposing sensitive
content every session is not promoted to an always-loaded tier; (d) no rule
edit is applied without an explicit go or kept when a check shows it is worse.
## When to skip

- Not to persist (step 1a), or stored as ordinary memory (step 1).
- Already enforced: point to the check instead.

## Integration

- **security-hygiene** — hooks and `.claude/` are self-modification.
- **memory-hubness-gate / memory-use-warrant** — vector writes and recall.
- **skill-causal-curation** — whole skills by masking; step 9 is per rule.
- **context-handoff** — one boundary; a lasting gotcha needs a cue.
- **operational-anchor-preservation** — cue-bearing index lines are anchors;
  a line whose reason expired (step 7) is not.
- **guard-refusal-protocol** — the enforce tier.
- **memory-retraction-sweep** — takes back a spread fact or a step 9
  archive by the reason and end recorded here.
- **lesson-admission-gate** — admits a lesson from an outcome and hands
  delivery here; step 1a covers the rest.
- **memory-authority-label** — a merging upsert keeps each source's
  speaker, kind and scope.
