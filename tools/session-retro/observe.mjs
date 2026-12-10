#!/usr/bin/env node
// session-retro observe — append-only event logger for meta-tracking.
//
// Usage:
//   # Start a session (clears any prior current.jsonl — keep it explicit)
//   node tools/session-retro/observe.mjs start "release-history-feature"
//
//   # Record events during the session
//   node tools/session-retro/observe.mjs event friction "read-before-edit" '{"file":"audit.mjs","count":1}'
//   node tools/session-retro/observe.mjs event win "publisher-dry-run-clean" '{"blocked":0}'
//   node tools/session-retro/observe.mjs event correction "user reminded: no Co-Authored-By" '{"impact":"workflow"}'
//   node tools/session-retro/observe.mjs event tool-use "better-sqlite3 installed" '{"reason":"SQLite driver"}'
//
//   # Token usage — records BOTH an event and a token-budget entry
//   node tools/session-retro/observe.mjs event tokens 45000 3200 "pass-2-chapter-gen"
//
//   # End + archive to a session-specific file
//   node tools/session-retro/observe.mjs end
//
//   # End and record the session outcome in the final meta
//   node tools/session-retro/observe.mjs end success|failure|neutral
//   node tools/session-retro/observe.mjs end auto
//     auto: from git. success when commits landed since started_commit,
//     neutral when none did. Never failure (git cannot show one). Whether the
//     tree has uncommitted tracked changes is recorded as evidence only. When
//     git cannot answer (no started_commit, unreachable commit), no outcome is
//     written. Omitting the argument writes no outcome (as before).
//
// Environment overrides (tests, sandboxes):
//   OBSERVE_SESSIONS_DIR  sessions directory (default <repo>/.planning/sessions);
//                         when set, `end` does not run analyze-trace.mjs, which
//                         always works on the default directory
//   OBSERVE_REPO_ROOT     git working tree for started/ended commits and auto
//
// Events land at .planning/sessions/current.jsonl (JSONL, one event per line).
// `end` rotates to .planning/sessions/<started_at>-<mission>.jsonl.
//
// Event kinds (free-form, but prefer these for aggregation):
//   friction   — something took more effort than it should have
//   win        — something worked notably well
//   correction — user (or hook) corrected direction
//   tool-use   — notable tool invocation (dep install, external cli, etc)
//   decision   — judgment call that deserves retroactive review
//   gap        — missing skill/agent/chipset that would have helped
//   checkpoint — progress marker for long-running work

import { readFileSync, writeFileSync, appendFileSync, existsSync, renameSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync, execFileSync } from 'node:child_process';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(HERE, '..', '..');
const SESSIONS_OVERRIDE = process.env.OBSERVE_SESSIONS_DIR ? resolve(process.env.OBSERVE_SESSIONS_DIR) : null;
const SESSIONS_DIR = SESSIONS_OVERRIDE ?? join(REPO_ROOT, '.planning', 'sessions');
const GIT_ROOT = process.env.OBSERVE_REPO_ROOT ? resolve(process.env.OBSERVE_REPO_ROOT) : REPO_ROOT;
const OUTCOMES = ['success', 'failure', 'neutral'];
const CURRENT_FILE = join(SESSIONS_DIR, 'current.jsonl');
const META_FILE = join(SESSIONS_DIR, 'current.meta.json');
const TOKENS_FILE = join(SESSIONS_DIR, 'current.tokens.jsonl');

function ensureDir() { mkdirSync(SESSIONS_DIR, { recursive: true }); }

function cmdStart(mission) {
  ensureDir();
  if (existsSync(CURRENT_FILE)) {
    console.error(`[observe] warning: current.jsonl already exists; archiving to previous.jsonl`);
    renameSync(CURRENT_FILE, join(SESSIONS_DIR, 'previous.jsonl'));
  }
  const meta = {
    mission: mission || 'unnamed',
    started_at: new Date().toISOString(),
    started_commit: tryGetCommit(),
  };
  writeFileSync(META_FILE, JSON.stringify(meta, null, 2));
  writeFileSync(CURRENT_FILE, '');
  console.log(JSON.stringify({ action: 'start', ...meta }));
}

function cmdEvent(kind, label, payloadJson, extra) {
  ensureDir();

  // Shortcut: `event tokens <in> <out> [label]` records both an event and a
  // token-budget entry so the two streams stay in sync. Positional args shift:
  //   argv: ['tokens', '<in>', '<out>', '<label?>']
  if (kind === 'tokens') {
    const inTok  = parseInt(label, 10) || 0;
    const outTok = parseInt(payloadJson, 10) || 0;
    const tokenLabel = (extra || '').trim();
    const total = inTok + outTok;
    const tokenEntry = {
      t: new Date().toISOString(),
      in_tokens: inTok,
      out_tokens: outTok,
      label: tokenLabel,
      total,
    };
    appendFileSync(TOKENS_FILE, JSON.stringify(tokenEntry) + '\n');
    const event = {
      t: tokenEntry.t,
      kind: 'tokens',
      label: tokenLabel,
      payload: { in_tokens: inTok, out_tokens: outTok, total },
    };
    appendFileSync(CURRENT_FILE, JSON.stringify(event) + '\n');
    console.log(JSON.stringify({ action: 'event', ...event, recorded_to: ['current.jsonl', 'current.tokens.jsonl'] }));
    return;
  }

  let payload = null;
  if (payloadJson) {
    try { payload = JSON.parse(payloadJson); }
    catch { payload = { raw: payloadJson }; }
  }
  const event = {
    t: new Date().toISOString(),
    kind: kind || 'event',
    label: label || '',
    ...(payload ? { payload } : {}),
  };
  appendFileSync(CURRENT_FILE, JSON.stringify(event) + '\n');
  console.log(JSON.stringify({ action: 'event', ...event }));
}

