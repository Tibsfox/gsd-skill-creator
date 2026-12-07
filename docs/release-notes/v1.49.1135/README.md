---
title: "v1.49.1135 — The December-2026 Ecosystem Alignment"
version: v1.49.1135
date: 2026-12-07
summary: >
  v1.49.1135 ships the December-2026 ecosystem alignment: a full re-review of
  the repository against Claude Code 2.1.333 to 2.1.337, gsd-core 1.24.0 and
  Node 22 and 24. 35 review units produced 359 canonical findings; 51 are fixed
  here, test-first. Four guard changes approved by the operator make the policy
  hooks fail closed, let the installer replace the hook entries it owns, judge
  self-modification by the path an action really writes, and quiet the response
  scan. The supported Node floor is now 22, tree-sitter moves to 0.25.1 so a
  clean install works on Node 24, and CI gains a staged Node 24 job. The rest
  of the findings, and a triage of the release-history lesson tracker, are
  recorded as a workplan.
tags: [dev-line, alignment, hooks, guards, node, gsd-core, claude-code]
---

# v1.49.1135 — The December-2026 Ecosystem Alignment

**Shipped:** 2026-12-07
**Branch:** dev → main
**Type:** dev-line engineering ship (not a NASA degree)

This release is a re-review of the whole repository against the current Claude
Code, gsd-core and Node releases, and the fixes that came out of it. It also
re-checks the open items carried from earlier campaigns and the lessons recorded
in release history. The public record of the review is
`docs/audits/2026-12-07-ecosystem-alignment.md`, which replaces the July 2026
alignment as the current one. The detailed review register (failing inputs,
evidence, verdict notes) is kept outside the repository.

## Summary

v1.49.1135 is a dev-line ship: 60 commits ahead of main (`24ab693ee`, which is
v1.49.1134 and its notes fix), not counting the release-notes, review and
release commits. 214 files changed, +11,258 / −1,067, outside these release
notes: 105 under `src/`, 38 under `examples/`, 24 under `project-claude/`, 15
under `.college/`, 9 under `docs/`, 7 new files under `tests/`, 2 under
`src-tauri/`, and 14 others.

- **Review.** 35 review units over code, skills, agents, hooks, examples, docs,
  tools, tests, desktop and dependencies: 423 raw findings, merged to 359
  canonical ones. Every finding above low severity (156) was checked again by a
  second agent on a different model: 132 confirmed, 23 partly confirmed, 1
  refuted.
- **Fixed: 51 canonical findings** (5 high, 44 medium, 2 low). Each fix was
  written test-first: failing tests were confirmed red at the baseline, then
  green after the fix, followed by `tsc`, `cargo check` and the full suite. One
  fix is partly blocked upstream, and one fixes only half of its finding (see
  below).
- **Guards.** Four changes approved by the operator on 2026-12-07: the four
  policy PreToolUse guards fail closed; the installer replaces the hook entries
  it owns; the self-modification guard judges the path an action really
  writes; the response-scan hook no longer warns on the harness envelope or on
  emoji. The three-round ship review found defects in the new path reader
  and in the emoji rule; all were fixed in commits of their own.
- **Node.** The supported floor is now Node 22 (`engines >=22.0.0`, README and
  install docs). tree-sitter moves to 0.25.1 so `npm ci` works on Node 24. CI
  has a new Node 24 job, staged so that it reports without blocking.
- **Test isolation.** The grove benchmarks skip when the local grove is
  absent, the save-work-state hook test no longer writes the repository's work
  state, and a session-length check no longer trips the perf lint.
- **Left as a workplan:** 34 operator decisions, 20 guard or policy items not
  approved this time, 33 security items, 35 high or medium items and 185 low
  items, plus 5 items from the ship review (one of them, the guard
  residuals, holds two medium forms).
- **Release-history lessons.** 6,191 of 11,390 distinct lessons were triaged
  against the current tree. In that part, 197 recurring engineering and
  release-pipeline statements were found: 55 enforced by code, 73 written down
  but not enforced, 62 not addressed, 7 no longer applying.

