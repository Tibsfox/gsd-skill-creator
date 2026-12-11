---
title: "v1.49.1138 — The Dream Function"
version: v1.49.1138
date: 2026-12-11
summary: >
  v1.49.1138 ships the dream: an offline, advisory pass over the agent's
  memory files and session traces that audits the memory index, replays
  failures, checks provenance and authority, reports what memory was stored
  and delivered, and renders a local wiki with a review workflow. It never
  edits memory. Around it: a forget operation that removes a memory and its
  derived summaries across tiers, a merge guard that refuses merges which
  drop facts, a cue-fired memory injection hook, six dormant modules wired
  into shipped commands, read-only dream tools on the MCP gateway and a
  16-paper research addendum on offline consolidation.
tags: [dev-line, memory, dream, hooks, cli, research]
---

# v1.49.1138 — The Dream Function

**Shipped:** 2026-12-11
**Branch:** dev → main
**Type:** dev-line ship (not a NASA degree)

This release ships the work that landed on dev after v1.49.1137: the dream
engine and its wiki, the memory changes it led to, two hooks and the
documentation for all of it.

## Summary

The range is `64d76c584..d520a635f`: 27 commits, not counting the
release-notes, release and post-ship commits. 155 files changed,
+34,427 / −279. By area: 81 files under `src/dream/` (+25,126), 22 under `src/memory/` (+3,209 / −152), 18 under `src/cli/` (+3,127 / −19), 8 under `src/mcp/` (+1,060 / −1), 8 under `project-claude/` (+774 / −42), 3 under `docs/` (+808 / −1), and 15 others.

The commits fall into five groups:

- **The dream** (`src/dream/`, 36 source files and 45 test files): the engine, its CLI, the wiki renderer, the privacy scrub and the operator guide `docs/dream.md`.
- **Runtime memory** (`src/memory/`): forget across tiers, the fact-presence merge guard, a reader for Claude Code memory files, streamed transcript ingest and transcript facts.
- **Hooks** (`project-claude/hooks/`): the cue-fired memory injection hook and three changes to the tool-trace hook.
- **Wiring** (`src/cli/`, `src/mcp/`): six modules the dream's survey phase reported as unreached are now behind shipped commands, and the gateway gains read-only dream tools.
- **Research**: `docs/research/dreaming-2026-12/`, 16 papers on sleep-time consolidation, and a residue measurement in the forgetting chapter of the memory study.

Four of the 27 commits are fixes from the ship review, and three are fixes
from the first CI run and the gate rehearsal.

## Mission Overview

v1.49.1137 shipped a study of memory systems and three memory modules behind
flags. This release applies that study to the project's own memory: the
markdown memory directory an agent keeps across sessions, and the session
traces beside it.

The dream is the result. `skill-creator dream` reads the memory directory
and the session streams, runs 16 phases (nine always, seven when their inputs
exist), writes one JSON record and renders a static wiki under
`.planning/dream-wiki/`. It is advisory: no phase writes to a memory store,
and the engine is pure and deterministic given its inputs and the dream id.
Every proposal is for a person or a later session to act on.

Three rules shaped the work:

- **Unobserved is not zero.** Where no log records a channel, the report says
  "unobserved" and does not print a zero.
- **Withhold first.** One fail-closed scrub decides what a memory may show.
  A withheld memory's name, description and body stay out of the record, the
  wiki, the search index, the JSON output and the gateway tools.
- **Findings are claims.** A finding carries a key built from its evidence; a
  reviewer's verdict stands while the evidence is unchanged and is re-opened
  when it changes.

## Key Features

### The dream engine

- **Phases.** Index audit, authority, index drift, verifier census, replay,
  echo, provenance, perishability, REM, session replay, thresholds, ledger,
  index promotion, runtime passes, survey and lucid. `docs/dream.md` lists
  what each reads and reports.
- **Commands.** `dream` (run, with `--dry-run`, `--full`, `--json`),
  `dream digest`, `dream eval`, `dream history`, `dream render`,
  `dream rescrub`, `dream decide` (a decision on an idea), `dream judge`
  (a verdict on a finding) and `dream agenda` (a session defined by
  coverage: stations, rotation, each item done or skipped with a reason).
- **Records.** A run whose inputs and engine version are unchanged writes a
  stub instead of a second full record. Idea ids ignore volatile counts, so
  an idea keeps its id across dreams.
- **The ledger.** Per session: memory stored, memory delivered, work done and
  the outcome recorded. Memory tool calls are counted apart from task work.
  Delivery is reported per channel: the Read tool, the shell, the
  always-loaded index and the cue hook. Two limits are stated in the finding:
  a script-tool call is one trace line while the calls inside it are traced
  on their own, and the trace keeps the first 200 characters of a command.
