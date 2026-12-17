# Dream: operator guide

The dream is an offline, advisory pass over the project's file-based memory
(the memory directory that holds `MEMORY.md` and one markdown file per memory)
and over the session streams. It audits the store, proposes consolidations,
replays recent sessions, surveys the repository, collects ideas, and renders the
results into a static wiki, by default under `.planning/dream-wiki`.

It never edits memory. Every finding is a proposal for a human to accept or
ignore.

Sources: `src/cli/commands/dream.ts` (the CLI), `src/dream/session.ts` (the
phases), `src/dream/wiki.ts` (`ABOUT_STAGES`, the rendered pages),
`src/dream/run.ts` (what gets written), `src/dream/memory-docs.ts` and
`src/dream/privacy.ts` (withholding), `src/cli/commands/gateway.ts` and
`src/mcp/gateway/tools/dream-tools.ts` (the MCP tools).

## Invocation

The dream is in the TypeScript CLI. Run it from the repository root with:

```sh
npx tsx src/cli.ts dream --help
```

`skill-creator dream` (the built `dist/cli.js`) works only after a build that
includes the dream command; a stale build answers `Unknown command: dream`.
The examples below use the `npx tsx src/cli.ts` form.

## Quick start

```sh
# 1. See what a dream would find, writing nothing
npx tsx src/cli.ts dream --dry-run

# 2. Dream for real: saves a record under data/ and renders the wiki
npx tsx src/cli.ts dream

# 3. Read the short digest (or open .planning/dream-wiki/report.html)
npx tsx src/cli.ts dream digest --limit 5
```

A run prints one line per phase, for example (invented numbers):

```
Dream dream-2026-01-01T00-00-00Z (since last dream)
  memories 120, withheld 6, session signals 40, sessions since last 3
  cadence gate: not due, dreamed on demand
  Hypnagogia            Index and store audit           4 findings 1 review
  ...
  Lucid dreaming        Lucid exploration               9 findings 9 review
  wiki: .planning/dream-wiki/index.html (210 files)
```

Findings carry a severity: `attention`, `review` or `info`. The run line
counts the first two; the wiki's home page lists every `attention` finding.

## Commands

At most one subcommand per call. `run` is the default.

| Command | What it does | Writes |
|---|---|---|
| `dream` / `dream run` | Dreams over memory written since the last dream, saves `data/<dream-id>.json`, re-renders the wiki | yes (not with `--dry-run`) |
| `dream --full` | Same, over the whole store | yes (not with `--dry-run`) |
| `dream render` | Re-renders the wiki from the saved records in `data/` (after editing `notes/`, `creative/` or `ideas-decisions.json`) | yes, always |
| `dream digest [--limit n] [--json]` | Short markdown digest of the latest dream: top ideas, proposals, project summary, report link. Default limit 5 | no |
| `dream eval [--json]` | Measures across all dreams: probe answerability (own and external probes), idea churn, reversals, stability | no |
| `dream history [--json]` | One line per dream: counts, phases, ideas open and closed, deltas. `--json` gives per-idea lineage | no |
| `dream rescrub` | Rewrites `data/*.json` through the current withheld filter | yes, always |
| `dream decide <id> accept\|dismiss\|done [--note "..."]` | Records an operator decision on an idea in `ideas-decisions.json` (with `decidedAt`, for decision latency in eval). Writes nothing else | yes, only that file |
| `dream judge [--json]` | Lists the review and attention findings of the newest dream that still need a reviewer (no verdict, or a verdict that was re-opened or has expired), then how many carry one | no |
| `dream judge <finding-id> real\|stale\|false-positive\|mixed [--note "..."] [--expires-days n]` | Records a reviewer's verdict on a finding in `findings-decisions.json` (`fp` is short for `false-positive`). Writes nothing else. See Finding verdicts | yes, only that file |
| `dream agenda [--new] [--limit n] [--json]` | Shows the open session agenda, or builds one from the latest dream (see Running a dream session) | yes, only `agenda/` |
| `dream agenda <item> done --artifact <path> \| skip --note "why" \| open` | Marks an agenda item | yes, only `agenda/` |

Options:

| Flag | Meaning | Default |
|---|---|---|
| `--memory-dir <d>` | File-memory directory | `~/.claude/projects/<cwd with non-alphanumerics as ->/memory` if it exists, else `<cwd>/.claude/memory` |
| `--sessions-dir <d>` | Session streams | `.planning/sessions` |
| `--out <d>` | Wiki directory | `.planning/dream-wiki` |
| `--conversations-dir <d>` | Code-side ConversationStore read for transcript facts | `.claude/conversations` |
| `--dry-run` | Compute and print, write nothing | off |
| `--force` | Write a full record even when inputs and engine are unchanged (run only) | off |
| `--full` | Consolidate the whole store | off |
| `--json` | Machine-readable output (run: the session record; eval, history, digest, agenda, judge: their reports). With no dream yet, stdout is the empty value (`null`, or `[]` for history) and the hint goes to stderr. `render`, `rescrub` and `decide` refuse it | off |
| `--limit <n>` | Items per list in `digest` (positive integer) | board quotas: 5 work, 2 research |
| `--expires-days <n>` | With `judge <finding-id>`: the verdict stops standing after n days (1 to 36500) | never expires |

