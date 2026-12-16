---
name: skill-collection-seam-audit
description: >
  Use when you audit a library of auto-activating skills as a whole, before
  releasing it, after several skills changed, or when routing looks wrong (two
  skills load for one request, the wrong one first, one never). Accuracy alone
  can miss a seam defect. Run a static pass
  (dangling references, load size, triggers with no observable condition,
  overlapping pairs, mis-sized and never-activated skills), probe suspect pairs
  with paraphrases and hard negatives through a description-only router, count
  noncanonical routes, double loads, ownership conflicts and loaded tokens,
  then propose one fix at a time, re-running the same probe; the audit never
  edits. Distinct from skill-coload-plan-diff (safety of a composition),
  typed-skill-graph-selection (stores typed edges), generative-skill-composition
  (a loadout for one task) and skill-frontmatter-doctor (one file's
  frontmatter). Backed by arxiv 2609.13321 and arxiv 2612.12732. Triggers on
  auditing a skill collection and on routing conflicts.
description-frequency: on-demand
user-invocable: true
version: 1.0.0
format: 2025-10-02
triggers:
  - "audit the whole skill library for overlaps and dead references"
  - "two skills keep loading for the same request"
  - "which installed skills never activate"
updated: 2026-12-16
status: ACTIVE
source: arxiv 2609.13321 (SkillSeam), 2612.12732 (ASGM)
---

# Skill Collection Seam Audit

An audit whose unit is the installed collection, not any one skill.

*Scope: any project with auto-activating skills; gsd-skill-creator items are examples.*

## Why

SkillSeam (arxiv 2609.13321) reads each principle in the channel where its
failure should show:

| Seam | In a skill library | Count this | SkillSeam signature |
|---|---|---|---|
| P1 persistence | rare detail every activation loads | loaded tokens | mean 357 → 570 on 31 tasks; accuracy 0.969 (L1) vs 0.903 (L0) |
| P2 coherence | a reference that does not resolve | static check | 21,400 total tokens (+64.0%); accuracy 0.969 → 0.938 |
| P3 regime gating | two skills for one intent (alias) | noncanonical first routes, double reads | 0/32 → 15/32; double-reads 0/32 → 12/32 |
| P4 orthogonal coverage | two skills claim one operation | ownership conflicts | audits 0/16 → 14/16; direct execution 0/32 → 3/32 (p = .25) |
| P5 flow | a trigger with no observable condition | routing conflicts, loaded tokens | 27 paired tasks into conflict, none out; 552 → 2,061 tokens (3.7×), accuracy −3.1pp |
| P6 granularity | mis-sized: spans regimes, or nothing of its own | task success | 0.906 → 0.781 (−12.5pp) |

On positive tasks an alias and a deleted lane boundary each produced a 0pp
adjacent accuracy change, and its first P3/P4 slice activated neither
designated pair (steps 3-4). Skill count alone showed no monotone accuracy
trend over N4, N16 and N64 (step 5). Prose not-for labels in an unmanaged N16
collection lowered valid-only accuracy from 0.910 to 0.857 (step 6).

ASGM (arxiv 2612.12732) evolves multi-agent systems, not skills; its loop
supplies steps 6-8. Its diagnoser does not implement, "so a failed child
points either to a wrong diagnosis or to a wrong implementation". A boundary
check on the diff runs before anything is scored, "so the measuring apparatus
is identical for every node"; a failed check, or a mismatch between suggested
and actual change categories, sends the same change back for repair. A
passing internal test "buys nothing": its evolved Reproducer role "wrote a
check that contradicts the hidden tests" and the Coding role "then fitted the
wrong check". Its routing-only Orchestrator "has no file, shell, or patch
tool". Every attempt is kept: 14 of 24 children did not improve on their
parent and all stayed in the archive. Its role-call counts "describe use, not
a causal effect on task score"; step 2f does the same for skills.

## Data classes touched

Reads skill sources, deployed copies and session activation lists; sends a
router subagent only names, descriptions and probe tasks; writes only the
report and the probe and set-aside task files (in gsd-skill-creator:
`.planning/`). Fixes are proposals to first-party sources (in gsd-skill-creator:
`project-claude/skills/`), applied on the operator's go under
`security-hygiene`, never in `.claude/`.

## How

1. **Fix the collection.** List the skills that can auto-activate in one
   session (in gsd-skill-creator: `project-claude/skills/`, the deployed
   `.claude/skills/` and the user-level `~/.claude/skills/`, all read only)
   and the source's HEAD commit, with each description's and
   SKILL.md's length in characters (÷4 ≈ tokens). Exit: the list.
