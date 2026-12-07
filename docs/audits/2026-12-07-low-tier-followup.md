# Low-tier follow-up to the December 2026 ecosystem alignment

Date: 2026-12-07. Base: `f21546884` (dev after v1.49.1135). This records what happened to the low-severity findings of [the alignment audit](2026-12-07-ecosystem-alignment.md), which were listed there unverified.

## Summary

- Pool: 202 low findings. That is the 185 in the audit's "Low (unverified)" table plus the 17 low findings listed under "Security". The 16 low findings under "Operator decisions" were left where they are.
- Sorted by path, with no agent involved: 141 eligible; 20 need the operator (hooks, settings, installer, gates, agent text, frontmatter doctor, CI); 7 are process gaps with no code fix; 34 deferred (18 effort M, 16 in the default-off substrate units a16 to a18).
- The 141 eligible findings, each re-verified against the code before any change: **121 fixed: 99 fully and 22 in part** (the Residual column says what is left and where it goes), 12 need the operator, 8 deferred, 0 not reproduced. Every code fix has a test written from the intended behaviour that failed before the fix; the two test-only rows say so. Docs fixes were checked against the code.
- Review: one Sonnet round over the 103 fix commits (19 low findings: 11 fixed in 11 commits, 1 documented in a comment only, 7 recorded below); a second round over those fixes (1 finding, fixed). The full vitest run also caught an apply-to-self meta-test failure, which was fixed.
- Verification at the end: `tsc --noEmit` clean; `npm run build` clean; tools suite 991/991 and `check-tools-test-coverage` PASS; `cargo check` clean; full vitest: every test passes except install-parity (see below). `tests/bootstrap/bootstrap.bats` was not run (no bats).

## Fixed