Flags take `--flag value` or `--flag=value`. Argument rules, checked after
parsing so order does not matter:

- `--full` applies only to a run; `dream digest --full` exits 2.
- `--dry-run` is accepted by a run and by the read-only `digest`, `eval` and
  `history` and the `judge` listing (where it changes nothing). `render`,
  `rescrub`, `decide` and `judge <finding-id>` always write, so they refuse
  `--dry-run` with exit 2 instead of ignoring it.
- An unknown argument, a flag with no value, a `--limit` that is not a
  positive integer, or two subcommands exits 2 and prints the help.

With `--json` a run's warnings go to stderr, so stdout stays parseable.

## What a run reads and writes

Reads (read-only): every memory file and `MEMORY.md` in the memory directory,
the session streams and tool traces, the code-side ConversationStore
(`.claude/conversations`, see below), `git` facts for the repository, the
saved records in `data/`, `ideas-decisions.json`, `findings-decisions.json`
and, when they exist, the runtime memory's dream-pass log
(`.planning/memory/dream-pass.jsonl`) and the cue hook's injection log
(`.planning/memory/cue-inject.jsonl`, counts only).

Writes, only without `--dry-run`, and only under `--out`:

1. rescrubs existing `data/*.json` through the current withheld set;
2. saves the new record as `data/<dream-id>.json`;
3. renders every page and the `api/` export, removes generated pages
   (`sessions/dream-*.html`, `api/sessions/dream-*.json`, `memories/*.html`,
   `studio/w-*.html`) whose record is gone, and leaves other files alone.

### Input fingerprint and stub records

Each record carries a `fingerprint` (hashes only: the memory store, the
session streams except the live `current.*` files, repo HEAD, decisions,
seeds and transcript facts, plus the verdict log line count and a digest of
the verdict ledger, so a hand edit or a migrate of the ledger forces a full
record) and `engineVersion` (`ENGINE_VERSION` in
`src/dream/run.ts`; bump it whenever an engine change can change what a
dream records). When both match the latest full record, the run saves a small
stub (`stubOf: <dream-id>`) instead of another full record. Stubs are listed
as "unchanged inputs" in history and the timeline and are never "latest".
`--force` always writes a full record. Eval splits churn by cause: input
changed, engine only, or unknown (records from before fingerprints).

### Transcript facts (code-side memory store)

`skill-creator ingest-conversations ~/.claude/projects/<slug>/` copies the
native Claude Code transcripts into the private ConversationStore
(`.claude/conversations`, gitignored, local only) before Claude Code ages
them out (about two weeks). Ingest streams each file, so transcripts of any
size load; `--reingest` rebuilds sessions after a parser change and
`--facts` prints aggregate counts. The dream reads per-session facts from the
store (`src/dream/session-facts.ts`): memory-file reads and writes
(basenames, withheld names dropped), heuristic candidate corrections (label
and time only, never message text) and token totals. In the window the
transcripts cover they replace tool-trace events for the replay region,
provenance and index promotion, and they count as traced days. The ledger
stays on the observe traces. Run the ingest regularly; a dream without the
store falls back to traces.

### Bulk passes

A maintenance or consolidation session that reads or rewrites much of the
store looks, to a phase that counts sessions, like a great deal of task use.
One sweep census per dream (`src/dream/sweeps.ts`) marks two kinds of
session:

- a **write burst**: at least 10 distinct memories written within 5 minutes,
  the constants clock.ts uses for re-stamp sweeps (MEMORY.md does not count);
- a **read sweep**: more than 50 distinct memory files read, on the merged
  events and on the hook traces as recorded. A hook-trace sweep marks each
  transcript session whose memory events overlap it in time, because a read
  made inside a script or by a subagent is not a Read in the main transcript.
  Time overlap is coarse: a session running alongside the sweep is marked too.

Provenance computes its headline without the write bursts and lists the
candidates only they support in one info finding; the stats give the
all-session precision and F1 beside the headline. Index promotion leaves out
both kinds. The record names the passes by start time in one deviations line,
and a re-opened verdict whose member was last written inside a write burst
says so on its badge (it is handed out again all the same). On the
2026-12-13 record, with store order applied, two write bursts supplied 544
of the 721 provenance candidates; without them precision rose from 19.1% to
52.7% and recall fell from 16.5% to 10.7%, so F1 barely moved (17.7% to
17.8%). Those constants were borrowed, not
tuned, but the decision to look at bulk sessions was made after seeing that
record; a check registered in advance on later sessions decides whether the
gain holds.

### What the ledger counts as delivered, and as work

The ledger phase borrows its four levels (stored state, delivered context,
management work, outcome) from a study of working memory inside one coding
trajectory, arXiv 2608.31057. Here the frame is applied to memory files across
sessions; none of the paper's numbers transfer.

- **Delivered** per session is Read-tool delivery only: memory files the
  session read and did not write itself. Three other channels put memory text
  into context without a Read call, and the phase reports each in its
  "Delivery by channel" finding: the always-loaded `MEMORY.md` index (its size
  today, in bytes and estimated tokens), the cue hook
  (`cue-memory-inject.cjs` appends one line per injection to
  `.planning/memory/cue-inject.jsonl`: time, event, tool, session, whether a
  sub-agent made the call, record ids and characters, never the fact text; the
  dream keeps the counts and drops the ids, and reads only this default path,
  so a log redirected with `SC_CUE_LOG` is not counted), and the shell. A channel with no log reads "unobserved", which
  is not zero.
