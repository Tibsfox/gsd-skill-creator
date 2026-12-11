#!/usr/bin/env node
// gsd-skill-creator-hook-version: v1.49.1138
// Cue-fired memory injection — PreToolUse + SessionStart hook (advisory, never blocks).
//
// Delivers a situational fact at the moment its cue fires, instead of waiting
// for the agent to choose to read a topic file (cue-anchored-memory skill,
// "inject" delivery tier; arxiv 2607.20972).
//
// Registry: an operator-owned JSON file of cue records. It is never generated
// from memory or by the dream, and it is not in git (facts can be private):
//   $SC_CUES_FILE, else ~/.claude/projects/<project dir, non-alphanumerics as ->/memory/cues.json
// Shape: an array of records, or { "cues": [ ... ] }. A record:
//   { "id": "loader-context",
//     "cue": [ { "kind": "path",   "when": "src/**/*store*.ts" },
//              { "kind": "symbol", "when": "node:fs" } ],      // all must match (AND)
//     "fact": "Call ensureAllowed() before any fs access here.",
//     "why":  "loader-context audit test fails otherwise, only on a full run.",
//     "delivery": "inject",            // only "inject" records fire
//     "expires": "2027-06-30" }        // optional ISO date; past = inert
// Cue kinds:
//   path   — glob (*, **, ?, {a,b}) against the tool's file path (relative to the
//            project), or any path-like token of a Bash command
//   symbol — literal substring of the command / written text / file path
//            optional "unless": glob or list of globs a candidate must not match
//   event  — "SessionStart", "PreToolUse" or "PreToolUse:<Tool>"; "a|b" = any of them
//
// Each record is delivered at most once per session; SessionStart (including
// the one after compaction) re-arms the session. Output is capped. Any error,
// a missing or malformed registry: exit 0 with no output.
//
// Injection log: each injection appends one JSON line (time, event, tool,
// session, whether a sub-agent made the call, record ids, characters
// injected; never the fact text) to
//   $SC_CUE_LOG, else <project>/.planning/memory/cue-inject.jsonl
// The default path is used only where <project>/.planning already exists.
// The dream's ledger phase reads the counts, so cue delivery is measured and
// not assumed. A log that cannot be written changes nothing else.

'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');

const MAX_REGISTRY_BYTES = 256 * 1024;
const MAX_RECORDS = 200;
const MAX_PER_CALL = 3;
const MAX_FACT = 300;
const MAX_WHY = 300;
const MAX_LOG_BYTES = 4 * 1024 * 1024;
const KINDS = new Set(['path', 'symbol', 'event']);

function clean(s, max) {
  const t = String(s).replace(/[\u0000-\u0008\u000b-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2060-\u2064\ufeff]/g, ' ')
    .replace(/\s+/g, ' ').trim();
  return t.length > max ? t.slice(0, max - 1) + '…' : t;
}

function projectDir(input) {
  return process.env.CLAUDE_PROJECT_DIR || (typeof input.cwd === 'string' && input.cwd) || process.cwd();
}

function registryPath(input) {
  if (process.env.SC_CUES_FILE) return process.env.SC_CUES_FILE;
  const slug = path.resolve(projectDir(input)).replace(/[^A-Za-z0-9]/g, '-');
  return path.join(os.homedir(), '.claude', 'projects', slug, 'memory', 'cues.json');
}

function loadRegistry(file) {
  const st = fs.statSync(file);
  if (!st.isFile() || st.size > MAX_REGISTRY_BYTES) return [];
  const doc = JSON.parse(fs.readFileSync(file, 'utf8'));
  const list = Array.isArray(doc) ? doc : (doc && Array.isArray(doc.cues) ? doc.cues : []);
  return list.slice(0, MAX_RECORDS).filter(validRecord);
}

function validRecord(r) {
  if (!r || typeof r !== 'object') return false;
  if (typeof r.id !== 'string' || !/^[A-Za-z0-9._-]{1,80}$/.test(r.id)) return false;
  if (r.delivery !== 'inject' || r.enabled === false) return false;
  if (typeof r.fact !== 'string' || !r.fact.trim()) return false;
  const cues = Array.isArray(r.cue) ? r.cue : [];
  if (cues.length === 0) return false;
  for (const c of cues) {
    if (!c || !KINDS.has(c.kind) || typeof c.when !== 'string' || !c.when.trim()) return false;
  }
  if (r.expires !== undefined) {
    const t = Date.parse(String(r.expires));
    if (Number.isNaN(t) || t < Date.now()) return false;
  }
  return true;
}