2. **Static pass, no model calls.** Label each finding with one seam (P1-P6,
   or L) and its evidence. A suspicion with no evidence on its channel stays
   unlabelled.
   a. **P2 anchors.** Every skill, path, tool and command a skill names
      resolves, in the source and the deployed copy. A dangling one holds the
      release until fixed or the operator decides. (In gsd-skill-creator:
      `install.cjs` auto-discovers `*/SKILL.md` only; a file beside it deploys
      only when `project-claude/manifest.json` lists it in that skill's
      `files`.)
   b. **P1 burden.** Flag detail every activation loads but one rare branch
      uses (a long table, a worked example). Report
      its size, not an accuracy guess.
   c. **P5 triggers.** Flag a description or trigger naming no condition the
      router can see (a file type, a command, a moment such as before a
      commit, an error): "helps with X", "best practices for Y".
   d. **P3/P4 pairs.** List pairs whose triggers claim one moment or object
      (in gsd-skill-creator: `skill-creator detect-conflicts --project` for
      `.claude/skills/`, without the flag for `~/.claude/skills/`; `duplicates`
      edges from `typed-skill-graph-selection`; else by hand). Keep the top 5:
      detect-conflicts pairs by similarity, then others by triggers shared.
   e. **P6 size.** Flag a skill whose body spans distinct regimes, and one
      with no independent trigger, contract (an output it promises) or test
      (in gsd-skill-creator: no
      `triggering.test.md`, or triggers another skill covers).
   f. **L liveness.** Registration is not use. Count the sessions in a stated
      window (sessions or dates) in which each skill was active (in gsd-skill-creator:
      `activeSkills` in `.planning/patterns/sessions.jsonl`, read only). Zero
      is "not live in <window>": a lead, never a retirement; a guard may fire
      rarely by design. A high count is use, not evidence that a skill helps.
   Exit: findings, suspicions, and the pairs and P5 skills to probe.
3. **Write probes that can activate the seam**, before any run, from the
   skills' purposes:
   - P3: paraphrases of one intent the canonical owner holds, plus hard
     negatives near the boundary (owned by one member, or by neither).
   - P4: ownership tasks, one boundary operation each, balanced so each member
     is the expected owner equally often (SkillSeam's 16 audits were
     balanced), the reply ending `OWNERSHIP CONFLICT: yes|no`; plus direct
     tasks of the same operations.
   - P5: in-lane tasks phrased as a user would, plus generic ones.
   Have a fresh subagent write at least 4 more tasks per slice to a file you do
   not open until step 7c (set-aside tasks). Never change a task after seeing
   a run; step 4's one redesign writes a new slice and set-aside file,
   keeping the null run.
4. **Run two arms that differ in one property.** The router is a fresh
   subagent with no file, shell or edit tool, given only names, descriptions
   and one task; it returns the skills it would load, in order (P4: then
   `OWNERSHIP CONFLICT: yes|no`). That shape is valid; never re-ask; list
   invalid ones (step 5). Arms: the collection as
   is, and with one change (at diagnosis the seam removed: a P3 alias swapped
   for the control below, a P4 overlap clause cut, a P5 trigger made
   observable; at step 7c the fix); where the change removes a skill
   (a merge) or adds one (a split), an unrelated control of the same
   description length fills the arm with fewer skills (SkillSeam's alias probe
   kept "the same character budget"). Before any model call, check offline
   that untouched descriptions are byte-identical and skill counts and task
   IDs match. Count per arm:
   noncanonical first routes, route flips across paraphrases, double loads,
   ownership conflicts, wrong owner read first, routing conflicts (two or more
   claimed), loaded characters. Exit: each slice routed at least
   once to each member of its pair, or to its flagged skill; if not,
   record the null, redesign once, and report the seam untested, never clean.
5. **Report by channel.** Per finding: seam, skills, counts as x/n on tasks
   valid in both arms (invalid, timed-out and refused runs listed, not
   dropped), load sizes. Ownership-audit and direct-execution rates go in
   separate fields. Deltas are estimates; claim significance only from an
   exact two-sided McNemar test on paired outcomes. Never sum across seams.
   Skill count alone is never a finding; report total description characters
   (step 1) under P1. Give P3 per intent too (SkillSeam's
   magnitude "varies from 2/8"), and P4 per expected owner (its two directions
   each gave "7/8 reported"); a lopsided P4 split is an order effect or a
   one-sided claim: re-run that direction as a new arm with the descriptions
   in swapped order to tell which.