- **Script tools and the shell.** A `REPL` call is one trace line with no
  path, and every read, write and shell command inside the script is a line of
  its own (checked with a probe file on 2026-12-11), so script work is in the
  counts and each script call adds one to the tool-call total. What the trace
  misses is in the shell channel: a file opened by a program that a command
  starts and does not name, and anything after the first 200 characters of a
  command, where `observe-tool-trace.cjs` cuts it. The finding counts the
  commands that reached the cut. Before 2026-12-11 the hook also dropped every
  call made while the shell stood in a subdirectory of the project (it looked
  for `.planning/sessions` under its working directory); it now uses
  `CLAUDE_PROJECT_DIR`. Older traces undercount by those calls, and nothing
  records how many there were.
- **Management work** is the memory-file tool calls (reads, index reads,
  writes, shell commands that name a memory file; one command is one call),
  with their share of all tool calls. **Task work** is every tool call. The
  dream run, hook text and index tokens are not in the management count, so it
  is a lower bound.

### Session outcomes

`node tools/session-retro/observe.mjs end [success|failure|neutral|auto]`
records an outcome in the archived `.meta.json`; `auto` gives success when
commits landed since the session started, else neutral. The dream's
failure-spike gate and the ledger phase prefer a recorded outcome over the
keyword guess; ledger rows mark it `recorded: true`.

### Which memory stores the dream reads (scope)

Decided 2026-12-10. The dream reads three stores: the file memory directory
(its own fail-closed parser in `memory-docs.ts`, never FileStore's, because
withholding depends on it), the observe session streams and traces, and the
code-side ConversationStore. Of the runtime memory of `src/memory`
(ReadWriteReflect, its long-term JSONL, Chroma, PG, Grove) it reads one thing,
the audit log of the runtime's own dream pass:

- ReadWriteReflect's advisory dream pass (`memory_dream_pass`) appends one
  line per fired pass to the file given as `dreamPassLogPath`
  (`src/memory/dream-pass-log.ts`). A line holds counts and refusal reasons
  only: no entry id, no content, no rule text. That is why it needs no
  privacy scrub and no retraction when an entry is forgotten. The ledger text,
  proposals and undo record stay in process (`lastDreamPass`).
- The dream reads `.planning/memory/dream-pass.jsonl` when it exists and adds
  the `runtime-passes` phase. Nothing in this repository constructs
  ReadWriteReflect outside tests yet, so no caller sets `dreamPassLogPath`
  and the phase stays silent until one does; the caller should pass
  `<long-term dir>/dream-pass.jsonl`.
- The long-term JSONL (`.planning/memory/long-term.jsonl`) holds reflection
  summaries, not operator memory, and does not exist in this checkout. The
  dream does not read it.

### Declared memory keys

A memory may declare, at the top level or under `metadata:`: `source`
(user-instruction, one-time-approval, user-fact, observation, own-inference,
external), `scope`, `verifiedBy`, `supersedes` (id or list),
`perishability` (a lifecycle-policy label such as factual or
task_specific) and `outcome`. The authority, verifier-census, edge and
perishability phases check a declared value instead of guessing from text.
Release-state claims (HEAD, LATEST, SHIPPED v…, "next =", N of M) are
classified task_specific when nothing is declared. A memory named in another
memory's `supersedes` already has its consolidation: the replay phase leaves
it out of failure clusters (stat "superseded, left out"), and the echo scan
shows a family of superseded members as info. When one member of a failure
cluster of three or more links to every other member, the finding says so; it
stays a review item, because a link is a sign of a shared rule and not proof.

### Idea boards

Ideas sit on three boards: work (module-wiring, follow-up, memory-gap,
code-note), research (open-question, paper) and inventory (concept-gap). The
rank adds an actionability term (a named locator, a done-check). The digest
shows up to 5 work and 2 research ideas; an idea left undecided for more than
5 distinct input states (`IDEA_WIP_DREAMS`) leaves the digest but stays in
the record. MEMORY.md index lines no longer seed ideas.

The incremental region is memory written since the newest saved dream. On a
first dream, or with `--full`, session replay looks back 30 days.

## The phases

A dream evaluates a cadence gate and then runs up to 19 phases in this order.
Nine always run; ten run only when their input exists, and three of those can
be switched off by a flag. The run output and the report list the phases a
given dream actually ran.