// A candidate longer than this is not matched, and a glob with more wildcards
// than this never matches: together they bound the time one match can take on
// a long shell token.
const MAX_CANDIDATE_CHARS = 512;
const MAX_GLOB_WILDCARDS = 8;

// Glob to anchored RegExp: ** any depth, * one segment, ? one char, {a,b} alternation.
function globToRegExp(glob) {
  if ((glob.match(/\*+/g) || []).length > MAX_GLOB_WILDCARDS) return /^(?!)$/;
  let re = '';
  let depth = 0;
  for (let i = 0; i < glob.length; i++) {
    const ch = glob[i];
    if (ch === '{') { depth++; re += '(?:'; }
    else if (ch === '}' && depth > 0) { depth--; re += ')'; }
    else if (ch === ',' && depth > 0) re += '|';
    else if (ch === '*') {
      if (glob[i + 1] === '*') {
        i++;
        if (glob[i + 1] === '/') { i++; re += '(?:.*/)?'; } else re += '.*';
      } else re += '[^/]*';
    } else if (ch === '?') re += '[^/]';
    else re += ch.replace(/[.+^${}()|[\]\\]/g, '\\$&');
  }
  if (depth !== 0) return /^(?!)$/; // unbalanced braces: never match
  return new RegExp('^' + re + '$');
}