| ID | Commit | Finding | Residual |
|---|---|---|---|
| a01-cli-10 | `d8d2dedfd` | `critique` help documents a `skill critique` form and a `--user` flag that the CLI does not have |  |
| a01-cli-9 | `63211c53f` | `simulate --json` prints a clack spinner to stdout before the JSON |  |
| a02-orchestration-12 | `f180c7aa7` | token-budget substrates call themselves production callers but have no caller and are allowlisted orphans |  |
| a02-orchestration-9 | `e793b300d` | Session handoff skill uses disable-model-invocation: true yet claims to provide context to the next session |  |
| a03-learning-11 | `e820c449f` | Candidate ids truncate the pattern slug to 30 characters; file candidates now collide routinely |  |
| a03-learning-12 | `e820c449f` | Stale identifier vocabularies: no fable model family, a pinned 4.x snapshot id, Task instead of Agent, a short built-in command denylist | Deferred: a fable tier (design decision). |
| a03-learning-9 | `44ab63513` | GSD reference injector names an unregistered command form, a command that does not exist, and detects GSD by a directory the installer removes | Operator: whether the suggest-accept path should run reference injection. |
| a04-cartridge-chipset-10 | `2aa3c5ab6` | AnthropicChip's known-models table stops at May 2025 and holds an identifier found nowhere else |  |
| a04-cartridge-chipset-11 | `52b30523a` | Generated agent frontmatter can be invalid while the generator reports it valid; the cartridge agent template uses the tools form the repo's validator rejects |  |
| a04-cartridge-chipset-12 | `1d69ee594` | Capability names from ROADMAP declarations reach file paths with no name check |  |
| a04-cartridge-chipset-4 | `e2c432df0` | Input-handling or access defect; the details stay in the private review register until it is fixed. | Operator: the rest stays in the private register. |
| a04-cartridge-chipset-5 | `8c079b63a` | `--allow-validation-debt` classifies errors by substring of a path that embeds cartridge-supplied names |  |
| a04-cartridge-chipset-6 | `df1967947` | harness-integrity keys two security checks on values Claude Code does not use |  |
| a04-cartridge-chipset-7 | `1c77f77c6` | cartridge scaffold substitutes author, description, tags and trust into YAML unescaped |  |
| a04-cartridge-chipset-8 | `0b01a1c80` | Gastown state stores build file paths from ids with no name check |  |
| a05-skill-artifact-code-10 | `10044dd2c` | Injection-risk check discards the fenced shell-injection form before it looks for arguments |  |
| a05-skill-artifact-code-12 | `23ab6e425` | Team cost estimator never applies its coordination multiplier to template leads, and its price table is dated 2025-05-01 | Deferred: the price table (prices unsettled). |
| a06-integration-12 | `b5a9852c6` | checkTransformersAvailable always returns false in the ESM build |  |
| a07-knowledge-2 | `5eea1e05a` | The assessment and vision parsers silently extract nothing from many packs, and the validator marks those files valid | Operator: whether the validator should fail or warn on an empty rubric. |
| a07-knowledge-4 | `3a9bd370f` | The kp-content-validation skill documents a validator API and checks that src/knowledge does not have |  |
| a07-knowledge-5 | `bddcf5b34` | ApproachPromoter.toSkillMarkdown is described as SKILL.md output but emits no frontmatter, and can emit a name ending in a hyphen |  |
| a07-knowledge-6 | `b1aa29eec` | loadPack's contract comment is wrong, and an unparseable modules.yaml is swallowed while a schema mismatch is reported |  |
| a08-intelligence-10 | `c15a18c2f` | ipc.ts and atlas-bridge.ts say ipc.ts imports @tauri-apps/api; it does not |  |
| a08-intelligence-5 | `b02f721ff` | July PG-4 is closed for the memory store but still open for the atlas mirror: IVFFlat on an empty table, default probes |  |
| a08-intelligence-6 | `fa4aca43a` | file-walker claims its walk is confined under the gated root, but it follows symlinked directories anywhere |  |
| a08-intelligence-7 | `da3c7c3a2` | `intelligence mirror-findings --project <unknown>` throws, though both the library and the CLI promise otherwise | Deferred: comment corrected only; the code still throws for an unregistered project. |
| a08-intelligence-8 | `da3c7c3a2` | The embedding cache is reused after a finding's text changes |  |
| a08-intelligence-9 | `f48537b41` | The briefing self-check regexes match inside other words, so the D-25-28 contract passes text that states neither a cause nor an uncertainty |  |
| a09-dashboard-10 | `542c3be62` | Incremental build never skips a page, because each page embeds the generation timestamp |  |
| a09-dashboard-11 | `e4885373f` | Documentation claims that do not match the dashboard code |  |
| a09-dashboard-7 | `e4885373f` | JSON-LD is inserted into a script element without escaping `<` |  |
| a09-dashboard-8 | `5519e9e87` | The complex-plane activation, promotion, refinement and composition code has no production caller, while FEATURES.md lists it as shipped | Operator: wire or park the code; the allowlist and shelfware entries. |
| a09-dashboard-9 | `542c3be62` | Generation mixes project roots: some sources ignore --planning and use process.cwd() | Operator: the nav-shim.js 404. |
| a10-site-atlas-10 | `d6382e54d` | Custom marked renderer prints raw markdown in headings and link text; heading ids disagree with the TOC for duplicate headings |  |
| a10-site-atlas-11 | `671656b86` | Den dispatcher and pruner (no production caller): one undecodable file stops every dispatch cycle; dead-letter sidecars are never pruned |  |
| a10-site-atlas-12 | `934959fb2` | Atlas spatial documents contradict the code and each other |  |
| a10-site-atlas-5 | `1aff840b9` | Den bus message filenames collide within one second; the second write silently replaces the first | Operator: a schema check in sendMessage would reject input accepted today. |
| a10-site-atlas-6 | `8fd0f782f` | wp-sync writes files at a path taken from the remote slug and emits frontmatter it cannot read back |  |
| a10-site-atlas-7 | `c6f59269d` | PMTiles writer flips y inside each tile but numbers tile rows bottom-up |  |
| a10-site-atlas-8 | `6ddaad6ee` | Shipped client scripts do not match shipped templates: search never initialises; comments script path and containers differ | Deferred: comment widget wiring, the search overlay opener, innerHTML trust. |
| a10-site-atlas-9 | `8664de1ae` | Two audit checks cannot do what the README says: js-size fails on the shipped assets, deterministic can never fail | Operator: JS_SIZE_LIMIT against the shipped scripts; mailto in isRelativeUrl. |
| a11-mcp-mesh-10 | `3e5076049` | Input-handling or access defect; the details stay in the private review register until it is fixed. | Deferred: the rest stays in the private register. |
| a11-mcp-mesh-7 | `bcb33c380` | The gateway token file is replaced with a fresh admin token whenever it fails to parse |  |
| a11-mcp-mesh-8 | `c8c689e11` | Coprocessor MCP registration instructions do not match how Claude Code reads MCP configuration |  |
| a12-safety-staging-10 | `dc92c2378` | dependency-resolver manifest patcher rewrites neighbouring entries and can write invalid JSON; the approval prompt shows a clean dry-run that never ran |  |
| a12-safety-staging-11 | `47cc3301d` | confirmIntake does not check the route it says it requires and returns a hygiene report built from an empty finding list |  |
| a12-safety-staging-12 | `94a3e5b0f` | Comments and one config table point at enforcement tools and a queue that do not exist as described |  |
| a12-safety-staging-5 | `47cc3301d` | Staging filenames are joined without containment: a staged document can land in `ready/` unscanned or overwrite a file outside the staging tree |  |
| a12-safety-staging-6 | `232517317` | Input-handling or access defect; the details stay in the private review register until it is fixed. | Deferred: the rest stays in the private register. |
| a12-safety-staging-7 | `4c85edb13` | trust-tiers: the usage promotion lifts an unknown or third-party skill a tier that canPromote refuses, taking an unknown, unaudited, unsigned skill out of the sandbox tier |  |
| a13-memory-rag-10 | `1f872ce9a` | Stale comments in the memory and PostgreSQL path describe behaviour that has changed |  |
| a13-memory-rag-11 | `1f872ce9a` | PgStoreConfig.schema is accepted, but every table statement hard-codes gsd_memory |  |
| a13-memory-rag-4 | `1f872ce9a` | The LOD-200 MEMORY.md index is described as always loaded into Claude's context, but Claude Code does not load <cwd>/.claude/memory; the 200-line cap only warns |  |
| a13-memory-rag-5 | `9eee0d6f3` | Conversation ingest takes the transcript's first sessionId as its identity, so a subagent transcript purges its parent session |  |
| a13-memory-rag-6 | `9eee0d6f3` | A transcript that parses to zero turns is stamped with its hash and skipped on every later run, while the upstream format is documented as unstable | Deferred: a warning or non-zero exit in ingest-conversations. |
| a13-memory-rag-7 | `1f872ce9a` | PostgreSQL results get temporal decay applied twice |  |
| a13-memory-rag-8 | `148515458` | The MD-1 learned-embeddings flag is documented as live, but nothing reads it and the documented train command does not exist |  |
| a13-memory-rag-9 | `c9a0c98d1` | long-term.ts still claims to be wired to the Chroma and pg-store tiers, but the M2 trio has no production importer |  |
| a14-citations-college-code-10 | `42bd09177` | scan-arxiv help text and run-report labels state things the code does not do | Operator: DEFAULT_OUTPUT_DIR is a default value. |
| a14-citations-college-code-11 | `ff682c6c5` | Default citation store writes .citations/ at the working directory and the path is not gitignored |  |
| a14-citations-college-code-4 | `ff4ef579b` | skill-creator drift audit depends on a script the npm package does not ship; the failure exits with the code documented as CRITICAL findings |  |
| a14-citations-college-code-5 | `13d899f79` | dacp analyze --milestone passes the milestone name as the history file path; DACP history commands read a file no production code writes |  |
| a14-citations-college-code-6 | `39f0d4a08` | scan-arxiv embedding cache labels every vector with the default model id, including heuristic-fallback vectors |  |
| a14-citations-college-code-8 | `ddf0005f9` | CitationStore.rebuildIndexes() brings removed works back |  |
| a15-retro-computing-10 | `799a43850` | `skill-creator amiga` single mode exits 0 "seam proven" on a detector artifact with zero emittable candidates |  |
| a15-retro-computing-11 | `71f27a13e` | The AGC pack manifest lists five skills that are not in the repository and returns no blocks or widgets |  |
| a15-retro-computing-12 | `96c87f2d1` | uninstallPackage removes empty parent directories with no upper bound, including sysRoot and directories above it |  |
| a15-retro-computing-7 | `fa1cd152b` | Scan depths "standard" and "thorough" promise checksum lookup and emulated scanning that no code path runs |  |
| a15-retro-computing-8 | `8907f5ac7` | Hunk type constants contradict each other and the short-relocation branch reads 32-bit words |  |
| a15-retro-computing-9 | `799a43850` | amiga candidates report evidence-id counts as "occurrences", twice the real count, and the ">= 3 occurrences" filter admits 2 |  |
| b01-gsd-core-12 | `ad8c95751` | /wrap:phase globs unpadded phase directories |  |
| b01-gsd-core-7 | `245091a38` | gsd-guide still teaches the deleted /gsd:research-phase and the legacy workflow path |  |
| b01-gsd-core-9 | `bed02171c` | Preflight and console text validate config keys GSD no longer uses |  |
| c01-skills-format-11 | `8af025a82` | intelligence-investigator describes a snapshot-diff read the script does not do and gives script paths that do not resolve from the session directory |  |
| c04-plugins-mcp-headless-5 | `47c04e782` | sc-config(5) documents a schema the loader rejects |  |
| c04-plugins-mcp-headless-6 | `47c04e782` | packaged CLI docs name binaries and subcommands that do not exist | Deferred: the packages still install the skill-creator man page and completions. |
| c04-plugins-mcp-headless-7 | `47c04e782` | AppStream declared MIT; LICENSE is BUSL-1.1 (package.json says MIT, left for the operator) |  |
| c04-plugins-mcp-headless-8 | `78e1d6633` | distro packaging is frozen at 1.49.5 and is built by nothing |  |
| c04-plugins-mcp-headless-9 | `7bfb5e302` | claude -p client comment overstates what --safe-mode turns off |  |
| c05-changelog-impact-7 | `62a4c9825` | GSD advanced guide recommends a Write(path) allow rule that never matches |  |
| c05-changelog-impact-9 | `f483e3e90` | LLM tiebreaker runs a full-tool claude -p and its comment claims a single response | Operator: the cli_args default in init.mjs. |
| e01-examples-11 | `86c367d09` | The examples README, install.mjs comments and a stable stub agent describe behaviour the code does not have | Operator: the observer stub's status (it decides the default install set). |
| e01-examples-12 | `7c9bc1e79` | Some agent frontmatter values are outside the upstream enums or are fields Claude Code ignores | Operator: permissionMode left in place (behaviour). |
| e02-packs-infra-3 | `3da69a499` | infra runbooks and skills document script flags the scripts reject |  |
| e02-packs-infra-4 | `d678edff8` | The pack move left stale paths: heritage chipset modules, packs/README, and the pack catalog's electronics entry | Operator: the pack-catalog.ts registry entries. |
| e02-packs-infra-5 | `d611975fe` | 46 triggers.files globs in infra skills match no tracked file |  |
| e02-packs-infra-6 | `af781881c` | aminet-mirror skill documents an integrity API with hash checking that does not exist |  |
| e02-packs-infra-7 | `82eed2499` | git-workflow skill points @scripts/ at four scripts that live in src/git/scripts |  |
| e02-packs-infra-8 | `7a3fa0c51` | gource resolve-avatars.sh uses GNU-only grep -oP on a platform its installer supports, and builds file paths from committer names |  |
| g01-tools-release-8 | `f483e3e90` | llm-tiebreaker writes the model's lesson_id straight into an UPDATE without checking it against the batch |  |
| g01-tools-release-9 | `089b3fb77` | adoption-refresh picks its 'prior baseline' by lexical sort, so every refresh since v1.49.1000 diffs against v1.49.999 |  |
| h01-docs-10 | `5c8db4fdb` | CLAUDE.md and DEVELOPMENT.md name npm scripts that do not exist (lint, test:coverage) | Operator: render the root CLAUDE.md (npm run render:claude-md). |
| h01-docs-12 | `a2e9d406c` | Stale status figures and an abandoned lessons-learned index |  |
| h01-docs-7 | `a2e9d406c` | README bootstrap names @opengsd/get-shit-done-redux; installer and update hook use @opengsd/gsd-core |  |
| h01-docs-9 | `58d43968d` | INSTALL.md verification walkthrough leaves a personal test skill behind and uses removed `npm bin -g` |  |
| i01-desktop-tauri-6 | `7a5c507ae` | Four security commands are documented as performing isolation and quarantine work that their bodies do not do |  |
| j01-college-11 | `a3af612f3` | Mapping layer contracts not enforced: schema never applied, a tracked user mapping does not match it, the id pattern is not validated | Deferred: schema-on-load and the artemis user mapping. |
| j01-college-6 | `c76d8166a` | "Math-only sandbox" is false: file-level consts that pass two regexes run through `new Function` with full global scope |  |
| j01-college-7 | `4e68b3c96` | .college -> src boundary gate misses dynamic import() |  |
| j01-college-8 | `ba55df14a` | XREF-01 test claims to check dependency-graph.yaml but compares the edge array with itself | Test-only: no red phase at the current code (a mutated YAML copy fails it). |
| k01a-july-backlog-13 | `1cab7b169` | Memory cluster has unreferenced files without a status header |  |
| k01a-july-backlog-18 | `549a97baa` | Two-Gate advisory status not noted at the bounded-learning entry point |  |
| k01b-open-items-11 | `256f29f6a` | A process-chokepoint denial is swallowed into the heuristic fallback at two call sites |  |
| k01b-open-items-12 | `ddc6140e5` | An invalid SC_LLM_BACKEND is reported as 'Could not read skill' |  |
| k01b-open-items-13 | `2737cd606` | detect-conflicts --llm with SC_LLM_BACKEND=sdk and no key stays heuristic without a warning |  |
| k01b-open-items-14 | `d03f59339` | The routing test section parser ends a section at a ## line inside a code fence |  |
| k01b-open-items-16 | `256f29f6a` | SDK-path tests for the LLM sites read the ambient environment |  |
| k01b-open-items-17 | `b81ec88d6` | Factory tests for 'flag set, no key' do not check that the claude-cli backend was chosen | Test-only: the code was already right, so there was no red phase. |
| k01b-open-items-18 | `4b1833298` | The skill ship --mock branch has no test |  |
| k01b-open-items-19 | `7f6d636f3` | distill.ts still describes its enrichment seam as deferred and names a 'research coprocessor' |  |
| k01b-open-items-20 | `a3946f9d6` | claude-claim-completion class doc still describes the Messages API only |  |
| k01b-open-items-21 | `256f29f6a` | LLMActivationAnalyzer.isAvailable() now returns true without a key, with no change note for library callers |  |
| k01b-open-items-22 | `4f9ad5690` | The untrusted-block delimiter check misses zero-width and full-width forms |  |
| k01b-open-items-23 | `2eceef92e` | The claude -p semaphore applies each caller's own limit to a shared count |  |
| k01b-open-items-8 | `256f29f6a` | The rewrite suggester and the activation analyzer send skill text to a model without the untrusted fence |  |
| k02-lessons-10 | `3cf72e3b5` | T14 step 4 says `git tag v<X>` (lightweight) against the annotated-tag rule |  |
| k02-lessons-14 | `6c898d8bb` | append-story-entry reports a glued entry as missing |  |
| k02-lessons-16 | `0c747d4a4` | install-parity failure gives no remedy |  |
| k02-lessons-18 | `ff4ef579b` | No standalone chokepoint check before the whole suite |  |
| k02-lessons-19 | `34a5e36f4` | Adoption scan ignores tests/ as an importer root |  |
| l01-dependencies-7 | `8eb5e5422` | TokenCounter labels a cached estimate as high confidence |  |

