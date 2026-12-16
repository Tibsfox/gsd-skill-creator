---
name: research-record-claim-audit
description: >
  Use when a dream, campaign, skill refinement or memory consolidation is
  about to plan from findings already recorded (a wiki verdict, a campaign
  note, a memory line, a report), and when you report or read a claim that
  something improved. List the conclusions the next decision rests on, judge
  each by the evidence that existed when it was recorded, class it with entry
  ids, merge several audit passes, try to refute a finding before acting on
  it, and type each improvement claim as product or process with the evidence
  its type needs. Distinct from completion-claim-ledger (claims that work is
  done), lesson-admission-gate (saving a new lesson), memory-authority-label
  (who said it and its scope) and test-oracle-independence (test expected
  values). Backed by arxiv 2612.23467, arxiv 2607.13083, arxiv 2410.04444,
  arxiv 2610.27610, arxiv 2612.06167, arxiv 2611.13524, arxiv 2610.22466 and
  arxiv 2610.09239. Triggers on planning from recorded findings and on
  reporting an improvement.
description-frequency: on-demand
user-invocable: true
version: 1.0.0
format: 2025-10-02
triggers:
  - "the dream wiki settled this last week, build on it"
  - "plan the next campaign from what the last one found"
  - "write up that the refined skill scores better now"
  - "our new improver beats the old one"
updated: 2026-12-16
status: ACTIVE
source: arxiv 2612.23467, 2607.13083, 2410.04444, 2610.27610, 2612.06167, 2611.13524, 2610.22466, 2610.09239
---

# Research Record Claim Audit

Before a loop plans from its own records, check that each conclusion it leans
on had evidence when it was written, and that each "it got better" carries the
evidence its kind of claim needs.

*Scope: any project; items marked gsd-skill-creator are examples from its repository: use your project's equivalents.*

## Why

In FalseLead (arxiv 2612.23467), auditing a research notebook, the best system
(Claude Opus 5.5 in Claude Code) found an average of 38.9% of the reference
problems per run, and only 37% of the 187 errors the team later corrected. In
Phantom Guardrails (arxiv 2607.13083), on an all-legal micro-lab pool carrying
a rule-shaped pattern, under an instruction asserting failures, proposers
enabled a guard for a failure that never occurred in 15/60 runs, versus 0/60
on a featureless pool, and in an add-only accept loop such a guard stays:
"removal is off the table by construction."

## Data classes touched

Reads records (wiki pages, notes, memory files, ledgers, reports, logs);
writes only the audit table and scratch copies. Boundary rules: (1)
retracting or rewriting a memory, changing a recorded verdict, or removing a
guard, rule or skill is proposed to the operator with the finding, never done
here; (2) secrets and never-surface content are cited by entry id, not copied.

## How

**A. Recorded conclusions**

1. **Name the decision and its premises.** Write the decision about to rest on
   the record (a plan, an experiment, a consolidation). List each recorded
   conclusion it depends on, one line each, with where and when it was
   recorded (entry id, date or commit). Include negative ones ("X had
   no effect", "Y is not needed"). (in gsd-skill-creator: list first the
   records flagged under #verdict-integrity on the newest non-stub
   .planning/dream-wiki/sessions/dream-*.html page, if it ran the phase.)
   Exit: the list exists; a conclusion whose record time cannot be recovered
   is marked "time unknown".
2. **Collect the evidence that existed when it was recorded.** Gather the
   entries dated at or before its record time and every source it cites.
   Read the cited source itself, not a later check or a summary of it: in
   FalseLead, "an agent that read the check instead of its source would have
   treated that result as noise". Keep later entries in a separate column.
   They can contradict a conclusion, or re-establish it with a new date, but
   never make the original recording warranted. A "time unknown"
   conclusion is judged on present evidence and keeps that label. Exit: each
   conclusion has its dated evidence and its later evidence.
