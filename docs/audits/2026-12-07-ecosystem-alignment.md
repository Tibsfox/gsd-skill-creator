# Ecosystem alignment, December 2026

Date: 2026-12-07. Baseline: v1.49.1134 (`24ab693ee`). Ships in v1.49.1135.

This is a full re-review of the repository against the current Claude Code, gsd-core and Node releases. It also covers the open items carried from earlier campaigns and the lessons recorded in release history. It replaces the July 2026 alignment as the current record. The detailed review register (failing inputs, evidence, verdict notes) is kept outside the repository.

## Summary

- **Review.** 35 review units covered the code, skills, agents, hooks, examples, docs, tools, tests, desktop and dependencies. They produced 423 findings, which merged to 359 canonical findings.
- **Verification.** Every finding above low severity (156) was checked again by a second agent on a different model: 132 confirmed, 23 partly confirmed, 1 refuted. Low-severity findings were not verified and are marked so below.
- **Fixed in this milestone: 51 canonical findings**, in the commits from `24ab693ee` to the v1.49.1135 release. Each fix was written test-first: failing tests were confirmed red at the baseline, then green after the fix, followed by `tsc`, `cargo check` and the full suite. One fix is partly blocked: the hook half of b01-gsd-core-1 needs the vendored `gsd-check-update.js` to change upstream.
- **Guard changes approved by the operator** (2026-12-07). The four policy PreToolUse guards fail closed. The installer now replaces the hook entries it owns. The self-modification guard judges the path an action really hits. The response-scan hook no longer warns on the harness envelope or on emoji. Details are in "Guards" below.
- **Node.** The floor is now Node 22 (`engines >=22.0.0`, README and docs). tree-sitter moved to 0.25.1 so `npm ci` works on Node 24. CI has a staged Node 24 leg.
- **Left as a workplan:** 34 operator decisions, 20 guard or policy items not yet approved, 33 security items (generic lines only), 35 high or medium items, 185 low items, and 5 items from the ship review (four low, one medium).
- **Release-history lessons.** 11,918 lessons are still marked "investigate". Of the 11,390 distinct ones, 6,191 were in triaged groups (the agents classed 6,178 of them) against the current tree; the rest were not. In the triaged part, 197 recurring engineering and release-pipeline statements were found: 55 enforced by code, 73 written down but not enforced, 62 not addressed, 7 obsolete. See "Release-history lessons".

## Method

1. **Settled baseline.** The register of what earlier campaigns already decided or fixed was checked against the tree before review. It corrected two stale claims: skill promotion has been wired since v1.49.1128, and the 47 dogfood tests exist.
2. **Upstream facts.** The current Claude Code documentation and changelog (2.1.333 installed, 2.1.337 latest) and gsd-core 1.24.0 were fetched and digested into one reference page that reviewers cited from.
3. **Review.** 35 units, each given a file list and asked to read whole files, cite `file:line` and quote evidence. Reviewers ran on two models (recorded per unit below), and the units hit by a usage limit were resumed on the other model. Each of the 32 area units was capped at 12 findings; the three register units (July backlog, lessons, open items) were not capped.
4. **Deduplication.** 423 raw findings were merged to 359, keeping each duplicate's ID on the canonical entry.
5. **Verification.** A second agent re-checked each finding above low severity, on a different model from its reviewer.
6. **Fix rule.** A confirmed finding was fixed in this milestone when the fix was small and testable and did not change a Claude Code hook guard, a release gate or an operator decision. Security fixes inside `src/` (for example refusing symlinks or redacting output) counted as ordinary fixes. The hook-guard changes went to the operator first, and the Node floor followed the operator's choice.
7. **Lessons.** The release-history lesson table was exported read-only, embedded with the local MiniLM model, clustered (k-means, 48 clusters) and triaged by agents against the current tree.

### Coverage

Coverage is **sampled, not complete**. "Read whole" is the number of files the unit read in full; "Skimmed" were read in part. Seventeen units reached the 12-finding cap, so more findings likely remain in them: a04-cartridge-chipset, a03-learning, a01-cli, a06-integration, a05-skill-artifact-code, a02-orchestration, a09-dashboard, a14-citations-college-code, a12-safety-staging, a10-site-atlas, a15-retro-computing, b01-gsd-core, c03-hooks-settings, c01-skills-format, e01-examples, g01-tools-release, h01-docs.

| Unit | Area | Files in scope | Read whole | Skimmed | Findings | Reviewer model |
|---|---|---|---|---|---|---|
| a01-cli | A code | 232 | 29 | 29 | 12 (cap) | fable |
| a02-orchestration | A code | 220 | 67 | 4 | 12 (cap) | opus |
| a03-learning | A code | 266 | 39 | 21 | 12 (cap) | fable |
| a04-cartridge-chipset | A code | 257 | 40 | 25 | 12 (cap) | fable |
| a05-skill-artifact-code | A code | 264 | 66 | 8 | 12 (cap) | fable |
| a06-integration | A code | 203 | 79 | 5 | 12 (cap) | fable |
| a07-knowledge | A code | 409 | 23 | 13 | 8 | opus |
| a08-intelligence | A code | 250 | 24 | 21 | 10 | opus |
| a09-dashboard | A code | 194 | 29 | 20 | 12 (cap) | opus |
| a10-site-atlas | A code | 241 | 85 | 29 | 12 (cap) | fable |
| a11-mcp-mesh | A code | 255 | 33 | 10 | 10 | fable |
| a12-safety-staging | F security | 246 | 56 | 11 | 12 (cap) | fable |
| a13-memory-rag | D memory | 202 | 26 | 12 | 11 | opus |
| a14-citations-college-code | D memory | 215 | 55 | 20 | 12 (cap) | fable |
| a15-retro-computing | A code | 275 | 51 | 77 | 12 (cap) | fable |
| a16-engines-sim | A code | 304 | 31 | 8 | 11 | opus |
| a17-substrates-1 | A code | 224 | 38 | 8 | 11 | opus |
| a18-substrates-2 | A code | 118 | 33 | 19 | 8 | opus |
| b01-gsd-core | B gsd-core | 87 | 27 | 11 | 12 (cap) | opus |
| c01-skills-format | C Claude Code | 138 | 14 | 100 | 12 (cap) | opus |
| c02-agents-teams | C Claude Code | 49 | 17 | 32 | 10 | opus |
| c03-hooks-settings | C Claude Code | 48 | 35 | 4 | 12 (cap) | opus |
| c04-plugins-mcp-headless | C Claude Code | 28 | 23 | 0 | 9 | opus |
| c05-changelog-impact | C Claude Code | 49 | 13 | 36 | 9 | opus |
| e01-examples | E artifacts | 1828 | 58 | 100 | 12 (cap) | opus |
| e02-packs-infra | E artifacts | 991 | 16 | 132 | 10 | opus |
| g01-tools-release | G tooling | 346 | 29 | 15 | 12 (cap) | opus |
| h01-docs | H docs | 6972 | 14 | 8 | 12 (cap) | opus |
| i01-desktop-tauri | I desktop | 558 | 32 | 26 | 8 | opus |
| j01-college | J college | 2571 | 18 | 27 | 11 | opus |
| k01a-july-backlog | register re-check | 60 | 5 | 61 | 20 | opus |
| k01b-open-items | register re-check | 107 | 8 | 90 | 35 | opus |
| k02-lessons | K lessons | 68 | 11 | 57 | 21 | opus |
| l01-dependencies | L dependencies | 6 | 21 | 8 | 7 | opus |
| q01-tests-ci | A quality | 389 | 10 | 7 | 10 | opus |

## Upstream changes that matter here

### Versions
- Claude Code installed at review time: 2.1.333; npm latest 2.1.337. The last alignment (2026-07-06) was written against about 2.1.196.
- @opengsd/gsd-core: npm latest 1.24.0; the July review used 1.7.0-rc.3. At review time: user-global install manifest says 1.21.0; the repo-local .claude/get-shit-done/ is an install from 2026-05-23 with VERSION 1.0.0.
- Node: package.json engines was ">=18.0.0" at review time (now ">=22.0.0"); CI ran 22 only.

### Claude Code
- Models: aliases now resolve to the 5.x family (opus to Opus 5.5, sonnet to Sonnet 5.5, haiku to Haiku 5.5, fable to Fable 5.2); the default is Opus 5.5. At review time tracked source named only 4.x and 3.x identifiers; fixed in this milestone (`src/chips/claude-sdk-models.ts`). Thinking cannot be turned off on the 5.5 models; effortLevel takes low/medium/high/xhigh.
- Skills: 20 frontmatter fields are documented, 14 of them Claude Code extensions beyond the six agentskills.io fields; `name` sets the slash command; the listing truncates description + when_to_use at 1,536 characters per entry (now a setting) and the whole listing has a budget of 1% of the context window, dropping least-invoked descriptions first; outside Claude Code (claude.ai upload, Skills API) any extension field is a hard error; .claude/commands/ is the older format; some names are reserved or have special behaviour.
- Subagents: `tools` accepts a comma-separated string or a YAML list; nine tools are withheld from every subagent; frontmatter permissionMode is overridden in several parent modes; subagents start in the background by default; nesting depth three; new frontmatter fields.
- Hooks: 34 events (new since July include PreSkillShellCommand, PreModelSwitch, PostModelSwitch, Interrupt); handler field `onFailure: block`; a PreToolUse hook that times out does NOT block the call; `once` only in skill frontmatter; suppressOutput is inert; the top-level PreToolUse decision/reason form is deprecated; -p and SDK sessions run a repository's committed hooks without a trust dialog; a Bash matcher also fires for Monitor commands; in Code Mode tool calls arrive from scripts.
- Settings and permissions: Write(path), Grep(path), Glob(path) permission rules are accepted but never match (use Edit(path) / Read(path)); interactive sessions start in auto mode; -p starts in Manual and denies anything that would prompt; project settings cannot set defaultMode auto or bypassPermissions; writes to .claude, .git, .mcp.json are protected paths; several settings keys were removed or renamed.
- Plugins: plugin.json is optional; `claude plugin eval` and `claude plugin validate` exist; plugin names with certain prefixes are reserved; mods are in-process hook modules.
- MCP and memory: AGENTS.md is read directly when no CLAUDE.md exists; MCP servers can provide skills; trust rules for .mcp.json helpers tightened.
- Headless, CLI, tools, env: the `claude -p` flags, output formats, tool list and environment variables changed; some variables and the TaskOutput tool were removed.

### gsd-core 1.24.0
- engines.node is >=24.
- Install detection: the version file is <configDir>/gsd-core/VERSION (plain text), trusted together with gsd-core/workflows/update.md; gsd-file-manifest.json (manifestVersion 2) carries version, runtime and scope. The plugin channel writes no VERSION.
- Command names: the registered form is /gsd-<name>; the colon form /gsd:<name> is called unregistered and was deprecated in 1.15.0; the plugin form is /gsd-core:gsd-<name>. /gsd-add-phase, /gsd-insert-phase and /gsd-add-backlog were absorbed into phase and capture.
- 72 commands, 72 skills, 36 agents; workflows are split into fragments; workflows call the gsd_run launcher, not gsd-tools on PATH; gsd-tools rejects unknown flags.
- Config: several .planning/config.json keys recorded in July no longer exist; many were added; the Gemini runtime was removed.
- The installer prunes every gsd- prefixed file in a shared .claude/agents and local commands/ before copying.


## Fixed in this milestone