| # | Phase id | Stage | What it finds | Runs when |
|---|---|---|---|---|
| 0 | (gate) | Gate | Whether the cadence gate would fire (see Cadence). Recorded, never blocks | always |
| 1 | `index-audit` | Hypnagogia | Every always-loaded index pointer must resolve: orphan memories, dangling index lines, unwritten `[[links]]`, missing frontmatter, index line budget (200 lines) | always |
| 2 | `authority` | Hypnagogia | Recorded approvals that lost their source, kind or scope; hard rules with no reason; feedback or project memories with no Why or How to apply. Lexical: each flag is a prompt to recover the source, not a verdict | always |
| 3 | `index-drift` | Hypnagogia | Shas, tag claims and paths stated on index lines checked against git and the linked topic files: dead or off-branch commits, tags on the wrong commit, missing paths, versions the topic no longer carries | repository facts and the raw index were gathered |
| 4 | `verifier-census` | Hypnagogia | Classifies each feedback memory by the verifier it cites (hook, test, tool, commit or none), checks the verifier still exists, lists rules a live hook enforces that no memory names | verifier facts were gathered from the repository |
| 5 | `replay` | NREM | Replays the region since the last dream: clustered failure memories become one pending rule candidate, predictable records become redundancy candidates. A merge is refused when its text would drop or change a number, date, path, version, sha, identifier or negation of a source, or state a value no source holds (`src/memory/fact-tokens.ts`; tokens are compared as written, so a Unicode look-alike is a missing fact). A per-memory probe refuses any plan that loses a name-term probe answer. Both checks judge presence, not meaning. The stats count the probes that guard their memory (unanswerable once that memory is removed) and those no memory answers at all; for the rest a probe distortion of 0 says little | always |
| 6 | `echo` | NREM | Near-duplicates grouped into provenance families, so one claim does not count several times; a merge is proposed only under keep-every-fact. Families are lexical: on this store every echo pair was a linked ancestor pair, but echo found only about 2% of linked pairs (templated restatements, not rephrased ones). A family whose members a later memory already supersedes (a series rollup) is shown as info, not review | always |
| 7 | `provenance` | NREM | Candidate derives-from edges from tool traces (a memory written shortly after other memories were read, written or edited in the same session), scored against explicit `[[links]]`. Write chains joined the premises on 2026-12-10 (precision 20% to 28%, recall 7% to 12% against links). Since 2026-12-13 the headline leaves out bulk write passes, whose candidates are reported apart (see Bulk passes), and a read made after a write in the same turn is no longer that write's premise; still below the wiring band, so candidates stay suggestions | tool traces exist |
| 8 | `perishability` | Synaptic homeostasis | Decays each memory by the perishability of its kind and flags low-utility ones for re-verification, never deletion. A memory's date ignores bulk re-stamps (10 or more existing memories re-dated within 5 minutes, seen across saved records), so a metadata sweep does not make old memories look new. A memory whose body changed inside the sweep's window keeps its new date (records hold a body digest per memory since engine 2026-12-10.10; against an older record every swept date is carried back). A decayed memory that a later one already declares superseded needs no re-verification and goes to one info finding; each review finding names its load-bearing members (linked from three or more memories: re-verify first) and its leaves (linked from none: the cheap ones to mark superseded) | always |
| 9 | `rem` | REM | Cross-domain bridges between memories that share rare terms, shown beside a shuffled partner for scale only (the ratio exceeds 1 by construction) | always |
| 10 | `session-replay` | REM | Recurring corrections and gaps from the session streams checked against the store; an uncovered theme is a lesson candidate for lesson-admission-gate; recurring friction listed with evidence pointers | always |
| 11 | `thresholds` | NREM | Echo and cluster thresholds one step either side of their defaults; a default where one step moves a count by more than 30% is flagged as a cliff | always |
| 12 | `ledger` | REM | Per session: memory stored, delivered (by channel), management work (memory tool calls), task work (all tool calls) and outcome, with hygiene labels | session signals or tool traces exist |
| 13 | `index-promotion` | Synaptic homeostasis | Memories several sessions opened with no index line (propose indexing); index lines nobody read or changed for 90 days (propose fading), only when traces cover that window. Current-head and hot sections never fade. Bulk passes are not counted as sessions opening a memory | tool traces and the raw index exist |
| 14 | `runtime-passes` | NREM | Adds up the runtime memory's own dream passes since the last dream from its audit log (counts and reasons only) and flags a pass that refused its plan or refused a merge for a lost fact | the runtime memory has logged dream passes |
| 15 | `verdict-integrity` | Hypnagogia | Audits the verdict history: verdicts that changed two or more times, verdicts replaced inside bulk review bursts, reopened verdicts, verdicts on findings from another engine version, and rules whose precision rests on burst verdicts | the verdict log and ledger were gathered (`runDream` gathers both, even when empty); off with flag `dream_verdict_integrity_disabled` |
| 16 | `memory-worth` | Synaptic homeostasis | Credits each memory with the recorded outcomes of the past sessions that read it (1/k credit over the k memories a session read; the live session and bulk passes left out) and lists memories read mostly by sessions that failed, for review. Report only: nothing is retired | sessions touched memories and recorded outcomes; off with flag `dream_memory_worth_disabled` |
| 17 | `improvement` | NREM | Replays the self-improvement attempt ledger (`.planning/self-improvement/attempts.jsonl`): repeated failed attempts, integrity labels, long-held attempts, open issues under the MAST failure vocabulary, prediction calibration and stepping stones | the attempt ledger was read; off with flag `dream_improvement_phase_disabled` |
| 18 | `survey` | Dream walk | Walks tracked areas of the repository (src modules, College departments, other top-level folders); unwired modules and unwritten concepts become idea seeds | the dream surveys the repository (`runDream` does by default) |
| 19 | `lucid` | Lucid dreaming | Open questions, deferred papers, follow-ups and memory gaps grouped into ranked ideas, aged, checked against what src already names, paired with papers. The idea archive adds its stats and `archive-<n>` findings (off with flag `dream_idea_archive_disabled`) | always |

