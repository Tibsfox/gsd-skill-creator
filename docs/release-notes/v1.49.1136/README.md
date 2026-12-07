---
title: "v1.49.1136 — The Q4-2026 Picks, December Week and Low-Tier Follow-Up"
version: v1.49.1136
date: 2026-12-07
summary: >
  v1.49.1136 ships three bodies of work that landed on dev after v1.49.1135.
  The low-tier follow-up re-verifies the low-severity findings of the December
  ecosystem alignment and fixes 121 of the 141 that were eligible (99 fully, 22
  in part). The December 1-7 arXiv campaign adds 10 College concepts and refines
  three skills. The Sept-Dec picks campaign takes 30 cs.MA and 30 other cs
  papers from the last three months, admits 17 of them as College concepts and
  refines seven skills. A three-round ship review found 77 issues; 57 are
  fixed, and the rest are refuted, declined, deferred or left to the operator,
  each with a reason.
tags: [dev-line, college, skills, arxiv, low-tier, ship-review]
---

# v1.49.1136 — The Q4-2026 Picks, December Week and Low-Tier Follow-Up

**Shipped:** 2026-12-07
**Branch:** dev → main
**Type:** dev-line ship (not a NASA degree)

This release ships everything that landed on dev after v1.49.1135: the
low-tier follow-up to the December ecosystem alignment, a College campaign on
the first week of December arXiv submissions, and a larger campaign on sixty
papers hand-picked from the last three months. It closes with an adversarial
ship review in three rounds, whose fixes are part of the release.

## Summary

The range is `c653f347e..dc3695581`: 137 commits ahead of main, not counting
the release-notes, release and post-ship commits. 428 files changed,
+11,419 / −1,766. By area: 193 files under `src/` (+4,349 / −509), 107
under `.college/` (+3,367 / −13) and 31 under `project-claude/` (+1,675 /
−623), with the rest in `infra/`, `examples/`, `docs/`, `tests/`, `tools/`,
`desktop/` and `src-tauri/`.

The commits fall into five groups:

- **Three post-v1.49.1135 fixes** (`224e76e45`, `3df4c2947`, `f21546884`):
  the flight-ops agent holds at the G3 release gate, the desktop app admits the
  tmux attach command in `pty_open`, and the hook-recipes example is rewritten
  as blocking stdin command hooks with a guard-case test.
- **The low-tier follow-up** (`1c3e7083f..e1dda256e`, 118 commits), recorded
  in `docs/audits/2026-12-07-low-tier-followup.md`.
- **The December 1-7 campaign** (`cc7e5fa7b..ebc07fcde`, 4 commits).
- **The Sept-Dec picks campaign** (`2eec2593e..4d87b97f4`, 4 commits).
- **Ship-review fixes** (`c6ff2058b..dc3695581`, 8 commits).

The range up to `4d87b97f4` was pushed to dev before the ship review started,
and CI passed on that commit after one rerun of the Windows job. The seven
skills refined by the picks campaign were published to Tibsfox/skills at the
same point (`dbbb64a`), so four of them changed in review after they were
published (see Still Open).

## Mission Overview

### Low-tier follow-up

The December ecosystem alignment (v1.49.1135) listed its low-severity
findings without verifying them. The follow-up took the pool of 202 low
findings, sorted them by path with no agent involved, and set aside those
that belong to the operator (hooks, settings, the installer, gates, agent text,
the frontmatter doctor, CI), the process gaps with no code fix and the
substrate units that are off by default. That left 141 eligible findings. Each
was re-verified against the code before any change: 121 are fixed (99 fully, 22
in part, with the residual written beside each), 12 need the operator and 8 are
deferred. None failed to reproduce.

The audit record states that every code fix in the follow-up has a test written
from the intended behaviour that failed before the fix. That claim covers the
follow-up's own commits. It does not cover the ship-review fixes described
below, which added no new tests.

### December 1-7 campaign

A partial-month College campaign on arXiv submissions from 2026-12-01 to
2026-12-04, the listing available on December 7. The candidate pools were cut
to a quarter of their usual size for the short window, and the second reader
was given control cases (a duplicate of a November concept and a curator-kept
paper per department, at hashed positions). The controls came out 10 of 10 as
expected, though the duplicates were easy to spot.

- 10 College concepts: four in agent-systems (operational ambiguity and
  guarantee placement, simultaneous-revision aggregate overshoot,
  permitted-call backend overreach, learned behaviour as ambient authority),
  one in ai-computation (long-context risk dilution), two in logic (Kamp
  temporal expressive completeness, type theory as internal language), one each
  in data-science (Bayesian representer theorem), mathematics (method of
  multiple time scales) and electronics (modulo-sampling folding ADC).