- **Replay.** Failure memories that share terms are reported as topic
  families to be checked pair by pair, not as duplicates to merge. A memory
  that another one declares in `supersedes` is left out, and the finding
  says when one member already links to every other.
- **Provenance.** Reads, writes and edits in the same session are premises.
  Against explicit links on the project's store this raised precision from
  20.1% to 28.2% and recall from 7.1% to 12.4%; candidates stay suggestions.
- **Dates.** `clock.ts` dates a memory past a bulk re-stamp sweep and keeps
  a real edit made inside one.

### The wiki and the privacy scrub

- The renderer writes static HTML: a report, one page per phase, one page per
  memory that may be shown, idea boards, lineage, search and a graph. Memory
  text is escaped, links pass an allow-list of schemes, and inline JSON
  escapes the characters that could end a script block.
- Withholding has four routes: frontmatter keys, a marker in the body, a
  marker on the memory's index line, and patterns for credentials and
  consent-governed material. `dream rescrub` rewrites saved records through
  the current filter after a memory is newly withheld.
- A review of the markdown pass found four shapes that failed open (setext
  markers after list items, notes split by markup or across blocks, withheld
  note slugs, markup inside link targets). Each is fixed, with 59 adversarial
  tests.

### Runtime memory

- **Forget.** `MemoryService.forget` removes a record from every tier,
  deletes index topic files by exact frontmatter id and drops its relations.
  `ReadWriteReflect.forget` removes every copy and rebuilds summaries from
  their remaining inputs, using a new `derivedFrom` provenance. Both return a
  per-tier report that names what they cannot reach.
- **Merge guard.** A certified merge is refused when its text drops or
  changes a number, date, path, version, sha, identifier or negation of a
  source (`fact-tokens.ts`, on by default). A merged rule takes the
  timestamp of its oldest member.
- **Readers.** `FileStore` reads Claude Code memory files (nested metadata
  type, real dates, explicit private markers). `ConversationStore` streams
  ingest, so transcripts of 600 MB and more load, and keeps tool name with
  path, prompt origin, token usage and the names of skill calls.
- **Write detection.** A memory path named in a shell command or script is
  counted as a write when the text writes it (a redirection, `sed -i`,
  `tee`, `writeFileSync` and similar). Paths built from variables are not
  seen.

### Hooks

- **`cue-memory-inject.cjs`** (PreToolUse and SessionStart, advisory).
  Injects a fact from an operator-owned registry when its path, symbol or
  event cue fires, at most once per session. Facts never come from memory
  bodies or from the dream. Each injection is logged as one line of ids and
  counts, never the fact text, so the ledger can count the channel.
- **`observe-tool-trace.cjs`.** A Write line records whether the file was
  created. The hook finds the session from `CLAUDE_PROJECT_DIR`, so a shell
  call made from a subdirectory is traced; before this it was dropped.
  Fields are written as bounded strings.

### Wiring and gateway

- `budget --record-ceiling`, `dacp catalog`, `validate --registry`,
  `validate --spec` and `cartridge audit-trust` put six previously
  unreached modules behind commands. The reachability allowlist drops them.
- The MCP gateway gains opt-in, read-only `dream_*` tools. They return no
  memory bodies, clip strings, scrub home paths and fail closed when the
  memory directory is missing.

### Research

- `docs/research/dreaming-2026-12/README.md`: 16 arXiv papers on offline
  consolidation, each read in full, with what was built from them, what was
  measured on the project's store and what was left unbuilt.
- The forgetting chapter of the memory study gains a measurement of what a
  service-level remove left behind, which is what the forget operation
  closes. The memory-retraction-sweep skill cites it.

## Ship review

The adversarial ship review ran as five independent read-only reviewers
(`gsd-verifier` agents, one lens each) on `64d76c584..4bca5188e`: dream
correctness, memory and CLI correctness, test soundness and CI portability,
doc accuracy and scope, and security and privacy. No workflow run was used.
A sixth reviewer then read the first three fix commits.

The five raised 31 findings: 2 MAJOR, 19 MINOR and 10 INFO, no BLOCKER.
Sixteen were fixed in code before the first push, and the review of the
fixes led to one more fix:

- **MAJOR: a test read the real memory directory.** One `dream digest` test
  ran without `--memory-dir`, so on a developer machine it read the default
  directory under the home directory. It now names a directory, as the tests
  beside it do.
- **MAJOR: `--json` printed a sentence when no dream existed.** Five
  commands printed "No dream yet" on stdout before looking at `--json`.
  They now print the empty value (`null`, or `[]` for history) and send the
  hint to stderr. `render`, `rescrub` and `decide`, which print no report,
  refuse `--json`.