The commit range has four parts. Three commits correct earlier state (the
mock status files and the `ecosystem-alignment` example skill). One raises the
Node floor. 41 commits fix findings and carry the line "Found in
the 2026-12 ecosystem alignment review". The last part is the tree-sitter
update, the two guard commits, the grove-benchmark skip, the Node 24 CI job, the
audit record, two test-isolation fixes, four hook fixes from the ship review and
three corrections to the audit record.

## Mission Overview

The last ecosystem alignment was written in July 2026 against about Claude
Code 2.1.196 and gsd-core 1.7.0-rc.3. Since then Claude Code has moved to 2.1.333
(installed at review time; 2.1.337 was the latest on npm) and gsd-core to
1.24.0, which renames its install layout, registers its commands in a new form
and requires Node 24. The repository had kept assumptions from the July state
in its detection code, its hooks, its validators, its examples and its docs.

### Method

1. **Settled baseline.** Before review, the register of what earlier campaigns
   had decided or fixed was checked against the tree. It corrected two stale
   claims: skill promotion has been wired since v1.49.1128, and the 47 dogfood
   tests exist.
2. **Upstream facts.** The current Claude Code documentation and changelog and
   gsd-core 1.24.0 were fetched and digested into one reference page that
   every reviewer cited from.
3. **Review.** 35 units, each given a file list and asked to read whole files,
   cite `file:line` and quote evidence. Reviewers ran on two models, and units
   hit by a usage limit were resumed on the other one. The 32 area units were
   capped at 12 findings each; the three register units (the July backlog, the
   lessons, the open items) were not capped.
4. **Deduplication.** 423 raw findings merged to 359, each duplicate's ID kept on
   the canonical entry.
5. **Verification.** A second agent, on a different model from the reviewer,
   re-checked each finding above low severity.
6. **Fix rule.** A confirmed finding was fixed in this milestone when the fix
   was small and testable and did not change a Claude Code hook guard, a
   release gate or an operator decision. Security fixes inside `src/`
   (refusing symlinks, redacting output) counted as ordinary fixes. The
   hook-guard changes went to the operator first, and the Node floor followed
   the operator's choice.
7. **Lessons.** The release-history lesson table was exported read-only,
   embedded with the local MiniLM model, clustered into 48 groups by k-means,
   and triaged by agents against the current tree.

### Coverage

Coverage is sampled, not complete. The audit record gives, per unit, the files
in scope, the files read whole and the files skimmed. Seventeen units reached
the 12-finding cap, so more findings likely remain in them: the CLI,
orchestration, learning, cartridge and chipset, skill artifact code,
integration, dashboard, citations and College code, safety and staging, site
and atlas, retro computing, gsd-core, hooks and settings, skill format,
examples, tools and release, and docs units. Large generated or data trees
(`www/`, research content, mission packages) were out of scope.

## Key Features

### Upstream changes that shaped the fixes

- **Claude Code.** Model aliases resolve to the 5.x family, and tracked source
  named only 4.x and 3.x identifiers. Skills have 20 documented frontmatter
  fields, of which 14 are Claude Code extensions beyond the six agentskills.io
  fields, and the skill listing cuts each entry at 1,536 characters. Hooks have
  34 events and a handler field `onFailure: block`; a PreToolUse hook that
  fails or times out does not block the call unless it is set. `-p` and SDK
  sessions run a repository's committed hooks without a trust dialog. Some
  documented workarounds (`/agents`, `--agents <name>`, `TaskOutput`) no
  longer exist.
- **gsd-core 1.24.0.** The install is found by `<configDir>/gsd-core/VERSION`
  and the file manifest, not `get-shit-done/VERSION`. Commands register as
  `/gsd-<name>`; the colon form was deprecated in 1.15.0. Its installer prunes
  every `gsd-` prefixed file in a shared `.claude/agents` and local
  `commands/`, and its `engines.node` is `>=24`.
- **Node.** `engines` said `>=18.0.0`, and CI ran only Node 22.

### Guards approved by the operator

The four changes below touch Claude Code hook guards, so under the fix rule they
went to the operator before they were made. All four were approved on
2026-12-07 and ship in `f0af52077` and `2e177cf67`.