## Needs the operator

Found on re-verification:

| ID | Finding | Why |
|---|---|---|
| a02-orchestration-11 | Role schema rejects fable/full model IDs and YAML-list tools; role list silently drops such roles | The fix accepts input that is dropped today. |
| a06-integration-11 | The pre-flight gate hardcodes main and dev although install detects and stores the branch names | The file is a git gate (src/git/gates). |
| a08-intelligence-4 | Two browser-mode IPC calls can never succeed, contradicting the 'behaviour is identical' claim | The fix makes two browser-mode commands succeed that fail today, and it needs a new KB store method. |
| l01-dependencies-5 | better-sqlite3 is declared both optional and dev; the lockfile marks it dev and non-optional with engines stopping at 25.x, so npm ci is expected to fail on Node 26 | Needs a lockfile regeneration (npm install). |
| q01-tests-ci-8 | tsconfig compiles every test file into the published dist/ | Excluding tests from the build tsconfig needs a separate test tsconfig wired into the gate and CI. |
| q01-tests-ci-9 | postinstall '\|\| true' fails under cmd.exe, breaking a Windows install without bash | The postinstall script installs the tracked git hooks. |
| a12-safety-staging-4 | Input-handling or access defect; the details stay in the private review register until it is fixed. | Policy choice; the details stay in the private register. |
| a15-retro-computing-6 | The size check rejects nearly every package the INDEX lists in megabytes | The fix widens the integrity check. |
| b01-gsd-core-4 | The four tracked vendored GSD commands are never installed and target a retired surface | Delete the vendored files or install them: a choice. |
| k01b-open-items-15 | The routing test 'exact match' normalises the reply more than the notes say | The wrong wording is only in the shipped v1.49.1134 notes; correct it in the next notes. |
| k01b-open-items-34 | Two of three named descriptions do not cite this month's paper (no room under 1024) | Adding the citation means trimming the descriptions of published skills. |
| q01-tests-ci-7 | Tracked bats, shell and playwright tests run in no lane; bootstrap.bats points at a file that does not exist | Path fixed to scripts/bootstrap.sh in the working tree, not committed: bats is not installed here, so it was never run. |