- **Forget reported complete with the file still on disk.** The index purge
  treated every unlink error as "already gone". Only a missing file is
  ignored now; another failure marks the tier failed.
- **Hooks.** The cue hook's delivered-state directory is per user and is used
  only when it is a real directory the user owns. The trace hook cannot exit
  with an uncaught error on a non-string field.
- **Glob matching in the cue hook.** The first fix capped candidate length
  and wildcard count. The sixth reviewer doubted that the caps bound the
  time of a match, and a measurement confirmed it: four wildcards against
  512 characters took 20 seconds. The glob is now matched without
  backtracking, in time linear in candidate and glob length. The new matcher
  agrees with the previous regular expression on 585,596 random glob and
  candidate pairs. That fix was checked by this differential test and the
  hook's tests, not by a further reviewer.
- **Ledger and audit counts.** Two file-tool calls stamped in the same
  millisecond are two calls. Links to repository files are counted by
  distinct target. An unreadable injection log is not described as missing.
- **Docs and comments.** The injection log's field list, the fixed default
  path the dream reads, the `--json` table, and two header comments that
  cited local notes.

Five MINOR findings are open; they are listed under Still Open.

## First CI run

CI on the pushed release-notes commit (`ba8b0680f`) failed in two of nine
jobs. Neither failure was in shipped behaviour, and both are fixed in
commits that follow the notes commit:

- **Windows: two tests assumed POSIX paths.** A `budget` test made its
  projection error with a config path under a regular file, which Windows
  reports as a missing file, so no error occurred there. It now writes a
  config that exists and cannot be parsed. A gateway `--dream` test compared
  against `/x/wiki`, which has no drive on Windows. It now builds the
  absolute directory from the temporary directory (`82211b780`).
- **macOS: the build ran out of heap.** `npm run build` aborted with
  "JavaScript heap out of memory" at about 2 GB, the default limit on that
  runner, before any test ran. The compile now needs about 2.3 GB, so it had
  passed only where the default limit is higher. The failure reproduces
  locally (a 2048 MB limit aborts with exit 134; a 4096 MB limit finishes
  with 2.33 GB used). The build script now starts the compiler with a
  4096 MB limit (`a32d79f34`).

The second CI run passed on macOS and failed on Windows in one test outside
this range, the known concurrent-rename `EPERM` flake in
`work-state-writer.test.ts`.

A gate rehearsal during that run then failed two assertions in a new dream
test, `gather-facts.test.ts`. The test cited the 8-character short sha of a
commit it had just made, and the gatherers read a hex token as a sha only
when it has both a digit and a letter. About one short sha in forty has no
letter, so the test failed at random. Its helper now amends the commit until
the sha qualifies (`d520a635f`). With the commit dates forced to a value
that gives an all-digit sha, the old test fails with the same two assertions
and the new one passes.

These three commits were checked by those reproductions, by the tests they
touch (four files, 111 tests) and by the CI run recorded under Gate, not by
a reviewer.

## Verification

- A scan of every added line in the range for personal details, machine
  paths, credentials and the names of withheld memories ran before the first
  push. Two fixture strings in test files were replaced with generic ones.
- The chokepoint audits (`npm run test:chokepoints`) pass: every new file
  that starts a process calls `ensureProcessAllowed`, and no new file needs
  the loader or egress checks.
- `npx tsc --noEmit` is clean after the last review fix, and `npm run build`
  passes after the last commit.
- The test files touched by the fixes pass (eight files, 160 tests, before
  the matcher change; the two hook test files, 29 tests, after it).
- The full suite, the tools suite and CI are recorded under Gate.

## Decisions Made

- **Advisory only.** The dream proposes and never applies. A merge, a
  retirement or an index edit is a separate act by the operator or a session.
- **One scrub.** Privacy is one function applied to the record, the ideas,
  the findings and the decision notes, not a check in each renderer.
- **The cue registry is operator-owned.** The hook injects only what the
  operator registered. Nothing fills the registry from memory or from the
  dream.
- **Topic families, not clusters to merge.** A pilot on replay clusters
  showed that most pairs in a family are not the same lesson. The finding
  now asks for a pair-by-pair check.
- **Record ids before filename stems.** Forget and the index match a record
  by its frontmatter id first, because a memory directory can hold
  hand-written files.

## Lessons Learned

- **A trace can look blind where it is not, and blind where it looks fine.**
  A first version of the ledger treated script-tool calls as opaque. A probe
  file showed the calls inside a script are traced line by line; the real
  gaps were the 200-character cut and calls made from a subdirectory.
- **A consolidated lesson needs a default-reject reviewer.** Two reviewers
  given the code and not the conclusion each rejected drafts that read well,
  on facts such as a command that needed one more flag.