| ID | Severity | Finding | Files |
|---|---|---|---|
| a03-learning-2 | high | Retention sweep deletes every record whose timestamp is an ISO string, which is what the shipped post-commit hook and skill write | `src/observation/retention-manager.ts`, `src/observation/jsonl-compactor.ts` |
| a09-dashboard-1 | high | `skill-creator dashboard clean` deletes tracked, hand-authored dashboard pages | `src/cli/commands/dashboard.ts`, `project-claude/commands/gsd-dashboard.md` |
| a13-memory-rag-1 | high | LOD 200 and LOD 300 share one directory with no file ownership; a recall can empty a memory file and rewrite MEMORY.md | `src/memory/service.ts`, `src/memory/service.ts` |
| b01-gsd-core-1 | high | GSD install detection keys on get-shit-done/VERSION, a path gsd-core 1.24 never writes | `src/orchestrator/discovery/discovery-service.ts`, `src/orchestrator/discovery/discovery-service.ts` |
| l01-dependencies-1 | high | The SDK backend of three LLM features calls retired or unlisted model IDs, and the failure is silently replaced by heuristics | `src/activation/llm-activation-analyzer.ts`, `src/conflicts/rewrite-suggester.ts` |
| a01-cli-1 | medium | Two CLI commands build a shell string from argv and run it with execSync | `src/cli/commands/pic2html.ts`, `src/cli/commands/retro.ts` |
| a01-cli-5 | medium | `simulate` documents `--batch <file>`, `--threshold <n>` and `--scope` but parses only `--batch=` and `--threshold=` | `src/cli/dispatch.ts`, `src/cli/help.ts` |
| a02-orchestration-2 | medium | Exact-match routing skipped by the hyphen/colon fix; never matches hyphen-named commands or the registered /gsd-<name> form | `src/orchestrator/intent/exact-match.ts`, `src/cli/commands/orchestrator.ts` |
| a02-orchestration-4 | medium | config validate rejects upstream effort object; workflow: null makes parseConfig discard the whole config | `src/orchestrator/state/config-validator.ts`, `src/cli/commands/config-validate.ts` |
| a02-orchestration-7 | medium | Work-state file with one invalid field is silently replaced by a fresh state on queue-add or workflow start | `src/orchestrator/work-state/work-state-reader.ts`, `src/orchestrator/work-state/queue-manager.ts` |
| a03-learning-5 | medium | One shared session cache file is overwritten by every SessionStart and never checked against the ending session | `src/observation/session-observer.ts` |
| a04-cartridge-chipset-1 | medium | scaffold-companions write guard is lexical: a symlinked companion directory in a cartridge writes outside it | `src/cartridge/scaffold-companions.ts`, `src/validation/path-safety.ts` |
| a04-cartridge-chipset-2 | medium | harness-integrity reports that PreToolUse hooks "will block on failure"; upstream says a failing or timed-out hook does not block | `src/chipset/harness-integrity.ts` |
| a05-skill-artifact-code-2 | medium | Generated agent files carry unquoted descriptions; the default cluster description is invalid YAML | `src/agents/cluster-detector.ts`, `src/agents/agent-generator.ts` |
| a06-integration-6 | medium | Secret redaction misses Anthropic keys, fine-grained GitHub tokens and opaque bearer tokens | `src/discovery/discovery-safety.ts`, `src/discovery/session-parser.ts` |
| a06-integration-7 | medium | `git work --worktree` cannot work in the built ESM CLI | `src/git/core/branch-manager.ts`, `scripts/postbuild.mjs` |
| a08-intelligence-1 | medium | The browser-mode IPC bridge runs state-changing commands for any POST, with no origin, content-type or command-name check | `src/intelligence/dashboard-bridge.ts`, `src/intelligence/dashboard-bridge.ts` |
| a08-intelligence-2 | medium | KBStore's connection cache closes handles that the atlas caches and in-flight callers still hold, and evicts first-in rather than least-recently-used | `src/intelligence/kb/store.ts`, `src/intelligence/kb/store.ts` |
| a09-dashboard-3 | medium | The index page renders git commit subjects, staging-queue entries and topology labels raw, against the repo's own XSS test contract | `src/dashboard/activity-feed.ts`, `src/dashboard/staging-queue-panel.ts` |
| a09-dashboard-5 | medium | The budget gauge and the topology "skills" read .claude/commands, so the gauge is always empty and the installed skills never appear | `src/dashboard/generator.ts`, `src/dashboard/generator.ts` |
| a09-dashboard-6 | medium | Flag values are taken as the subcommand, so two of the help's own examples exit 1 | `src/cli/commands/dashboard.ts`, `src/cli/commands/dashboard.ts` |
| a11-mcp-mesh-2 | medium | install_skill trusts manifest.name as a path; "." merges the whole archive into the skills directory unvalidated | `src/mcp/skill-installer.ts`, `src/mcp/skill-installer.ts` |
| a11-mcp-mesh-3 | medium | Gateway scope enforcement checks only the first tools/call in a JSON-RPC batch | `src/mcp/gateway/server.ts`, `src/mcp/gateway/server.ts` |
| a12-safety-staging-2 | medium | FileLock gives the lock to two processes: a lockfile that exists but is not yet written is treated as corrupt and deleted | `src/safety/file-lock.ts`, `src/safety/file-lock.ts` |
| a13-memory-rag-2 | medium | Deprecation never reaches PostgreSQL: the PgStore upsert does not update valid_to, provenance, tags, type or confidence | `src/memory/pg-store.ts`, `src/memory/pg-store.ts` |
| a14-citations-college-code-1 | medium | scan-arxiv score cache is shared between the embedding-only and LLM backends, so --rank after a default run never calls the judge | `src/scan-arxiv/ranker.ts`, `src/scan-arxiv/ranker.ts` |
| b01-gsd-core-6 | medium | Wrapper commands name a non-existent /gsd:set-profile, read an undeclared config key, and spawn a non-existent agent type | `project-claude/commands/wrap/execute.md`, `project-claude/commands/wrap/execute.md` |
| c01-skills-format-4 | medium | image-to-mission runs as context: fork, so the forked subagent never sees the user's images or creator context | `project-claude/skills/image-to-mission/SKILL.md`, `project-claude/skills/image-to-mission/SKILL.md` |
| c01-skills-format-5 | medium | Five tracked triggering fixtures fail the repo's own four-section contract | `project-claude/skills/goal-ambiguity-gate/triggering.test.md`, `project-claude/skills/memory-hubness-gate/triggering.test.md` |
| c03-hooks-settings-11 | medium | Path guards pass quoted Bash targets: self-mod-guard ignores any quoted path, and gsd-config-guard covers only file tools on settings.json | `project-claude/hooks/self-mod-guard.js`, `project-claude/hooks/gsd-config-guard.js` |
| c05-changelog-impact-1 | medium | Policy PreToolUse hooks registered without onFailure: block, so a crash or timeout lets the call through | `project-claude/settings-hooks.json`, `project-claude/settings-hooks.json` |
| c05-changelog-impact-3 | medium | Skill schema rejects yes/no/on/off frontmatter booleans that Claude Code accepts | `src/validation/skill-validation.ts`, `src/validation/skill-validation.ts` |
| e01-examples-3 | medium | July fixes C6, C7 and the create-* follow-up reached only the project-claude copies, not the examples twins | `examples/skills/gsd/gsd-workflow/SKILL.md`, `examples/skills/gsd/gsd-workflow/references/command-routing.md` |
| e01-examples-4 | medium | Three GSD examples instruct a Claude co-author trailer that the project commit hook rejects | `examples/agents/gsd/gsd-health-checker/AGENT.md`, `examples/agents/gsd/gsd-plan-optimizer/AGENT.md` |
| e01-examples-6 | medium | Example skills place skills under commands/ and give project skills precedence over user skills, the reverse of upstream | `examples/skills/workflow/skill-integration/SKILL.md`, `examples/skills/gsd/gsd-workflow/SKILL.md` |
| e01-examples-9 | medium | Duplicate artifact names make install drop or overwrite artifacts, and validate.mjs does not detect them | `examples/agents/environmental/carson/AGENT.md`, `examples/agents/geography/carson/AGENT.md` |
| e02-packs-infra-1 | medium | 131 test files in this unit run in no lane; 38 electronics tests stopped running when the pack left src/ | `vitest.config.ts`, `vitest.tools.config.mjs` |
| e02-packs-infra-2 | medium | deploy-mods.sh aborts with exit 127 on every non-dry-run run, and evals API-supplied strings | `infra/scripts/deploy-mods.sh`, `infra/SPECULATIVE-INVENTORY.md` |
| g01-tools-release-4 | medium | The release-history refresh reports a failed pipeline as success (the wrapper misreads exit 1, and refresh.mjs counts a killed step as passed) | `scripts/release-history-refresh.sh`, `tools/release-history/refresh.mjs` |
| h01-docs-4 | medium | Docs give removed/renamed Claude Code surfaces as workarounds: /agents wizard, --agents <name>, TaskOutput, Task | `docs/OFFICIAL-FORMAT.md`, `docs/OFFICIAL-FORMAT.md` |
| i01-desktop-tauri-2 | medium | The intelligence and atlas dashboards cannot reach their 32 Tauri commands: the client detects window.__TAURI__ but withGlobalTauri is false | `src-tauri/tauri.conf.json`, `src/intelligence/ipc.ts` |
| i01-desktop-tauri-4 | medium | The Claude session monitor checks tmux window names as session targets, so it reports every running session as stopped | `src-tauri/src/claude/monitor.rs`, `src-tauri/src/claude/session.rs` |
| j01-college-2 | medium | Concept parser takes the first `id:` in the file, so 11 mind-body concepts register under tradition ids and are lost | `.college/college/college-loader.ts`, `.college/departments/mind-body/concepts/breath/box-breathing.ts` |
| j01-college-3 | medium | DEPARTMENT.md entry points are unchecked: 12 departments name no existing concept, and `college explore <dept>` fails for 24 of 45 | `.college/college/college-loader.ts`, `.college/college/explorer.ts` |
| k01b-open-items-2 | medium | The response-scan hook fires on almost every harness Poll result and runs twice per call | `project-claude/hooks/gsd-response-scan.cjs`, `project-claude/hooks/gsd-response-scan.cjs` |
| k01b-open-items-3 | medium | The installer settings merge only adds, so stale and renamed hook entries survive upgrades | `project-claude/install.cjs`, `.claude/settings.json` |
| k02-lessons-1 | medium | skill-creator list and every SkillIndex reader never see skills added after the index file was written | `src/storage/skill-index.ts`, `src/storage/skill-index.ts` |
| l01-dependencies-4 | medium | Node floor: engines and the README say 18, npm ci on 18 is refused, 20 is end-of-life and loses local embeddings, and CI runs only 22 | `package.json`, `README.md` |
| q01-tests-ci-3 | medium | config/ is not in package files, so skill create or update throws in an installed copy | `package.json`, `src/validation/reserved-names.ts` |
| k01b-open-items-6 | low | The self-modification guard treats any path containing .claude/skills as protected, scratch copies included | `project-claude/hooks/self-mod-guard.js`, `project-claude/hooks/self-mod-guard.js` |
| k02-lessons-17 | low | Five legacy mock triggering records still tracked; status file not gitignored | `project-claude/skills/gsd-preflight/.triggering-status.json`, `project-claude/skills/gsd-workflow/.triggering-status.json` |

Blocked: the hook half of b01-gsd-core-1 (raw finding k01a-july-backlog-1). Detection in `src/` is fixed, but `project-claude/hooks/gsd-check-update.js`, which is vendored from gsd-core, still reads the pre-rename version path.

## Guards

Approved by the operator on 2026-12-07 and shipped in this milestone:

- **Fail closed** (c05-changelog-impact-1). validate-commit, gsd-config-guard, self-mod-guard and git-add-blocker are registered with `onFailure: block` and a 30 s timeout. A guard that cannot start, crashes or times out now blocks the call. Each guard refuses input it cannot read and allows well-formed calls it does not judge. Every hook command in the project-claude settings files runs from `"$CLAUDE_PROJECT_DIR"/.claude/hooks`. Three SessionStart entries in the installed settings that project-claude does not register (gsd-check-update, gsd-restore-work-state, gsd-inject-snapshot) still use a relative path; they were left alone.
- **Installer merge** (k01b-open-items-3). `install.cjs` replaces the hook entries it owns instead of only adding new ones, removes duplicates, and drops owned entries for events the source no longer registers. Hooks it does not own are left alone. The installed settings now register each guard once; the duplicate relative-path entries and the stale SubagentSpawn block are gone.
- **Self-modification paths** (c03-hooks-settings-11, k01b-open-items-6). self-mod-guard normalises quotes, escapes, `~`, `$HOME` and `$CLAUDE_PROJECT_DIR`, follows `cd`, and decides by the path the action targets. A quoted target can no longer pass, and a `.claude` directory outside the project and user roots is no longer blocked. Bash writes to settings files are judged by self-mod-guard; gsd-config-guard judges the file tools. The test now renders each case in many surface forms (602 cases).
- **Response scan** (k01b-open-items-2). The exact harness envelope line at the start of a Poll result is removed before matching, an emoji followed by U+FE0F is no longer counted as invisible text, and a second run for the same tool call stays silent.

Open points from the guard work:

- `onFailure: block` comes from the Claude Code 2.1.295+ documentation. The tests check that the field is set; the client's behaviour on a real timeout was not exercised.
- The guard keeps an older, simpler check (the "floor") beside the new path reader, and the two disagree on some command forms. Whether to align them is an operator call.
- Some command forms are still outside what the guard canonicalises; they are listed in the private review register.

Guard and policy items not approved this time (they stay in the workplan):