- **Fail closed** (c05-changelog-impact-1). `validate-commit`,
  `gsd-config-guard`, `self-mod-guard` and `git-add-blocker` are registered
  with `onFailure: block` and a 30 s timeout (previously 5 s for two of them
  and none for the others). A guard that cannot start, crashes or times out now
  blocks the call. Each guard refuses input it cannot read (empty, invalid
  JSON, no `tool_name`) and allows well-formed calls it does not judge;
  `git-add-blocker` no longer crashes on a null value. Every hook command in
  the project-claude settings files now runs from
  `"$CLAUDE_PROJECT_DIR"/.claude/hooks`, so it no longer fails outside the
  repository root. Three SessionStart entries in the installed settings that
  project-claude does not register still use a relative path and were left
  alone.
- **Installer merge** (k01b-open-items-3). `install.cjs` used to only add hook
  entries, so changed entries never reached an installed `settings.json` and
  stale ones survived. It now replaces the entries it owns (a command that runs
  a file it ships under `.claude/hooks`, in any form), removes duplicates, and
  drops owned entries under events the source no longer registers. Hooks it
  does not own are left alone. The installed settings now register each guard
  once.
- **Self-modification paths** (c03-hooks-settings-11, k01b-open-items-6).
  `self-mod-guard` normalises quotes, escapes, `~`, `$HOME` and
  `$CLAUDE_PROJECT_DIR`, follows `cd`, and decides by the path the action
  targets. A quoted target can no longer pass, and a `.claude` directory
  outside the project and user roots (a scratch copy) is no longer blocked.
  Bash writes to settings files are judged by `self-mod-guard`;
  `gsd-config-guard` judges the file tools. The approved change added 588
  labelled cases in several surface forms (602 in all), 43 for the config
  guard, 149 vitest cases for fail-closed input handling and 11 for the merge.
- **Response scan** (k01b-open-items-2). The hook warned on nearly every Poll
  result, because the harness envelope line opens with a tag it treats as
  suspect, and on ordinary emoji, because U+FE0F was in its invisible-character
  class. The exact envelope line at the start of a Poll result is now removed
  before matching, and the same tag anywhere else still warns. U+FE0F after an
  emoji it modifies is ignored, and a lone one still counts. A second run for
  the same tool call stays silent, so the project and user registrations no
  longer warn twice. 40 new cases (50 in the hook test).

**Follow-up fixes from the ship review.** Its rounds found defects in two of
the approved changes, fixed in commits of their own.

- `e63a427c6` narrows the path reader to the operands a command writes: the
  destination of `cp`, `rsync`, `install` and `ln`, both operands of `mv`,
  the archive `tar` writes and the directory `tar -x` and `unzip` extract
  into. Read-only copies and archives out of a protected directory are allowed
  again, as before this milestone; `f0af52077` had blocked them. Variables set
  by `export`, `declare`, `typeset`, `local`, `readonly` or `env` are
  tracked, and `busybox` and `toybox` are unwrapped. On darwin and win32 both
  guards compare paths case-insensitively, and on win32 they handle backslash
  separators, drive letters and `/c/` forms. `xargs` is judged on its own
  items. `gsd-config-guard` protects settings files only in the project, home
  and `CLAUDE_CONFIG_DIR` `.claude` directories, so scratch fixtures are
  writable. The tests then held 1,054 self-mod cases, 290 of which failed before
  the change, and 100 config-guard cases, 32 of which failed before.
- `66a64ccbe` narrows the emoji rule. The sanctioned-FE0F pattern matched any
  symbol, ASCII ones included, so a variation selector after an ASCII symbol
  was stripped before the invisible-character check. ASCII symbols have no
  emoji presentation and are now excluded; emoji, non-ASCII symbols and keycaps
  stay silent. Four new cases (RS-46 to RS-49), three of which failed before.
- `887ee37bc` narrows it again after the second review round: non-ASCII
  symbols with no emoji form (currency, maths, the degree sign) also had a
  following U+FE0F treated as text. Only Extended_Pictographic characters
  (which include copyright, trademark, arrows and suits) and keycap bases are
  sanctioned now. RS-50 to RS-53; three failed before.
- `4ab387681` closes three forms that `e63a427c6` had let through and the
  earlier guard blocked: an `unzip -d` inside a clustered option word,
  `tar --remove-files` (which deletes the archived members) and `tar`
  extraction with `--one-top-level`. Member-rewriting options are judged too,
  and a wrapper chain longer than the 16-step unwrap bound is judged on its
  remaining words instead of being left unjudged. That last fix is partial:
  round 3 found one form behind such a chain still unjudged. The self-mod test now holds
  1,376 cases; 224 of the new block cases failed before.

