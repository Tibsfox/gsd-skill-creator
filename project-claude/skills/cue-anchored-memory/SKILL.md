---
name: cue-anchored-memory
description: >
  Use when you are about to record a situational operational fact for future
  sessions: a gotcha, a local convention, a "never do X when touching Y". Such
  facts fail by not being delivered, not by not being stored, so give each one
  a trigger condition (path, symbol, semantic, event or temporal cue) and the
  most deterministic delivery this system has: an enforcing check, a cue-fired
  hook injection proposed to the operator, or at minimum an always-loaded
  index line. Never leave a load-bearing fact in a file that is read only when
  the agent chooses to, and never install a hook yourself. Write the reason
  beside each fact so that a later editor can retire it. Distinct from
  memory-hubness-gate and memory-use-warrant, which guard vector-memory writes
  and the use of recalled memory. Backed by arxiv 2607.20972 (cue-anchored
  memory), 2608.11095 (catastrophic remembering) and 2609.25686 (enforcement
  ladder). Triggers on saving a gotcha or convention to memory and on pruning
  an always-loaded file.
description-frequency: on-demand
user-invocable: true
version: 1.3.0
format: 2025-10-02
triggers:
  - "remember this gotcha for next time"
  - "save a note about what to do when touching this file"
  - "this convention got lost after compaction"
  - "this always-loaded file is too long, which lines can go"
updated: 2026-12-06
status: ACTIVE
source: arxiv 2607.20972 (cue-anchored memory delivery), arxiv 2608.11095 (catastrophic remembering in instruction files), arxiv 2609.25686 (task-state enforcement ladder), arxiv 2611.01718 (MemUse, memory evaluated at its point of use)
---

# Cue-Anchored Memory

A write-time rule for operational memory, with a matching rule for pruning.
When you record a fact that matters only in a particular situation, record
the situation as a trigger condition and choose a delivery channel that does
not depend on a future agent deciding to look.

*Scope: this skill applies in any project. Items marked gsd-skill-creator are examples from the repository it was written in; elsewhere, use your project's equivalents.*

## Why

The cue-anchored memory model (arxiv 2607.20972) treats reliable agent memory
as a delivery problem. Documents have to be deliberately written and read
back; situationally-bound facts need a second tier that is a property of the
harness, with trigger conditions over a small vocabulary (path, symbol,
semantic, event, temporal) evaluated deterministically. In its controlled
evaluation on a real coding task, voluntary memory use was near zero even with
a pre-seeded store (0 memory operations in 114 turns), while deterministic
injection delivered in every seeded run with zero false alarms. In a
repeated-compaction probe, facts injected from a harness-owned store arrived
intact through all 138 compact-resumes; the same facts held only in
conversation vanished at the first summary.

A Claude Code project can have both ends. Always loaded: `CLAUDE.md` and the
`MEMORY.md` index, which the harness puts in context every session. Enforced:
blocking hooks and tests that fail a run when a required step is skipped (in
gsd-skill-creator: `git-add-blocker.js`, the commit-message hook, the audit
tests that fail a run when a chokepoint is skipped). The weak middle is a
topic file with no index
line, or a paragraph in a handoff: it is read only if the next agent chooses
to open it.

Delivery is the floor, not the result. MemUse (arxiv 2611.01718) evaluates
memory at its point of use in recorded trajectories: each memory delivery is
compared with what the agent could already see and followed through the
agent's later actions and their consequences. On 8,000 SWE-bench Verified
episodes from three memory systems, resolve rates stay within 0.4 percentage
points of a no-memory baseline, yet most delivered entries were irrelevant,
most relevant entries went unused, and in two systems most deliveries
restated content the agent could still see. Outcomes hide this in both
directions: 23.2% of episodes with beneficial memory use still failed, and 5
of 16 with harmful use still succeeded. So a cue is judged twice: whether it
fires, and whether the fact changes what the agent does when it fires.

This skill is itself a voluntary channel. Its job is to move facts out of
voluntary channels at the moment they are written.

## Data classes touched

Writes project-internal operational notes. Boundary rules: a cue record never
contains credentials or `never-surface` content (anything the operator has
marked must never appear in output, such as memory records labelled PRIVATE or
"never surface"); a fact that needs them points to where they live; and
anything delivered by a hook or an always-loaded file
is shown in every matching session, so it must be safe to show there.

## How