Excluded by path (the fix rule's operator classes), not re-verified:

| ID | Finding |
|---|---|
| a07-knowledge-3 | Dev-session memories are labelled project 'gsd-skill-creator' whatever repository they come from |
| a07-knowledge-7 | Stale default memory directory for the dev-memory path in the help text and the hook header |
| a07-knowledge-8 | The flight recorder reads duration_ms from inside tool_response; upstream sends it as a top-level PostToolUse field |
| c01-skills-format-10 | Doctor documentation claims a 'Use when' check and an always-advisory exit the code does not have |
| c01-skills-format-7 | Description bound: 1,024 is the spec/upload limit, not a Claude Code one, and nothing checks the 1,536 listing cap |
| c02-agents-teams-10 | 16 agents and the forger template use colour values outside the upstream set |
| c02-agents-teams-8 | Three vendored gsd-core agents depend on AskUserQuestion, which is withheld from every subagent |
| c02-agents-teams-9 | uc-* observatory agents point at the parked v1.50 source layout and at scripts that do not exist on dev |
| c03-hooks-settings-10 | Hook comments, manifest descriptions and hooks/README contradict the registrations |
| c03-hooks-settings-12 | Vendored hooks read the pre-rename GSD VERSION path and suggest deprecated /gsd: colon commands |
| c03-hooks-settings-8 | Guards return the deprecated top-level decision:block form for PreToolUse, and the test pins it |
| e01-examples-10 | document-builder runs in a worktree, which cannot see or keep the gitignored documents it edits |
| g01-tools-release-11 | Docs and comments that do not match the code (regen-history-md, ship-sync / update-state-md-on-ship, dead CLAUDE.md pointers) |
| g01-tools-release-12 | pre-tag-gate.test.sh and install-git-hooks.test.sh run nowhere, and the coverage guard only scans *.test.mjs |
| h01-docs-11 | Hook-authoring guidance contradicts itself and the shipped hook config |
| j01-college-10 | CONCEPT-AUTHORING.md states rules that the tree and the commit hook do not follow |
| j01-college-9 | The 85% coverage thresholds for .college are configured but never run |
| k01a-july-backlog-14 | Uninstall leaves injected extension markers in host-owned agent files |
| q01-tests-ci-5 | The Windows EPERM flake has a code cause: atomic-rename writers have no retry, and a test pins concurrent saves |
| q01-tests-ci-6 | Input-handling or access defect; the details stay in the private review register until it is fixed. |

From the review rounds:

- `src/chips/claude-cli-text.ts`: a call with limit 1 can wait while calls with larger limits keep taking the free slots. No caller in `src/` passes a limit today. Strict FIFO would reverse the k01b-open-items-23 fix, so the trade-off is only documented in a comment.
- `extra/linux/com.gsd.os.appdata.xml` says BUSL-1.1, which matches `LICENSE`, but `package.json` says MIT. Neither file was changed.
- `src/chipset/harness-integrity.ts` (a04-cartridge-chipset-6) is stricter now: Bash, Agent and Task matchers no longer count as covering MCP tool results. This repo's settings still pass, but a CI-run check got tighter.
- `scripts/append-story-entry.mjs` (k02-lessons-14) changes only a message in the story gate; `docs/T14-SHIP-SEQUENCE.md` (k02-lessons-10) now says annotated tags, which matches the standing rule. Both touch release procedure.
- `project-claude/commands/gsd-dashboard.md`, `project-claude/commands/gsd-preflight.md`, `project-claude/commands/wrap/phase.md` and four project skills got text corrections. Two skills' triggers were rewritten because the pre-commit frontmatter doctor rejected triggers that repeated the description. The installed copies in `.claude/` are not redeployed, so install-parity fails locally until they are. To redeploy, run `node project-claude/install.cjs --only <target> --force` for each target the test names, and `npm run render:claude-md` for CLAUDE.md.
- `src/initialization/dependency-checker.test.ts` (a06-integration-12): the only test of the createRequire fix is skipped on Node 22.0 to 22.17, which the engines floor still allows.
- `src/detection/pattern-analyzer.ts` (a03-learning-11): patterns whose slug is longer than 30 characters now get ids with a hash suffix, so a suggestion already dismissed under its old id is offered once more.

## Deferred

Found on re-verification:

| ID | Finding | Why |
|---|---|---|
| a12-safety-staging-9 | dependency-auditor reports an outage as a clean scan and caches it until the manifest changes; the optional dry-run result is thrown away | Telling "lookup failed" apart from "clean" needs a type change. |
| a14-citations-college-code-7 | branches/commit never checks the trunk against parentHash; a trunk edit made during an A/B run is overwritten without a diagnostic | Needs a design call on the commit outcome type. |
| e02-packs-infra-10 | 31 top-level SKILL.md names differ from their directory, and one SKILL.md has no frontmatter | Renaming changes skill identity. |
| e02-packs-infra-9 | infra agents use a color form outside the documented values, and preload skills that are not loadable skills | Needs a choice on the infra agent and skill layout. |
| i01-desktop-tauri-7 | The SCRIBE dashboard window cannot load its bundled files and always falls back to a dev server URL | Needs an asset-protocol decision or a build copy step, and an app build to test. |
| k01a-july-backlog-12 | User-facing GSD command names use the colon form that upstream calls unregistered | The colon form is canonical by design (src/orchestrator/command-name.ts). |
| k01a-july-backlog-5 | No GSD version compatibility gate | Needs a decision on which GSD versions are supported. |
| k02-lessons-6 | Subagent read-check script lives only in an ignored campaign directory | Moving check-reads.mjs into tools/ is a new script with its own test lane. |

Effort M:

| ID | Finding |
|---|---|
| a01-cli-11 | Handlers take the first non-dash argument as the skill name, so a flag value placed first is used instead |
| a01-cli-12 | July CLI-7 and CLI-5 are still open: `--version` anywhere wins, and `--help` is not uniform |
| a02-orchestration-3 | ROADMAP parser drops letter-variant and bracket phase ids; an open phase can read as milestone-end |
| a06-integration-10 | The contribute workflow targets a placeholder repository, reports success without a PR, and pushes main to the upstream URL (unwired) |
| a06-integration-9 | The passive-monitoring scanner has no caller, can miss saving its baseline, and does not parse the current roadmap format |
| a08-intelligence-3 | The analyzer-to-KB seam is unwired and type-incompatible with KBStore, and its failure mode would be silent |
| a10-site-atlas-4 | Template engine lacks constructs the shipped templates use (nested iteration, inverted sections, same-name guard) and re-interpolates page content |
| a15-retro-computing-5 | The download, scan and install stages do not compose: status, localPath and state location disagree between modules |
| c01-skills-format-9 | SKILL-FORMAT.md, called normative by skill-forge, does not describe the frontmatter the corpus and the wizard use |
| i01-desktop-tauri-5 | The MCP host cannot complete a tool call: every server is quarantined, nothing promotes it, and the "persistent" registry is never loaded |
| j01-college-4 | XREF-05 invariant (no dependency cycles, depth <= 4) fails across the live graph; DepChainValidator never runs on it |
| j01-college-5 | .college is in no tsconfig, so the guide's binding type contracts are unchecked; 28 concepts use panel keys outside PanelId |
| k01a-july-backlog-7 | Learn-time generators emit artifacts that would fail repo conventions |
| k01a-july-backlog-8 | Destructive CLI commands have no invocation tests |
| k02-lessons-12 | 24 .college cohort tests resolve dept-local links against hand-written arrays |
| k02-lessons-20 | college/flywheel concept loading from built CLI depends on uncompiled .college sources |
| k02-lessons-8 | skill ship gates omit the harness-integrity line check |
| a11-mcp-mesh-9 | Input-handling or access defect; the details stay in the private review register until it is fixed. |

Default-off substrate units (a16 to a18):

| ID | Finding |
|---|---|
| a16-engines-sim-10 | spatial-awareness SKILL.md presents simulated hardware as passing physical I/O |
| a16-engines-sim-11 | gap-radar's module comment contradicts itself about the third coverage signal |
| a16-engines-sim-6 | The teach CLI cannot name a target skill, so the ME-4 warning is always the 'unknown' warning and the described interactive gate does not exist |
| a16-engines-sim-9 | Sensoria help and docs point users to .claude/settings.json, which the repo's own settings reader calls schema-strict, and document a theta setting that nothing reads |
| a17-substrates-1-10 | `ab status`/`ab list` read a state file nothing writes; docs describe CLI features that do not exist |
| a17-substrates-1-11 | The stochastic-selection flag has no production effect though docs list the module as live |
| a17-substrates-1-3 | `--apply` writes a root-level `output_structure` frontmatter key that upstream packaging rejects and the repo's format puts under metadata.extensions |
| a17-substrates-1-6 | `skill-creator rep-audit --enable` never loads embeddings and always reports OK |
| a17-substrates-1-8 | TelemetryEventStore stages rewrites in os.tmpdir() and renames across volumes (EXDEV), and prunes outside its write queue |
| a17-substrates-1-9 | Telemetry write side is unwired: no production code writes the event store the flywheel reads |
| a18-substrates-2-3 | sigreg, skill-isotropy and mission-world-model are documented as flag-gated, but nothing reads the flag, and the documented snippet has the wrong key path |
| a18-substrates-2-4 | The convergent reader says five modules share it; none does, and its tuning values are never read |
| a18-substrates-2-5 | module-reachability counts import type as reach, so ricci-curvature-audit is reported live with no runtime path |
| a18-substrates-2-6 | The lyapunov flag is documented in .claude/settings.json, where it is ignored whenever the dedicated file exists |
| a18-substrates-2-7 | The stackelberg innerGridSteps setting is parsed and documented as an override but never used |
| a18-substrates-2-8 | anytime-valid e-process accepts observations outside [-1, 1] and always reports type1Bound.satisfied: true |

## Process gaps (no code fix)

| ID | Finding |
|---|---|
| k01b-open-items-27 | The release-history refresh graded v1.49.1134 D (68) and its drift warning was not followed up |
| k01b-open-items-28 | The lesson tracker is keyword-classified and docs/lessons-learned.md has not changed since February |
| k01b-open-items-30 | Paper bodies were not read; every paper claim rests on its abstract |
| k01b-open-items-31 | The second reader's discrimination is not established |
| k01b-open-items-32 | The 567 papers triage dropped were read once, by the smaller model tier |
| k01b-open-items-33 | 49 critique warnings on the ten shipped skills were not applied |
| k01b-open-items-35 | The alignment baseline is about 137 Claude Code patch releases behind |