**Open points from the guard work.** `onFailure: block` comes from the Claude
Code 2.1.295+ documentation; the tests check that the field is set, and the
client's behaviour on a real timeout was not exercised. The guard keeps an
older, simpler check (the floor) beside the new path reader, and the two
disagree on some command forms; whether to align them is the operator's call.
Some command forms are still outside what the guard canonicalises; they are
listed in the private review register and not here.

### Node floor, tree-sitter and the Node 24 job

- **Floor 22** (`3dd38a2a6`, l01-dependencies-4). With engine-strict set, `npm
  ci` on Node 18 is refused by several dependencies. Node 18 reached end of
  life on 2025-04-30 and Node 20 on 2026-04-30, and CI runs 22 only. The
  `engines` field, the lockfile root and the install docs now say 22. This
  settles the open item v1.49.1134 left to the operator.
- **tree-sitter 0.25.1** (`ac5fe0c8c`). 0.25.0 fails to compile its native
  binding against the Node 24 headers, so `npm ci` on Node 24.23.0 exits 1.
  0.25.1 ships N-API prebuilds and installs on 22 and 24. Its type definitions
  accept the grammar objects, so eight `@ts-expect-error` lines are removed.
- **Staged Node 24 job** (`717459c44`). A separate ubuntu job runs `npm ci`,
  the build, the arena fixture step and both vitest suites on Node 24 with
  `continue-on-error`, the way the macOS and Windows legs were staged. It is
  to be made load-bearing after three green pushes. The audit records that a
  clean clone on Node 24.23.0 passed every step the job runs: `npm ci`, the
  build, the arena fixture step, the main suite (2,248 files passed, 16
  skipped) and the tools suite (61 files).

### Fixes by area

The 51 fixed findings, grouped. The audit record has the full table, with each
finding's severity and files.

- **Hooks and installer (5).** The four guard changes above.
- **gsd-core alignment (5).** Install detection finds a gsd-core 1.24 install
  by its VERSION file or manifest, project first, then global, with the
  pre-rename path as the last fallback; command discovery reads the new layout,
  and `orchestrator discover` on a 1.24 install reports version 1.24.0
  (`87206791a`, high). Exact-match routing recognises both `/gsd:<name>` and
  `/gsd-<name>`. `config validate` accepts the upstream effort section, and
  `workflow: null` no longer discards the whole config. A work-state file with
  one invalid field is no longer silently replaced. The wrapper commands route
  profile changes to `/gsd:config` and spawn general-purpose agents.
- **Claude Code alignment (7).** The SDK backend of three LLM features called
  retired or unlisted model IDs and fell back to heuristics silently; a new
  module holds current IDs and the fallbacks are logged (`b434c996d`, high).
  Skill frontmatter booleans accept yes, no, on, off, 1 and 0.
  `image-to-mission` runs inline, so it sees the user's images. Five tracked
  triggering fixtures gain the four required sections. `harness-integrity`
  reports a PreToolUse hook without `onFailure` as fail-open. Generated agent
  frontmatter values are quoted. The docs no longer offer removed surfaces as
  workarounds.
- **Untrusted input inside `src/` (8).** Two CLI commands spawn `python3` and
  `git` in argv form instead of a shell string. `scaffold-companions` refuses
  symlinked companion paths. Secret redaction covers Anthropic keys,
  fine-grained GitHub tokens and opaque bearer tokens. The browser-mode IPC
  bridge refuses cross-origin and non-JSON requests. The dashboard index page
  escapes commit subjects, staging-queue entries and topology labels. MCP
  `install_skill` validates the manifest name before using it as a path. The
  gateway scope-checks every `tools/call` in a JSON-RPC batch. `deploy-mods.sh`
  assigns with `printf -v` instead of `eval` and no longer exits 127 on every
  real run.