Before step 1, check whether the fact is already recorded (the always-loaded
index, topic files, hooks, the project's instruction file). If it is, with a
cue and a delivery tier (steps 2 to 4), and nothing was missed, say where it
lives and stop. If it sits only where an agent has to choose to look (a topic
file with no index line, a handoff), give that record a cue and a tier by
steps 2 to 4 instead of writing a second one. If it was missed anyway, go to
step 8 instead of writing it again.

1. **Decide whether the fact is situational.** It is if it applies only when a
   specific thing is touched or happens: a path, a command, an identifier, a
   lifecycle event, a date window. User-profile facts, project status and
   external references are not situational: store them as ordinary memory and
   stop here.
2. **Write the cue.** One or more conditions from the five kinds, joined with
   AND when more than one is needed:

   | Kind | Fires when | Example |
   |---|---|---|
   | path | a file matching a glob is read or edited | `src/**/*store*.ts` |
   | symbol | an identifier appears in the edit or command | `child_process`, `install.cjs --force` |
   | semantic | the task matches a described intent | "publishing release notes" |
   | event | a harness event occurs | `SessionStart`, `PreCompact`, before `git commit` |
   | temporal | a date or window is reached | "during a release freeze" |

   Aim the cue at the moment the fact changes an action. A cue that fires
   where the fact does not apply delivers an irrelevant entry, and one that
   fires where the same thing is already in view (a block message, a header
   comment, a line of `CLAUDE.md`) delivers a restatement; both are paid for
   and neither is used. Before adding a fact, check that it is not already
   visible at the point where the cue fires.

3. **Write the fact** in at most two lines: the instruction, then the reason.
   Word the instruction as the action to take when the cue fires, so that
   whether it was followed can be read off the session afterwards.
   The reason lets a later reader judge edge cases and retire the fact when the
   reason is gone. It is also what keeps the file prunable: across 247,694
   instruction lifetimes in 1,867 repositories, agentic prompts such as
   `CLAUDE.md` grow nearly monotonically, more than tripling over their
   lifetime, because appending is always cheap while deleting an instruction
   whose reasoning is gone is exponentially costly to do without risking a
   regression; in verifiable worlds built by inverting IFEval, comments that
   record the reasoning remove 99.3% of the excess size (arxiv 2608.11095).
4. **Choose the delivery tier, strongest available first.** A controlled
   comparison of four ways of delivering task state to an agent (arxiv
   2609.25686) supports the order: displaying accurate state is unreliable,
   directives help in proportion to the model's obedience, and enforcement
   needs no obedience.
   - **Enforce.** If the fact can be a deterministic check (a test, a lint
     rule, a blocking hook), propose that check. A fact that is enforced does
     not need to be remembered. Enforcement is bounded by the correctness of
     its state and of its matcher: in the same comparison a gate compiled
     from an airline policy raised a 235B agent's pass^1 from 0.39 to 0.54
     and changed nothing for a 35B agent that rarely violated the policy,
     and on another benchmark enforcing the matcher's judgement dropped a
     35B agent below its raw transcript. So propose this tier where the
     failure can be decided from state the check sees and happens often
     enough to matter, and state with the proposal what the check matches on
     and what it will refuse wrongly. In gsd-skill-creator, the
     `git-add-blocker.js` hook counts a command
     that could rewrite a file (`sed`, `cp`, `rm`, an interpreter, an editor)
     given `.gitignore` as an argument as a change to the ignore rules and
     then judges every add on the line as forced, so it refuses
     `sed -n '1,20p' .gitignore && git add -A`, which changes nothing;
     that is the cost of a matcher. A matcher errs in both
     directions: it also passes what it does not parse, so its silence is
     not permission. A rule that needs judgment to apply cannot be enforced
     this way; deliver it by the next tier.
   - **Inject on cue.** If it is advice, or a rule that needs judgment to
     apply, propose a hook that adds the fact as context when the cue fires
     (a `PreToolUse` matcher on the path or command, `SessionStart`, the
     compaction events). A hook can match a path, symbol, event or temporal
     cue; a semantic cue goes to the index-line tier unless the harness
     matches intents.
   - **Index line.** At minimum, give the fact a one-line entry in the
     always-loaded index (`MEMORY.md`), worded so that the cue is in the line
     itself. This is delivery with the cue "every session": reliable, paid
     for in context every session and irrelevant in most of them, so keep it
     to one line (the cue, the
     instruction and a short reason) and put the full cue record, with its
     end condition, in the topic file the line points to.
5. **Propose, do not install.** Enforcing checks and hooks change the harness.
   Output the cue record and the proposed check or hook entry for the
   operator; apply it only on an explicit go. Author a hook in the project's
   tracked hook source and deploy it with the project's installer (in
   gsd-skill-creator: `project-claude/hooks/` and
   `project-claude/settings-hooks.json`, deployed with
   `node project-claude/install.cjs`); in a project with no such source tree,
   use the harness's own settings route (its `update-config` skill).
   The index line is the one tier you write directly.
6. **Give it an end.** Record the condition under which the fact stops being
   true (a version, a fix, a date) in `expires`, not in the cue. When it is
   met, withdraw a proposal not yet accepted; for an index line, propose its
   removal with the evidence and remove it on the operator's go, as in step
   7; for an installed check or hook, propose its removal by the route in
   step 5.