| ID | Severity | Effort | Category | Verdict | Finding | Files |
|---|---|---|---|---|---|---|
| c02-agents-teams-2 | high | S | bug | confirmed | flight-ops pushes and tags on lab-director approval, contradicting lab-director's G3 operator-only boundary | `project-claude/agents/flight-ops.md`, `project-claude/agents/lab-director.md` |
| e01-examples-1 | high | M | bug | confirmed | hook-recipes ships safety hooks that never block anything | `examples/skills/patterns/hook-recipes/SKILL.md` |
| i01-desktop-tauri-1 | high | S | bug | confirmed | The terminal window fails whenever tmux is installed, because pty_open's shell allowlist rejects "tmux" | `src-tauri/src/commands/pty.rs`, `src-tauri/src/tmux/session.rs` |
| a03-learning-6 | medium | M | gap | partly | Cumulative-drift halt and rollback depend on git history that this project's own layout never has | `src/learning/drift-tracker.ts`, `src/learning/version-manager.ts` |
| a03-learning-7 | medium | S | alignment | confirmed | SessionEnd contract drift: 1.5 s shared budget, a removed reason value, missing resume and fork | `src/observation/session-observer.ts`, `src/types/observation.ts` |
| a06-integration-8 | medium | S | bug | confirmed | `git gate merge` and `git gate pr` always fail from the CLI | `src/git/cli.ts`, `src/git/cli.ts` |
| a10-site-atlas-1 | medium | S | bug | confirmed | link-check marks every relative link and every mailto: link broken-internal; the live critique stage reports each as an error | `src/site/link-check.ts`, `src/site/link-check.ts` |
| a11-mcp-mesh-5 | medium | M | alignment | confirmed | Guard or input-handling gap; the details stay in the private review register until it is fixed. | `src/mcp/content-validator.ts`, `src/mcp/content-validator.ts` |
| a13-memory-rag-3 | medium | M | bug | partly | Visibility, scope and temporal class are not persisted at LOD 300; only PgStore honours the 'HARD RULE' visibility filter | `src/memory/file-store.ts`, `src/memory/file-store.ts` |
| c01-skills-format-1 | medium | S | bug | confirmed | Frontmatter doctor measures a block-scalar description as one character, so the length and echo checks never run on 86 files | `tools/skill-frontmatter-doctor.mjs`, `tools/skill-frontmatter-doctor.mjs` |
| c01-skills-format-3 | medium | S | alignment | confirmed | Doctor, its skill, OFFICIAL-FORMAT.md and the pre-commit gate treat a YAML-list agent `tools` as broken; upstream accepts it | `tools/skill-frontmatter-doctor.mjs`, `tools/skill-frontmatter-doctor.mjs` |
| c02-agents-teams-7 | medium | S | bug | confirmed | uc-skill-forger's whole protocol writes and deletes under .claude/skills and .claude/agents, which the repo's self-mod-guard blocks | `project-claude/agents/uc-skill-forger.md`, `project-claude/hooks/self-mod-guard.js` |
| c03-hooks-settings-1 | medium | S | bug | confirmed | Guard or input-handling gap; the details stay in the private review register until it is fixed. | `project-claude/hooks/validate-commit.cjs` |
| c05-changelog-impact-2 | medium | S | bug | confirmed | Guard or input-handling gap; the details stay in the private review register until it is fixed. | `project-claude/hooks/validate-commit.cjs`, `project-claude/hooks/validate-commit.cjs` |
| g01-tools-release-2 | medium | S | bug | confirmed | pre-tag-gate step 11 (citation-debt) can never warn or block: '// true' masks the exit code | `tools/pre-tag-gate.sh`, `tools/pre-tag-gate.sh` |
| g01-tools-release-3 | medium | M | bug | partly | In the documented order the gate runs before bump-version, so its package.json-based steps (completeness, version-sequence) check the previous release | `tools/pre-tag-gate.sh`, `tools/release-history/check-completeness.mjs` |
| k02-lessons-3 | medium | S | gap | confirmed | Pre-tag gate CI step can pass on the previous pushed commit | `tools/pre-tag-gate.sh` |
| q01-tests-ci-2 | medium | S | alignment | confirmed | config/reserved-names.json is out of date against Claude Code: it allows names Claude Code refuses and blocks names it allows | `config/reserved-names.json`, `src/validation/reserved-names.ts` |
| a05-skill-artifact-code-4 | low | S | bug | confirmed | Guard or input-handling gap; the details stay in the private review register until it is fixed. | `src/cli/commands/publish.ts`, `src/cli/commands/publish.ts` |
| g01-tools-release-5 | low | S | alignment | partly | gsd-stack drain runs 'claude -p --continue' with no permission mode and counts exit 0 as passed | `scripts/bin/gsd-stack` |

## Operator decisions

These need a decision, not just work.

| ID | Severity | Effort | Category | Verdict | Finding | Files |
|---|---|---|---|---|---|---|
| a05-skill-artifact-code-1 | high | M | bug | confirmed | SkillStore round trip loses frontmatter: update rewrites from a fixed allowlist, read strips the spec metadata map | `src/storage/skill-store.ts`, `src/storage/skill-store.ts` |
| a01-cli-7 | medium | S | alignment | confirmed | `team validate --all` exits 1 on this machine: 13 `session-<id>` directories in the user teams path fail the team schema | `src/cli/commands/team-validate.ts`, `src/cli/commands/team-validate.ts` |
| a04-cartridge-chipset-3 | medium | M | gap | confirmed | `cartridge eval` exits 0 when declared blocking gates have no runner and when the validator reports errors | `src/cartridge/eval.ts`, `src/cartridge/eval.ts` |
| a05-skill-artifact-code-3 | medium | M | alignment | confirmed | Agent validator rejects frontmatter upstream accepts (list-form tools, fable, full model IDs, auto) and rewrites valid tool names | `src/validation/agent-validation.ts`, `src/validation/agent-validation.ts` |
| a05-skill-artifact-code-7 | medium | M | alignment | confirmed | Skill description and field surface: one 1,024 limit enforced as a read failure; when_to_use and six other upstream fields unknown to the validators | `src/validation/skill-validation.ts`, `src/validation/skill-validation.ts` |
| a07-knowledge-1 | medium | M | bug | confirmed | 23 of the 35 shipped packs fail KnowledgePackSchema, and the pack test suite is written so that it passes anyway | `src/knowledge/types.ts`, `src/knowledge/types.ts` |
| a11-mcp-mesh-6 | medium | M | gap | confirmed | skill-creator gateway serves simulated agent, workflow and session tools as if they were live | `src/mcp/gateway/tools/workflow-engine.ts`, `src/mcp/gateway/tools/workflow-engine.ts` |
| c01-skills-format-6 | medium | S | gap | confirmed | Five skill sources are still untracked while tracked skills and fixtures route work to them | `project-claude/skills/skill-injection-guardian/`, `project-claude/skills/skill-causal-curation/` |
| c03-hooks-settings-4 | medium | S | bug | confirmed | Most project hooks also run from user-global settings; a stale user-global tool-tracker copy double-logs and writes event "unknown" | `project-claude/settings.json`, `project-claude/hooks/tool-tracker.sh` |
| c04-plugins-mcp-headless-2 | medium | M | alignment | partly | manifest installs gsd- prefixed agents and commands that a gsd-core install deletes or replaces | `project-claude/manifest.json`, `project-claude/manifest.json` |
| e01-examples-7 | medium | M | alignment | confirmed | Example team configs pre-author state in the directory Claude Code owns, and agent-orchestration presents an invented Claude Code team config | `examples/tools/install.mjs`, `examples/teams` |
| h01-docs-5 | medium | S | docs | confirmed | FILE-STRUCTURE.md and package.json say MIT; LICENSE is Business Source License 1.1 | `docs/FILE-STRUCTURE.md`, `package.json` |
| k01b-open-items-5 | medium | S | test | confirmed | Hook self-tests run nowhere automatically, and the runner sees only the 2 of 5 tests the installer copies | `package.json`, `tools/hook-tests-sterile.sh` |
| a03-learning-10 | low | S | docs | unverified | Two park records are stale: CITATION.md calls the orphan dead-zone adapter the active enforcement mechanism; settled LEARN-5 calls skill-promotion parked though it was wi | `src/bounded-learning/CITATION.md`, `src/skill-promotion/index.ts` |
| a03-learning-8 | low | S | gap | confirmed | Observation-to-script promotion pipeline still has no driver and no recorded decision | `src/observation/promotion-detector.ts`, `src/observation/script-generator.ts` |
| a04-cartridge-chipset-9 | low | S | alignment | unverified | A third description bound: harness-integrity fails skills whose first sentence exceeds 250 characters | `src/chipset/harness-integrity.ts`, `src/chipset/harness-integrity.test.ts` |
| a10-site-atlas-3 | low | M | gap | confirmed | Site generator cannot run as its README says: no entry point, default I/O loads no templates, shipped navigation has the wrong shape, base layout never applied | `src/site/README.md`, `src/site/README.md` |
| a12-safety-staging-8 | low | M | gap | unverified | Access-control modules described as working features have no production caller: IntegrityMonitor, OperationCooldown, the safety AuditLogger, and the hygiene trust store,  | `src/safety/integrity-monitor.ts`, `src/safety/operation-cooldown.ts` |
| a14-citations-college-code-9 | low | M | gap | unverified | Citation learn-hook and `sc cite` command functions are described as integrated but have no caller; the hook also pairs citations with the wrong works | `src/citations/citation-management.chipset.yaml`, `src/citations/discovery/cli-commands.ts` |
| a16-engines-sim-8 | low | M | gap | unverified | The VTM pipeline has no production caller, and its template registry defaults to a directory no tracked file supplies | `src/vtm/pipeline.ts`, `src/vtm/mission-assembly.ts` |
| b01-gsd-core-5 | low | M | docs | partly | ADR 0001's statement of what is vendored does not match the tree; the installed slice has no provenance | `docs/adr/0001-vendoring-policy.md`, `docs/adr/0001-vendoring-policy.md` |
| c01-skills-format-12 | low | S | alignment | unverified | Project skill code-review replaces Claude Code's bundled code-review skill | `project-claude/skills/code-review/SKILL.md`, `docs/OFFICIAL-FORMAT.md` |
| c04-plugins-mcp-headless-3 | low | L | new-function | partly | July CC-1 still open: no plugin packaging, and the layout no longer maps 1:1 onto a plugin | `project-claude/manifest.json`, `project-claude/settings.json` |
| c05-changelog-impact-4 | low | M | alignment | partly | Generated team agents depend on TaskCreate/TaskList/TaskGet/TaskUpdate and a TeammateTool that default models are not offered | `src/teams/templates.ts`, `src/teams/templates.ts` |
| g01-tools-release-10 | low | S | gap | unverified | observe.mjs 'start' overwrites a session that is still running (register 03c item 2) | `tools/session-retro/observe.mjs` |
| k01a-july-backlog-11 | low | S | docs | unverified | INTEGRATION.md does not describe the capability-overlay divergence | `docs/INTEGRATION.md` |
| k01a-july-backlog-15 | low | S | docs | unverified | Stale adoption-scan allowlist reasons for dogfood and settings | `tools/adoption-scan.allowlist.json`, `src/cli/commands/dogfood.ts` |
| k01a-july-backlog-16 | low | S | tech-debt | unverified | agent-bridge has no consumer | `src/mcp/agent-bridge/index.ts`, `src/mcp/index.ts` |
| k01a-july-backlog-20 | low | S | alignment | unverified | Three repo-specific gsd-* agents pin model: sonnet | `project-claude/agents/gsd-executor.md`, `project-claude/agents/gsd-planner.md` |
| k01b-open-items-24 | low | S | docs | unverified | The LearnerObservation producer and MemorySink callsite were superseded, but the items were never closed | `.planning/HANDOFF-2026-07-13-learner-observation-producer-decision.md`, `src/knowledge/dev-observation-source.ts` |
| k01b-open-items-25 | low | S | alignment | unverified | memory-authority-label: a restriction stated by external content is not followed | `project-claude/skills/memory-authority-label/SKILL.md` |
| k01b-open-items-26 | low | S | alignment | unverified | security-hygiene: the skill-application definition and the Tier C sink exception | `project-claude/skills/security-hygiene/SKILL.md`, `project-claude/skills/security-hygiene/SKILL.md` |
| k02-lessons-15 | low | M | gap | unverified | onnxruntime-node pinned to a release whose fresh install degrades silently | `package.json`, `package-lock.json` |
| k02-lessons-9 | low | M | tech-debt | unverified | Ship sequence is a manual list; the tooled path that refreshes RELEASE-HISTORY is not the documented one | `docs/T14-SHIP-SEQUENCE.md`, `docs/T14-SHIP-SEQUENCE.md` |

Also for the operator:

- The `security-hygiene` texts and the `memory-authority-label` exception are recorded as inconsistent (k01b-open-items-25, k01b-open-items-26) and were not rewritten.
- `~/.claude/settings.json` still registers older copies of validate-commit, gsd-config-guard, gsd-response-scan and other project hooks from an earlier `--global` install, so those run twice and the global copies predate the fixes above. Planned with the gsd-core upgrade after ship (snapshot `~/.claude` first).
- The user-global `~/.claude/skills/ecosystem-alignment/SKILL.md` is an older, different version from the one in `examples/skills/workflow/ecosystem-alignment/`, which was rewritten in this milestone. It was not changed.

## Security

33 findings are security defects that are not fixed yet. Their inputs and details are kept out of this public file until they are fixed.