The papers each phase cites, and the experiment notes the newer phases rest on
(`notes/experiment-*.md`), are on the wiki's About page (`about.html`),
generated from `ABOUT_STAGES`. Each session page ends with a "Deviations and
limits" list naming the chosen (non-paper) values and heuristics.

## Running a dream session

A dream run (above) is the engine: deterministic, about a minute. A dream
**session** is the work on top of it: reading the wiki section by section,
checking findings against the repository, researching outward, exploring ideas
and writing notes. `dream agenda` defines that work, so a session does not end
just because the agent running it stopped.

```sh
npx tsx src/cli.ts ingest-conversations ~/.claude/projects/<slug>/   # refresh transcripts
npx tsx src/cli.ts dream --full                                       # fresh record
npx tsx src/cli.ts dream agenda --new                                 # build the agenda (prints the protocol)
# ... work the stations, writing notes under notes/ and pieces under creative/ ...
npx tsx src/cli.ts dream agenda findings-3 done --artifact .planning/dream-wiki/notes/<note>.md --note "two false positives"
npx tsx src/cli.ts dream agenda work-2 skip --note "duplicate of work-1, same module"
npx tsx src/cli.ts dream agenda                                       # coverage and what is still open
npx tsx src/cli.ts dream render
```

The agenda (`src/dream/agenda.ts`) is built from the newest dream record, read
through the withheld scrub, and saved as `<wiki>/agenda/<agenda-id>.json`.
Stations, in order:

| Station | Items | Pages |
|---|---|---|
| `findings` | one per engine phase with review or attention findings that still need a reviewer (survey and lucid go to other stations); findings that carry a standing verdict are counted, not listed | report, sessions |
| `work` | top open work ideas by rank | ideas |
| `research` | top open research ideas; real reading, arXiv ids resolved | ideas, papers |
| `inventory` | unwritten College concepts: write, retarget or drop | ideas, project |
| `project` | unwired modules a work item does not already cover: wiring sketch | project |
| `papers` | arXiv ids the phases cite, rotated: follow each forward | papers, about |
| `notes` | newest hand notes with an open thread (FAIL, inconclusive, proposal, follow-up) | notes |
| `measure` | the weakest measure on eval.html | eval, timeline, journal |
| `explore` | two new ideas developed from this session's findings (designs, prior art, a pre-registered prototype) | notes, ideas |
| `studio` | one creative piece about this session | studio |
| `synthesis` | the session index note and three ideas for the operator | notes |

`--limit n` sets the items per list station (default 5, about 40 items in all).
Ideas the operator has decided are left out, and refs that an earlier agenda
covered (done or skipped) are passed over, so successive sessions work through
the backlog instead of revisiting its head. The findings station repeats every
session, but hands out only findings that still need a reviewer: a phase whose
findings all carry a standing verdict gets no item, and a re-opened or expired
verdict, or one whose finding gained new or edited units, puts its finding back
on the agenda. Recording a verdict is the only way out of review: an earlier
agenda's coverage hides nothing, and a findings item can be marked done only
when each finding it hands out has a verdict recorded since the agenda was
built (`--leave-open` marks it done anyway and names the rest in the note;
they stay in the queue).

A session is over when every item is **done** (with an artifact that exists on
disk) or **skipped** (with a reason of at least 20 characters). It is not over
when time runs out. `dream agenda` with no item shows the newest agenda (and
builds one only when none exists); start the next session with `--new`. The agenda records when each item
was marked, so the generated note `notes/agenda.html` shows coverage and the
time from start to last mark. The first agenda session (45 items) took about two hours of
agent time and 34 minutes of wall-clock with the stations run in parallel; depth
comes from the agenda, length from how the stations are run.

The rules of the session are those of the dream: never edit memory, never
record an idea decision (propose the `dream decide` command instead), and keep
withheld material out of notes. A session does record what it concluded about
a finding, with `dream judge <id> <verdict> --note <note path>`, so the next
session does not check it again. Subagents get one station each, wiki pages or
`--json` slices under 26k characters, and open a memory file only when the wiki
has a page for it (`memories/<id>.html`); a memory without a page is withheld.

## Cadence

`shouldDream` (`src/memory/dream-pass.ts`) says a dream is due when either:

- 10 or more sessions have passed since the last dream (`cadenceSessions`), or
- at least 3 sessions have passed and at least half of the last 10 session
  outcomes were failures (a failure spike).