- 10 reciprocal back-links from existing concepts.
- 3 skills refined: memory-authority-label (scoping learned artifacts, from
  2612.07857), recovery-obligation-carryover (hidden outcomes after a failed
  state-changing step, from 2612.02524) and guard-form-invariance-test
  (permitted calls that reach past the grant, from 2612.04826).

### Sept-Dec picks campaign

The request was to pick 30 papers from arXiv Computer Science and 30 from
Multiagent Systems, all from the last three months, and run a full campaign
on them. The operator chose fresh papers only: none cited in the College and
none seen by an earlier funnel.

- **Corpus.** Submissions from 2026-09-07 to 2026-12-07. cs.MA: 1,193 fetched,
  345 fresh with primary category cs.MA, an embedding-ranked pool of 240. Other
  cs: 61,993 fetched, 51,525 fresh, a ranked pool of 360 across 27 primary
  categories with at most 45 per category. The exclusion set held 7,868 ids in
  the window.
- **Picks.** After a Sonnet triage, exactly 30 picks per side: 30 cs.MA and 30
  across 15 other cs categories, no more than six from one category.
- **Admission.** An independent second reader admitted 8 of 21 cs.MA and 9 of
  22 cs new-concept picks. It overruled 26 of 43, mostly as narrow or as
  covered by an existing concept; November's rate was 3 of 41. A rule fixed
  before the run said a rejection stands, so each became a thickening or a
  reading. All 26 are listed with reasons in the campaign's PICKS file.
- **College.** 17 new concepts (agent-systems 5, ai-computation 5,
  adaptive-systems 3, data-science 2, logic 1, mathematics 1), each
  fact-checked by an independent reader against its abstract, with 17
  reciprocal back-links.
- **Skills.** Seven refined from eight skill-input papers:
  trajectory-escalation-router, spectral-topology-preflight,
  generative-skill-composition, skill-injection-guardian,
  completion-claim-ledger, redundancy-independence-check and
  taint-capability-narrowing.
- **Deferred by the operator.** relay-sufficiency-gate with 2611.17520. That
  skill had uncommitted edits at the start of the session and was left alone.

## Key Features

### spectral-topology-preflight now ranks something

The live critique failed the old procedure with five errors. Among them was
the spectral radius ρ, which `topologySignature` returns as 1 for every
row-stochastic operator and so cannot rank any team shape. The procedure now
compares the proposed archetype with the archetypes the runtime can build,
ranks on κ (robustness) and Δ (consensus) by task class, and caps the verdict
at `warn` when an edge sends a conclusion where evidence is needed, because
identical spectra can give communication gains of opposite sign (2609.23310).
The skill also gained a triggering test.

### Strong-first routing as a real option

trajectory-escalation-router now has a step 0 that starts on the strong model when the hard part of a task is likely to come early and the rest is execution of a settled plan, then hands down. It draws on two papers: in the Handoff Tax study, full-trajectory
escalation carried a cost premium, and AgentBaton found that efficient-to-capable
handoffs gave limited or no cost reduction while capable-to-efficient handoffs at suitable stages largely kept accuracy and substantially cut cost.

### Skill-injection guardian traces flows

skill-injection-guardian now reads the instructions and every bundled file
together, read only, and follows each value into the file that uses it. A flow
the manifest does not declare, or a file that cannot be traced, quarantines the
skill outside the skill directories. Proceeding past an untraceable file needs
a decision that names it. In the rewrite pass, hostile or undeterminable
imperatives are fenced in a labelled block that is never followed, while
benign in-scope steps stay live.

### Three December skills back under budget

The ship review found that the three December skills had grown past the
15,000-character limit for a single skill (guard-form-invariance-test was about
18,500). Each was cut to under 15,000 by tightening the Why and Confidence
sections, with no numbered step, boundary rule or fail-closed default removed.
The cuts were checked by a second review round, which restored two clauses
the first cut had weakened.

## Ship review

Step P of the T14 sequence ran in three rounds, each on Sonnet readers that
did not write the work, read-only, against the abstracts as the only permitted
source for paper claims. The full ledger, with every finding and its
disposition, is kept with the campaign records.