| ID | Severity | Verdict | File | Note |
|---|---|---|---|---|
| a06-integration-1 | high | confirmed | `src/git/core/` | Input-handling or access defect; the details stay in the private review register until it is fixed. |
| a11-mcp-mesh-1 | high | confirmed | `coprocessors/math/math_coprocessor/fallback/` | Input-handling or access defect; the details stay in the private review register until it is fixed. |
| g01-tools-release-1 | high | confirmed | `scripts/` | Input-handling or access defect; the details stay in the private review register until it is fixed. |
| a03-learning-4 | medium | confirmed | `src/detection/` | Input-handling or access defect; the details stay in the private review register until it is fixed. |
| a09-dashboard-2 | medium | confirmed | `src/dashboard/` | Input-handling or access defect; the details stay in the private review register until it is fixed. |
| a12-safety-staging-1 | medium | confirmed | `src/security/` | Input-handling or access defect; the details stay in the private review register until it is fixed. |
| a14-citations-college-code-3 | medium | confirmed | `src/citations/resolver/` | Input-handling or access defect; the details stay in the private review register until it is fixed. |
| i01-desktop-tauri-3 | medium | confirmed | `src-tauri/src/commands/` | Input-handling or access defect; the details stay in the private review register until it is fixed. |
| a01-cli-8 | low | partly | `src/cli/commands/` | Input-handling or access defect; the details stay in the private review register until it is fixed. |
| a04-cartridge-chipset-12 | low | unverified | `src/capabilities/` | Input-handling or access defect; the details stay in the private review register until it is fixed. |
| a04-cartridge-chipset-4 | low | unverified | `src/cartridge/` | Input-handling or access defect; the details stay in the private review register until it is fixed. |
| a04-cartridge-chipset-8 | low | unverified | `src/chipset/gastown/` | Input-handling or access defect; the details stay in the private review register until it is fixed. |
| a05-skill-artifact-code-10 | low | unverified | `src/validation/` | Input-handling or access defect; the details stay in the private review register until it is fixed. |
| a08-intelligence-6 | low | unverified | `src/intelligence/atlas-indexer/` | Input-handling or access defect; the details stay in the private review register until it is fixed. |
| a09-dashboard-7 | low | unverified | `src/dashboard/` | Input-handling or access defect; the details stay in the private review register until it is fixed. |
| a10-site-atlas-2 | low | confirmed | `src/site/` | Input-handling or access defect; the details stay in the private review register until it is fixed. |
| a10-site-atlas-6 | low | unverified | `src/site/wordpress/` | Input-handling or access defect; the details stay in the private review register until it is fixed. |
| a11-mcp-mesh-10 | low | unverified | `src/mesh/` | Input-handling or access defect; the details stay in the private review register until it is fixed. |
| a11-mcp-mesh-9 | low | unverified | `src/mcp-defense/cascade/` | Input-handling or access defect; the details stay in the private review register until it is fixed. |
| a12-safety-staging-3 | low | partly | `src/security/` | Input-handling or access defect; the details stay in the private review register until it is fixed. |
| a12-safety-staging-4 | low | unverified | `src/staging/intake-flow/` | Input-handling or access defect; the details stay in the private review register until it is fixed. |
| a12-safety-staging-5 | low | unverified | `src/staging/` | Input-handling or access defect; the details stay in the private review register until it is fixed. |
| a12-safety-staging-6 | low | unverified | `src/staging/hygiene/` | Input-handling or access defect; the details stay in the private review register until it is fixed. |
| a15-retro-computing-1 | low | confirmed | `src/aminet/` | Input-handling or access defect; the details stay in the private review register until it is fixed. |
| a15-retro-computing-2 | low | confirmed | `src/aminet/` | Input-handling or access defect; the details stay in the private review register until it is fixed. |
| a15-retro-computing-4 | low | confirmed | `src/aminet/` | Input-handling or access defect; the details stay in the private review register until it is fixed. |
| c01-skills-format-2 | low | partly | `project-claude/skills/intelligence-investigator/scripts/` | Input-handling or access defect; the details stay in the private review register until it is fixed. |
| c04-plugins-mcp-headless-1 | low | partly | `.mcp.json` | Input-handling or access defect; the details stay in the private review register until it is fixed. |
| g01-tools-release-8 | low | unverified | `tools/release-history/` | Input-handling or access defect; the details stay in the private review register until it is fixed. |
| j01-college-6 | low | unverified | `.college/college/` | Input-handling or access defect; the details stay in the private review register until it is fixed. |
| k01b-open-items-22 | low | unverified | `src/critique/` | Input-handling or access defect; the details stay in the private review register until it is fixed. |
| k01b-open-items-8 | low | unverified | `src/conflicts/` | Input-handling or access defect; the details stay in the private review register until it is fixed. |
| q01-tests-ci-6 | low | unverified | `.github/workflows/` | Input-handling or access defect; the details stay in the private review register until it is fixed. |

## Workplan

### High and medium