- **Data loss and shared state (7).** The retention sweep deleted every record
  with an ISO timestamp, which is what the shipped hook writes (`147ce0d9d`,
  high). `dashboard clean` deleted tracked, hand-authored pages; it now removes
  only pages the generator writes (`567efd681`, high). A recall could empty a
  memory file and rewrite `MEMORY.md`; it no longer writes index stubs back
  (`d1b490650`, high). The PostgreSQL upsert now carries `valid_to` and the
  mutable columns. `FileLock` publishes lockfiles atomically and treats EPERM
  as a live holder. The KB connection cache is least-recently-used and no
  longer closes handles others still hold. The session start cache is keyed by
  session id.
- **CLI, dashboard and storage behaviour (6).** `simulate` parses
  space-separated flags. The dashboard reads skills from `.claude/skills` for
  the budget gauge and topology, and no longer takes a flag value as the
  subcommand. The skill index runs its staleness passes on the first refresh,
  so new skills appear in `skill-creator list`. The `scan-arxiv` score cache is
  keyed by backend and scorer version. `git work --worktree` resolves its
  script under ESM and ships it in `dist`.
- **Packaging, test lanes, release tooling (5).** `config/reserved-names.json`
  ships in the npm package. Two new vitest projects run 131 test files that ran
  in no lane, among them 38 electronics tests. The release-history refresh
  fails on a killed step and skips publish. The Node floor. The five tracked
  mock triggering records are removed and the run cache is ignored
  (`0b5c0a78c`), which closes another v1.49.1134 open item.
- **Examples (4).** The `gsd-workflow`, `cartridge-forge` and orchestrator
  twins are resynced from their project-claude sources; skill locations and
  precedence follow upstream; three GSD examples no longer instruct a co-author
  trailer the commit hook rejects; duplicate artifact names are renamed and
  `validate.mjs` flags them.
- **Desktop (2).** The session monitor probes tmux windows by name and no
  longer reports every running session as stopped. The IPC client detects
  `__TAURI_INTERNALS__`; only the detection half of that finding is fixed.
- **College (2).** The concept parser keys on the exported `RosettaConcept`
  literal, so 11 mind-body concepts no longer register under tradition ids.
  `DEPARTMENT.md` entry points are read as the first token of the line; 12
  department files are corrected.

Two partial fixes: the hook half of b01-gsd-core-1 is blocked, because the
vendored `gsd-check-update.js` still reads the pre-rename version path and has
to change upstream; and of i01-desktop-tauri-2 only the client detection is
fixed. Separately, `887f57cd3` and `93cb06557` correct the
`ecosystem-alignment` example skill itself: it enforced a description cap no
spec has, read only the first line of a folded description, and never read the
user-level gsd-core manifest. It now states the two real bounds (1 to 1,024
characters in the agentskills.io spec, the 1,536-character Claude Code listing
cut) and checks policy hooks for fail-open timeouts and double registration.

### Test isolation

- **Grove benchmarks** (`37cf7def1`). `memory-eval-suite` and
  `multi-hop-retrieval` read the gitignored `.grove/arena.json`. When it was
  missing they crashed on unset state: 28 failures on a clean clone. They now
  skip when the grove is absent; with it present all 29 still run. In CI the
  arena is generated by a workflow step before the suite, so they still run
  there. The commit body says otherwise; the audit record corrects it.
- **Save-work-state hook test** (`1192c97c8`). The test piped a payload with
  the repository as its working directory into the real SessionEnd hook, so
  every suite run overwrote `.planning/hooks/current-work.yaml` with a session
  called `test-123`, which the next SessionStart restored. The hook now runs in
  a temporary directory, offline, and a new case checks that the repository
  file is untouched.
- **Perf lint** (`58e15d869`). The self-check flagged an upper bound on a
  recorded session length as a timing assertion without warmup. The bound now
  goes through a named helper and the self-check is back to zero findings.

### Release-history lessons

The release-history database holds 13,392 lessons, 11,918 of them marked
"investigate". 11,390 remain once wording that differs only in version numbers
and counts is merged.

- **Data quality.** `lesson.body` is cut at 200 characters; only 3,602 rows
  carry the full text in `long_body_md`. The status is set by a keyword
  classifier that matches words in later release titles, so most rows never
  leave "investigate", and a match does not mean a lesson was applied.
- **Triage.** Of the 48 clusters, 27 (6,191 lessons) were triaged by agents
  given the full text of their group; 21 (5,199) were not. Six triage agents had
  their reads cut, and nine clusters first set aside as research content held
  release-pipeline rules; those were triaged again with the text inline
  (`d99c701f6`). The agents classed 1,628 lessons as engineering, 1,846 as
  release pipeline, 2,429 as research domain and 275 as release metadata.