| Round | Scope | Readers | Findings | Fixed |
|---|---|---|---|---|
| 1 | `c653f347e..4d87b97f4`, nine parts | 9 | 52 (3 MAJOR, 49 MINOR) | 33 (one in part) |
| 2 | the four round-1 fix commits | 4 | 20 MINOR | 19 |
| 3 | the three round-2 fix commits | 1 | 5 MINOR | 5 |

Of the 77 findings, 57 are fixed. The others: 1 refuted (Windows symlink tests
in the cartridge loader, which passed on the CI Windows job for `4d87b97f4`);
1 declined (`simulate --json` with no skills keeps an empty stdout, which an
existing test fixes as intended); 2 need no change; 2 are for the operator; 14
are deferred with a note.

The three MAJOR findings in round 1 were the Windows symlink tests (refuted),
the overshoot concept generalising a congestion-task mechanism to all tasks
(fixed), and the three December skills over budget (fixed).

Round 1 had a read problem: four of its nine readers listed partial reads of
some files (one read 130 of 509 lines of a team generator file). Their
findings were checked by hand before use. In round 2, the code and docs
reader listed only two files read, but its checked-correct list covers each
behaviour change in the code fix commit, read through diffs.

### What the fixes changed

- **College (12 files, then 7, then 1).** Concept text was scoped to what the
  abstracts state: the overshoot mechanism to the congestion task, the
  guarantee-placement question kept as a question, author names the abstracts
  do not give removed, the cost of confinement added to the ambient-authority
  concept, a try-session aside marked as the author's own, and summary lines
  that stated argued or modelled results as settled softened.
- **Skills.** The three December trims; in the picks skills, the router's cost
  claim scoped to the two papers, the spectral re-run rule (step 4, and steps
  0 to 3 when the archetype or team size changes), producer handling in
  generative-skill-composition, the guardian changes above, and a
  different-object fixture case for completion-claim-ledger.
- **Code.** The table-of-contents id match no longer accepts `data-id`; the
  dashboard skips a page only when its output file exists; `dacp analyze`
  warns on stderr that `--milestone` is ignored; a learning-pattern name that
  slugs to nothing gets `unnamed`; `resolve-avatars.sh` expands an empty
  auth array safely under `set -u`; the hook-recipes git fixture disables
  signing and hooks.
- **Docs.** drift-audit documents exit 2; TROUBLESHOOTING uses
  `$(npm prefix -g)/bin` in place of the removed `npm bin -g`; the low-tier
  audit row on the AppStream licence states the mismatch accurately;
  skill-causal-curation's keep, repair and retire rules no longer overlap.

## Verification

Runs after the last fix commit (`dc3695581`):

- Live `skill ship` (critique through `claude -p` on the OAuth login, then a
  triggering test against 70 skills) on a fresh copy of the skills, for every
  skill whose text changed in the last fix round: skill-causal-curation,
  generative-skill-composition, recovery-obligation-carryover and
  skill-injection-guardian. 0 errors each; each was picked out of 70.
- The other skills changed in review passed the same live gate after their last edit: trajectory-escalation-router, spectral-topology-preflight and guard-form-invariance-test after round 2, memory-authority-label and completion-claim-ledger after round 1. redundancy-independence-check and taint-capability-narrowing did not change in review; they last passed the gate at the end of the picks campaign.
- `skill-frontmatter-doctor --strict`: 0 findings. Harness integrity and
  skills source-of-truth: 61 of 61.
- `vitest .college`: 210 files, 5,495 passed.
- install-parity: 13 of 13, after redeploying the changed skills.

The pre-tag gate ran after the release-notes commit; its result is under Gate.

## Decisions Made

- **One release for three bodies of work.** The low-tier follow-up and both
  campaigns were already on dev, and the next NASA ship was waiting behind
  them. Shipping them together moved NASA observation 31 to v1.49.1137.
- **Work in progress set aside.** Pre-session edits to three skills and to
  `src/teams` were saved, removed from the tree for the gate and the tag, and
  restored afterwards. They are not in this release.
- **Second-reader rejections stand.** The rule was set before the run, so the
  26 overruled picks were not argued back in.
- **`simulate --json` keeps an empty stdout** when there are no skills. A
  reviewer asked for a JSON error object, but an existing test fixes the
  empty output as intended, and changing a contract was out of scope.
- **typed-skill-graph-selection was not rewritten.** Its live critique fails
  on text from before this release (see Still Open); the release only added a
  sentence marking an example as illustrative.

## Lessons Learned