| ID | Severity | Effort | Category | Verdict | Finding | Files |
|---|---|---|---|---|---|---|
| a03-learning-1 | high | M | bug | confirmed | Session observation reads a transcript shape Claude Code does not write, so pattern detection is starved | `src/observation/transcript-parser.ts`, `src/observation/pattern-summarizer.ts` |
| a17-substrates-1-1 | high | S | bug | confirmed | With the flag on, `skill-creator ab` commits the variant over the real SKILL.md on a body-length stub score | `src/ab-harness/cli.ts`, `src/ab-harness/cli.ts` |
| c02-agents-teams-1 | high | M | alignment | confirmed | Three 2 KB stub agents shadow the gsd-core executor, planner and verifier and break the GSD workflow contracts | `project-claude/agents/gsd-executor.md`, `project-claude/agents/gsd-planner.md` |
| a01-cli-2 | medium | S | alignment | confirmed | `resolve` and the help text state project-over-user skill precedence; Claude Code documents the opposite | `src/cli/commands/resolve.ts`, `src/cli/commands/resolve.ts` |
| a03-learning-3 | medium | S | bug | confirmed | skill-creator refine cannot produce a suggestion with its default configuration | `src/learning/refinement-engine.ts`, `src/types/learning.ts` |
| a05-skill-artifact-code-5 | medium | S | alignment | confirmed | allowed-tools is split on whitespace only; the comma form and parenthesised rules are mangled | `src/validation/skill-validation.ts`, `src/storage/skill-store.ts` |
| a05-skill-artifact-code-8 | medium | M | alignment | confirmed | BudgetValidator measures whole SKILL.md files against a 15,000/15,500-character figure and reports skills as hidden; upstream budgets the listing at 1% of context | `src/validation/budget-validation.ts`, `src/validation/budget-validation.ts` |
| a06-integration-2 | medium | S | bug | confirmed | A stale sessions-index.json hides every newer transcript from discover; CLAUDE_CONFIG_DIR is ignored | `src/discovery/session-enumerator.ts`, `src/discovery/session-enumerator.ts` |
| a06-integration-4 | medium | S | gap | confirmed | The documented prompt-noise classifier is never applied, so discover clusters meta and command entries | `src/discovery/session-parser.ts`, `src/discovery/session-parser.ts` |
| a09-dashboard-4 | medium | M | alignment | confirmed | The .planning parser expects shapes gsd-core does not write | `src/dashboard/parser.ts`, `src/dashboard/parser.ts` |
| a11-mcp-mesh-4 | medium | M | bug | confirmed | memory.store reports tags, scope and visibility that are never persisted; "private" is stored as "internal" | `src/mcp/gateway/tools/memory-tools.ts`, `src/memory/service.ts` |
| a14-citations-college-code-2 | medium | S | bug | confirmed | research verify reports `supported` for a citation no source confirmed (offline pattern adapter clears the resolver's return threshold) | `src/citations/verify/index.ts`, `src/citations/resolver/adapters/generic-web.ts` |
| a15-retro-computing-3 | medium | S | alignment | confirmed | defaultProjectsDir derives the transcript folder by replacing only "/", which is not the Claude Code rule | `src/amiga/spike/transcript-reader.ts`, `src/cli/commands/amiga.ts` |
| a16-engines-sim-1 | medium | S | bug | confirmed | The live Sensoria gate ignores every skill's sensoria: frontmatter, including the per-skill opt-out | `src/sensoria/applicator-hook.ts`, `src/application/skill-applicator.ts` |
| a16-engines-sim-2 | medium | M | alignment | confirmed | skill-creator quintessence prints hard-coded mock values as the project's metric report and logs them as reinforcement events | `src/symbiosis/cli.ts`, `src/symbiosis/quintessence.ts` |
| a16-engines-sim-3 | medium | M | gap | confirmed | co-evolution --enabled from the CLI always scans an empty session list and can never emit an offering | `src/cli/dispatch.ts`, `src/symbiosis/cli.ts` |
| a16-engines-sim-5 | medium | S | docs | confirmed | docs/symbiosis.md describes a CLI, an opt-in flag and file and function names that do not exist | `docs/symbiosis.md`, `src/symbiosis/cli.ts` |
| a17-substrates-1-2 | medium | S | bug | confirmed | `output-structure --migrate-all --apply` rewrites every .md under the skills dir and writes a json-schema value its own validator rejects | `src/output-structure/cli.ts`, `src/output-structure/cli.ts` |
| a17-substrates-1-4 | medium | M | gap | confirmed | The calibration loop has no producer and no consumer, while docs say events are collected automatically | `src/calibration/calibration-event-store.ts`, `src/calibration/threshold-history.ts` |
| a17-substrates-1-5 | medium | S | alignment | confirmed | Documented settings keys with no reader: ab_harness, embeddings.audit, temperature.schedule, cartridge.output_structure (QUAL-1b focus) | `src/ab-harness/settings.ts`, `src/ab-harness/settings.ts` |
| a18-substrates-2-1 | medium | S | bug | confirmed | tractability --audit counts every .md file as a skill, then recommends a write that would prepend frontmatter to non-skill files | `src/tractability/audit.ts`, `src/tractability/cli.ts` |
| a18-substrates-2-2 | medium | S | bug | confirmed | heuristics-free-skill-space reader was never moved onto the shared reader and coerces "enabled": "false" to true | `src/heuristics-free-skill-space/settings.ts` |
| c02-agents-teams-5 | medium | S | alignment | confirmed | The gsd-orchestrator agent discovers GSD through the legacy layout and reports 'GSD is not installed' on a current gsd-core | `project-claude/agents/gsd-orchestrator.md` |
| c02-agents-teams-6 | medium | M | alignment | confirmed | UC lab / sc-dev-team agents are told to spawn agents, run slash commands, /clear and use TaskList without the tools or harness support | `project-claude/agents/flight-ops.md`, `project-claude/agents/capcom.md` |
| c03-hooks-settings-2 | medium | S | alignment | confirmed | SessionEnd hooks run npx with 10-30 s internal timeouts but declare no timeout, against the 1.5 s SessionEnd budget | `project-claude/settings.json`, `project-claude/hooks/gsd-save-work-state.js` |
| c03-hooks-settings-6 | medium | S | alignment | confirmed | PostCompact recovery context is emitted on an event that has no output, so it never reaches Claude | `project-claude/hooks/post-compact-recovery.cjs`, `project-claude/hooks/pre-compact-snapshot.cjs` |
| c03-hooks-settings-9 | medium | M | bug | confirmed | install.cjs --global writes cwd-relative hook commands into user settings and project files into the home directory | `project-claude/install.cjs`, `project-claude/manifest.json` |
| c04-plugins-mcp-headless-4 | medium | M | bug | confirmed | gsd-os has no --headless or --new-project, but the systemd unit, desktop action and man page run them | `extra/systemd/gsd-os-agent.service`, `extra/linux/com.gsd.os.desktop` |
| e01-examples-5 | medium | M | alignment | partly | GSD routing examples use the removed commands/gsd/ directory, the deprecated colon form and removed command names | `examples/skills/gsd/gsd-workflow/SKILL.md`, `examples/agents/gsd/gsd-orchestrator/AGENT.md` |
| e01-examples-8 | medium | M | bug | partly | Orchestrator and department-chair agents are told to delegate, but their tools exclude Agent | `examples/agents/research/research-fleet-commander/AGENT.md`, `examples/agents/art/leonardo/AGENT.md` |
| h01-docs-3 | medium | S | docs | confirmed | Guides instruct CLI commands absent from the CLI REGISTRY (exit 1 Unknown command) | `docs/GSD_Orchestrator_Guide.md`, `docs/GSD_Orchestrator_Guide.md` |
| h01-docs-8 | medium | M | docs | confirmed | OFFICIAL-FORMAT/SKILL-FORMAT field tables are a stale subset; description bound presented as Claude Code's | `docs/OFFICIAL-FORMAT.md`, `docs/OFFICIAL-FORMAT.md` |
| j01-college-1 | medium | M | bug | confirmed | Loader cannot see 905 of 1,491 concept files: wing ids do not match concept directories, and flat concepts/*.ts is invisible | `.college/college/college-loader.ts`, `.college/college/college-loader.ts` |
| l01-dependencies-2 | medium | S | alignment | confirmed | The desktop chat client hard-codes claude-sonnet-4-5-20250929 with no setter and records that ID in history | `src-tauri/src/api/client.rs`, `src-tauri/src/commands/ipc.rs` |
| l01-dependencies-3 | medium | S | alignment | partly | AnthropicChip always sends temperature, so overriding the Claude completions to any current-generation model gets HTTP 400 | `src/chips/anthropic-chip.ts`, `src/chips/claude-completion.ts` |

### Low (unverified)

These were not re-checked by a second agent.

| ID | Severity | Effort | Category | Verdict | Finding | Files |
|---|---|---|---|---|---|---|
| a01-cli-10 | low | S | docs | unverified | `critique` help documents a `skill critique` form and a `--user` flag that the CLI does not have | `src/cli/commands/critique.ts`, `src/cli/commands/critique.ts` |
| a01-cli-11 | low | M | bug | unverified | Handlers take the first non-dash argument as the skill name, so a flag value placed first is used instead | `src/cli/dispatch.ts`, `src/cli/dispatch.ts` |
| a01-cli-12 | low | M | bug | unverified | July CLI-7 and CLI-5 are still open: `--version` anywhere wins, and `--help` is not uniform | `src/cli.ts`, `src/cli/dispatch.ts` |
| a01-cli-9 | low | S | bug | unverified | `simulate --json` prints a clack spinner to stdout before the JSON | `src/cli/commands/simulate.ts`, `src/cli/commands/simulate.ts` |
| a02-orchestration-11 | low | S | alignment | unverified | Role schema rejects fable/full model IDs and YAML-list tools; role list silently drops such roles | `src/roles/types.ts`, `src/cli/commands/role.ts` |
| a02-orchestration-12 | low | S | docs | unverified | token-budget substrates call themselves production callers but have no caller and are allowlisted orphans | `src/token-budget/ceiling-substrate.ts`, `src/token-budget/warn-substrate.ts` |
| a02-orchestration-3 | low | M | gap | partly | ROADMAP parser drops letter-variant and bracket phase ids; an open phase can read as milestone-end | `src/orchestrator/state/roadmap-parser.ts`, `src/orchestrator/intent/lifecycle-filter.ts` |
| a02-orchestration-9 | low | S | docs | unverified | Session handoff skill uses disable-model-invocation: true yet claims to provide context to the next session | `src/orchestrator/session-continuity/handoff-generator.ts`, `src/cli/commands/session.ts` |
| a03-learning-11 | low | S | bug | unverified | Candidate ids truncate the pattern slug to 30 characters; file candidates now collide routinely | `src/detection/pattern-analyzer.ts`, `src/detection/suggestion-store.ts` |
| a03-learning-12 | low | S | alignment | unverified | Stale identifier vocabularies: no fable model family, a pinned 4.x snapshot id, Task instead of Agent, a short built-in command denylist | `src/model-affinity/schema.ts`, `src/model-affinity/actuator.ts` |
| a03-learning-9 | low | S | alignment | confirmed | GSD reference injector names an unregistered command form, a command that does not exist, and detects GSD by a directory the installer removes | `src/detection/gsd-reference-injector.ts`, `src/detection/skill-generator.ts` |
| a04-cartridge-chipset-10 | low | S | alignment | unverified | AnthropicChip's known-models table stops at May 2025 and holds an identifier found nowhere else | `src/chips/anthropic-chip.ts`, `src/chips/anthropic-chip.ts` |
| a04-cartridge-chipset-11 | low | S | bug | unverified | Generated agent frontmatter can be invalid while the generator reports it valid; the cartridge agent template uses the tools form the repo's validator rejects | `src/capabilities/collector-agent-generator.ts`, `src/capabilities/collector-agent-generator.ts` |
| a04-cartridge-chipset-5 | low | S | bug | unverified | `--allow-validation-debt` classifies errors by substring of a path that embeds cartridge-supplied names | `src/cartridge/validator.ts`, `src/cli/commands/cartridge.ts` |
| a04-cartridge-chipset-6 | low | S | alignment | unverified | harness-integrity keys two security checks on values Claude Code does not use | `src/chipset/harness-integrity.ts`, `src/chipset/harness-integrity.ts` |
| a04-cartridge-chipset-7 | low | S | bug | unverified | Guard or input-handling gap; the details stay in the private review register until it is fixed. | `src/cartridge/scaffold.ts`, `src/cartridge/scaffold.ts` |
| a05-skill-artifact-code-12 | low | S | bug | unverified | Team cost estimator never applies its coordination multiplier to template leads, and its price table is dated 2025-05-01 | `src/teams/cost-estimator.ts`, `src/teams/cost-estimator.ts` |
| a06-integration-10 | low | M | bug | unverified | The contribute workflow targets a placeholder repository, reports success without a PR, and pushes main to the upstream URL (unwired) | `src/git/workflows/contribute.ts`, `src/git/workflows/contribute.ts` |
| a06-integration-11 | low | S | bug | unverified | The pre-flight gate hardcodes main and dev although install detects and stores the branch names | `src/git/gates/pre-flight.ts`, `src/git/gates/pre-flight.ts` |
| a06-integration-12 | low | S | bug | unverified | checkTransformersAvailable always returns false in the ESM build | `src/initialization/dependency-checker.ts` |
| a06-integration-9 | low | M | gap | unverified | The passive-monitoring scanner has no caller, can miss saving its baseline, and does not parse the current roadmap format | `src/integration/monitoring/scanner.ts`, `src/integration/monitoring/scanner.ts` |
| a07-knowledge-2 | low | S | bug | unverified | The assessment and vision parsers silently extract nothing from many packs, and the validator marks those files valid | `src/knowledge/assessment-loader.ts`, `src/knowledge/assessment-loader.ts` |
| a07-knowledge-3 | low | S | bug | unverified | Dev-session memories are labelled project 'gsd-skill-creator' whatever repository they come from | `src/knowledge/dev-memory-sink.ts`, `src/cli/commands/flywheel.ts` |
| a07-knowledge-4 | low | S | docs | unverified | The kp-content-validation skill documents a validator API and checks that src/knowledge does not have | `infra/packs/knowledge/skills/kp-content-validation/SKILL.md`, `src/knowledge/content-validator.ts` |
| a07-knowledge-5 | low | S | bug | unverified | ApproachPromoter.toSkillMarkdown is described as SKILL.md output but emits no frontmatter, and can emit a name ending in a hyphen | `src/knowledge/approach-promoter.ts`, `src/knowledge/approach-promoter.ts` |
| a07-knowledge-6 | low | S | docs | unverified | loadPack's contract comment is wrong, and an unparseable modules.yaml is swallowed while a schema mismatch is reported | `src/knowledge/module-loader.ts`, `src/knowledge/module-loader.ts` |
| a07-knowledge-7 | low | S | docs | unverified | Stale default memory directory for the dev-memory path in the help text and the hook header | `src/cli/commands/flywheel.ts`, `src/cli/commands/flywheel.ts` |
| a07-knowledge-8 | low | S | alignment | unverified | The flight recorder reads duration_ms from inside tool_response; upstream sends it as a top-level PostToolUse field | `project-claude/hooks/observe-tool-trace.cjs`, `project-claude/hooks/observe-tool-trace.cjs` |
| a08-intelligence-10 | low | S | docs | unverified | ipc.ts and atlas-bridge.ts say ipc.ts imports @tauri-apps/api; it does not | `src/intelligence/ipc.ts`, `src/intelligence/ipc.ts` |
| a08-intelligence-3 | low | M | gap | confirmed | The analyzer-to-KB seam is unwired and type-incompatible with KBStore, and its failure mode would be silent | `src/intelligence/analyzer/core.ts`, `src/intelligence/analyzer/types.ts` |
| a08-intelligence-4 | low | S | bug | unverified | Two browser-mode IPC calls can never succeed, contradicting the 'behaviour is identical' claim | `src/intelligence/dashboard-bridge.ts`, `src/intelligence/ipc.ts` |
| a08-intelligence-5 | low | S | tech-debt | unverified | July PG-4 is closed for the memory store but still open for the atlas mirror: IVFFlat on an empty table, default probes | `src/intelligence/atlas-pg/schema.sql`, `src/intelligence/atlas-pg/mirror.ts` |
| a08-intelligence-7 | low | S | bug | unverified | `intelligence mirror-findings --project <unknown>` throws, though both the library and the CLI promise otherwise | `src/intelligence/finding-memory-sync.ts`, `src/intelligence/finding-memory-sync.ts` |
| a08-intelligence-8 | low | S | bug | unverified | The embedding cache is reused after a finding's text changes | `src/intelligence/finding-memory-sync.ts`, `src/intelligence/finding-memory-sync.ts` |
| a08-intelligence-9 | low | S | bug | unverified | The briefing self-check regexes match inside other words, so the D-25-28 contract passes text that states neither a cause nor an uncertainty | `src/intelligence/investigator/verify-briefing.ts` |
| a09-dashboard-10 | low | S | bug | unverified | Incremental build never skips a page, because each page embeds the generation timestamp | `src/dashboard/generator.ts`, `src/dashboard/renderer.ts` |
| a09-dashboard-11 | low | S | docs | unverified | Documentation claims that do not match the dashboard code | `project-claude/commands/gsd-dashboard.md`, `project-claude/commands/gsd-dashboard.md` |
| a09-dashboard-8 | low | S | gap | unverified | The complex-plane activation, promotion, refinement and composition code has no production caller, while FEATURES.md lists it as shipped | `src/plane/activation.ts`, `src/plane/observer-bridge.ts` |
| a09-dashboard-9 | low | S | bug | unverified | Generation mixes project roots: some sources ignore --planning and use process.cwd() | `src/dashboard/generator.ts`, `src/dashboard/generator.ts` |
| a10-site-atlas-10 | low | S | bug | unverified | Custom marked renderer prints raw markdown in headings and link text; heading ids disagree with the TOC for duplicate headings | `src/site/markdown.ts`, `src/site/utils/toc.ts` |
| a10-site-atlas-11 | low | S | bug | unverified | Den dispatcher and pruner (no production caller): one undecodable file stops every dispatch cycle; dead-letter sidecars are never pruned | `src/den/dispatcher.ts`, `src/den/dispatcher.ts` |
| a10-site-atlas-12 | low | S | docs | unverified | Atlas spatial documents contradict the code and each other | `src/atlas/spatial/server-ipc-wiring.md`, `src/atlas/spatial/UPSTREAM-WIRING.md` |
| a10-site-atlas-4 | low | M | bug | unverified | Template engine lacks constructs the shipped templates use (nested iteration, inverted sections, same-name guard) and re-interpolates page content | `src/site/templates.ts`, `src/site/templates.ts` |
| a10-site-atlas-5 | low | S | bug | unverified | Den bus message filenames collide within one second; the second write silently replaces the first | `src/den/encoder.ts`, `src/den/bus.ts` |
| a10-site-atlas-7 | low | S | bug | unverified | PMTiles writer flips y inside each tile but numbers tile rows bottom-up | `src/atlas/spatial/pmtiles-writer.ts`, `src/atlas/spatial/pmtiles-writer.ts` |
| a10-site-atlas-8 | low | S | bug | unverified | Shipped client scripts do not match shipped templates: search never initialises; comments script path and containers differ | `src/site/static/js/search.js`, `src/site/templates/base.html` |
| a10-site-atlas-9 | low | S | bug | unverified | Two audit checks cannot do what the README says: js-size fails on the shipped assets, deterministic can never fail | `src/site/audit.ts`, `src/site/audit.ts` |
| a11-mcp-mesh-7 | low | S | bug | unverified | Guard or input-handling gap; the details stay in the private review register until it is fixed. | `src/mcp/gateway/token-manager.ts`, `src/mcp/gateway/token-manager.ts` |
| a11-mcp-mesh-8 | low | S | alignment | unverified | Coprocessor MCP registration instructions do not match how Claude Code reads MCP configuration | `coprocessors/math/mcp-config.json`, `coprocessors/math/PACKAGE.md` |
| a12-safety-staging-10 | low | S | bug | unverified | dependency-resolver manifest patcher rewrites neighbouring entries and can write invalid JSON; the approval prompt shows a clean dry-run that never ran | `src/dependency-resolver/manifest-patcher.ts`, `src/dependency-resolver/manifest-patcher.ts` |
| a12-safety-staging-11 | low | S | bug | unverified | confirmIntake does not check the route it says it requires and returns a hygiene report built from an empty finding list | `src/staging/intake-flow/orchestrator.ts`, `src/staging/intake-flow/orchestrator.ts` |
| a12-safety-staging-12 | low | S | docs | unverified | Comments and one config table point at enforcement tools and a queue that do not exist as described | `src/security/egress-context.ts`, `src/security/process-context.ts` |
| a12-safety-staging-7 | low | S | bug | unverified | trust-tiers: the usage promotion lifts an unknown or third-party skill a tier that canPromote refuses, taking an unknown, unaudited, unsigned skill out of the sandbox tie | `src/trust-tiers/assign.ts`, `src/trust-tiers/assign.ts` |
| a12-safety-staging-9 | low | S | bug | unverified | dependency-auditor reports an outage as a clean scan and caches it until the manifest changes; the optional dry-run result is thrown away | `src/dependency-auditor/osv-client.ts`, `src/dependency-auditor/osv-client.ts` |
| a13-memory-rag-10 | low | S | docs | unverified | Stale comments in the memory and PostgreSQL path describe behaviour that has changed | `src/memory/pg-store.ts`, `src/memory/service.ts` |
| a13-memory-rag-11 | low | S | bug | unverified | PgStoreConfig.schema is accepted, but every table statement hard-codes gsd_memory | `src/memory/pg-store.ts`, `src/memory/pg-store.ts` |
| a13-memory-rag-4 | low | S | alignment | partly | The LOD-200 MEMORY.md index is described as always loaded into Claude's context, but Claude Code does not load <cwd>/.claude/memory; the 200-line cap only warns | `src/memory/index-manager.ts`, `src/memory/index-manager.ts` |
| a13-memory-rag-5 | low | S | alignment | unverified | Conversation ingest takes the transcript's first sessionId as its identity, so a subagent transcript purges its parent session | `src/memory/conversation-store.ts`, `src/memory/conversation-store.ts` |
| a13-memory-rag-6 | low | S | alignment | unverified | A transcript that parses to zero turns is stamped with its hash and skipped on every later run, while the upstream format is documented as unstable | `src/memory/conversation-store.ts`, `src/memory/conversation-store.ts` |
| a13-memory-rag-7 | low | S | bug | unverified | PostgreSQL results get temporal decay applied twice | `src/memory/pg-store.ts`, `src/memory/service.ts` |
| a13-memory-rag-8 | low | S | docs | unverified | The MD-1 learned-embeddings flag is documented as live, but nothing reads it and the documented train command does not exist | `src/embeddings/settings.ts`, `docs/SUBSTRATE-OPT-IN-PATHS.md` |
| a13-memory-rag-9 | low | S | docs | unverified | long-term.ts still claims to be wired to the Chroma and pg-store tiers, but the M2 trio has no production importer | `src/memory/long-term.ts`, `src/memory/read-write-reflect.ts` |
| a14-citations-college-code-10 | low | S | docs | unverified | scan-arxiv help text and run-report labels state things the code does not do | `src/scan-arxiv/options.ts`, `src/scan-arxiv/options.ts` |
| a14-citations-college-code-11 | low | S | gap | unverified | Default citation store writes .citations/ at the working directory and the path is not gitignored | `src/citations/store/citation-db.ts`, `src/citations/store/provenance-chain.ts` |
| a14-citations-college-code-4 | low | S | bug | confirmed | skill-creator drift audit depends on a script the npm package does not ship; the failure exits with the code documented as CRITICAL findings | `src/drift/cli.ts`, `src/drift/cli.ts` |
| a14-citations-college-code-5 | low | S | bug | unverified | dacp analyze --milestone passes the milestone name as the history file path; DACP history commands read a file no production code writes | `src/dacp/retrospective/persistence.ts`, `src/dacp/retrospective/persistence.ts` |
| a14-citations-college-code-6 | low | S | bug | unverified | scan-arxiv embedding cache labels every vector with the default model id, including heuristic-fallback vectors | `src/scan-arxiv/ranker.ts`, `src/scan-arxiv/ranker.ts` |
| a14-citations-college-code-7 | low | S | bug | unverified | branches/commit never checks the trunk against parentHash; a trunk edit made during an A/B run is overwritten without a diagnostic | `src/branches/commit.ts`, `src/branches/commit.ts` |
| a14-citations-college-code-8 | low | S | bug | unverified | CitationStore.rebuildIndexes() brings removed works back | `src/citations/store/citation-db.ts`, `src/citations/store/citation-db.ts` |
| a15-retro-computing-10 | low | S | bug | unverified | `skill-creator amiga` single mode exits 0 "seam proven" on a detector artifact with zero emittable candidates | `src/cli/commands/amiga.ts`, `src/amiga/spike/revive-pipeline.ts` |
| a15-retro-computing-11 | low | S | gap | unverified | The AGC pack manifest lists five skills that are not in the repository and returns no blocks or widgets | `src/agc/pack/manifest.ts`, `src/agc/pack/index.ts` |
| a15-retro-computing-12 | low | S | bug | unverified | uninstallPackage removes empty parent directories with no upper bound, including sysRoot and directories above it | `src/aminet/install-tracker.ts`, `src/aminet/install-tracker.test.ts` |
| a15-retro-computing-5 | low | M | bug | confirmed | The download, scan and install stages do not compose: status, localPath and state location disagree between modules | `src/aminet/types.ts`, `src/aminet/bulk-downloader.ts` |
| a15-retro-computing-6 | low | S | bug | unverified | The size check rejects nearly every package the INDEX lists in megabytes | `src/aminet/index-parser.ts`, `src/aminet/integrity.ts` |
| a15-retro-computing-7 | low | S | gap | unverified | Scan depths "standard" and "thorough" promise checksum lookup and emulated scanning that no code path runs | `src/aminet/scan-orchestrator.ts`, `src/aminet/emulated-scanner.ts` |
| a15-retro-computing-8 | low | S | bug | unverified | Hunk type constants contradict each other and the short-relocation branch reads 32-bit words | `src/aminet/types.ts`, `src/aminet/hunk-parser.ts` |
| a15-retro-computing-9 | low | S | bug | unverified | amiga candidates report evidence-id counts as "occurrences", twice the real count, and the ">= 3 occurrences" filter admits 2 | `src/amiga/meta-mission/skill-candidate-detector.ts`, `src/amiga/spike/revive-pipeline.ts` |
| a16-engines-sim-10 | low | S | docs | unverified | spatial-awareness SKILL.md presents simulated hardware as passing physical I/O | `src/spatial-awareness/SKILL.md`, `src/spatial-awareness/usb-device.ts` |
| a16-engines-sim-11 | low | S | docs | unverified | gap-radar's module comment contradicts itself about the third coverage signal | `src/vtm/gap-radar.ts` |
| a16-engines-sim-6 | low | S | docs | unverified | The teach CLI cannot name a target skill, so the ME-4 warning is always the 'unknown' warning and the described interactive gate does not exist | `src/symbiosis/cli.ts`, `src/cli/dispatch.ts` |
| a16-engines-sim-9 | low | S | docs | unverified | Sensoria help and docs point users to .claude/settings.json, which the repo's own settings reader calls schema-strict, and document a theta setting that nothing reads | `src/sensoria/cli.ts`, `src/sensoria/applicator-hook.ts` |
| a17-substrates-1-10 | low | S | docs | unverified | `ab status`/`ab list` read a state file nothing writes; docs describe CLI features that do not exist | `src/ab-harness/api.ts`, `src/ab-harness/api.ts` |
| a17-substrates-1-11 | low | S | docs | unverified | The stochastic-selection flag has no production effect though docs list the module as live | `src/stochastic/settings.ts`, `src/branches/select-variant.ts` |
| a17-substrates-1-3 | low | M | alignment | unverified | `--apply` writes a root-level `output_structure` frontmatter key that upstream packaging rejects and the repo's format puts under metadata.extensions | `src/output-structure/migrate.ts`, `src/output-structure/cli.ts` |
| a17-substrates-1-6 | low | M | docs | confirmed | `skill-creator rep-audit --enable` never loads embeddings and always reports OK | `src/representation-audit/cli.ts`, `src/representation-audit/cli.ts` |
| a17-substrates-1-8 | low | S | bug | unverified | TelemetryEventStore stages rewrites in os.tmpdir() and renames across volumes (EXDEV), and prunes outside its write queue | `src/telemetry/telemetry-event-store.ts`, `src/telemetry/telemetry-event-store.ts` |
| a17-substrates-1-9 | low | M | gap | unverified | Telemetry write side is unwired: no production code writes the event store the flywheel reads | `src/index.ts`, `src/application/skill-applicator.ts` |
| a18-substrates-2-3 | low | S | docs | partly | sigreg, skill-isotropy and mission-world-model are documented as flag-gated, but nothing reads the flag, and the documented snippet has the wrong key path | `src/skill-isotropy/index.ts`, `src/skill-isotropy/audit.ts` |
| a18-substrates-2-4 | low | S | docs | unverified | The convergent reader says five modules share it; none does, and its tuning values are never read | `src/convergent/settings.ts`, `src/compression-spectrum/index.ts` |
| a18-substrates-2-5 | low | S | gap | unverified | module-reachability counts import type as reach, so ricci-curvature-audit is reported live with no runtime path | `tools/module-reachability.mjs`, `src/hourglass-persistence/types.ts` |
| a18-substrates-2-6 | low | S | docs | unverified | The lyapunov flag is documented in .claude/settings.json, where it is ignored whenever the dedicated file exists | `src/lyapunov/settings.ts`, `src/settings/read-settings.ts` |
| a18-substrates-2-7 | low | S | bug | unverified | The stackelberg innerGridSteps setting is parsed and documented as an override but never used | `src/stackelberg-pricing/settings.ts`, `src/stackelberg-pricing/stackelberg-solver.ts` |
| a18-substrates-2-8 | low | S | bug | unverified | anytime-valid e-process accepts observations outside [-1, 1] and always reports type1Bound.satisfied: true | `src/anytime-valid/e-process.ts`, `src/anytime-valid/types.ts` |
| b01-gsd-core-12 | low | S | bug | unverified | /wrap:phase globs unpadded phase directories | `project-claude/commands/wrap/phase.md` |
| b01-gsd-core-4 | low | S | gap | confirmed | The four tracked vendored GSD commands are never installed and target a retired surface | `project-claude/commands/gsd/plan-review-convergence.md`, `project-claude/commands/gsd/plan-review-convergence.md` |
| b01-gsd-core-7 | low | S | docs | confirmed | gsd-guide still teaches the deleted /gsd:research-phase and the legacy workflow path | `project-claude/skills/gsd-guide/SKILL.md`, `project-claude/skills/gsd-guide/SKILL.md` |
| b01-gsd-core-9 | low | S | docs | unverified | Preflight and console text validate config keys GSD no longer uses | `project-claude/commands/gsd-preflight.md`, `project-claude/skills/gsd-preflight/SKILL.md` |
| c01-skills-format-10 | low | S | docs | unverified | Doctor documentation claims a 'Use when' check and an always-advisory exit the code does not have | `project-claude/skills/skill-frontmatter-doctor/SKILL.md`, `project-claude/skills/skill-frontmatter-doctor/SKILL.md` |
| c01-skills-format-11 | low | S | docs | unverified | intelligence-investigator describes a snapshot-diff read the script does not do and gives script paths that do not resolve from the session directory | `project-claude/skills/intelligence-investigator/SKILL.md`, `project-claude/skills/intelligence-investigator/SKILL.md` |
| c01-skills-format-7 | low | S | alignment | unverified | Description bound: 1,024 is the spec/upload limit, not a Claude Code one, and nothing checks the 1,536 listing cap | `tools/skill-frontmatter-doctor.mjs`, `tools/skill-frontmatter-doctor.mjs` |
| c01-skills-format-9 | low | M | docs | unverified | SKILL-FORMAT.md, called normative by skill-forge, does not describe the frontmatter the corpus and the wizard use | `docs/SKILL-FORMAT.md`, `docs/SKILL-FORMAT.md` |
| c02-agents-teams-10 | low | S | alignment | unverified | 16 agents and the forger template use colour values outside the upstream set | `project-claude/agents/watchdog.md`, `project-claude/agents/uc-proof-engineer.md` |
| c02-agents-teams-8 | low | S | alignment | confirmed | Three vendored gsd-core agents depend on AskUserQuestion, which is withheld from every subagent | `project-claude/agents/gsd-debug-session-manager.md`, `project-claude/agents/gsd-framework-selector.md` |
| c02-agents-teams-9 | low | S | docs | unverified | uc-* observatory agents point at the parked v1.50 source layout and at scripts that do not exist on dev | `project-claude/agents/uc-skill-forger.md`, `project-claude/agents/uc-retro-analyst.md` |
| c03-hooks-settings-10 | low | S | docs | unverified | Hook comments, manifest descriptions and hooks/README contradict the registrations | `project-claude/hooks/worktree-cleanup.sh`, `project-claude/hooks/worktree-init.cjs` |
| c03-hooks-settings-12 | low | S | alignment | unverified | Vendored hooks read the pre-rename GSD VERSION path and suggest deprecated /gsd: colon commands | `project-claude/hooks/gsd-check-update.js`, `project-claude/hooks/session-state.cjs` |
| c03-hooks-settings-8 | low | S | alignment | unverified | Guards return the deprecated top-level decision:block form for PreToolUse, and the test pins it | `project-claude/hooks/self-mod-guard.js`, `project-claude/hooks/git-add-blocker.js` |
| c04-plugins-mcp-headless-5 | low | S | docs | confirmed | sc-config(5) documents a schema the loader rejects | `extra/man/sc-config.5.scd`, `src/fs/config.ts` |
| c04-plugins-mcp-headless-6 | low | S | docs | unverified | packaged CLI docs name binaries and subcommands that do not exist | `extra/linux/com.gsd.os.appdata.xml`, `extra/man/skill-creator.1.scd` |
| c04-plugins-mcp-headless-7 | low | S | docs | unverified | AppStream metadata declares MIT; the package license is BSL-1.1 | `extra/linux/com.gsd.os.appdata.xml` |
| c04-plugins-mcp-headless-8 | low | S | tech-debt | unverified | distro packaging is frozen at 1.49.5 and is built by nothing | `packaging/debian/changelog`, `packaging/rpm/gsd-os.spec` |
| c04-plugins-mcp-headless-9 | low | S | docs | unverified | claude -p client comment overstates what --safe-mode turns off | `src/critique/claude-cli-client.ts`, `src/chips/claude-cli-text.ts` |
| c05-changelog-impact-7 | low | S | docs | unverified | GSD advanced guide recommends a Write(path) allow rule that never matches | `docs/gsd-user-guides/tex/gsd-advanced-guide.tex` |
| c05-changelog-impact-9 | low | S | alignment | unverified | LLM tiebreaker runs a full-tool claude -p and its comment claims a single response | `tools/release-history/llm-tiebreaker.mjs`, `tools/release-history/init.mjs` |
| e01-examples-10 | low | S | alignment | unverified | document-builder runs in a worktree, which cannot see or keep the gitignored documents it edits | `examples/agents/research/document-builder/AGENT.md`, `examples/skills/orchestration/fleet-mission/SKILL.md` |
| e01-examples-11 | low | S | docs | unverified | The examples README, install.mjs comments and a stable stub agent describe behaviour the code does not have | `examples/README.md`, `examples/tools/install.mjs` |
| e01-examples-12 | low | S | alignment | unverified | Some agent frontmatter values are outside the upstream enums or are fields Claude Code ignores | `examples/agents/gsd/gsd-security-auditor/AGENT.md`, `examples/agents/gsd/gsd-nyquist-auditor/AGENT.md` |
| e02-packs-infra-10 | low | S | alignment | unverified | 31 top-level SKILL.md names differ from their directory, and one SKILL.md has no frontmatter | `skills/mfe-domains`, `skills/openstack` |
| e02-packs-infra-3 | low | S | docs | unverified | infra runbooks and skills document script flags the scripts reject | `infra/docs/runbook-server-update.md`, `infra/docs/runbook-incident-response.md` |
| e02-packs-infra-4 | low | S | docs | unverified | The pack move left stale paths: heritage chipset modules, packs/README, and the pack catalog's electronics entry | `packs/heritage-skills/chipset.yaml`, `packs/README.md` |
| e02-packs-infra-5 | low | S | gap | unverified | 46 triggers.files globs in infra skills match no tracked file | `infra/packs/knowledge/skills/kp-core-academic-domain/SKILL.md`, `infra/packs/knowledge/skills/kp-applied-domain/SKILL.md` |
| e02-packs-infra-6 | low | S | docs | unverified | aminet-mirror skill documents an integrity API with hash checking that does not exist | `infra/packs/aminet/skills/aminet-mirror/SKILL.md`, `src/aminet/integrity.ts` |
| e02-packs-infra-7 | low | S | docs | unverified | git-workflow skill points @scripts/ at four scripts that live in src/git/scripts | `skills/git-workflow/SKILL.md` |
| e02-packs-infra-8 | low | S | bug | unverified | gource resolve-avatars.sh uses GNU-only grep -oP on a platform its installer supports, and builds file paths from committer names | `skills/gource-visualizer/scripts/resolve-avatars.sh`, `skills/gource-visualizer/scripts/install-gource.sh` |
| e02-packs-infra-9 | low | S | alignment | unverified | infra agents use a color form outside the documented values, and preload skills that are not loadable skills | `infra/agents/amiga-archivist.md`, `infra/agents` |
| g01-tools-release-11 | low | S | docs | unverified | Docs and comments that do not match the code (regen-history-md, ship-sync / update-state-md-on-ship, dead CLAUDE.md pointers) | `tools/release-history/regen-history-md.mjs`, `tools/ship-sync.sh` |
| g01-tools-release-12 | low | S | test | unverified | pre-tag-gate.test.sh and install-git-hooks.test.sh run nowhere, and the coverage guard only scans *.test.mjs | `tools/pre-tag-gate.test.sh`, `tools/install-git-hooks.test.sh` |
| g01-tools-release-9 | low | S | bug | unverified | adoption-refresh picks its 'prior baseline' by lexical sort, so every refresh since v1.49.1000 diffs against v1.49.999 | `tools/adoption-refresh.mjs` |
| h01-docs-10 | low | S | docs | unverified | CLAUDE.md and DEVELOPMENT.md name npm scripts that do not exist (lint, test:coverage) | `project-claude/CLAUDE.md`, `docs/DEVELOPMENT.md` |
| h01-docs-11 | low | S | docs | unverified | Hook-authoring guidance contradicts itself and the shipped hook config | `docs/INTEGRATION.md`, `docs/INTEGRATION.md` |
| h01-docs-12 | low | S | docs | unverified | Stale status figures and an abandoned lessons-learned index | `docs/lessons-learned.md`, `docs/lessons-learned.md` |
| h01-docs-7 | low | S | alignment | confirmed | README bootstrap names @opengsd/get-shit-done-redux; installer and update hook use @opengsd/gsd-core | `README.md`, `README.md` |
| h01-docs-9 | low | S | docs | unverified | INSTALL.md verification walkthrough leaves a personal test skill behind and uses removed `npm bin -g` | `INSTALL.md`, `INSTALL.md` |
| i01-desktop-tauri-5 | low | M | gap | unverified | The MCP host cannot complete a tool call: every server is quarantined, nothing promotes it, and the "persistent" registry is never loaded | `src-tauri/src/mcp_host/commands.rs`, `src-tauri/src/mcp_host/registry.rs` |
| i01-desktop-tauri-6 | low | S | docs | unverified | Four security commands are documented as performing isolation and quarantine work that their bodies do not do | `src-tauri/src/commands/security.rs` |
| i01-desktop-tauri-7 | low | S | bug | unverified | The SCRIBE dashboard window cannot load its bundled files and always falls back to a dev server URL | `src-tauri/src/scribe_dashboard.rs`, `src-tauri/tauri.conf.json` |
| j01-college-10 | low | S | docs | unverified | CONCEPT-AUTHORING.md states rules that the tree and the commit hook do not follow | `.college/CONCEPT-AUTHORING.md`, `project-claude/hooks/validate-commit.cjs` |
| j01-college-11 | low | S | bug | unverified | Mapping layer contracts not enforced: schema never applied, a tracked user mapping does not match it, the id pattern is not validated | `.college/mappings/mapping-loader.ts`, `.college/mappings/mapping-schema.json` |
| j01-college-4 | low | M | gap | unverified | XREF-05 invariant (no dependency cycles, depth <= 4) fails across the live graph; DepChainValidator never runs on it | `.college/cross-references/dep-chain-validator.ts`, `.college/rosetta-core/concept-registry.ts` |
| j01-college-5 | low | M | gap | unverified | .college is in no tsconfig, so the guide's binding type contracts are unchecked; 28 concepts use panel keys outside PanelId | `tsconfig.json`, `.college/CONCEPT-AUTHORING.md` |
| j01-college-7 | low | S | gap | unverified | Guard or input-handling gap; the details stay in the private review register until it is fixed. | `tools/college-src-boundary-audit.mjs` |
| j01-college-8 | low | S | test | unverified | XREF-01 test claims to check dependency-graph.yaml but compares the edge array with itself | `.college/cross-references/xref-registry.test.ts`, `.college/cross-references/dependency-graph-xrefs.ts` |
| j01-college-9 | low | S | gap | unverified | The 85% coverage thresholds for .college are configured but never run | `vitest.config.ts`, `package.json` |
| k01a-july-backlog-12 | low | S | alignment | unverified | User-facing GSD command names use the colon form that upstream calls unregistered | `project-claude/skills/gsd-workflow/references/command-routing.md`, `src/orchestrator/lifecycle/transition-rules.ts` |
| k01a-july-backlog-13 | low | S | tech-debt | unverified | Memory cluster has unreferenced files without a status header | `src/memory/grove-migration.ts`, `src/memory/peer-trust.ts` |
| k01a-july-backlog-14 | low | S | bug | unverified | Uninstall leaves injected extension markers in host-owned agent files | `project-claude/install.cjs`, `project-claude/manifest.json` |
| k01a-july-backlog-18 | low | S | docs | unverified | Two-Gate advisory status not noted at the bounded-learning entry point | `src/bounded-learning/index.ts`, `src/bounded-learning/two-gate/index.ts` |
| k01a-july-backlog-5 | low | S | gap | confirmed | No GSD version compatibility gate | `src/orchestrator/discovery/discovery-service.ts` |
| k01a-july-backlog-7 | low | M | gap | unverified | Learn-time generators emit artifacts that would fail repo conventions | `src/learn/generators/skill-generator.ts`, `src/learn/generators/agent-generator.ts` |
| k01a-july-backlog-8 | low | M | test | partly | Destructive CLI commands have no invocation tests | `src/cli/commands/migrate.ts`, `src/cli/commands/rollback.ts` |
| k01b-open-items-11 | low | S | bug | unverified | A process-chokepoint denial is swallowed into the heuristic fallback at two call sites | `src/conflicts/rewrite-suggester.ts`, `src/activation/llm-activation-analyzer.ts` |
| k01b-open-items-12 | low | S | bug | unverified | An invalid SC_LLM_BACKEND is reported as 'Could not read skill' | `src/chips/claude-cli-text.ts`, `src/cli/commands/score-activation.ts` |
| k01b-open-items-13 | low | S | gap | unverified | detect-conflicts --llm with SC_LLM_BACKEND=sdk and no key stays heuristic without a warning | `src/cli/commands/detect-conflicts.ts`, `src/cli/commands/detect-conflicts.ts` |
| k01b-open-items-14 | low | S | bug | unverified | The routing test section parser ends a section at a ## line inside a code fence | `src/cli/commands/test-triggering.ts` |
| k01b-open-items-15 | low | S | docs | unverified | The routing test 'exact match' normalises the reply more than the notes say | `src/cli/commands/test-triggering.ts`, `docs/release-notes/v1.49.1134/README.md` |
| k01b-open-items-16 | low | S | test | unverified | SDK-path tests for the LLM sites read the ambient environment | `src/conflicts/rewrite-suggester.test.ts`, `src/conflicts/rewrite-suggester.test.ts` |
| k01b-open-items-17 | low | S | test | unverified | Factory tests for 'flag set, no key' do not check that the claude-cli backend was chosen | `src/citations/verify/__tests__/claude-claim-completion.test.ts`, `src/cartridge/__tests__/distill-namer-llm.test.ts` |
| k01b-open-items-18 | low | S | test | unverified | The skill ship --mock branch has no test | `src/cli/commands/skill.ts`, `src/cli/commands/skill.ts` |
| k01b-open-items-19 | low | S | docs | unverified | distill.ts still describes its enrichment seam as deferred and names a 'research coprocessor' | `src/cartridge/distill.ts`, `src/cartridge/distill.ts` |
| k01b-open-items-20 | low | S | docs | unverified | claude-claim-completion class doc still describes the Messages API only | `src/citations/verify/claude-claim-completion.ts` |
| k01b-open-items-21 | low | S | docs | unverified | LLMActivationAnalyzer.isAvailable() now returns true without a key, with no change note for library callers | `src/activation/llm-activation-analyzer.ts`, `src/activation/llm-activation-analyzer.ts` |
| k01b-open-items-23 | low | S | bug | unverified | The claude -p semaphore applies each caller's own limit to a shared count | `src/chips/claude-cli-text.ts`, `src/chips/claude-cli-text.ts` |
| k01b-open-items-27 | low | S | gap | unverified | The release-history refresh graded v1.49.1134 D (68) and its drift warning was not followed up | `docs/RELEASE-HISTORY.md`, `.planning/arxiv-funnel/2026-11/ship/logs/rh-refresh-2.json` |
| k01b-open-items-28 | low | M | gap | unverified | The lesson tracker is keyword-classified and docs/lessons-learned.md has not changed since February | `tools/release-history/classify-and-track.mjs`, `tools/release-history/extract-lessons.mjs` |
| k01b-open-items-30 | low | M | gap | unverified | Paper bodies were not read; every paper claim rests on its abstract | `docs/release-notes/v1.49.1134/README.md` |
| k01b-open-items-31 | low | M | gap | unverified | The second reader's discrimination is not established | `docs/release-notes/v1.49.1134/README.md` |
| k01b-open-items-32 | low | M | gap | unverified | The 567 papers triage dropped were read once, by the smaller model tier | `docs/release-notes/v1.49.1134/README.md` |
| k01b-open-items-33 | low | M | gap | unverified | 49 critique warnings on the ten shipped skills were not applied | `docs/release-notes/v1.49.1134/README.md`, `.planning/arxiv-funnel/2026-11/ship/logs/ship-final-completion-claim-ledger.log` |
| k01b-open-items-34 | low | S | gap | unverified | Two of three named descriptions do not cite this month's paper (no room under 1024) | `project-claude/skills/cue-anchored-memory/SKILL.md`, `project-claude/skills/completion-claim-ledger/SKILL.md` |
| k01b-open-items-35 | low | M | alignment | unverified | The alignment baseline is about 137 Claude Code patch releases behind | `.planning/ecosystem-alignment/2026-12/register/04-ecosystem-facts.md`, `.planning/ecosystem-alignment/2026-12/refs/r3-hooks.md` |
| k02-lessons-10 | low | S | docs | unverified | T14 step 4 says `git tag v<X>` (lightweight) against the annotated-tag rule | `docs/T14-SHIP-SEQUENCE.md` |
| k02-lessons-12 | low | M | test | unverified | 24 .college cohort tests resolve dept-local links against hand-written arrays | `.college/departments/adaptive-systems/concepts/drift-concepts.test.ts`, `.college/departments/adaptive-systems/concepts/drift-concepts.test.ts` |
| k02-lessons-14 | low | S | gap | unverified | append-story-entry reports a glued entry as missing | `scripts/append-story-entry.mjs`, `scripts/append-story-entry.mjs` |
| k02-lessons-16 | low | S | test | unverified | install-parity failure gives no remedy | `tests/integration/install-parity.test.ts` |
| k02-lessons-18 | low | S | test | unverified | No standalone chokepoint check before the whole suite | `src/security/process-context-audit.test.ts`, `src/security/loader-context-audit.test.ts` |
| k02-lessons-19 | low | S | bug | unverified | Adoption scan ignores tests/ as an importer root | `tools/adoption-scan.mjs` |
| k02-lessons-20 | low | M | gap | unverified | college/flywheel concept loading from built CLI depends on uncompiled .college sources | `tsconfig.json`, `src/cli/commands/flywheel.ts` |
| k02-lessons-6 | low | S | gap | unverified | Subagent read-check script lives only in an ignored campaign directory | `.planning/arxiv-funnel/2026-11/scripts/check-reads.mjs` |
| k02-lessons-8 | low | M | gap | unverified | skill ship gates omit the harness-integrity line check | `src/cli/commands/skill.ts`, `src/chipset/harness-integrity.test.ts` |
| l01-dependencies-5 | low | S | bug | partly | better-sqlite3 is declared both optional and dev; the lockfile marks it dev and non-optional with engines stopping at 25.x, so npm ci is expected to fail on Node 26 | `package.json`, `package.json` |
| l01-dependencies-7 | low | S | bug | unverified | TokenCounter labels a cached estimate as high confidence | `src/application/token-counter.ts`, `src/application/token-counter.ts` |
| q01-tests-ci-5 | low | S | bug | partly | The Windows EPERM flake has a code cause: atomic-rename writers have no retry, and a test pins concurrent saves | `src/orchestrator/work-state/work-state-writer.ts`, `src/discovery/scan-state-store.ts` |
| q01-tests-ci-7 | low | S | test | unverified | Tracked bats, shell and playwright tests run in no lane; bootstrap.bats points at a file that does not exist | `tests/bootstrap/bootstrap.bats`, `tests/bootstrap/check-prerequisites.bats` |
| q01-tests-ci-8 | low | S | tech-debt | unverified | tsconfig compiles every test file into the published dist/ | `tsconfig.json`, `package.json` |
| q01-tests-ci-9 | low | S | bug | unverified | postinstall '// true' fails under cmd.exe, breaking a Windows install without bash | `package.json` |

### Found in the ship review, not fixed

The ship review ran three rounds on another model. Its fixed findings are in the v1.49.1135 release notes; these are the ones left open.

| ID | Severity | Finding | Files |
|---|---|---|---|
| p1-detection-legacy-form | low | A legacy `commands/gsd/` install is still detected, but generated skills now name only the hyphen command form, which such an install does not register | `src/detection/gsd-reference-injector.ts` |
| p1-kb-lookup-miss | low | A KB lookup miss opens every registered project database and can evict the cached ones (performance on misses) | `src/intelligence/kb/store.ts` |
| p1-file-lock-race | low | A narrow interleaving in stale-lock removal can lose a displaced lock | `src/safety/file-lock.ts` |
| p1-bridge-host | low | Input-handling or access defect; the details stay in the private review register until it is fixed. | `src/intelligence/` |
| p1-guard-residuals | medium | Some command forms are still outside what self-mod-guard canonicalises (two medium, the rest low; none is a regression against v1.49.1134); listed in the private review register | `project-claude/hooks/` |

## Release-history lessons

The release-history database holds 13,392 lessons, 11,918 of them marked "investigate". The tracker was examined in three ways.

**Data quality.**

- `lesson.body` is cut at 200 characters. The full text is in `long_body_md`, but only 3,602 rows have it.
- The status is set by a keyword classifier (`tools/release-history/classify-and-track.mjs`) that matches words in later release titles. Most rows never leave "investigate", and a match does not mean the lesson was applied.
- 11,390 remain once wording that differs only in version numbers and counts is merged.

**Clustering.** The 11,390 lessons were embedded with the local MiniLM model and clustered into 48 groups. 27 groups (6,191 lessons) were triaged by agents, each given the full text of its group. The other 21 groups (5,199 lessons) were not triaged. Their most frequent members are mostly about research subjects (species, music, broadcasting, places), but some engineering lessons are among them.

In the triaged groups the agents classed each lesson as engineering (1,628), release pipeline (1,846), research domain (2,429) or release metadata (275). These are single-pass agent judgments.

**Recurring statements.** The agents merged the engineering and pipeline lessons into 197 recurring statements and checked each against the current tree: 55 enforced (a test, hook, gate or script), 73 written down but not enforced, 62 not addressed, 7 no longer apply. Each status is one agent's reading, not verified by a second agent. Some of the most frequent enforced statements:

- Path A/B sub-agent dispatch and substrate-vocab density discipline codified (45x): tools/trip-vocab-check.mjs; docs/sub-agent-dispatch-discipline.md; tools/render-claude-md/disciplines.json
- A continuation keeps the shared axis vocabulary, rewrites only the subject, and carries a single nav-prev to the obs#1 axis sibling (30x): tools/workflows/decompose-build.mjs:99-113 and tools/workflows/content-adversarial-review.mjs:105-109,182 enforce leak vocabulary and the single nav-prev. The v
- Positive framing held; title-line trip-vocab count stayed 0 (28x): tools/trip-vocab-check.mjs wired as pre-tag-gate step 21/22 (tools/pre-tag-gate.sh ~1094-1122, BLOCKER since v1.49.1029); rule in docs/MISSION-PACKAGE-DISCIPLIN
- Positive framing held on the topic (dispatch and brief wording kept positive so content filters do not trip) (26x): Trip-vocab density check: tools/trip-vocab-check.mjs, gated in tools/pre-tag-gate.sh step 21/22 (~line 1094, blocker since v1.49.1029), tests in tools/__tests__
- Release-notes 5-file structure is a hard ship gate; notes proportional to scope (15x): tools/pre-tag-gate.sh:479 step 3 runs check-completeness.mjs --strict; tools/git-hooks/pre-push:4,75 blocks main push; proportionality unchecked
- Path A sub-agent dispatch with a positive-framing, density-audited brief is the default (14x): tools/trip-vocab-check.mjs lines 20-39 and 198; BLOCKER in tools/pre-tag-gate.sh step 25. The prompt-side rule is in tools/render-claude-md/disciplines.json:99 
- A continuation keeps predecessor vocabulary and references it by name; a rotation replaces all predecessor topical vocabulary (11x): tools/workflows/decompose-build.mjs lines 54, 95-100 (mode rotation/continuation required, injects TOPIC-CHANGE NOTE) and line 115 (tools/trip-vocab-check.mjs p
- Accuracy guardrails guard against fabricated-citation and stale-source error classes (9x): tools/pre-tag-gate.sh citation-debt-sync step (~line 737, WARN-only by default, BLOCKER with SC_REQUIRE_CITATION_DEBT_SYNC=1) and trip-vocab step (line 357)
- Enforce by code, hook or type, not prose or behavioural trust (8x): project-claude/hooks/validate-commit.cjs line 79; tools/pre-tag-gate.sh gates
- Independent or external review finds what authors miss (8x): ship-review-attestation step in tools/pre-tag-gate.sh (step list at line 357)
- Token budget enforcement must be structural, designed up front, with pipeline-wide accounting (7x): src/chipset/gastown/token-budget.ts, token-budget.test.ts, validate-chipset.ts (config-time check); pipeline-wide accounting unverified
- A sustain/continuation keeps the predecessor's shared domain vocabulary; only rotations remove it (7x): tools/workflows/decompose-build.mjs line 54 (mode REQUIRED, rotation/continuation) and lines 95-99 flip the predecessor-vocab rule; prompt-level only, no test o

The not-enforced statements that a small deterministic change would cover, most frequent first:

| Cluster | Status | Count | Effort | Statement | Possible check |
|---|---|---|---|---|---|
| L43 | rule-only | 150 | S | Each NASA release codifies new substrate-novel anchors and cohort openings by hand in its notes | Script in tools/release-history/ that counts 'Substrate-novel ... codified at' bullets against the version's chapter anchors and fails on mismatch. |
| L16 | not-addressed | 129 | S | 3D-printable STL diorama/trajectory files are referenced as forthcoming rather than provided | Drop the line from the chapter lessons template, or add a chapter-lint check in tools/ that flags boilerplate STL-forthcoming lessons; record it once as a standing known gap. |
| L16 | not-addressed | 51 | S | Sidebar lists representative elements but does not enumerate the full roster | Remove from the lessons template and treat as a design choice. |
| L42 | not-addressed | 51 | S | Brief carries only the mission-essentials delta but lacks class-based substrate-form adaptation cues | Add a substrate-form class checklist section to the NASA brief template. |
| L37 | rule-only | 40 | S | Cross-sync axes in paired-degree releases must name the specific structural principle rather than pair by surface theme | Extend tools/release-history/score-completeness.mjs to require a cross-sync section that names one principle, with at least 5 parallels when it claims multiplicative framing. |
| L38 | rule-only | 32 | S | Sustain advances the obs counter while the substrate-axis-rotation discipline holds; rotation opens at obs#1 and advances the discipline | Add a check in tools/workflows/content-adversarial-review.mjs that the obs#N equals the predecessor's obs#N plus 1 and that the discipline counter is unchanged on a continuation. |
| L43 | rule-only | 30 | S | The substrate-axis stability tally (obs#N, 'sustains substrate-form-stable from v696+...') is hand-maintained each release | Generate the version-list string and obs#N counters from the release index in tools/release-history/. |
| L21 | rule-only | 25 | S | Primary-source and precise per-claim citation discipline (cite specific papers, years, publications) | Add a citations-per-module floor to tools/release-history/score-completeness.mjs |
| L08 | rule-only | 22 | S | One commit per research project / atomic content commit preserves bisect | warn-only step in tools/pre-tag-gate.sh counting commits per docs/release-notes/vN dir |
| L36-2-r2 | rule-only | 21 | S | Ship A-grade README from the first commit rather than requiring retroactive uplift (original ~54-55 line READMEs lacked depth) | Add README line-count and required-section check (Retrospective, Lessons Learned, Cross-References, Engine Position, Files) to tools/nasa-canonical-layout-gate.sh |
| L10 | not-addressed | 18 | M | NASA mission framing and negative claims are accuracy requirements (German-led, ESA, ISAS framing; firsts not X's belong to owners; X is NOT a Great O | Keep a negative-claim list (mission to forbidden phrases) beside the NASA sweep and check it in a pre-tag-gate step. |
| L39-1-r2 | not-addressed | 15 | M | Verify S36/SPS research directories exist at uplift time (www/ is gitignored) | A script that reads the ship commit's file list with git show and reports missing paths. |
| L37 | rule-only | 15 | S | Substrate-axis briefs rely on a substrate-form-distinct subform table, and an axis caps once its forms are held | Add a brief-lint check in the release gate that a substrate-axis brief contains a subform table. |
| L11-r2 | rule-only | 14 | M | Research module ordering and grain rules (facts-first, specific-first, module-count caps) | Template check on module counts; low value |
| L42 | rule-only | 14 | M | Mission is framed in the tense matching verified status (present, past, mixed) | Add a tense-vs-verified-status check to the trip-vocab step. |
| L36-1 | not-addressed | 12 | M | Dedicated follow-up artifacts deferred without a tracked backlog | tools/release-history: extract deferred follow-up lessons into a backlog list |
| L44 | rule-only | 12 | S | Safety-critical tests deserve their own numbered or prefixed names and files (SC-NN, named invariants) | Lint over src/**/safety-critical*.test.ts requiring SC-NN ids. |
| L07 | rule-only | 11 | M | A sustain keeps the predecessor axis vocabulary and replaces only predecessor-specific content | In the NASA brief filter, diff axis-vocab tokens against the predecessor chapter and warn on low overlap |
| L44 | rule-only | 10 | S | Verification matrices make research auditable and are a series convention | Add WARN-only pre-tag-gate step checking the release chapter dir for a verification-matrix file. |
| L11-r2 | not-addressed | 10 | S | Catalog modules may exceed the ~300-line module target when subject has irreducible surface | Warn-only line-count report for research module files in tools/pre-tag-gate.sh |
| L10 | rule-only | 9 | S | Cultural sensitivity and nation-specific attribution; community review must be non-bypassable | Add a sweep lint flagging generic 'Indigenous peoples' with no nation named nearby. |
| L01 | rule-only | 9 | M | Atomic content commit or one-commit-per-project shape per release | Count commits per release project directory between tags in tools/pre-tag-gate.sh. Low value now. |
| L23 | not-addressed | 9 | S | Dogfooding is observation and format validation, not correctness validation; dogfood reports should come from run metrics, not templated prose | Optional lint that dogfood report files carry numeric metric fields; low value. |
| L39-1-r2 | not-addressed | 9 | S | Pre-rendered mission PDFs are committed beside the LaTeX source, with mixed discipline across projects; pick one policy | Add a rule in tools/release-history that flags a mission .pdf next to a .tex, plus one policy line. |
| L39-1-r2 | not-addressed | 9 | M | Cross-references need inline links and symmetric series.js entries | A symmetry checker script over series.js and cross-references.json. |
| L07 | not-addressed | 8 | M | Chapters flag missing quantification ('future chapter should include numbers/equations') | Chapter check that flags decline/recovery paragraphs without a number |
| L08 | not-addressed | 8 | S | Master index / hub updates ship in the same commit as the project | warn if new project dir not referenced by index file in same diff |
| L36-1 | rule-only | 8 | M | Tag unconfirmed biographical claims (GAP/INFERRED/UNVERIFIED/ESTIMATED/UNCONFIRMED) and do not assert them | citation-debt scanner heuristic for untagged no-source sentences |
| L10 | not-addressed | 7 | S | Cross-references are scaffolding, planned not discovered | Count outbound links per module in tools/depth-audit.mjs and warn under a threshold. |
| L08 | rule-only | 7 | M | Sustain keeps shared domain vocabulary, replaces only predecessor-specific content | predecessor-term whitelist check in sweep step |

**Recommendations.**

1. Store the full lesson text in `body`, or make every reader prefer `long_body_md`.
2. Add a classification for domain lessons so they stop counting as open engineering work.
3. Replace title-keyword matching with an explicit link from a lesson to the commit, test or rule that addresses it. The triage above can seed that link for the 55 enforced statements.
4. Treat the table above as a backlog. Several entries meet the same need from different directions: an `npm pack --dry-run` content and size check in the gate, hook tests in CI and the gate (also k01b-open-items-5), and an observe.mjs refusal when run by a subagent (also g01-tools-release-10).
5. Triage the 21 remaining groups the same way.

Note on k01b-open-items-27: the release-history refresh graded v1.49.1134 D (68). That grade comes from the same completeness scorer, and the drift warning was not followed up in this milestone.

## Upgrades

- **Node.** Evidence from fresh clones: on Node 18, `npm ci` is refused (dependency engines), and Node 20 is end of life. On Node 24 with tree-sitter 0.25.0, the native build fails against the Node 24 V8 headers. With tree-sitter 0.25.1 (N-API prebuilds), a clean clone on 24.23.0 passes every step the new CI job runs: `npm ci`, the build, the arena fixture step, the main suite (2,248 files passed, 16 skipped) and the tools suite (61 files). The floor is now 22, matching CI. The Node 24 CI leg is staged (`continue-on-error`) and should be flipped to load-bearing after three green pushes.
- **npm 11 on Node 24.** npm 11 lists install scripts "not yet covered by allowScripts" (better-sqlite3, esbuild, tree-sitter and its grammars). In this run the native modules still loaded. Track this before the floor moves to 24.
- **Optional dependencies.** A clean `npm ci` with npm 11 installed none of `tar`, `@huggingface/transformers`, `onnxruntime-node` or `sharp`, on Node 22.23 and on Node 24.23 alike, so local embeddings fall back to the heuristic path on a fresh install. The working tree has them from an older install. The cause is not yet known; see k02-lessons-15.
- **gsd-core.** 1.24.0 is current; the user-global install is 1.21.0 and the repository-local copy is older still. Detection code now recognises the 1.24 layout (b01-gsd-core-1). The upgrade itself is planned after ship: it requires Node 24, and its installer prunes `gsd-` prefixed agents and commands from a shared `.claude`, which affects c04-plugins-mcp-headless-2.
- **Claude Code.** 2.1.333 installed, 2.1.337 latest. Left to the operator.
- **Memory benchmarks.** `memory-eval-suite` and `multi-hop-retrieval` read the gitignored `.grove/arena.json`. They now skip when it is absent instead of failing (28 failures on a clean clone). In CI the arena is generated by a workflow step before the suite runs, so they still run there. The commit body for that change says otherwise; this note corrects it.

## Not reviewed, and limits

- Coverage was sampled (see the coverage table). Large generated or data trees (`www/`, research content, mission packages) were out of scope.
- Low-severity findings were not verified.
- The `onFailure: block` behaviour was not exercised in a live client.
- The lesson triage covered 6,191 of 11,390 distinct lessons; 5,199 were not triaged. Statuses are single-pass agent judgments.
- Some commit subjects in this milestone were cut short at 72 characters mid-phrase. They were not amended.