/**
 * Outcome from git: success when commits landed since started_commit, neutral
 * when none did; null when git cannot answer. Dirtiness (uncommitted changes
 * to tracked files) is evidence only: this repo's tree is rarely clean.
 */
function deriveOutcome(startedCommit) {
  if (typeof startedCommit !== 'string' || !/^[0-9a-f]{7,64}$/i.test(startedCommit)) return null;
  try {
    const git = (args) => execFileSync('git', args, { cwd: GIT_ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    const commits = parseInt(git(['rev-list', '--count', `${startedCommit}..HEAD`]).trim(), 10);
    if (!Number.isFinite(commits)) return null;
    const uncommitted = git(['status', '--porcelain', '--untracked-files=no']).trim().length > 0;
    return { outcome: commits > 0 ? 'success' : 'neutral', evidence: { commits, uncommitted_changes: uncommitted } };
  } catch {
    return null;
  }
}

function cmdEnd(outcomeArg) {
  // Validate before any side effect: a bad argument must not archive the session.
  const requested = outcomeArg === undefined || outcomeArg === '' ? null : String(outcomeArg).toLowerCase();
  if (requested !== null && requested !== 'auto' && !OUTCOMES.includes(requested)) {
    console.error(`[observe] unknown outcome "${outcomeArg}"; use success, failure, neutral or auto`);
    process.exit(1);
  }
  if (!existsSync(CURRENT_FILE) || !existsSync(META_FILE)) {
    console.error('[observe] no session in progress');
    process.exit(1);
  }

  // Run the trace analyzer so PostToolUse-detected patterns land in
  // current.jsonl before it's archived. Best-effort — don't fail `end`
  // if the analyzer errors or the trace file is missing. Skipped under
  // OBSERVE_SESSIONS_DIR: the analyzer only knows the default directory.
  if (!SESSIONS_OVERRIDE) {
    try {
      const analyzerPath = join(HERE, 'analyze-trace.mjs');
      if (existsSync(analyzerPath)) {
        execSync(`node "${analyzerPath}"`, { cwd: REPO_ROOT, stdio: 'ignore' });
      }
    } catch {}
  }

  const meta = JSON.parse(readFileSync(META_FILE, 'utf8'));
  let outcomeFields = {};
  if (requested === 'auto') {
    const d = deriveOutcome(meta.started_commit);
    if (d) outcomeFields = { outcome: d.outcome, outcome_source: 'auto', outcome_evidence: d.evidence };
    else console.error('[observe] auto outcome: git could not compare with started_commit; no outcome recorded');
  } else if (requested !== null) {
    outcomeFields = { outcome: requested, outcome_source: 'operator' };
  }
  const endedAt = new Date().toISOString();
  const startedStamp = meta.started_at.slice(0, 19).replace(/[:T]/g, '-');
  const missionSlug = (meta.mission || 'unnamed').replace(/[^A-Za-z0-9_-]+/g, '-').slice(0, 60);
  const archiveName = `${startedStamp}-${missionSlug}.jsonl`;
  const archivePath = join(SESSIONS_DIR, archiveName);

  const finalMeta = { ...meta, ended_at: endedAt, ended_commit: tryGetCommit(), archive: archiveName, ...outcomeFields };
  writeFileSync(archivePath.replace(/\.jsonl$/, '.meta.json'), JSON.stringify(finalMeta, null, 2));
  renameSync(CURRENT_FILE, archivePath);
  // Also rotate the tool-trace file so the next session starts clean.
  const TRACE_ARCHIVE = archivePath.replace(/\.jsonl$/, '.tool-trace.jsonl');
  const traceFile = join(SESSIONS_DIR, 'current.tool-trace.jsonl');
  if (existsSync(traceFile)) {
    try { renameSync(traceFile, TRACE_ARCHIVE); } catch {}
  }
  try { renameSync(META_FILE, archivePath.replace(/\.jsonl$/, '.meta.json.bak')); } catch {}
  console.log(JSON.stringify({ action: 'end', ...finalMeta }));
}

function cmdStatus() {
  if (!existsSync(CURRENT_FILE)) {
    console.log(JSON.stringify({ active: false }));
    return;
  }
  const lines = readFileSync(CURRENT_FILE, 'utf8').split('\n').filter(Boolean);
  const meta = existsSync(META_FILE) ? JSON.parse(readFileSync(META_FILE, 'utf8')) : {};
  const byKind = {};
  for (const line of lines) {
    try {
      const e = JSON.parse(line);
      byKind[e.kind] = (byKind[e.kind] || 0) + 1;
    } catch {}
  }
  console.log(JSON.stringify({
    active: true,
    mission: meta.mission,
    started_at: meta.started_at,
    events: lines.length,
    by_kind: byKind,
  }, null, 2));
}

function tryGetCommit() {
  try {
    return execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8', cwd: GIT_ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return null;
  }
}

// --- dispatch ---

const [cmd, ...args] = process.argv.slice(2);
try {
  switch (cmd) {
    case 'start':  cmdStart(args.join(' ')); break;
    case 'event':  cmdEvent(args[0], args[1], args[2], args[3]); break;
    case 'end':    cmdEnd(args[0]); break;
    case 'status': cmdStatus(); break;
    default:
      console.error('Usage: observe.mjs <start|event|end|status> [args...]');
      console.error('  start <mission>');
      console.error('  event <kind> <label> [json-payload]');
      console.error('  end [success|failure|neutral|auto]');
      console.error('  status');
      process.exit(1);
  }
} catch (e) {
  console.error('[observe] fatal:', e.message);
  process.exit(2);
}