- **Recurring statements.** The engineering and pipeline lessons merge into
  197 recurring statements: 55 enforced by a test, hook, gate or script, 73
  written down but not enforced, 62 not addressed and 7 no longer applying.
  Each status is one agent's reading and was not verified by a second agent.
- **Recommendations.** Store the full lesson text in `body`, or make every
  reader prefer `long_body_md`. Add a classification for domain lessons so they
  stop counting as open engineering work. Replace title-keyword matching with
  an explicit link from a lesson to the commit, test or rule that addresses it,
  seeded from the 55 enforced statements. Treat the not-enforced table in the
  audit as a backlog; several entries meet the same need, such as an `npm pack
  --dry-run` check in the gate, hook tests in CI and the gate, and a refusal in
  `observe.mjs` when a subagent runs it. Triage the 21 remaining groups the
  same way.

The release-history refresh graded v1.49.1134 D (68) with the same
completeness scorer (k01b-open-items-27); that drift warning was not followed
up in this milestone.

## Ship review

The ship review ran in three rounds on Sonnet 5.5, a different model from the
one that wrote the fixes. Round 1 had eight reviewers over the whole range;
rounds 2 and 3 reviewed only the fix commits made since the round before. Exact
inputs for guard findings are kept in the private register.

- **Round 1: 21 findings.**
  - 14 fixed, one of them in part: six in the self-modification path reader
    (`e63a427c6`), one in the response scan (`66a64ccbe`) and seven in the
    audit record (`f15018f75`). The part-fix is variable tracking: export,
    declare, local and busybox forms are handled, but command-substitution
    values are not.
  - 6 left open, all low and listed in the audit record: a legacy
    `commands/gsd/` install gets the hyphen command form, a KB lookup miss
    opens every project database, a narrow stale-lock race, a local-server
    host check, the hook test scripts not running in CI (k01b-open-items-5),
    and the guard's older floor check (an operator decision).
  - 1 fell away: the reviewer could not confirm the Haiku model ID; it is a
    current Claude model ID.
- **Round 2: 9 findings.**
  - 5 fixed and 1 fixed in part: three regressions that `e63a427c6`
    introduced and, in part, a wrapper-chain gap (`4ab387681`), the FE0F rule for non-ASCII symbols (`887ee37bc`), and
    stale counts in the audit record (`761d73c02`).
  - 3 left open: forms of building a protected path that the guard does not
    track (low, not new), Windows name aliases (low, not run on Windows), and
    the hook scripts not running in CI (the same item as in round 1).
- **Round 3: 5 findings,** reviewing `887ee37bc` and `4ab387681`. It
  confirmed the round-2 items fixed and ordinary emoji silent. None of the five
  is a regression against v1.49.1134: probed against the guard as shipped
  there, each of these forms got the same decision, or the new guard blocks
  where v1.49.1134 allowed. They are two medium and three low residual forms, left open and
  recorded privately. They are counted in the audit record's "guard residuals"
  row.

After the last fix commit, these were run: the four hook test scripts
(self-mod 1,376, config guard 100, git-add-blocker 459, response scan 58, all
passing), the fail-closed and harness-integrity vitest files, and
install-parity after redeploying the changed hooks.

The first CI run on the pushed range then failed on macOS and Windows, on two
tests added in this milestone. `refresh.mjs` compared a symlink-resolved
module URL with an unresolved `argv[1]`, so when invoked through a symlinked
path it exited 0 having run nothing; the macOS temp directory sits behind such
a link. The lane-coverage test passed an absolute path to `import()`, which
Windows refuses. Both are fixed in `946ce3f5b`, test-first for the first,
reviewed by the author only. That commit is not in the counts above, which run
to `761d73c02`.

## Decisions Made

1. **Fix only what is small, testable and outside guards, gates and operator
   decisions.** Everything else became the workplan.
2. **Guard changes went to the operator first.** Four were approved on
   2026-12-07; 20 guard or policy items were not and stay in the workplan.
3. **Node floor 22,** on the operator's choice, with Node 24 staged in CI
   rather than required. The audit asks that the npm 11 install-script listing
   (below) be tracked before the floor moves to 24.