The CLI only reports this verdict ("cadence gate: due (cadence)" or "not due,
dreamed on demand"). It has no if-due mode: every call dreams. Choosing when to
run is the operator's job: `dream --dry-run` shows the gate verdict without
writing anything. The dream command itself installs no hook or scheduler.

## The wiki directory

Default `.planning/dream-wiki` (`--out` to change it). `.planning/` is
gitignored, so nothing here can be restored from git. Never delete the
directory wholesale.

| Path | Owner | Notes |
|---|---|---|
| `data/<dream-id>.json` | the dream | One saved record per dream. The wiki is rebuilt from these; they cannot be regenerated. Changed only by a run, `render` or `rescrub` (rescrub only removes withheld material) |
| `notes/*.md` | operator | Hand-written notes, rendered to `notes/<slug>.html`. `assessment.md` also appears in the report. A hand-written `brainstorm.md` replaces the generated brainstorm note |
| `creative/*.md` | operator | Hand-written pieces shown in the Studio |
| `ideas-decisions.json` | operator | Decisions on ideas. The dream reads it and never writes it |
| `findings-decisions.json` | operator and reviewers | Verdicts on findings, keyed by a hash. Written only by `dream judge`; a dream run and `render` only read it. An unparsable file is read as empty and is never overwritten |
| `api/` | the dream | JSON export (`index.json`, `latest.json`, `ideas.json`, `memories.json`, `project.json`, `sessions/`, plus `search.js`, `graph.js`) regenerated on every render; the gateway tools read `api/latest.json` |
| `*.html`, `sessions/`, `memories/`, `studio/`, `style.css` | the dream | Generated pages, rewritten on every render |

Pages include: `index.html` (home), `report.html` (ideas, proposals, next
moves), `ideas.html`, `project.html`, `studio.html`, `lineage.html`,
`search.html`, `eval.html`, `about.html` and a page per dream and per
memory. Memory pages show name, description, type, links and findings, never
the memory body.

### Finding verdicts

The engine is deterministic, so it raises the same findings on every run. A
verdict stores what a reviewer concluded so the next session does not repeat
the check:

```sh
npx tsx src/cli.ts dream judge                       # what still needs a reviewer
npx tsx src/cli.ts dream judge echo/echo-3 fp --note notes/echo-families.md
npx tsx src/cli.ts dream render
```

- A verdict is `real`, `stale`, `false-positive` or `mixed`. One rule
  (`src/dream/finding-identity.ts`) decides which findings are the same, for
  the ledger and the agenda alike. Each phase declares what a verdict is about,
  and that unit type sets the key and what re-opens it:

  | Unit type | Phases | Key | Re-opened by |
  |---|---|---|---|
  | list | perishability, index-audit, authority rules without line evidence | phase, rule, title (counts normalised) | a new or edited member: only those are handed out |
  | relation | replay, echo, provenance | phase, rule, members (provenance in edge order); no title | a new member or pair, or an edited body: the group is asked again, with the changed pairs named; a changed group is matched by member overlap (Jaccard 0.5 or more), except a provenance edge, whose reverse is another claim |
  | statistic | ledger | phase, rule, title (counts normalised) | new wording of the detail; edits to sample members do not |
  | paragraph | authority approvals | phase, title, member | a change to the cited paragraph or the `**Authority:**` labels (its hash is in the evidence); an edit elsewhere in the memory does not |
  | whole, memberless | everything else | phase, title, members, or title and detail | any member body edit, or new wording |

  List and relation verdicts store a token per member (a hashed id and the
  body hash). The file names no memory. A frontmatter-only edit re-opens
  nothing. Give a verdict `--expires-days` when it should be looked at again.
- Every verdict is also appended to `findings-verdict-log.jsonl`, with the
  verdict it replaced, so successive judgments of one finding can be compared.
- Verdicts recorded before identity v3 (2026-12-13) keep matching by their old
  key. `dream judge --migrate` re-keys them through the record each was judged
  on, after copying the ledger to a new `findings-decisions.pre-v3-<time>.json`
  (each run keeps its own backup). A re-keyed entry keeps its old keys in
  `formerKeys`, and verdict-integrity reads old-key log lines under the new
  key, so a migrated verdict is counted once. When two old entries land on one
  key with different verdicts, the later one wins and the CLI lists the
  conflict. Measured
  over 554 finding-steps in 8 saved record pairs, the old key lost 17
  identities (3.07%) and identity v3 lost 5 (0.90%).
- Checked on this store (2026-12-10): between two dreams with one memory body
  edited and one more session stream written, all 143 review and attention
  findings kept their key, and the only verdict that would have re-opened was
  on the finding that names the edited memory.
- It is a badge. A verdict never hides a finding, never changes its severity
  and never reorders a page. Re-opened, expired and partly changed verdicts say
  so on the badge.
- `eval.html` and `dream eval` tally verdicts per rule (real, stale, false
  positive, mixed, precision). Rules with fewer than 5 verdicts are too thin to
  rank, and nothing is reordered by the table.
- A note is free text. It is dropped at render time when it names a withheld
  memory, and it is never exported to `api/`.

To record a decision on an idea, add an entry to `ideas-decisions.json` and
re-render:

```json
{
  "idea-0123abcd": { "status": "dismissed", "note": "covered by an existing check" }
}
```

Status is one of `accepted`, `dismissed` or `done`; ideas with no entry are
`open`. Idea ids are shown on the idea board and in `dream digest`.

## Withholding a memory

Withheld memories are dropped before any phase reports, and everything that
touches or quotes them (findings, links, edges, ideas and their seeds, notes,
brainstorms) is scrubbed from records, pages, the `api/` export and the MCP
tools. The wiki counts withheld memories but never names them. One scrub
(`scrubDreamRecord` in `src/dream/privacy.ts`) serves every reader.

A memory is withheld by any of these routes.

### 1. Frontmatter (explicit)

Any of these keys in the memory file's frontmatter (quotes optional):

```yaml
---
name: example-topic
description: an example memory
type: project
surface: never          # or one of:
# private: true         (true or yes)
# withheld: true
# never-surface: true   (also never_surface, neversurface)
# visibility: private   (or never, withheld)
---
```

If the frontmatter fails to parse, these keys are still honoured in the first
20 lines (fail closed).

### 2. A marker in the body (explicit)

A `never-surface` or `never-publish` marker (any of the spellings
never surface, never-surface, never_surface, neversurface) withholds the whole
memory when it stands as a marker: at the start of a line (optionally after a
list bullet, `>` or a heading `#`, optionally bold), after a label colon, after
an em or en dash, or after an opening bracket or parenthesis. For example:

```markdown
**never-surface**
Status: never surface
- (never publish)
```

Ordinary prose such as "the bug never surfaced" or "never published yet" does
not withhold. A few protected classes in the body also withhold; see
`BODY_WITHHELD_PATTERN` in `src/dream/memory-docs.ts`.

### 3. The `MEMORY.md` index (explicit)

- An upper-case `PRIVATE`, or a never-surface or never-publish marker in any
  case, anywhere in a list item withholds every link in that item, including
  its wrapped continuation lines. Malformed `.md` link targets in a marked item
  are withheld too.
- A heading (`##` style, or a line underlined with `===` or `---`) that
  carries such a marker, or whose text is in a withheld class (for example
  `## Private notes`), withholds every entry under it until the next heading
  of the same or a higher level. A `---` underline can open a marked section
  but never closes one.
- Nested list items inherit a withheld parent, and an unindented line directly
  after an item is part of it (a lazy continuation, as markdown renders it).
  Structure inside blockquotes, tables whose header row carries a marker,
  reference-style links (`[title][ref]` with `[ref]: file.md`) and en or em
  dashes in a marker (`never–surface`) are all honoured: a CommonMark lexer
  pass runs alongside the line scanner and their withheld sets are combined.
- A marked line directly over an `===` or `---` underline opens a withheld
  section even where markdown would read it as part of the list item above
  (fixed 2026-12-10; this over-withholds, which is the safe side). An `===`
  mark lasts until the next level-1 heading, usually the end of the file.
  Prefer `## PRIVATE` style headings all the same.
- Known limits: a marker spelled with entities or split by markup
  (`PRIV&#65;TE`, `P*RIVATE*`) is not recognised, and in notes a withheld
  name split across more than four neighbouring blocks is not caught. A very
  deeply nested list makes the lexer slow; on failure nothing is written.

```markdown
- [Example topic](example_topic.md) — PRIVATE, keep out of reports

## Never surface
- [Another topic](another_topic.md) — hook text
```

### 4. Pattern (automatic)

A memory whose file name, name or description falls in a withheld class is
withheld without any marker: the word private (whole word, any case),
never-surface or never-publish, credential and password words, secrets and API
keys, `.env`, and a few project-specific protected classes. Spelling variants
(CamelCase, underscores, joined) are checked too. On a `MEMORY.md` line, a
lower-case pattern hit flags only the link whose title, target or hook text
carries it (text before the first link labels the whole item). The full list
is `WITHHELD_PATTERN` in `src/dream/memory-docs.ts`.

Names of explicitly withheld memories (6 characters or longer, not a common
word) also become text keys: any finding, idea or note text that quotes such a
name is dropped, even in records written before the memory was withheld.

### `verifiedBy`: not a withholding key

`verifiedBy` (also `verified_by` or `verified-by`) names the hook, test or tool
that enforces a feedback rule; the verifier census reads it.

```yaml
verifiedBy: tools/example-check.mjs
# or: verifiedBy: [example.test.ts, tools/example-check.mjs]
# or a block list:
# verifiedBy:
#   - example.test.ts
```

Values are classed as a hook (a path under `.claude/hooks/` or
`project-claude/hooks/`, or a known hook name), a test (`*.test.*`,
`*.spec.*`), a tool (`tools/`, `scripts/` or another path with an extension)
or a commit sha. A body line `verifiedBy:` or `**Verified by:**` also counts.
Withheld memories are never re-read for it.

## After withholding: rescrub, then render

A new withholding flag takes effect at the next read, but the saved records and
the pages on disk still hold what earlier dreams wrote. Purge both:

```sh
npx tsx src/cli.ts dream rescrub   # rewrite data/*.json through the current withheld set
npx tsx src/cli.ts dream render    # rebuild every page and api/ from the cleaned records
```

`rescrub` rewrites only records whose content changes and prints how many. If
the memory directory is missing or empty it warns and applies only the pattern
(route 4); point it at the right store with `--memory-dir`. A normal run or
render also rescrubs `data/` first, but run the pair explicitly after
withholding, so the purge does not wait for the next dream. Check the result:

- `dream --dry-run` prints the current withheld count, which confirms the flag
  was read (the count `dream history` shows per record is as dreamed and does
  not change after a rescrub);
- a second `dream rescrub` reports 0 records, since only changed files are
  rewritten;
- a search of the wiki directory for the memory's name finds nothing.

The gateway tools apply the current withheld set at read time, so they stop
serving a newly withheld memory at once, even before the rescrub.

## MCP gateway tools

`gateway` can serve four read-only tools over the wiki's `api/` export:

```sh
npx tsx src/cli.ts gateway --dream --dream-memory-dir <memory-dir>
npx tsx src/cli.ts gateway --dream=<wiki-dir> --dream-memory-dir=<memory-dir>
```

| Tool | Inputs | Returns |
|---|---|---|
| `dream_latest` | `limit` 1-20 (default 5) | The digest (attention findings, top ideas, proposals), counts, gate verdict |
| `dream_ideas` | `status` (open, accepted, dismissed, done), `kind` (open-question, paper, followup, memory-thread, memory-gap, module-wiring, concept-gap, code-note), `limit` 1-50 (default 10) | Ranked ideas |
| `dream_memory` | `id` (memory file name) | One memory note: name, description, type, links, findings. Never the body |
| `dream_search` | `q`, `limit` 1-50 (default 10) | Keyword hits over ideas, findings and memory notes |

- **Opt-in.** Off unless `--dream` is given (bare `--dream` means
  `<cwd>/.planning/dream-wiki`). Always off under `--no-memory`.
- **Read scope.** All four map to the `read` scope in
  `src/mcp/gateway/auth.ts`; any token with read, write or admin may call them.
  They write nothing.
- **`--dream-memory-dir` is not `--memory-dir`.** `--dream-memory-dir` is the
  file-memory directory (with `MEMORY.md`) whose withheld flags are applied at
  read time; default the Claude Code project memory directory for cwd.
  `--memory-dir` names the gateway's `memory.*` FileStore.
- **Fail closed.** If the dream memory directory is missing or unreadable, or
  holds more than 5000 memory files, every dream tool refuses. Without a
  `MEMORY.md` there, only frontmatter and body markers apply (the startup banner
  says so).
- **Bounds.** Strings are clipped to 300 characters (digest markdown 4000),
  `api/latest.json` over 8 MiB is refused, home-directory paths are scrubbed
  from every value.

## Advisory-only guarantee

- The dream never writes to the memory directory. `runDreamSession` is pure (no
  IO, no clock); the CLI writes only under `--out`.
- `--dry-run` writes nothing at all.
- Rule candidates are shown as shared terms plus their source memories, never as
  new memory text; no model summarizes or judges.
- Ideas fade without deletion; stale memories are flagged for re-verification,
  never deleted; merges are proposed only under keep-every-fact.
- Lesson candidates are marked pending and unverified and must pass
  lesson-admission-gate before anyone saves them.
- Follow-up resolution is shown as advice; it never closes an idea. Only
  `ideas-decisions.json`, edited by the operator, changes an idea's status.
- A dream run never writes `findings-decisions.json`; only `dream judge` does,
  and a verdict changes no finding.
- The fact-presence check and the probe gate only refuse merge candidates. They
  judge whether tokens are present, not whether the meaning survived.

## Troubleshooting

| Symptom | Cause and fix |
|---|---|
| `Unknown command: dream` | The built CLI predates the dream. Use `npx tsx src/cli.ts dream` or rebuild |
| Exit 2: `--dry-run is not supported by dream render` (or `rescrub`) | They always write. Drop `--dry-run`, or use `dream --dry-run` to preview a dream |
| Exit 2: `--full applies only to a dream run` | Use `--full` only with `dream` / `dream run` |
| `No dream yet. Run: skill-creator dream` (exit 0) | No records in `<out>/data`. Run a dream, or check `--out` |
| `dream eval: memory directory not found or empty` (exit 1) | Pass `--memory-dir <d>`. Eval will not measure against an empty store |
| `memory dir not found or empty: eval skipped` warning on render or run | Same cause; `eval.html` keeps its previous content |
| `dream rescrub: ... only the withheld pattern is applied` | The memory directory was not found; explicit flags were not read. Re-run with `--memory-dir` |
| `memories 0` in a run | Wrong memory directory; check the default above or pass `--memory-dir` |
| Withheld count higher than expected, or a finding disappeared | Pattern route 4 caught a name, description or file name, or a text quoted an explicitly withheld name. Rename the memory or reword its description if the hit is wrong |
| A withheld memory still appears in pages | Run `dream rescrub` then `dream render` against the right `--memory-dir` and `--out` |
| Session replay or ledger shows nothing | No session streams or traces in `--sessions-dir`, or none since the last dream; `--full` widens the replay window to 30 days |
| An optional phase is missing | Its input was absent (see "Runs when" above) |
| Gateway logs `dream tools: off` | `--dream` not given, or `--no-memory` set |
| Dream tools return the "memory directory ... missing or unreadable" error | Pass `--dream-memory-dir <dir>` naming the directory that holds `MEMORY.md` |
| Dream tools return "No dream found in the wiki directory" | `api/latest.json` missing: run a dream (or `dream render`), or point `--dream` at the right wiki |
| Edited `notes/`, `creative/` or `ideas-decisions.json` but pages unchanged | Run `dream render` |
| `ideas-decisions.json` ignored | It must be a JSON object keyed by idea id; an unparsable file is read as empty |