- **A budget has to block at the edit.** The December campaign recorded guard-form-invariance-test as over the 15,000-character limit and left it as an open item, and the other two skills crossed the limit in the same refine. The ship review rated it MAJOR. An over-budget skill should not be committed as an open item.
- **Every trim needs a reviewer.** Cutting the December skills under budget
  quietly dropped two clauses (an approval-binding rule and an unresolvable-
  object case). Round 2 found both.
- **Rewrapping can trip a scanner.** Re-flowing a paragraph moved `--no-verify`
  onto a line without the word that marks it as documentation, and the harness
  escalation check failed. The fix was to place the line by hand.

## Surprises

- The second reader in the picks campaign overruled more than half of the
  new-concept picks (26 of 43), against 3 of 41 in November. The picks were
  made by the session model with a fixed quota of 30 per side; a quota pushes
  borderline papers in.
- The spectral preflight skill had promised a pass/fail verdict on a measure
  that is constant for every input. It took a live critique to notice.

## Retrospective

### What Worked

- Reviewing on a different model from the one that wrote the work, with the
  abstracts as the only permitted source, caught overclaims in College text that the campaign fact-checks had passed.
- Running the live `skill ship` gate on a fresh copy of the skills directory,
  with status files removed, kept each verdict tied to the text that was
  actually committed.

### What Could Be Better

- The picks campaign pushed and published its skills before the ship review,
  so four published skills are now behind their source until they are
  republished.
- Round 1 readers still produced partial reads. The read-check step caught
  them, but the reads should have been whole in the first place.

## Still Open (deferred, not ship blockers)

- **Republish.** trajectory-escalation-router, spectral-topology-preflight,
  generative-skill-composition and skill-injection-guardian changed after they
  were published to Tibsfox/skills at `dbbb64a`. The three December skills are
  deployed but have never been published.
- **typed-skill-graph-selection** fails the live critique with two errors in
  text that predates this release: it says both that it maintains the skill
  graph and that it only queries it, and it never says where the graph lives.
- **Operator:** `package.json` declares MIT while LICENSE is BUSL-1.1; the
  gsd-dashboard command uses the hyphen form while the deferral reasoning calls
  the colon form canonical.
- **Deferred with a note in the ledger** (14): among them, pattern-analyzer candidate ids changed form (a pattern longer than 30 characters now gets a hash suffix, so a suggestion stored under its old truncated id is not matched); gastown state reads now
  throw `PathTraversalError` on an unsafe id, so callers that probe with
  arbitrary ids should catch it; the trust-tier T2 to T1 step by usage for
  unaudited first-party skills; nested fences in argument validation; the
  zero-turn rehash cost in the conversation store; the `..` name restriction
  in staging; and case sensitivity in the atlas file walker.
- **relay-sufficiency-gate** with 2611.17520, deferred by the operator.
- **team-control** still describes the old pass/fail thresholds of
  spectral-topology-preflight at line 33; that file fails the strict
  frontmatter check, which blocks any commit that includes it.

## Cross-References

- `docs/audits/2026-12-07-low-tier-followup.md` — the low-tier record.
- `docs/audits/2026-12-07-ecosystem-alignment.md` — the alignment it follows.
- `docs/release-notes/v1.49.1135/` — the predecessor.
- `docs/T14-SHIP-SEQUENCE.md` — the ship sequence followed here.

## Engine state

- **Predecessor milestone:** v1.49.1135 (dev-line).
- **This ship:** v1.49.1136, dev-line release. No NASA degree; the NASA degree
  stays 1.310, and the NASA, MUS, ELC and SPICE gate steps do not apply.
- **Counter-cadence:** untouched.
- **Next reserved:** v1.49.1137 (NASA obs#31, renumbered from v1.49.1136).

## Gate

`TMPDIR=/tmp bash tools/pre-tag-gate.sh` on `85932b60a` (the release-notes
commit): all 22 checks PASS, with step 12 (STORY drift) a warning until the
story entry is appended in the release commit. Inside it:

- Full vitest suite: 2,298 files passed, 8 skipped; 44,776 tests passed, 80
  skipped, 7 todo.
- Tools suite: 63 files, 991 tests passed; the node:test files pass.
- Step 4: CI green on `85932b60a` (all nine jobs, Windows and macOS included,
  on the first run).
- Step 22: ship-review attestation valid (mode full, 77 confirmed, 57 fixed).

The first gate run stopped at step 2.5: an untracked pre-session test file was
not in the tools include list, because its config change is part of the work
set aside for this ship. That file and its tool were set aside with the rest
and restored afterwards.