4. **Unfixed security findings are public by ID and directory only.** Their
   inputs and details stay in the private register until each is fixed.
5. **The gsd-core upgrade waits until after the ship,** because it needs Node
   24 and its installer prunes `gsd-` prefixed agents and commands in a shared
   `.claude`.
6. **Commit subjects cut short at 72 characters were not amended.**
7. **The reserved NASA obs#31 renumbers** from v1.49.1135 to v1.49.1136.

## Lessons Learned

- **Re-check the settled baseline before a review.** Two settled claims were
  stale.
- **Give reviewers one digest of upstream facts.** Every unit cited the same
  page.
- **Verify on a different model from the reviewer.** One finding above low
  severity was refuted and 23 were confirmed only in part.
- **A capped unit is a sample.** Seventeen units stopped at the cap; the next
  alignment should start there.
- **A hook test that runs the real hook must run it somewhere else.** The
  save-work-state test overwrote live state on every suite run.
- **A guard change needs a review of its own.** The approved path reader
  passed its 602 cases; of the 1,054 cases written after the next review, 290
  failed against it.
- **Review the fix commits as well.** The fix for the first review round let
  three previously blocked forms through; the second round caught them, and a
  third round checked that fix.
- **Corrections belong in the record that later readers use.** Two commit
  bodies in this range say more than the evidence: the grove commit on CI, and
  the Node floor commit, which ties the missing embedding chain to Node 20
  alone. The audit record corrects both.

## Surprises

- **The installer never replaced a hook entry.** Changed hook entries never
  reached an installed `settings.json`, and stale ones survived.
- **The four policy guards were fail-open.** A crash or timeout let the call
  through, while `harness-integrity` reported that they would block.
- **The retention sweep was deleting the records the shipped hook writes.**
- **A clean `npm ci` with npm 11 installed none of the optional embedding
  packages,** on Node 22 as on 24. The working tree has them from an older
  install. The cause is not known.
- **131 test files ran in no vitest lane.**

## Retrospective

### What Worked

- One upstream digest, whole-file reading with `file:line` evidence, and
  verification on a second model.
- Test-first fixes: each red at the baseline, green after, then `tsc`, `cargo
  check` and the full suite.
- Taking guard changes to the operator before making them.
- Labelled guard cases in many surface forms, which made the follow-up defects
  countable.
- Re-running the lesson triage with the text inline once cut reads were found.

### What Could Be Better

- Coverage was sampled and seventeen units hit the cap.
- Low-severity findings were not verified.
- The approved path reader blocked read-only copies that were allowed before,
  and the emoji rule hid a selector after ASCII symbols; both were caught by
  the ship review, not by the author. The fix for the first let three
  previously blocked forms through, which the second review round caught.
- Two commit bodies needed correction in the audit record.
- Some commit subjects were cut mid-phrase.

## Still Open (deferred, not ship blockers)

- **Operator decisions: 34** (1 high, 12 medium, 21 low). Among them: the
  SkillStore round trip loses frontmatter (a05-skill-artifact-code-1, high);
  the licence named in `package.json` and `docs/FILE-STRUCTURE.md` differs from
  `LICENSE` (h01-docs-5); hook self-tests run nowhere automatically
  (k01b-open-items-5, carried from v1.49.1133); five skill sources are still
  untracked while tracked skills route to them (c01-skills-format-6); the
  gsd-core installer deletes or replaces `gsd-` prefixed agents and commands
  this repository installs (c04-plugins-mcp-headless-2); the `onnxruntime-node`
  pin (k02-lessons-15); and the `memory-authority-label` exception and the two
  `security-hygiene` texts (k01b-open-items-25 and -26), carried from
  v1.49.1134 and not rewritten.
- **Guard and policy items not approved: 20** (3 high, 15 medium, 2 low). The
  high ones: `flight-ops` pushes and tags on lab-director approval, against
  lab-director's operator-only boundary (c02-agents-teams-2); `hook-recipes`
  ships safety hooks that never block (e01-examples-1); the terminal window
  fails whenever tmux is installed (i01-desktop-tauri-1). Four of the 20 are
  input-handling gaps kept in the private register.