7. **Prune by reason.** When asked to trim an always-loaded file, go line by
   line and return a proposal; delete on the operator's go. Reason recorded
   and its end condition verifiably met: propose removal, with the evidence.
   Reason still true: keep. A guard (MUST, NEVER, fail closed) or a recorded
   user instruction is listed for the operator, never removed on your own
   reading. No reason recorded: do not delete on a guess, and do not keep by
   default either; recover the reason (its topic file, the session, or for a
   tracked file the commit that added the line) and write it beside the line,
   or mark it "reason unknown" and ask.
8. **A recorded fact that was missed anyway is a use failure.** First find out
   whether it was in context in the session where the mistake happened. If it
   was not, the delivery failed: give the existing record a cue and a tier by
   steps 2 to 4 instead of writing a second one. If it was, writing it again
   repeats a delivery that did not work: look at what followed the delivery,
   judging from the actions and not from whether the task succeeded: a fact
   that was delivered and not followed is proposed for a stronger tier (step
   4) or reworded as an action (step 3); one whose cue fired where it did not
   apply gets a narrower cue; one that restates what is already in view is
   proposed for removal with the evidence of where the same content is in view
   (an index line by the route of step 7, an installed hook or check by the
   route of step 5); this is the one case in which a line whose reason is
   still true may be proposed for removal. Say which session the observation
   comes from. These are proposals to the operator, as in steps 5 and 7. Do
   not write the fact a second time.

### Cue record

An example from gsd-skill-creator, for a fact whose existing check fires
too late to help:

```yaml
cue:
  - kind: path
    when: "src/**/*store*.ts"
  - kind: symbol
    when: "node:fs"
fact: "Call ensureAllowed() before any fs access in files matching this cue."
why: "The loader-context audit test fails otherwise, but only a full vitest run shows it; the proposed check fails before that run."
delivery: enforce        # enforce | inject | index-line
proposed: "<the test, hook entry or index line, verbatim>"
expires: "<condition or date>"
```

### Robustness rule

Judge a memory by how it will be delivered, not by how well it is written. A
careful paragraph in a file nobody is made to open is weaker than one blunt
line the harness always shows. Delivery is still only the floor: a line that is
irrelevant where it fires, repeats what is in view, or is not acted on has
done nothing.

## Confidence / failure model

Choosing the cue is an **LLM judgment**: a cue that is too narrow never fires,
and one that is too broad fires as noise. The zero-false-alarm result cited
above belongs to that paper's evaluation, not to cues written here. The
enforcement-ladder figures are for task state inside a run on that paper's
benchmarks; reading its order across to operational memory between sessions
is this skill's extension. The MemUse figures (arxiv 2611.01718) are for
three memory systems on SWE-bench Verified, rated by an agentic judge with
programmatic checks; reading them across to always-loaded files and hooks,
and judging use by reading one session as step 8 does, are this skill's
extension, and no such judge is run here. A hook
evaluates a path, symbol, event or temporal cue deterministically; a semantic
cue is not deterministic, and without a harness feature that matches intents
it falls back to the index-line tier. Fail-closed defaults: (a) a fact you
believe is load-bearing but cannot give a cue gets an index line; (b) no hook,
test or settings change is made without the operator; (c) a fact that would
expose sensitive content in every session is not promoted to an always-loaded
tier.

## When to skip

- The fact is not situational (step 1).
- It is already enforced: point to the check instead of writing a memory.
- It matters only inside the current conversation.

## Integration

- **The project's hook source and installer** — the route for installing a
  proposed hook, on the operator's go (in gsd-skill-creator: `project-claude/`
  and `install.cjs`). The harness's `update-config` skill is the route where a
  project has no such source tree.
- **security-hygiene** — hooks and `.claude/` are self-modification; "propose,
  do not install" is that skill's confirmation rule applied to memory.
- **memory-hubness-gate / memory-use-warrant** — guard writes into vector
  memory and memory consolidation, and the use of recalled memory. This skill
  covers a different failure, the fact that was stored and never delivered,
  and does not replace their checks.
- **context-handoff / session-awareness** — a handoff carries state across one
  boundary; a gotcha that should outlive the next session belongs in a cue
  record, not only in the handoff.
- **operational-anchor-preservation** — when an always-loaded file is
  shortened, cue-bearing index lines are anchors to keep. Step 7 here is the
  other half: a line whose recorded reason has expired is not an anchor.
- **guard-refusal-protocol** — the receiving end of the enforce tier: what an
  agent does when a guard fires, and how a wrong refusal is reported so that
  the matcher is fixed.
- **memory-retraction-sweep** — taking a fact back once it has spread; the
  reason and end condition recorded here are what make that traceable.