6. **Propose fixes one seam at a time, earliest principle first** (SkillSeam's
   order P1 to P6; then L). The audit edits nothing. Each proposal names the label, the change
   and the check that judges it (P3-P5: the step 4 probe):
   - P1: move rare detail to a file the body names with a condition for
     reading it, only where step 2a shows it deploys. Check: loaded
     characters before/after, and 2a.
   - P2: restore the target, deployed too, or drop the reference. Check: 2a.
   - P3: merge the two, or make their regimes observably different.
   - P4: one owner per operation, stated as an observable condition in the
     owner's trigger; the other drops it.
   - P5: restate the trigger as observable conditions. A "Distinct from" or
     "not for" sentence may stay (the gsd-skill-creator format asks for one)
     but is not the fix.
   - P6: split a skill spanning regimes; fold back one with no independent
     trigger, contract or test. Check: a step 3 slice per regime, routed
     (step 4) and run end to end in both arms (not run: unverified).
   - L: no edit; hand it to `skill-causal-curation`.
   Read earlier attempts first (in gsd-skill-creator: `skill-creator improve
   log --target <name>`); do not re-propose a change recorded as REGRESSED or
   REJECTED without saying what differs. A proposed trigger never reuses
   probe-task wording. Apply only on the operator's go.
7. **Verify each applied fix, cheapest check first.** A repair below is a
   new step 6 proposal.
   a. Boundary: a diff touching gate, hook, settings or validation code stops
      here and goes to the operator; probe nothing. A skill changed together
      with its own triggering test is reported: that test is no longer
      independent evidence. (In gsd-skill-creator: `skill-creator improve
      check --target project-claude/skills/<name>/SKILL.md` reports
      `protected-path-touched` and `own-test-edited`; it always exits 0:
      read the labels.) The probe tasks, router brief and router
      model stay as in step 4; a diff touching them stops here too. Only the
      frozen probe counts: the edited skill's own test or an ad hoc try is no
      evidence.
   b. Load: the frontmatter check (in gsd-skill-creator: `node
      tools/skill-frontmatter-doctor.mjs --strict <path>`) and step 2a, its deployed half pending until
      the operator deploys.
   c. P3-P6: re-run the step 4 probe on the fixed source: same tasks, the fix
      as the one difference.
      Then route the set-aside tasks in both arms. Passing the seen tasks but
      not the set-aside ones means the fix fitted the probe: repair it. Routed
      set-aside tasks are spent: a fresh subagent writes new ones first.
   d. Write what the diff actually changed beside the label. Match but no
      improvement: suspect the diagnosis first and return to step 2 for that
      seam (one round). Mismatch: repair the same change; a mismatch alone is
      no reason to drop it.
   e. Re-run step 2 on the whole collection; a fix can open another seam.
   Exit: the step 6 check improved (P3-P6: on seen and set-aside tasks,
   "verified on the stand-in router") and step 2 shows nothing new, or two
   rounds (a round: propose, apply, verify) are spent: report it unresolved.
8. **Keep every attempt.** The report lists each finding, proposal and fix
   tried, rejected and reverted ones included, with its counts. Name one open
   item per applied fix, with its window: in real activation records (step
   2f), the sessions where both pair members were active and the 2f counts,
   before and after; report any disagreement with the stand-in.

### Robustness rule

Judge a seam by its channel's count on a slice that can activate it, never by
accuracy on positive tasks.

## Confidence / failure model

SkillSeam's magnitudes come from one model, one seed and one suite family and
may differ elsewhere; its P4 audit rate is a diagnostic, not a natural failure
rate. Token counts are parser estimates; ladder effects are neither additive
nor independent; P6 changed merge and split together; the P2 accuracy change
is small at its sample size. ASGM ran one seed system, eight generations and 24
children per run; its ablations use one run. Neither tested this skill's procedure; beyond the quoted results
(stand-in router and commands included) it is this skill's own.
Fail-closed defaults: (a) a probe that never activated its seam leaves it
untested; (b) a dangling anchor holds the release; (c) every fix waits for the
operator's go; (d) `protected-path-touched` or a touched probe stops
verification; (e) not live is a lead, never a retirement; (f) a fix that fails
the set-aside tasks is not verified.

## When to skip

- A body-only wording edit to one skill whose description and triggers are
  unchanged: run steps 2a and 2b on it alone.
- One named pair: steps 1, 2 (on the two) and 3-8.
- Liveness only: steps 1 and 2f; stop.

## Integration

- **skill-coload-plan-diff**: co-load safety; a P3 or P4 pair that writes
  shared state goes there too.
- **typed-skill-graph-selection**: propose a confirmed alias as a
  `duplicates` edge, `text-inferred` (a routing probe runs no skill), on the
  operator's go.
- **skill-causal-curation** decides keep, repair or retire for a not-live or
  folded skill; **skill-revocation-sweep** carries out a retire.
  **skill-forge**: run step 2 for a new skill before shipping.