- **Security: 33 findings** (3 high, 5 medium, 25 low), listed in the audit
  record by ID and directory only.
- **Workplan: 35 high or medium items and 185 low items,** the low ones not
  verified, and 5 items from the ship review (four low; the guard residuals
  row is medium).
- **User-global hooks.** `~/.claude/settings.json` still registers older
  copies of `validate-commit`, `gsd-config-guard`, `gsd-response-scan` and
  other project hooks from an earlier `--global` install, so those run twice
  and the global copies predate the fixes here. They are to be redeployed with
  the gsd-core upgrade, after a snapshot of `~/.claude`. The user-global
  `ecosystem-alignment` skill is an older version than the one rewritten here
  and was not changed.
- **The gsd-core upgrade** from 1.21.0 (user-global; the repository-local copy
  is older still) to 1.24.0, planned after ship.
- **Optional embedding packages.** A clean `npm ci` with npm 11 installed none
  of `tar`, `@huggingface/transformers`, `onnxruntime-node` or `sharp`, on
  Node 22.23 and 24.23, so local embeddings fall back to the heuristic path on
  a fresh install. npm 11 also lists install scripts not yet covered by
  `allowScripts`; the native modules still loaded in this run.
- **The Node 24 job** is staged and needs three green pushes before it is made
  load-bearing.
- **Claude Code** 2.1.333 installed against 2.1.337 latest; left to the
  operator.
- **Lesson triage** covered 6,191 of 11,390 distinct lessons.

## Cross-References

- **Predecessor:** v1.49.1134, The November-2026 arXiv College Campaign
  (dev-line; main at `24ab693ee` after its notes fix). This
  release settles three of its open items: the Node floor, the five tracked
  mock status files and the self-modification guard matching scratch paths.
- **Earlier alignment:** July 2026, replaced by
  `docs/audits/2026-12-07-ecosystem-alignment.md`.
- **NASA lineage:** v1.49.1127, TOPEX/Poseidon (NASA degree 1.310, obs#30). The
  reserved NASA obs#31 renumbers from v1.49.1135 to **v1.49.1136**.

## Engine state

- **Predecessor milestone:** v1.49.1134 (dev-line).
- **This ship:** v1.49.1135, dev-line engineering release. No NASA degree; the
  NASA degree stays 1.310, and the NASA, MUS, ELC and SPICE gate steps do not
  apply.
- **Counter-cadence:** untouched.
- **Next reserved:** v1.49.1136 (NASA obs#31, renumbered from v1.49.1135).

## File inventory

- **Scope:** 214 files changed, +11,258 / −1,067, outside these release notes,
  from `24ab693ee` to `761d73c02`.
- **Source (105, +5,721 / −498)** under `src/`, 46 of them test files. The
  largest areas: `src/orchestrator` 15, `src/intelligence` 18, `src/cli` 14,
  `src/dashboard` 10, `src/memory` 7.
- **project-claude (24, +3,055 / −288):** 9 hook files (4 of them tests),
  `install.cjs`, `settings-hooks.json`, `settings.json`, 8 skill files (five
  fixtures, `image-to-mission`, two removed status files) and the 4 wrap
  commands.
- **Examples (38, +153 / −173):** agents, chipsets, skills, teams and
  `validate.mjs`, including the renames and three removed status files.
- **Tests (7 new, +1,241)** under `tests/`.
- **Docs (9, +642 / −32),** of which the audit record is 615 lines.
- **College (15, +206 / −18):** the loader, 2 tests and 12 `DEPARTMENT.md`
  files.
- **Desktop backend (2):** `src-tauri/src/claude/monitor.rs` and
  `session.rs`. Nothing under `desktop/`.
- **Other (14):** the CI workflow, `.gitignore`, `README.md`, `package.json`,
  `package-lock.json`, two vitest configs, two `infra/` files, two `scripts/`
  files, `tools/release-history/refresh.mjs`, `packs/README.md` and one skill
  test README.
- **Test files:** 59 in all (46 under `src/`, 7 under `tests/`, 2 under
  `.college/`, 4 under `project-claude/hooks/`).
- **Commit shape:** 45 `fix`, 7 `docs`, 4 `test`, 2 `build`, 1 `ci`, 1 `chore`; 60 commits, not counting the release-notes, review and release
  commits.