function relPath(p, root) {
  let s = String(p).replace(/\\/g, '/');
  const r = path.resolve(root).replace(/\\/g, '/');
  if (s.startsWith(r + '/')) s = s.slice(r.length + 1);
  return s.replace(/^\.\//, '');
}

function globTest(glob, c) {
  if (c.length > MAX_CANDIDATE_CHARS) return false;
  const re = globToRegExp(glob.replace(/^\.\//, ''));
  return re.test(c) || (!glob.includes('/') && re.test(c.split('/').pop()));
}

// A candidate counts when it matches `when` and no `unless` glob.
function pathMatches(glob, candidates, unless) {
  const ex = Array.isArray(unless) ? unless.filter((u) => typeof u === 'string') : (typeof unless === 'string' ? [unless] : []);
  return candidates.some((c) => globTest(glob, c) && !ex.some((u) => globTest(u, c)));
}

function facts(input) {
  const ti = input.tool_input && typeof input.tool_input === 'object' ? input.tool_input : {};
  const root = projectDir(input);
  const paths = [];
  for (const k of ['file_path', 'path', 'notebook_path']) {
    if (typeof ti[k] === 'string' && ti[k]) paths.push(relPath(ti[k], root));
  }
  const texts = [];
  for (const k of ['command', 'file_path', 'path', 'notebook_path', 'content', 'new_string', 'old_string', 'pattern', 'new_source']) {
    if (typeof ti[k] === 'string') texts.push(ti[k]);
  }
  if (Array.isArray(ti.edits)) for (const e of ti.edits) if (e && typeof e.new_string === 'string') texts.push(e.new_string);
  if (typeof ti.command === 'string') {
    for (const tok of ti.command.split(/[\s;|&<>()'"`=]+/)) {
      if (tok && /[/.]/.test(tok)) paths.push(relPath(tok, root));
    }
  }
  return { paths, text: texts.join('\n') };
}

function cueFires(c, ev, tool, f) {
  if (c.kind === 'event') return c.when.split('|').some((w) => w === ev || w === ev + ':' + tool);
  if (ev !== 'PreToolUse') return false;
  if (c.kind === 'path') return f.paths.length > 0 && pathMatches(c.when, f.paths, c.unless);
  return f.text.includes(c.when);
}

// Keyed by session and, for a sub-agent's calls, its agent_id, so a fact the
// parent saw still reaches the sub-agent doing the edit (and the reverse).
function stateFile(sessionId, agentId) {
  const key = String(sessionId) + (agentId ? '-' + String(agentId) : '');
  const safe = key.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 120);
  if (!safe) return null;
  return path.join(process.env.SC_CUE_STATE_DIR || defaultStateDir(), safe + '.json');
}

// One directory per user under the temp directory, so users of a shared
// machine do not share delivered-state files.
function defaultStateDir() {
  let uid = -1;
  try { uid = os.userInfo().uid; } catch { uid = -1; }
  return path.join(os.tmpdir(), 'sc-cue-inject' + (uid >= 0 ? '-' + uid : ''));
}

// The state directory has to be a real directory owned by this user: a
// symlink, or a directory someone else created first, is not read or written.
function stateDirUsable(dir) {
  try {
    const st = fs.lstatSync(dir);
    if (!st.isDirectory()) return false;
    const uid = typeof process.getuid === 'function' ? process.getuid() : -1;
    return uid < 0 || st.uid === uid;
  } catch { return false; }
}

function readDelivered(file) {
  if (!stateDirUsable(path.dirname(file))) return new Set();
  try { const d = JSON.parse(fs.readFileSync(file, 'utf8')); return new Set(Array.isArray(d) ? d : []); }
  catch { return new Set(); }
}

function writeDelivered(file, set) {
  try {
    fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
    if (!stateDirUsable(path.dirname(file))) return;
    fs.writeFileSync(file, JSON.stringify([...set]));
  } catch { /* best effort */ }
}

function logPath(input) {
  if (process.env.SC_CUE_LOG) return process.env.SC_CUE_LOG;
  const planning = path.join(path.resolve(projectDir(input)), '.planning');
  try { if (!fs.statSync(planning).isDirectory()) return null; } catch { return null; }
  return path.join(planning, 'memory', 'cue-inject.jsonl');
}

// Best effort: a full, missing or read-only log never stops the injection.
function logInjection(input, ev, tool, hits, chars) {
  try {
    const file = logPath(input);
    if (!file) return;
    try { if (fs.statSync(file).size > MAX_LOG_BYTES) return; } catch { /* no log yet */ }
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const line = {
      t: new Date().toISOString(),
      event: ev,
      tool,
      session: String(input.session_id || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 80),
      agent: Boolean(input.agent_id),
      ids: hits.map((r) => r.id),
      chars,
    };
    fs.appendFileSync(file, JSON.stringify(line) + '\n');
  } catch { /* best effort */ }
}

function main(input) {
  const ev = input.hook_event_name;
  if (ev !== 'PreToolUse' && ev !== 'SessionStart') return;
  const records = loadRegistry(registryPath(input));
  const sf = input.session_id ? stateFile(input.session_id, input.agent_id) : null;
  const delivered = sf && ev !== 'SessionStart' ? readDelivered(sf) : new Set();
  const tool = typeof input.tool_name === 'string' ? input.tool_name : '';
  const f = ev === 'PreToolUse' ? facts(input) : { paths: [], text: '' };
  const hits = [];
  for (const r of records) {
    if (hits.length >= MAX_PER_CALL) break;
    if (delivered.has(r.id)) continue;
    if (r.cue.every((c) => cueFires(c, ev, tool, f))) hits.push(r);
  }
  if (sf && (hits.length > 0 || ev === 'SessionStart')) {
    for (const r of hits) delivered.add(r.id);
    writeDelivered(sf, delivered);
  }
  if (hits.length === 0) return;
  const lines = hits.map((r) => {
    const why = typeof r.why === 'string' && r.why.trim() ? ' (why: ' + clean(r.why, MAX_WHY) + ')' : '';
    return '- [' + r.id + '] ' + clean(r.fact, MAX_FACT) + why;
  });
  const out = {
    hookSpecificOutput: {
      hookEventName: ev,
      additionalContext: 'Cue-anchored memory (operator cue registry; fired by this ' +
        (ev === 'SessionStart' ? 'session start' : tool + ' call') + '):\n' + lines.join('\n'),
    },
  };
  logInjection(input, ev, tool, hits, out.hookSpecificOutput.additionalContext.length);
  process.stdout.write(JSON.stringify(out));
}

if (require.main === module) {
  let buf = '';
  const timer = setTimeout(() => process.exit(0), 3000);
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', (c) => { buf += c; });
  process.stdin.on('end', () => {
    clearTimeout(timer);
    try { main(buf.trim() ? JSON.parse(buf) : {}); } catch { /* never block, never crash */ }
    process.exit(0);
  });
}

module.exports = { globToRegExp, validRecord, loadRegistry, registryPath, cueFires, facts, logPath, main };