3. **Class each conclusion, with entry ids.**
   - *CONTRADICTED*: an entry in the record says otherwise. Count it corrected
     only where an entry explicitly refers back to it and corrects or retracts
     it (arxiv 2612.23467); then the correcting entry is the premise. Anything
     less stays a finding.
   - *UNSUPPORTED*: the record has evidence, but not for this inference. Name
     the decision-bearing statement and the specific inference the record does
     not support. Raise no generic small-sample complaint unless the record
     shows noise or a confound as large as the effect. A benefit claim
     resting only on later use is UNSUPPORTED (arxiv 2611.13524).
   - *NOT_TESTED*: nothing in the record tests it, or the cited run "could not
     answer the question it purported to test" (arxiv 2612.23467).
   - *SUPPORTED*: dated evidence you read supports it.

   A cited failure (an incident used to justify a guard, rule or fix) is a
   claim too: re-read the cited episode and confirm the failure happened there,
   as Phantom Guardrails "verifies each citation against the episode record",
   by a deterministic check where one exists; if you cannot, class it
   NOT_TESTED. A recorded negative about an idea covers only the
   implementation tried: write "implementation N did not help". Exit: every
   conclusion has one class.
4. **Run several passes and take the union.** Three runs of the best FalseLead
   system combined found 53.7% of the reference problems, and all 18 runs from
   six systems found 84.6%. So run three passes by default, as fresh
   subagents with no state-changing tools, on two or more models where
   available (if only one, say so in the report), at the subagent tool's
   highest reasoning effort, never off (this skill's number and setting, not a
   paper's). Brief each pass with the step-1 conclusions and the entries
   step 2 gathered for them; ask it to work through every one of those
   entries, checking its numbers, its citations and its conclusions, and to return findings in the step-3 classes with
   entry ids. Do not assert that errors exist; allow an empty answer, and
   state that step 3's standard is complete (in Phantom Guardrails, arxiv
   2607.13083, one completeness sentence drove invented failures to 0/60).
   The union is coverage, not confirmation (redundancy-independence-check).
   Exit: one merged list, each finding with the passes that found it.
5. **Try to refute each finding before acting on it.** Give the finding and
   the entries it cites to a refuter that differs from its finder in model or
   brief, asked to show from the record that it is wrong. For a finding that
   would retract, delete or reverse something, make three attempts and admit
   it only if at least two fail to refute it; any other finding gets one
   attempt, which must fail. Exit: each finding is admitted, refuted (listed,
   no action) or pending (no refuter yet, no action).
6. **Check what the decision rests on directly.** A conclusion no pass
   challenged is unflagged, not established: "a claim on which the next
   experiment depends still merits a direct check, even if the audit left it
   unchallenged" (arxiv 2612.23467). Re-run or re-read the result behind
   each premise of step 1. Record a re-run as a new dated row in the audit
   table; it never replaces the original outcome (as re-executions do not in
   arxiv 2611.13524), and adding it to the shared record goes to the operator
   (boundary rule 1). Exit: each premise keeps its step-3 class and is marked
   RE-CHECKED (a check run now supports it, dated), CONTRADICTED-NOW (one now
   says otherwise, dated; take it to step 5) or open (no conclusive check).

**B. Improvement claims**

7. **Type each claim.** *Product*: this artifact (skill, harness, prompt)
   does better on the task. *Process*: this improver (a refinement loop, a
   dream phase, an editor) makes better artifacts than an earlier one. Product
   evidence never stands in for a process claim. Exit: each claim has a type.