- **Reviewer counts add up only under one counting rule.** Two halves of one
  experiment each tightened the bar in a different way, and their counts
  could not be added.
- **A test without its directory flag reads the real one.** Defaults that
  point at the home directory need a test that fails when a flag is missing.
- **A build can pass on the machine's default heap limit alone.** The limit
  follows the machine's memory, so a compile that outgrows 2 GB fails first
  on the smallest runner. The limit is now set in the build script.
- **A test that cites a fresh commit inherits the sha's randomness.** A rule
  about the shape of a token has to hold for every value the test can
  generate, or the test has to generate only values that fit.

## Surprises

- The survey phase, built to list project areas, found six modules that no
  command reached. Wiring them became part of the release.
- Measuring what a memory remove left behind showed topic files, summaries
  and log lines surviving it, which is why forget exists.
- The tool-trace hook had been dropping every shell call made after a change
  of directory.

## Retrospective

### What Worked

- Verdicts keyed by evidence: later dreams showed which findings had been
  judged and re-opened the ones whose evidence changed.
- Pre-registering each experiment's pass and fail bars before running it.
- Reading the range for private data before the first push, not after.

### What Could Be Better

- The dream-correctness reviewer reached the three newest commits and the
  cited hunks; the older phases were reviewed in the sessions that built
  them, not by this ship's panel.
- A clean-clone test run with a symlinked dependency tree hung before running
  a test, so CI on the pushed branch was the first clean-checkout run.
- The machine was under heavy load from other work for most of the ship,
  which slowed every test run.
- The portability lens of the review did not catch the two POSIX-only test
  assumptions; the Windows leg of CI did.
- The machine restarted while the CI fixes were being made. The ship resumed
  from the session transcript; nothing committed or pushed was lost.

## Still Open (deferred, not ship blockers)

- **`ReadWriteReflect.forget` ordering.** Old summaries are removed before
  the rebuilt ones are appended, so a failed append loses them, and a legacy
  summary is matched on a single shared sentence. Nothing in the repository
  constructs `ReadWriteReflect` outside tests yet.
- **Interrupted `--reingest`.** The on-disk session index is rewritten only
  after the second pass, so an interrupted forced re-ingest can leave a
  truncated session marked as current.
- **`dream decide` accepts an unknown idea id** with a warning, by design;
  `dream judge` refuses one.
- **Bare-name link targets.** A link with no directory counts as a repository
  file when any file in the repository has that name.
- **At-least assertions** in one integration test where exact phase ids are
  known.
- **Trace limits.** A memory file named after the first 200 characters of a
  command is not seen, and the trace file has no size cap.
- **Not published.** memory-retraction-sweep changed in this range; it was
  not republished to the skills repository in this ship.

## Cross-References

- `docs/dream.md` — the operator guide.
- `docs/research/dreaming-2026-12/` — the 16-paper addendum.
- `docs/research/memory-systems-2025-2026/` — the study this builds on.
- `docs/release-notes/v1.49.1137/` — the predecessor.
- `docs/T14-SHIP-SEQUENCE.md` — the ship sequence followed here.

## Engine state

- **Predecessor milestone:** v1.49.1137 (dev-line).
- **This ship:** v1.49.1138, dev-line release. No NASA degree; the NASA degree
  stays 1.310, and the NASA, MUS, ELC and SPICE gate steps do not apply.
- **Counter-cadence:** untouched.
- **Next reserved:** v1.49.1139 (NASA obs#31, renumbered from v1.49.1138).

## Gate

`TMPDIR=/tmp bash tools/pre-tag-gate.sh` on `0089985a1` (the pushed tip): all
22 checks PASS on the first binding run, with step 12 (STORY drift) a warning
until the story entry is appended in the release commit. Inside it:

- Full vitest suite: 2,368 files passed, 8 skipped; 46,240 tests passed, 80
  skipped, 7 todo.
- Tools suite: 64 files, 1,012 tests passed.
- Step 4: CI green on `0089985a1` (all nine jobs, Windows and macOS included,
  on the first run). The run on `b93ba7b6c` before it went green after one
  rerun of the Windows leg for the `EPERM` rename flake.
- Step 22: ship-review attestation valid (mode full, 22 confirmed, 17 fixed).

Three rehearsals with the CI step bypassed ran before the binding run:

- The first, minutes after the machine restart, failed on timeouts in 12
  test files (6 tests, one setup hook and 5 worker starts). All 12 files
  passed when run alone (311 tests).
- The second found the `gather-facts` failure described under First CI run.
- The third passed the full suite and failed one tools-suite test on a
  15-second timeout. That test passed alone; a repeat of the tools suite
  failed a different test on a timeout, which also passed alone.