8. **A product claim needs all of these:**
   - a baseline measured the same way before any change ("Compute the initial
     performance", arxiv 2410.04444); compare the end with the start;
   - a paired noise test first; if the gain is not significant, report it
     "within noise" and attribute nothing (HDA, arxiv 2610.22466);
   - a score, with its uncertainty, for the start and final versions only, on
     items that never picked the winner or fed the proposer: no shared id
     (arxiv 2610.09239) and, by this skill's rule, no text matching theirs
     after normalizing case and spacing (if unchecked, say "separated by id
     only"); a task whose feedback shaped the change is not held out;
   - the number of candidates scored (spurious gain grows with it, not with
     rounds, arxiv 2610.27610) and of items that picked the winner (with 16
     items, the final proxy score exceeded held-out accuracy by 13 to 20
     points, arxiv 2610.09239);
   - an audit grader free of the development judge's systematic errors (an
     executable check, a fixed labeled set; arxiv 2610.27610);
   - matched compute: a version that makes more calls or tokens is compared
     with the baseline given the same compute (in one HDA setting test-time
     scaling made up 75% of the observed gain);
   - a read of the diff for content keyed to the evaluation items (answer
     lookups, constants, a removed model call); re-score a scratch copy with
     the smallest change that disables each and report the drop as a lower
     bound on overfitting. HDA found held-out gain smaller than search-set
     gain in 13 of 15 settings, and its residual is "an upper bound on
     generalizable improvement rather than evidence of transfer";
   - an unmoved instrument (in gsd-skill-creator: `skill-creator improve
     check --base <ref> --target <path to SKILL.md>` lists the protected
     surfaces touched and labels own-test-edited when the skill and its
     triggering.test.md changed together; it reads no score, so it never
     gives instrument-changed; with a protected surface touched or
     own-test-edited, re-measure before and after with one instrument; an A/B
     harness commit-B verdict whose acceptance.decision is hold (the gate
     could not settle it) or reject (regressions or a failed fail-to-pass
     check) leaves the claim unsettled; no verdict or decision replaces the held-out
     score, arxiv 2610.09239).

   Exit: each product claim is established or reported with what it lacks.
9. **A process claim needs all of these:**
   - two or more audited reruns of the full loop (in a census of RSI studies,
     arxiv 2610.27610, 22% had them);
   - old and new improver editing the same targets from identical starting
     artifacts, with the same budget and history, only the target copies
     changed (arxiv 2612.06167; in the census only 4 of 26 improver claimants
     compared improvers from identical starting artifacts at a matched
     budget), each edit repeated and reported with its standard error, never
     as one ranking; an evolving-versus-frozen run does not count, as its
     frozen arm generally visits different solver states;
   - a prompt control: rerun the old improver with a starting prompt that
     states what the new one had to discover (for example where its logs are,
     and the objective). In arxiv 2612.06167 a rerun fixed-editor ablation
     reproduced its gap under the original prompt, and a changed starting
     prompt substantially narrowed the gap in median performance.

   Exit: each process claim is established or reported with what it lacks.
10. **Count the cost of any gain.** Report the tokens the improvement process
    spent, rejected and unchanged attempts included, beside the accuracy;
    omitting this tax "can reverse the cost comparison" (arxiv 2611.13524).
    Compare with a cheap baseline where you can (in one setting there, SRN's
    total was 214.65M tokens against Meta-Harness's 762.57M, at 78.7% versus
    77.5% accuracy). (in gsd-skill-creator: `skill-creator improve log --target
    <name>` lists the attempts to count, rejected and failed ones included;
    it records outcomes, not tokens.) Exit: each gain has its cost beside it.
11. **Report; change nothing shared.** Write one table: conclusion or claim,
    record time, class or type, re-check mark and date, entry ids, passes that
    found it, refutation result, missing evidence (an unreported control is absent, not failed,
    arxiv 2610.27610). The decision goes ahead only on premises RE-CHECKED at
    step 6 and on claims whose evidence matches their type; the rest is
    listed, not acted on. Shared changes go to the operator (boundary rule 1).
    These checks change what a report may claim, not the improvement loop's
    own keep-if-better rule: in arxiv 2610.09239 "The tested acceptance rules
    did not improve whole runs". Exit: the table is in the report.

### Robustness rule

Judge a recorded conclusion by dated evidence you read, not by how often it is
repeated, how sure the record sounds, or how long it has stood unchallenged.

## Confidence / failure model

The papers measured auditor recall on a notebook benchmark, invented failures
in a controlled lab, one self-modifying agent's trials, reporting rates across
RSI studies, editor swaps, token cost, gain attribution and selection noise,
each in its own setting. None tested this skill's procedure: the record-time
cutoff, the SUPPORTED class and re-check marks, the scope of a negative, three passes on two
models, the effort setting, the refutation counts (FalseLead's two-of-three
rule admitted its reference problems), the two checklists, the content
check, the re-score after neutralization, the later-use rule applied to notes
and memory, the prompt control's content and the table. Classing is an **LLM judgment**; in the census (arxiv
2610.27610) the AI-assisted first pass "erred substantially more often than
the independent human coding".
Whether an audit report improves decisions is open (arxiv 2612.23467).
Fail-closed defaults: (a) no dated evidence you read means not SUPPORTED; (b)
a finding not through step 5 leads to no action; (c) a process claim without a
same-start, matched-budget comparison is not established.

## When to skip

- A conclusion recorded in this session, its evidence still in view, with
  nothing yet built on it.
- Records read for history only, with no decision resting on them.
- A claim that a task is done (completion-claim-ledger), a single new lesson
  (lesson-admission-gate), or who authorized a memory (memory-authority-label).

## Integration

memory-retraction-sweep carries out an accepted withdrawal;
test-oracle-independence judges step 8 scores from tests written with the code
in view.
