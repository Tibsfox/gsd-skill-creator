#!/usr/bin/env node
// gsd-hook-version: 1.49.586
// Self-Modification Guard — PreToolUse hook
//
// BLOCKS Write/Edit/MultiEdit/Bash operations that write, move, delete or
// change permissions on .claude/{skills,agents,commands,hooks} or the
// settings files of the project ($CLAUDE_PROJECT_DIR, else the payload cwd)
// or of the user (HOME/.claude, CLAUDE_CONFIG_DIR). Paths are judged by where
// they resolve, not by their text: a scratch copy elsewhere is not protected.
//
// 2026-12-07: decides by the resolved target. Quoted Bash targets are read
// (they passed before), and a .claude/skills directory outside the protected
// roots no longer blocks. On a line that writes, a path inside a protected
// skills/agents/hooks directory named outside quotes still blocks, as before.
// Only written paths are targets: the destination of cp/rsync/install/ln,
// both operands of mv, the archive tar writes and the directory tar or unzip
// extracts into; a read-only copy out of a protected directory is allowed.
// export/declare/typeset/local/readonly assign like a bare NAME=VALUE;
// busybox and toybox are unwrapped; xargs is judged on the items it is given
// (its heredoc or here-string body, or what the pipeline into it names). On
// darwin and win32 paths compare case-insensitively, and on win32 backslash
// separators, drive letters and /c/ forms are read.
//
// Authored 2026-04-28 in v1.49.585 component C01.
// v1.49.586 T2.1: proximity-aware Bash detection — heredoc bodies + quoted
// strings are filtered before matching, eliminating the false-positive on
// long compound commands documented in CLAUDE.md "Self-mod-guard known caveat".
//
// Codified lessons (v1.49.654 C08 discipline-coverage codification):
//   Lesson #10174 — .claude/settings.json is gsd-config-guard-protected; new
//     hook registrations must route via project-claude/settings-hooks.json +
//     project-claude/install.cjs (which runs under SC_INSTALL_CALLER=project-claude
//     allowlist). Direct edits to .claude/settings.json are BLOCKed by an
//     existing pre-v1.49.585 hook.
//   Lesson #10367 — sub-agent destination-directory ambiguity propagates a
//     protected-path bypass (codified v1.49.911). When a mission brief
//     specifies a sub-agent deliverable destination ambiguously ("likely
//     under www/ or docs/"), the sub-agent may pick the path that requires
//     the strongest overrides (e.g. www/ with ALLOW_WWW_COMMIT=1), bypassing
//     this guard's intent through the path of least resistance. Mitigation
//     is upstream of the hook: mission briefs MUST state each deliverable's
//     destination AND commit pattern unambiguously — tracked reference docs
//     (docs/, ordinary commit) vs published-site content (www/, empty-commit
//     pattern) — so the sub-agent never guesses across a protected boundary.
//
// Spec:    .planning/missions/v1-49-585-concerns-cleanup/components/01-self-mod-guard.md
// Contract: .planning/missions/v1-49-585-concerns-cleanup/work/specs/hook-conventions.md
//
// Triggers on: Write | Edit | MultiEdit | Bash tool calls
//
// ALLOW overrides (any one fires → ALLOW):
//   - process.env.SC_SELF_MOD === '1'        (operator-explicit)
//   - process.env.SC_INSTALL_CALLER === 'project-claude' (install.cjs caller)
//   - process.env.npm_lifecycle_event === 'install-project-claude' (npm caller)
//
// Output: stdout JSON.
//   ALLOW: {}
//   BLOCK: {"decision": "block", "reason": "<structured error>"}
// Exit code: always 0 (decision communicated via stdout JSON).

const fs = require('fs');
const path = require('path');
const os = require('os');

// Path semantics of the host, read once. darwin and win32 filesystems are
// case-insensitive by default, so a protected name matches in any case there;
// win32 also takes backslash separators, drive letters and the MSYS /c/ form.
const PLATFORM = process.platform;
const WIN = PLATFORM === 'win32';
const FOLD = WIN || PLATFORM === 'darwin';
const pp = WIN ? path.win32 : path.posix;
// Marks a glob character that was quoted (literal) inside a pattern. A
// control character, so the path functions leave it alone on every platform.
const GLOB_ESC = '\u0001';

// Module-scope compiled regexes (cached for latency)
// Entries under each protected .claude directory. 'floor' marks the three the
// previous rule also refused to name on a writing line (kept as a floor).
const CLAUDE_DIR_ENTRIES = [
  { name: 'skills', floor: true },
  { name: 'agents', floor: true },
  { name: 'hooks', floor: true },
  { name: 'commands', floor: false },
  { name: 'settings.json', floor: false },
  { name: 'settings.local.json', floor: false },
];
// Text fallbacks for a word the reader cannot resolve (an unknown variable, a
// command substitution, an unknown directory): judged by what it names.
const TEXT_PROTECTED_RE = /\.claude\/(?:skills|agents|commands|hooks)(?:[\/\s'"]|$)|\.claude\/settings(?:\.local)?\.json/;
const LEGACY_TOKEN_RE = /(?:^|[\s'"=])(?:[^\s'"=]*\/)?\.claude\/(?:skills|agents|hooks)\/[^\s'";|&]+/;
const TEXT_RE = FOLD ? new RegExp(TEXT_PROTECTED_RE.source, 'i') : TEXT_PROTECTED_RE;
const LEGACY_RE = FOLD ? new RegExp(LEGACY_TOKEN_RE.source, 'i') : LEGACY_TOKEN_RE;
// The text fallbacks compare with forward slashes; on win32 a backslash is a separator too.
function textHit(re, s) {
  return re.test(WIN ? String(s).replace(/\\/g, '/') : String(s));
}
const BASH_WRITE_OPERATOR_RE = /(?:^|[\s|&;])(?:>>?|cat\s+<<|tee\b|cp\b|mv\b|sed\s+(?:[^|]*\s+)?-i\b|dd\s+(?:[^|]*\s+)?of=|install\b|rsync\b|truncate\b|chmod\b|chown\b|rm\b)/;

// Spec reference path (cited in structured error)
const SPEC_REF = '.planning/missions/v1-49-585-concerns-cleanup/components/01-self-mod-guard.md';

// Override-env check. Respected by the fail-closed default below so that
// operators who have explicitly authorized self-mod (or the install.cjs
// caller, or the npm lifecycle event) are not blocked by a stdin/JSON
// malfunction during their authorized run.
function overrideActive() {
  return (
    process.env.SC_SELF_MOD === '1' ||
    process.env.SC_INSTALL_CALLER === 'project-claude' ||
    process.env.npm_lifecycle_event === 'install-project-claude'
  );
}

function failClosed(reasonTag, detail) {
  if (overrideActive()) {
    process.stdout.write('{}');
    process.exit(0);
  }
  const reason = [
    `[self-mod-guard] BLOCKED: ${reasonTag}`,
    `  Detail:   ${detail}`,
    `  Reason:   hook-input-malformed (fail-closed default)`,
    `  Override: SC_SELF_MOD=1 (use only if you understand the implication)`,
    `  See:      ${SPEC_REF}`,
  ].join('\n');
  try { logDecision('block', {}, { reason, matchedPath: null, matchedPattern: 'fail-closed' }); } catch { /* never let logging break the hook */ }
  process.stdout.write(JSON.stringify({ decision: 'block', reason }));
  process.exit(0);
}

// A payload this guard cannot read is a failure, and a failure refuses the call:
// the harness registers the guard with onFailure: block, and this keeps the
// guard's own answer the same. A well-formed payload for a tool the guard does
// not judge is allowed further down.
function unreadablePayload(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return 'the payload is not a JSON object';
  if (typeof data.tool_name !== 'string' || data.tool_name === '') return 'the payload has no tool_name';
  const ti = data.tool_input;
  if (ti !== undefined && (ti === null || typeof ti !== 'object' || Array.isArray(ti))) return 'tool_input is not an object';
  return null;
}

let input = '';
const stdinTimeout = setTimeout(() => {
  // Stdin never closed within 3s — BLOCK (fail-closed). Operators with
  // an explicit override env var still pass.
  failClosed('hook stdin timeout', 'no data received from Claude Code within 3s');
}, 3000);

process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => { input += chunk; });
process.stdin.on('end', () => {
  clearTimeout(stdinTimeout);
  let data;
  try {
    // Empty stdin is a failure too: JSON.parse('') throws.
    data = JSON.parse(input);
  } catch (err) {
    return failClosed('hook input malformed', `JSON.parse failed: ${err && err.message ? err.message : err}`);
  }
  const problem = unreadablePayload(data);
  if (problem) return failClosed('hook input malformed', problem);
  let decision;
  try {
    decision = decide(data);
  } catch (err) {
    return failClosed('hook internal error', `decide() threw: ${err && err.message ? err.message : err}`);
  }
  if (decision.action === 'block') {
    logDecision('block', data, decision);
    process.stdout.write(JSON.stringify({
      decision: 'block',
      reason: decision.reason,
    }));
  } else {
    if (decision.override) {
      logDecision('allow-override', data, decision);
    }
    process.stdout.write('{}');
  }
  process.exit(0);
});

function decide(data) {
  const toolName = data.tool_name || '';
  const toolInput = data.tool_input || {};

  // Out of scope: anything except Write/Edit/MultiEdit/Bash
  if (!['Write', 'Edit', 'MultiEdit', 'Bash'].includes(toolName)) {
    return { action: 'allow' };
  }

  // ALLOW overrides (precedence: explicit env > install caller > npm caller)
  if (process.env.SC_SELF_MOD === '1') {
    return matchesProtected(toolName, toolInput, data.cwd)
      ? { action: 'allow', override: 'SC_SELF_MOD' }
      : { action: 'allow' };
  }
  if (process.env.SC_INSTALL_CALLER === 'project-claude') {
    return matchesProtected(toolName, toolInput, data.cwd)
      ? { action: 'allow', override: 'SC_INSTALL_CALLER' }
      : { action: 'allow' };
  }
  if (process.env.npm_lifecycle_event === 'install-project-claude') {
    return matchesProtected(toolName, toolInput, data.cwd)
      ? { action: 'allow', override: 'npm_lifecycle_event' }
      : { action: 'allow' };
  }

  // BLOCK conditions
  const match = matchesProtected(toolName, toolInput, data.cwd);
  if (!match) {
    return { action: 'allow' };
  }

  const reason = buildBlockReason(toolName, match);
  return {
    action: 'block',
    reason,
    matchedPath: match.path,
    matchedPattern: match.pattern,
  };
}

// ---------------------------------------------------------------------------
// Protected roots. The guard decides by the path an action really targets:
// the project's own .claude ($CLAUDE_PROJECT_DIR, else the payload cwd, else
// the process cwd), the user's (HOME/.claude) and CLAUDE_CONFIG_DIR. A path is
// resolved against the payload cwd (and any cd on the line) after quotes are
// removed and ~, $HOME and friends are expanded, then compared by segments
// with these roots, both as written and with symlinks resolved. A .claude
// directory anywhere else (a scratch copy, another checkout) is not ours.
// ---------------------------------------------------------------------------

function homeDir() {
  return process.env.HOME || os.homedir();
}

function projectRoot(cwd) {
  return pp.resolve(process.env.CLAUDE_PROJECT_DIR || cwd || process.cwd());
}

function foldKey(s) {
  return FOLD ? s.toLowerCase() : s;
}

// win32: the MSYS and Cygwin spellings of a drive (/c/x, /cygdrive/c/x) name C:/x.
function msysPath(t) {
  if (!WIN) return t;
  const m = /^\/(?:cygdrive\/)?([A-Za-z])(?=\/|$)/.exec(t);
  return m ? m[1] + ':' + (t.slice(m[0].length) || '/') : t;
}

// The absolute form of a path as written, against base.
function absFrom(base, t) {
  return pp.resolve(base, msysPath(t));
}

// realpath of one path, or null when it does not exist; cached for the call.
const REAL_CACHE = new Map();
function realOf(p) {
  if (REAL_CACHE.has(p)) return REAL_CACHE.get(p);
  let r = null;
  try { r = fs.realpathSync.native(p); } catch { r = null; }
  if (REAL_CACHE.size < 100000) REAL_CACHE.set(p, r);
  return r;
}

// Resolve symlinks on the longest existing prefix of an absolute path.
function realForm(p) {
  let cur = p;
  const rest = [];
  for (let k = 0; k < 4096; k++) {
    const r = realOf(cur);
    if (r !== null) return pp.join(r, ...rest);
    const parent = pp.dirname(cur);
    if (parent === cur) return p;
    rest.unshift(pp.basename(cur));
    cur = parent;
  }
  return p;
}

function splitSegs(p) {
  return p.split(WIN ? /[\\/]/ : '/');
}

function segsOf(p) {
  return splitSegs(p).filter(Boolean);
}

function protectedEntries(cwd) {
  const dirs = [pp.join(projectRoot(cwd), '.claude'), pp.join(pp.resolve(homeDir()), '.claude')];
  try { dirs.push(pp.join(pp.resolve(os.homedir()), '.claude')); } catch { /* no home */ }
  if (process.env.CLAUDE_CONFIG_DIR) dirs.push(pp.resolve(process.env.CLAUDE_CONFIG_DIR));
  const out = [];
  const seen = new Set();
  for (const d of dirs) {
    for (const form of [d, realForm(d)]) {
      for (const e of CLAUDE_DIR_ENTRIES) {
        const p = pp.join(form, e.name);
        const key = segsOf(foldKey(p)).join('/');
        if (seen.has(key)) continue;
        seen.add(key);
        out.push({ path: p, segs: segsOf(foldKey(p)), floor: e.floor });
      }
    }
  }
  return out;
}

function escapeRe(c) {
  return c.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
}

// Shell glob for one path segment; a leading dot is matched only explicitly.
function globSegRe(pat) {
  let re = '';
  for (let i = 0; i < pat.length; i++) {
    const c = pat[i];
    if (c === GLOB_ESC && i + 1 < pat.length) { re += escapeRe(pat[++i]); continue; }
    if (c === '*') { re += '[^/]*'; continue; }
    if (c === '?') { re += '[^/]'; continue; }
    if (c === '[') {
      const j = pat.indexOf(']', i + 2);
      if (j > 0) {
        let body = pat.slice(i + 1, j).replace(/\\/g, '\\\\');
        if (body[0] === '!') body = '^' + body.slice(1);
        re += '[' + body + ']';
        i = j;
        continue;
      }
    }
    re += escapeRe(c);
  }
  const dotOk = pat[0] === '.' || (pat[0] === GLOB_ESC && pat[1] === '.');
  try {
    return new RegExp('^' + (dotOk ? '' : '(?!\\.)') + re + '$', FOLD ? 'i' : '');
  } catch {
    return /^/; // an unreadable pattern may match anything
  }
}

// mode 'under':    the entry itself or a path inside it
// mode 'strict':   a path strictly inside a floor directory (the legacy rule)
// mode 'ancestor': 'under', or a directory that contains the entry
// mode 'parent':   'under', or the .claude directory that holds the entry
function hitEntry(p, glob, mode, entries) {
  const cs = segsOf(glob ? p : foldKey(p));
  for (const e of entries) {
    if (mode === 'strict' && !e.floor) continue;
    const es = e.segs;
    const n = Math.min(cs.length, es.length);
    let ok = true;
    for (let i = 0; i < n; i++) {
      if (glob ? !globSegRe(cs[i]).test(es[i]) : cs[i] !== es[i]) { ok = false; break; }
    }
    if (!ok) continue;
    if (cs.length > es.length) return e;
    if (cs.length === es.length && mode !== 'strict') return e;
    if (cs.length < es.length && mode === 'ancestor') return e;
    if (cs.length === es.length - 1 && mode === 'parent') return e;
  }
  return null;
}

function pathHits(abs, glob, mode, entries) {
  if (hitEntry(abs, glob, mode, entries)) return true;
  if (!glob) return !!hitEntry(realForm(abs), false, mode, entries);
  // For a glob, resolve symlinks on the literal prefix only.
  const s = splitSegs(abs);
  const k = s.findIndex((x) => /[*?[]/.test(x));
  if (k <= 0) return false;
  let pre = s.slice(0, k).join(pp.sep);
  if (!pre || /^[A-Za-z]:$/.test(pre)) pre += pp.sep;
  return !!hitEntry(pp.join(realForm(pre), ...s.slice(k)), true, mode, entries);
}

// ---------------------------------------------------------------------------
// Bash: a small shell reader. It splits the line into simple commands, turns
// every word into its canonical form (quotes removed, escapes applied, ~ and
// known variables expanded, braces expanded) and follows cd, subshells,
// command substitution, sh -c / eval strings and scripts fed to a shell on
// stdin. Anything it cannot resolve is judged by its text, as before.
// ---------------------------------------------------------------------------

const SENT = '\u0000';

function findParen(src, start) {
  let depth = 1;
  for (let j = start; j < src.length; j++) {
    const c = src[j];
    if (c === '\\') { j++; continue; }
    if (c === "'") { const k = src.indexOf("'", j + 1); if (k < 0) return src.length; j = k; continue; }
    if (c === '"') {
      let k = j + 1;
      while (k < src.length && src[k] !== '"') { if (src[k] === '\\') k++; k++; }
      j = k;
      continue;
    }
    if (c === '(') depth++;
    else if (c === ')') { depth--; if (depth === 0) return j; }
  }
  return src.length;
}

function findBacktick(src, start) {
  for (let j = start; j < src.length; j++) {
    if (src[j] === '\\') { j++; continue; }
    if (src[j] === '\x60') return j;
  }
  return src.length;
}

function unescapeBacktick(t) {
  return t.replace(/\\([\\\x60$])/g, '$1');
}

// Command substitutions inside an unquoted heredoc body run when the body is read.
function substitutionsIn(text) {
  const out = [];
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '\\') { i++; continue; }
    if (c === '$' && text[i + 1] === '(') {
      const j = findParen(text, i + 2);
      out.push(text.slice(i + 2, j));
      i = j;
    } else if (c === '\x60') {
      const j = findBacktick(text, i + 1);
      out.push(unescapeBacktick(text.slice(i + 1, j)));
      i = j;
    }
  }
  return out;
}

const ANSI_C = { n: '\n', t: '\t', r: '\r', '\\': '\\', "'": "'", '"': '"', a: '\x07', b: '\b', e: '\x1b', f: '\f', v: '\v' };
const WORD_END = new Set([' ', '\t', '\n', ';', '&', '|', '(', ')', '<', '>']);

function tokenize(src) {
  const toks = [];
  const pending = [];
  let i = 0;
  const n = src.length;
  let word = null;
  let expectDelim = null;

  const startWord = () => { if (!word) word = { parts: [], start: i, quoted: false }; };
  const endWord = () => {
    if (!word) return;
    word.raw = src.slice(word.start, i);
    if (expectDelim) {
      const delim = word.parts.map((p) => (p.k === 'c' ? p.ch : '')).join('');
      expectDelim.delim = word;
      pending.push({ tok: expectDelim, delim, quoted: word.quoted, strip: expectDelim.op === '<<-' });
      expectDelim = null;
    } else {
      toks.push({ type: 'word', w: word });
    }
    word = null;
  };
  const pushStr = (s, q) => { for (const ch of s) word.parts.push({ k: 'c', ch, q }); };

  const readDollar = (q) => {
    // src[i] === '$'
    const nx = src[i + 1];
    if (nx === '(') {
      const j = findParen(src, i + 2);
      const inner = src.slice(i + 2, j);
      if (inner.startsWith('(') && inner.endsWith(')')) word.parts.push({ k: 'x' });
      else word.parts.push({ k: 's', text: inner, q });
      i = j + 1;
      return;
    }
    if (nx === '{') {
      let depth = 1;
      let j = i + 2;
      for (; j < n; j++) {
        if (src[j] === '{') depth++;
        else if (src[j] === '}') { depth--; if (depth === 0) break; }
      }
      const inner = src.slice(i + 2, j);
      if (/^[A-Za-z_][A-Za-z0-9_]*$/.test(inner)) word.parts.push({ k: 'v', name: inner, q });
      else word.parts.push({ k: 'x' });
      i = j + 1;
      return;
    }
    const m = /^[A-Za-z_][A-Za-z0-9_]*/.exec(src.slice(i + 1, i + 257));
    if (m) { word.parts.push({ k: 'v', name: m[0], q }); i += 1 + m[0].length; return; }
    if (nx !== undefined && /[0-9@*#?$!-]/.test(nx)) { word.parts.push({ k: 'x' }); i += 2; return; }
    word.parts.push({ k: 'c', ch: '$', q });
    i++;
  };

  const readHeredocBodies = () => {
    while (pending.length) {
      const h = pending.shift();
      const lines = [];
      let closed = false;
      while (i < n) {
        let e = src.indexOf('\n', i);
        if (e < 0) e = n;
        const line = src.slice(i, e);
        i = Math.min(e + 1, n);
        if ((h.strip ? line.replace(/^\t+/, '') : line) === h.delim) { closed = true; break; }
        lines.push(line);
      }
      h.tok.body = lines.join('\n');
      h.tok.bodyQuoted = h.quoted;
      h.tok.closed = closed;
    }
  };

  while (i < n) {
    const c = src[i];
    if (c === ' ' || c === '\t') { endWord(); i++; continue; }
    if (c === '\n') {
      endWord();
      toks.push({ type: 'op', op: '\n' });
      i++;
      if (pending.length) readHeredocBodies();
      continue;
    }
    if (c === '\\') {
      if (src[i + 1] === '\n') { i += 2; continue; }
      startWord();
      if (i + 1 < n) word.parts.push({ k: 'c', ch: src[i + 1], q: true });
      word.quoted = true;
      i += 2;
      continue;
    }
    if (c === '#' && !word) { while (i < n && src[i] !== '\n') i++; continue; }
    if (c === "'") {
      startWord();
      word.quoted = true;
      let j = src.indexOf("'", i + 1);
      if (j < 0) j = n;
      pushStr(src.slice(i + 1, j), true);
      i = j + 1;
      continue;
    }
    if (c === '$' && src[i + 1] === "'") {
      startWord();
      word.quoted = true;
      let j = i + 2;
      let s = '';
      while (j < n && src[j] !== "'") {
        if (src[j] === '\\' && j + 1 < n) {
          const e = src[j + 1];
          s += e in ANSI_C ? ANSI_C[e] : '\\' + e;
          j += 2;
          continue;
        }
        s += src[j++];
      }
      pushStr(s, true);
      i = j + 1;
      continue;
    }
    if (c === '"') {
      startWord();
      word.quoted = true;
      i++;
      while (i < n && src[i] !== '"') {
        const d = src[i];
        if (d === '\\' && i + 1 < n) {
          const e = src[i + 1];
          if (e === '\n') { i += 2; continue; }
          if ('$\x60"\\'.includes(e)) { word.parts.push({ k: 'c', ch: e, q: true }); i += 2; continue; }
          word.parts.push({ k: 'c', ch: '\\', q: true });
          i++;
          continue;
        }
        if (d === '$') { readDollar(true); continue; }
        if (d === '\x60') {
          const j = findBacktick(src, i + 1);
          word.parts.push({ k: 's', text: unescapeBacktick(src.slice(i + 1, j)), q: true });
          i = j + 1;
          continue;
        }
        word.parts.push({ k: 'c', ch: d, q: true });
        i++;
      }
      i++;
      continue;
    }
    if (c === '\x60') {
      startWord();
      const j = findBacktick(src, i + 1);
      word.parts.push({ k: 's', text: unescapeBacktick(src.slice(i + 1, j)), q: false });
      i = j + 1;
      continue;
    }
    if (c === '$') { startWord(); readDollar(false); continue; }
    if (c === '~') {
      const prev = word && word.parts.length ? word.parts[word.parts.length - 1] : null;
      const atStart = !word || word.parts.length === 0 || (prev.k === 'c' && !prev.q && (prev.ch === '=' || prev.ch === ':'));
      const nx = src[i + 1];
      if (atStart && (nx === undefined || nx === '/' || nx === ':' || WORD_END.has(nx))) {
        startWord();
        word.parts.push({ k: '~' });
        i++;
        continue;
      }
    }
    if ((c === '<' || c === '>') && src[i + 1] === '(') {
      startWord();
      const j = findParen(src, i + 2);
      word.parts.push({ k: 's', text: src.slice(i + 2, j), q: false, proc: true });
      i = j + 1;
      continue;
    }
    if (c === '<' || c === '>' || (c === '&' && src[i + 1] === '>')) {
      let fd = null;
      if (word && word.parts.length && word.parts.every((p) => p.k === 'c' && !p.q && /[0-9]/.test(p.ch))) {
        fd = word.parts.map((p) => p.ch).join('');
        word = null;
      } else {
        endWord();
      }
      const op = /^(?:&>>|&>|<<<|<<-|<<|<>|<&|>&|>>|>\||<|>)/.exec(src.slice(i, i + 3))[0];
      i += op.length;
      const tok = { type: 'redir', op, fd };
      toks.push(tok);
      if (op === '<<' || op === '<<-') expectDelim = tok;
      continue;
    }
    if (c === ';' || c === '&' || c === '|' || c === '(' || c === ')') {
      endWord();
      const op = /^(?:&&|\|\||;;&|;;|;&|\|&|[;&|()])/.exec(src.slice(i, i + 3))[0];
      i += op.length;
      toks.push({ type: 'op', op });
      continue;
    }
    startWord();
    word.parts.push({ k: 'c', ch: c, q: false });
    i++;
  }
  endWord();
  if (pending.length) readHeredocBodies();
  return toks;
}

// Group tokens into simple commands: { words, redirs, prevSep, nextSep, depth }.
function simpleCommands(toks) {
  const cmds = [];
  let depth = 0;
  let prevSep = null;
  let cmd = null;
  let redir = null;
  const ensure = () => { if (!cmd) cmd = { words: [], redirs: [], prevSep, nextSep: null, depth }; };
  const finish = (sep) => {
    if (cmd) { cmd.nextSep = sep; cmds.push(cmd); cmd = null; }
    prevSep = sep;
  };
  for (const t of toks) {
    if (t.type === 'op') {
      redir = null;
      finish(t.op);
      if (t.op === '(') depth++;
      else if (t.op === ')') depth = Math.max(0, depth - 1);
      continue;
    }
    ensure();
    if (t.type === 'redir') {
      cmd.redirs.push(t);
      redir = t.op === '<<' || t.op === '<<-' ? null : t;
      continue;
    }
    if (redir) { redir.target = t.w; redir = null; continue; }
    cmd.words.push(t.w);
  }
  finish(null);
  return cmds;
}

function braceExpand(chars, limit) {
  for (let a = 0; a < chars.length; a++) {
    if (chars[a].q || chars[a].ch !== '{') continue;
    let depth = 0;
    const commas = [];
    let b = -1;
    for (let j = a; j < chars.length; j++) {
      const c = chars[j];
      if (c.q) continue;
      if (c.ch === '{') depth++;
      else if (c.ch === '}') { depth--; if (depth === 0) { b = j; break; } }
      else if (c.ch === ',' && depth === 1) commas.push(j);
    }
    if (b < 0 || commas.length === 0) continue;
    const pre = chars.slice(0, a);
    const post = chars.slice(b + 1);
    const cuts = [a, ...commas, b];
    const out = [];
    for (let k = 0; k + 1 < cuts.length && out.length < limit; k++) {
      for (const v of braceExpand([...pre, ...chars.slice(cuts[k] + 1, cuts[k + 1]), ...post], limit - out.length)) {
        out.push(v);
      }
    }
    return out;
  }
  return [chars];
}

function knownCwd(ctx) {
  return ctx.cwds.length === 1 && ctx.cwds[0] !== null ? ctx.cwds[0] : null;
}

function lookupVar(name, ctx) {
  const known = getVar(ctx, name);
  if (known !== undefined) return known;
  switch (name) {
    case 'HOME': return homeDir();
    case 'PWD': return knownCwd(ctx);
    case 'CLAUDE_PROJECT_DIR': return process.env.CLAUDE_PROJECT_DIR || ctx.root;
    case 'CLAUDE_CONFIG_DIR':
    case 'TMPDIR':
    case 'USER':
      return process.env[name] !== undefined ? process.env[name] : null;
    default: return null;
  }
}

// Quoted characters a glob pattern must keep literal. On win32 a backslash is a
// separator, not an escape, so it is left as is there.
const QUOTED_GLOB_RE = WIN ? /[*?[\]]/ : /[*?[\]\\]/;

// Canonical forms of a word: [{ text, pattern, glob, unresolved }].
function expandWord(w, ctx) {
  const chars = [];
  let unresolved = false;
  const push = (s, q) => { for (const ch of s) chars.push({ ch, q }); };
  for (const p of w.parts) {
    if (p.k === 'c') chars.push(p);
    else if (p.k === '~') push(getVar(ctx, 'HOME') || homeDir(), true);
    else if (p.k === 'v') {
      const v = lookupVar(p.name, ctx);
      if (v === null || v === undefined) { unresolved = true; chars.push({ ch: SENT, q: true }); } else push(v, p.q);
    } else if (p.k === 's' && !p.proc && /^\s*pwd\s*$/.test(p.text) && knownCwd(ctx)) {
      push(knownCwd(ctx), true);
    } else {
      unresolved = true;
      chars.push({ ch: SENT, q: true });
    }
  }
  return braceExpand(chars, 64).map((cs) => ({
    text: cs.map((c) => c.ch).join(''),
    pattern: cs.map((c) => (c.q && QUOTED_GLOB_RE.test(c.ch) ? GLOB_ESC + c.ch : c.ch)).join(''),
    glob: cs.some((c) => !c.q && /[*?[]/.test(c.ch)),
    unresolved,
  }));
}

function literalOf(w) {
  return w.parts.map((p) => (p.k === 'c' ? p.ch : SENT)).join('');
}

function isOptionWord(w) {
  const p = w.parts[0];
  return !!p && p.k === 'c' && !p.q && p.ch === '-' && w.parts.length > 1;
}

const ASSIGN_RE = /^[A-Za-z_][A-Za-z0-9_]*\+?=/;

function assignmentName(w) {
  let s = '';
  for (const p of w.parts) {
    if (p.k !== 'c' || p.q) break;
    s += p.ch;
    if (p.ch === '=') break;
  }
  const m = ASSIGN_RE.exec(s);
  return m ? m[0].replace(/\+?=$/, '') : null;
}

function valueAfterEquals(exp) {
  const k = exp.text.indexOf('=');
  if (k < 0) return null;
  const pk = exp.pattern.indexOf('=');
  return { text: exp.text.slice(k + 1), pattern: exp.pattern.slice(pk + 1), glob: exp.glob, unresolved: exp.unresolved };
}

// True when the form names a protected path under the given mode.
function judgeExp(exp, raw, cwds, mode, ctx, textRe) {
  if (!exp.text) return false;
  if (exp.unresolved) return textHit(textRe, raw);
  const t = msysPath(exp.glob ? exp.pattern : exp.text);
  if (pp.isAbsolute(t)) return pathHits(absFrom(ctx.root, t), exp.glob, mode, ctx.entries);
  for (const cwd of cwds) {
    if (cwd === null) { if (textHit(textRe, raw)) return true; continue; }
    if (pathHits(absFrom(cwd, t), exp.glob, mode, ctx.entries)) return true;
  }
  return false;
}

function judgeWord(w, ctx, mode) {
  for (const exp of expandWord(w, ctx)) {
    if (judgeExp(exp, w.raw, ctx.cwds, mode, ctx, TEXT_RE)) return true;
    const v = valueAfterEquals(exp);
    if (v && judgeExp(v, w.raw, ctx.cwds, mode, ctx, TEXT_RE)) return true;
  }
  return false;
}

const KEYWORDS = new Set(['if', 'then', 'else', 'elif', 'fi', 'do', 'done', 'while', 'until', '!', '{', '}', 'time', 'coproc']);
const NOT_COMMANDS = new Set(['for', 'case', 'select', 'in', 'esac', 'function', '[[', ']]']);
const SHELLS = new Set(['sh', 'bash', 'zsh', 'dash', 'ksh', 'ash', 'mksh', 'rbash', 'yash', 'posh']);
// Builtins that assign their NAME=VALUE operands, like a bare assignment.
const DECLARATIONS = new Set(['export', 'declare', 'typeset', 'local', 'readonly']);
const WRITERS = {
  rm: 'anc', rmdir: 'anc', unlink: 'anc', shred: 'anc',
  mv: 'mv', cp: 'copy', ln: 'copy', install: 'copy', rsync: 'rsync',
  tee: 'under', truncate: 'under', touch: 'under', mkdir: 'under', dd: 'dd', sponge: 'under',
  curl: 'under', wget: 'under', tar: 'tar', unzip: 'unzip', ed: 'under', ex: 'under', patch: 'under',
  chmod: 'perm', chown: 'perm', chgrp: 'perm', chattr: 'perm', setfacl: 'perm',
  sed: 'inplace', perl: 'inplace', ruby: 'inplace',
};
const OUTPUT_REDIRS = new Set(['>', '>>', '>|', '&>', '&>>', '<>', '>&']);
// Wrappers that run the rest of the line as the command, with the short
// options of each that take a separate value. busybox and toybox are
// multi-call binaries: their first operand is the command.
const WRAPPERS = {
  sudo: /^-[ugpCDhrtUT]$/, doas: /^-[uC]$/, nice: /^-n$/, ionice: /^-[cnp]$/, stdbuf: /^-[ioe]$/,
  timeout: /^-[sk]$/, command: null, builtin: null, exec: /^-a$/, nohup: null, setsid: null,
  chronic: null, unbuffer: null, time: null, busybox: null, toybox: null,
};

// The copy family: short options whose value is the next word (or the rest of
// the cluster), long options that take a value, and the options whose value is
// a path the command writes (a target directory, a temp or backup directory).
const COPY_VALUE_SHORT = { cp: 'S', mv: 'S', ln: 'S', install: 'mogS', rsync: 'efBM' };
const COPY_TARGET_SHORT = { cp: 't', mv: 't', ln: 't', install: 't' };
const COPY_WRITE_SHORT = { rsync: 'T' };
const COPY_VALUE_LONG = new Set([
  '--suffix', '--mode', '--owner', '--group', '--strip-program', '--exclude', '--include', '--filter',
  '--files-from', '--exclude-from', '--include-from', '--rsh', '--rsync-path', '--compare-dest',
  '--copy-dest', '--link-dest', '--chmod', '--chown', '--usermap', '--groupmap', '--password-file',
  '--read-batch', '--timeout', '--contimeout', '--bwlimit', '--max-size', '--min-size', '--block-size',
  '--modify-window', '--port', '--sockopts', '--out-format', '--log-file-format', '--protocol', '--iconv',
  '--checksum-choice', '--compress-choice', '--compress-level', '--skip-compress', '--max-delete',
  '--info', '--debug', '--stop-after', '--stop-at', '--outbuf', '--remote-option', '--address',
]);
const COPY_TARGET_LONG = new Set(['--target-directory']);
const COPY_WRITE_LONG = new Set(['--backup-dir', '--temp-dir', '--partial-dir', '--log-file', '--write-batch', '--only-write-batch']);

// tar: options whose value is the next word, and the operation each mode is.
const TAR_VALUE_SHORT = 'bCfFgHIKLNTVX';
const TAR_MODE_SHORT = { c: 'write', r: 'write', u: 'write', A: 'write', x: 'extract', t: 'read', d: 'read' };
const TAR_MODE_LONG = {
  '--create': 'write', '--append': 'write', '--update': 'write', '--catenate': 'write', '--concatenate': 'write',
  '--delete': 'write', '--extract': 'extract', '--get': 'extract', '--list': 'read', '--diff': 'read', '--compare': 'read',
};
const TAR_VALUE_LONG = new Set([
  '--file', '--directory', '--files-from', '--exclude-from', '--blocking-factor', '--format',
  '--use-compress-program', '--starting-file', '--newer', '--after-date', '--label', '--tape-length',
  '--listed-incremental', '--info-script', '--new-volume-script', '--exclude', '--transform', '--xform',
  '--owner', '--group', '--mode', '--mtime', '--index-file', '--to-command', '--checkpoint-action',
  '--suffix', '--record-size', '--volno-file', '--rsh-command', '--rmt-command', '--strip-components',
]);

// GNU tar takes any unambiguous prefix of a long option. These options are
// read by prefix, from their shortest unique form; reading one only adds a
// path to judge, so a prefix tar would refuse as ambiguous costs nothing.
const TAR_LONG_PREFIX = [['--remove-files', 5], ['--one-top-level', 7], ['--transform', 4], ['--xform', 4]];
function tarLongName(nm) {
  for (const [full, min] of TAR_LONG_PREFIX) if (nm.length >= min && full.startsWith(nm)) return full;
  return nm;
}

// unzip: short options whose value is the rest of the cluster or the next word,
// and the ones that only list or print.
const UNZIP_VALUE_SHORT = 'dP';
const UNZIP_LIST_SHORT = 'lvtpczZ';

const FLOORLESS_WRITERS = new Set(['tar', 'unzip', 'ln']);

// At most this many xargs items are judged one by one; the rest by their text.
const XARGS_ITEM_CAP = 512;

// Variables live in layers ({ own, parent }): a context and its clones share
// the layers they have, and an assignment after a clone opens a new layer, so
// cloning costs nothing. Deep chains are flattened now and then.
function clone(ctx) {
  ctx.varsOwned = false;
  return { ...ctx, cwds: ctx.cwds.slice(), varsOwned: false };
}

function getVar(ctx, name) {
  for (let l = ctx.vars; l; l = l.parent) if (l.own.has(name)) return l.own.get(name);
  return undefined;
}

function setVar(ctx, name, value) {
  if (!ctx.varsOwned) {
    let parent = ctx.vars;
    if (parent && parent.depth >= 64) {
      const flat = new Map();
      const chain = [];
      for (let l = parent; l; l = l.parent) chain.push(l);
      for (let k = chain.length - 1; k >= 0; k--) for (const [n, v] of chain[k].own) flat.set(n, v);
      parent = { own: flat, parent: null, depth: 0 };
    }
    ctx.vars = { own: new Map(), parent, depth: parent ? parent.depth + 1 : 0 };
    ctx.varsOwned = true;
  }
  ctx.vars.own.set(name, value);
}

function hit(facts, raw, pattern) {
  if (!facts.hit) facts.hit = { path: String(raw).trim(), pattern };
}

// The name a command word runs: its basename; on a case-insensitive host in
// lower case, and on win32 without .exe.
function commandName(text) {
  let n = pp.basename(text);
  if (FOLD) n = n.toLowerCase();
  if (WIN) n = n.replace(/\.exe$/, '');
  return n;
}

// A word made from known text (all characters literal), or one whose value is
// unknown and that is judged by its raw text.
function textWord(text) {
  return { parts: Array.from(text, (ch) => ({ k: 'c', ch, q: true })), raw: text, quoted: true };
}
function opaqueWord(raw) {
  return { parts: [{ k: 'x' }], raw, quoted: true };
}
// The part of a word from literal position n on (one part per position).
function wordFrom(w, n) {
  return { parts: w.parts.slice(n), raw: w.raw, quoted: w.quoted };
}
const DOT_WORD = { parts: [{ k: 'c', ch: '.', q: false }], raw: '.', quoted: false };

function runScript(text, ctx, facts, depth) {
  if (facts.hit) return;
  if (depth > 8) {
    if (textHit(TEXT_RE, text)) hit(facts, text.slice(0, 120), 'bash-unreadable-nesting');
    return;
  }
  const cmds = simpleCommands(tokenize(text));
  for (let j = 0; j < cmds.length; j++) {
    const cmd = cmds[j];
    cmd.wordStart = facts.allWords.length;
    // The first raw text so far on this line that names a protected path.
    cmd.textSeen = j > 0 && cmds[j - 1].textSeen ? cmds[j - 1].textSeen : protectedTextOf(cmd);
    cmd.producers = () => pipelineProducers(cmds, j, facts, ctx);
    evalCommand(cmd, ctx, facts, depth);
    cmd.wordEnd = facts.allWords.length;
    if (facts.hit) return;
  }
}

// What the commands before cmds[j] in its pipeline give it on stdin: their
// words and the heredoc and here-string bodies they read. A group or subshell
// that feeds the pipe counts as a whole.
// Only the nearest PIPE_WALK commands are read one by one; past them, a
// protected name anywhere earlier on the line counts as an item.
const PIPE_WALK = 64;
function protectedTextOf(cmd) {
  for (const w of cmd.words) if (textHit(TEXT_RE, w.raw)) return w.raw;
  for (const r of cmd.redirs) {
    if (r.target && textHit(TEXT_RE, r.target.raw)) return r.target.raw;
    if (r.body !== undefined && textHit(TEXT_RE, r.body)) return r.body.slice(0, 200);
  }
  return null;
}
function pipelineProducers(cmds, j, facts, ctx) {
  const me = cmds[j];
  const isPipe = (s) => s === '|' || s === '|&';
  const words = [];
  const texts = [];
  for (let k = j - 1; k >= 0; k--) {
    const c = cmds[k];
    if (!(isPipe(c.nextSep) || isPipe(cmds[k + 1].prevSep) || c.depth > me.depth)) break;
    if (j - k > PIPE_WALK) {
      if (c.textSeen) words.push({ w: opaqueWord(c.textSeen), ctx });
      break;
    }
    const echoes = c.words.length > 0 && /^(?:echo|printf)$/.test(commandName(literalOf(c.words[0])));
    if (c.wordEnd !== undefined) {
      for (const e of facts.allWords.slice(c.wordStart, c.wordEnd)) words.push({ w: e.w, ctx: e.ctx, literal: echoes });
    }
    for (const r of c.redirs) {
      if (r.body !== undefined) texts.push(r.body);
      if (r.op === '<<<' && r.target) words.push({ w: r.target, ctx, literal: true });
    }
  }
  return { words, texts };
}

function collect(facts, w, ctx) {
  if (!w) return;
  const entry = { w, ctx: clone(ctx) };
  facts.allWords.push(entry);
  if (!w.quoted) facts.floor.push(entry);
}

// NAME=VALUE: record the value when the reader knows it, else mark it unknown.
function assign(w, ctx) {
  const name = assignmentName(w);
  if (!name) return false;
  const at = w.parts.findIndex((p) => p.k === 'c' && p.ch === '=');
  const exps = expandWord({ parts: w.parts.slice(at + 1) }, ctx);
  setVar(ctx, name, exps.length === 1 && !exps[0].unresolved ? exps[0].text : null);
  return true;
}

function evalCommand(cmd, ctx, facts, depth) {
  const words = cmd.words;

  // Nested code: command and process substitution, unquoted heredoc bodies.
  for (const w of [...words, ...cmd.redirs.map((r) => r.target).filter(Boolean)]) {
    for (const p of w.parts) if (p.k === 's') runScript(p.text, clone(ctx), facts, depth + 1);
  }
  for (const r of cmd.redirs) {
    if (r.body !== undefined && !r.bodyQuoted) for (const t of substitutionsIn(r.body)) runScript(t, clone(ctx), facts, depth + 1);
  }
  if (facts.hit) return;

  // Redirections: an output target is a write target.
  for (const r of cmd.redirs) {
    if (!r.target) continue;
    if (r.op === '<<<') continue; // here-string: data, not a path
    collect(facts, r.target, ctx);
    if (!OUTPUT_REDIRS.has(r.op)) continue;
    if (r.op === '>&' && /^(?:[0-9]+-?|-)$/.test(literalOf(r.target))) continue;
    facts.write = true;
    if (judgeWord(r.target, ctx, 'under')) return hit(facts, r.target.raw, 'bash-write-target');
  }

  for (const w of words) collect(facts, w, ctx);

  // Leading keywords and assignments.
  let i = 0;
  while (i < words.length) {
    const lit = literalOf(words[i]);
    if (!words[i].quoted && KEYWORDS.has(lit)) { i++; continue; }
    if (assign(words[i], ctx)) { i++; continue; }
    break;
  }
  if (i >= words.length) return;
  if (!words[i].quoted && NOT_COMMANDS.has(literalOf(words[i]))) return;

  // Wrappers (env, sudo, nice, timeout, xargs, busybox, ...).
  let xa = null;
  for (let guard = 0; guard < 16 && i < words.length; guard++) {
    const name = commandName(literalOf(words[i]));
    if (name === 'env') {
      i++;
      while (i < words.length) {
        const t = literalOf(words[i]);
        if (/^-(?:[uCS]|-unset|-chdir|-split-string)$/.test(t)) { i += 2; continue; }
        if (assign(words[i], ctx)) { i++; continue; }
        if (t.startsWith('-')) { i++; continue; }
        break;
      }
      continue;
    }
    if (name === 'xargs') {
      // xargs runs the rest with its input items appended, or put in place of
      // the replace string (-I R, -i, --replace).
      xa = { repl: null };
      i++;
      while (i < words.length && isOptionWord(words[i])) {
        const t = literalOf(words[i]);
        i++;
        if (t === '--') break;
        if (t === '-I') { if (i < words.length) xa.repl = literalOf(words[i]); i++; continue; }
        if (/^-I./.test(t)) { xa.repl = t.slice(2); continue; }
        if (t === '-i' || t === '--replace') { xa.repl = '{}'; continue; }
        if (/^-i./.test(t)) { xa.repl = t.slice(2); continue; }
        if (t.startsWith('--replace=')) { xa.repl = t.slice(10) || '{}'; continue; }
        if (/^-[ndPLsaE]$/.test(t) || /^--(?:max-args|delimiter|max-procs|max-lines|max-chars|arg-file|eof|process-slot-var)$/.test(t)) i++;
      }
      continue;
    }
    if (Object.prototype.hasOwnProperty.call(WRAPPERS, name)) {
      if (name === 'command' && words[i + 1] && /^-[vV]/.test(literalOf(words[i + 1]))) return;
      const takesValue = WRAPPERS[name];
      i++;
      while (i < words.length && isOptionWord(words[i])) {
        const t = literalOf(words[i]);
        i++;
        if (t === '--') break;
        if (takesValue && takesValue.test(t)) i++;
      }
      if (name === 'timeout' && i < words.length) i++; // the duration
      continue;
    }
    break;
  }
  if (i >= words.length) return;
  // The chain of wrappers is longer than the reader follows: what is left is
  // judged by what it names.
  if (isWrapperWord(words[i])) return judgeUnreadChain(words.slice(i), cmd, ctx, facts, xa, depth);

  const cmdExps = expandWord(words[i], ctx);
  const name = cmdExps.length && !cmdExps[0].unresolved ? commandName(cmdExps[0].text) : null;
  const args = words.slice(i + 1);

  if (name === 'cd' || name === 'pushd' || name === 'popd') return changeDir(cmd, name, args, ctx);
  if (name !== null && DECLARATIONS.has(name)) {
    for (const w of args) if (!isOptionWord(w) && !literalOf(w).startsWith('+')) assign(w, ctx);
    return;
  }

  // Shell code given as a string or on stdin.
  if (name !== null && SHELLS.has(name)) {
    let k = 0;
    let dashC = false;
    while (k < args.length && isOptionWord(args[k])) {
      const t = literalOf(args[k]);
      if (/^-[A-Za-z]*c[A-Za-z]*$/.test(t)) dashC = true;
      if (/^[-+]o$/.test(t)) k++;
      k++;
      if (t === '--') break;
    }
    if (dashC && args[k]) {
      // xargs -I R sh -c '... R ...': each item is put into the code.
      if (xa && xa.repl && literalOf(args[k]).includes(xa.repl)) {
        const code = expandWord(args[k], ctx)[0];
        const { items } = xargsItems(cmd, ctx, xa);
        for (const it of items) {
          if (--facts.itemBudget < 0 || !code || code.unresolved || it.parts[0].k === 'x') {
            if (textHit(TEXT_RE, it.raw)) return hit(facts, it.raw, 'bash-write-target');
            continue;
          }
          runScript(code.text.split(xa.repl).join(it.raw), clone(ctx), facts, depth + 1);
          if (facts.hit) return;
        }
      }
      for (const e of expandWord(args[k], ctx)) {
        if (e.unresolved) {
          if (textHit(TEXT_RE, args[k].raw)) return hit(facts, args[k].raw, 'bash-unresolved-protected-text');
          continue;
        }
        runScript(e.text, clone(ctx), facts, depth + 1);
      }
      return;
    }
    if (!args[k]) {
      for (const r of cmd.redirs) {
        if (r.body !== undefined) runScript(r.body, clone(ctx), facts, depth + 1);
        if (r.op === '<<<' && r.target) for (const e of expandWord(r.target, ctx)) runScript(e.text, clone(ctx), facts, depth + 1);
      }
      if (cmd.prevSep === '|' || cmd.prevSep === '|&') facts.pipedShell = true;
    }
    return;
  }
  if (name === 'eval') {
    const text = args.map((w) => expandWord(w, ctx)[0]).filter(Boolean).map((e) => e.text).join(' ');
    return runScript(text, clone(ctx), facts, depth + 1);
  }
  if (name === 'find') return evalFind(args, ctx, facts, depth);

  let kind = name === null ? 'under' : WRITERS[name];
  if (!kind) return;
  if (kind === 'inplace') {
    const re = name === 'sed' ? /^(?:-[A-Za-z]*i|--in-place)/ : /^-[A-Za-z]*i/;
    if (!args.some((w) => isOptionWord(w) && re.test(literalOf(w)))) return;
    kind = 'under';
  }
  // tar, unzip and ln were never in the legacy write-operator list, so they
  // do not switch the floor on by themselves (a read-only archive or link of
  // a protected file stays allowed, as before the reader).
  if (!FLOORLESS_WRITERS.has(name)) facts.write = true;
  if (xa) return judgeXargs(name, kind, args, cmd, ctx, facts, xa);
  judgeWriter(name, kind, args, ctx, facts);
}

function isWrapperWord(w) {
  const n = commandName(literalOf(w));
  return n === 'env' || n === 'xargs' || Object.prototype.hasOwnProperty.call(WRAPPERS, n);
}

// The rest of a command behind more wrappers than the reader follows. Any word
// that names a protected path or a directory holding one, by its text or by
// its resolved form, decides; a word that reads as shell code is read as code;
// and the items an xargs in the chain would be given are judged the same way.
function judgeUnreadChain(rest, cmd, ctx, facts, xa, depth) {
  const pattern = 'bash-wrapper-chain';
  const names = (w, c) => {
    if (textHit(TEXT_RE, w.raw)) return true;
    for (const e of expandWord(w, c)) {
      if (e.unresolved) continue;
      if (textHit(TEXT_RE, e.text) || judgeExp(e, w.raw, c.cwds, 'ancestor', c, TEXT_RE)) return true;
      const v = valueAfterEquals(e);
      if (v && judgeExp(v, w.raw, c.cwds, 'ancestor', c, TEXT_RE)) return true;
    }
    return false;
  };
  for (const w of rest) {
    if (names(w, ctx)) return hit(facts, w.raw, pattern);
    for (const e of expandWord(w, ctx)) {
      if (e.unresolved || !/[s;&|<>()`$]/.test(e.text)) continue;
      runScript(e.text, clone(ctx), facts, depth + 1);
      if (facts.hit) return;
    }
  }
  for (const r of cmd.redirs) {
    if (r.body !== undefined && textHit(TEXT_RE, r.body)) return hit(facts, r.body.slice(0, 120), pattern);
    if (r.op === '<<<' && r.target && names(r.target, ctx)) return hit(facts, r.target.raw, pattern);
  }
  if (!xa && !rest.some((w) => commandName(literalOf(w)) === 'xargs')) return;
  if (cmd.textSeen) return hit(facts, cmd.textSeen, pattern);
  if (typeof cmd.producers !== 'function') return;
  const p = cmd.producers();
  for (const t of p.texts) if (textHit(TEXT_RE, t)) return hit(facts, t.slice(0, 120), pattern);
  for (const { w, ctx: c, literal } of p.words) if (literal && names(w, c || ctx)) return hit(facts, w.raw, pattern);
}

// The items xargs reads: here-string and heredoc bodies of its own command,
// else what the commands piped into it name.
function xargsItems(cmd, ctx, xa) {
  const texts = [];
  const words = [];
  for (const r of cmd.redirs) {
    if (r.body !== undefined) texts.push(r.body);
    if (r.op === '<<<' && r.target) words.push({ w: r.target, ctx, literal: true });
  }
  if (typeof cmd.producers === 'function') {
    const p = cmd.producers();
    texts.push(...p.texts);
    words.push(...p.words);
  }
  const items = [];
  let overflow = '';
  // literal: the item is the text itself (a body, a here-string, echo or
  // printf output), not a name a producer lists from.
  const add = (it, raw, literal) => {
    it.literal = literal;
    if (items.length < XARGS_ITEM_CAP) items.push(it);
    else overflow += ' ' + raw;
  };
  for (const { w, ctx: c, literal } of words) {
    for (const e of expandWord(w, c || ctx)) {
      if (e.unresolved) { add(opaqueWord(w.raw), w.raw, !!literal); continue; }
      const parts = xa.repl === null ? e.text.split(/\s+/) : e.text.split('\n');
      for (const s of parts) if (s) add(textWord(s), s, !!literal);
      const v = valueAfterEquals(e);
      if (v && v.text) add(textWord(v.text), v.text, !!literal);
    }
  }
  for (const t of texts) {
    const parts = xa.repl === null ? t.split(/\s+/) : t.split('\n');
    for (let s of parts) {
      s = xa.repl === null ? s.replace(/^['"]|['"]$/g, '') : s.replace(/^[ \t]+/, '');
      if (s) add(textWord(s), s, true);
    }
  }
  return { items, overflow };
}

function judgeXargs(name, kind, args, cmd, ctx, facts, xa) {
  judgeWriter(name, kind, args, ctx, facts); // the fixed arguments alone
  if (facts.hit) return;
  let places = null;
  if (xa.repl !== null) {
    places = new Set();
    args.forEach((w, k) => { if (xa.repl && literalOf(w).includes(xa.repl)) places.add(k); });
    if (places.size === 0) return; // the items are not passed to the command
  }
  // Past the line's budget, the items are not built: a protected name in this
  // command's input or earlier on the line decides.
  if (facts.itemBudget <= 0) {
    for (const r of cmd.redirs) {
      if (r.body !== undefined && textHit(TEXT_RE, r.body)) return hit(facts, r.body.slice(0, 120), 'bash-write-target');
      if (r.op === '<<<' && r.target && textHit(TEXT_RE, r.target.raw)) return hit(facts, r.target.raw, 'bash-write-target');
    }
    if (cmd.textSeen) hit(facts, cmd.textSeen, 'bash-write-target');
    return;
  }
  const { items, overflow } = xargsItems(cmd, ctx, xa);
  const operands = args.filter((w) => !isOptionWord(w)).length;
  for (const it of items) {
    // Past the line's budget, an item is judged by its text alone.
    if (--facts.itemBudget < 0) {
      if (textHit(TEXT_RE, it.raw)) return hit(facts, it.raw, 'bash-write-target');
      continue;
    }
    let synth;
    if (places) {
      synth = args.map((w, k) => {
        if (!places.has(k)) return w;
        const e = expandWord(w, ctx)[0];
        if (!e || e.unresolved || it.parts[0].k === 'x') return opaqueWord(w.raw.split(xa.repl).join(it.raw));
        return textWord(e.text.split(xa.repl).join(it.raw));
      });
    } else {
      // Appended items; with no operand of its own, an item can be a copy's destination.
      synth = (kind === 'copy' || kind === 'rsync') && operands === 0 ? [...args, textWord('x'), it] : [...args, it];
    }
    // An item a producer only names (find ., ls dir) is judged as the path
    // itself, never as an ancestor of what the producer lists.
    judgeWriter(name, kind, synth, ctx, facts, !it.literal);
    if (facts.hit) return;
  }
  if (overflow && textHit(TEXT_RE, overflow)) hit(facts, overflow.trim().slice(0, 120), 'bash-write-target');
}

// Split the copy family's arguments into operands, target directories (-t) and
// other written paths, skipping option values.
function parseCopyArgs(name, args) {
  const valueShort = COPY_VALUE_SHORT[name] || '';
  const targetShort = COPY_TARGET_SHORT[name] || '';
  const writeShort = COPY_WRITE_SHORT[name] || '';
  const opts = [];
  const ops = [];
  const targets = [];
  const writes = [];
  let ended = false;
  for (let k = 0; k < args.length; k++) {
    const w = args[k];
    if (ended || !isOptionWord(w)) { ops.push(w); continue; }
    const t = literalOf(w);
    if (t === '--') { ended = true; continue; }
    if (t.startsWith('--')) {
      const eq = t.indexOf('=');
      const nm = eq < 0 ? t : t.slice(0, eq);
      opts.push(nm);
      const into = COPY_TARGET_LONG.has(nm) ? targets : COPY_WRITE_LONG.has(nm) ? writes : null;
      if (eq >= 0) { if (into) into.push(wordFrom(w, eq + 1)); continue; }
      if (into || COPY_VALUE_LONG.has(nm)) {
        const v = args[++k];
        if (v && into) into.push(v);
      }
      continue;
    }
    opts.push(t);
    for (let j = 1; j < t.length; j++) {
      const ch = t[j];
      const into = targetShort.includes(ch) ? targets : writeShort.includes(ch) ? writes : null;
      if (into || valueShort.includes(ch)) {
        const v = j + 1 < t.length ? wordFrom(w, j + 1) : args[++k];
        if (v && into) into.push(v);
        break;
      }
    }
  }
  return { opts, ops, targets, writes };
}

// Judge what one command writes. Only written paths count: the destination of
// cp, rsync, install and ln, both operands of mv, the archive tar writes and the
// directory it extracts into. A source that is only read is not a write target.
function judgeWriter(name, kind, args, ctx, facts, noAncestor) {
  if (kind === 'copy' || kind === 'mv' || kind === 'rsync') return judgeCopy(name, kind, args, ctx, facts, noAncestor);
  if (kind === 'tar') return judgeTar(args, ctx, facts);
  if (kind === 'unzip') return judgeUnzip(args, ctx, facts);
  if (kind === 'dd') {
    for (const w of args) {
      const lit = literalOf(w);
      if (lit.startsWith('of=') && judgeWord(wordFrom(w, 3), ctx, 'under')) return hit(facts, w.raw, 'bash-write-target');
    }
    return;
  }
  const opts = [];
  const ops = [];
  let ended = false;
  for (const w of args) {
    if (!ended && isOptionWord(w)) {
      if (literalOf(w) === '--') { ended = true; continue; }
      opts.push(literalOf(w));
      if (literalOf(w).includes('=') && judgeWord(w, ctx, 'under')) return hit(facts, w.raw, 'bash-write-target');
      continue;
    }
    ops.push(w);
  }
  const recursive = opts.some((o) => /^-[A-Za-z]*R/.test(o) || o === '--recursive');
  for (const w of ops) {
    let mode = 'under';
    if (kind === 'anc') mode = 'ancestor';
    else if (kind === 'perm' && recursive) mode = 'ancestor';
    if (noAncestor) mode = 'under';
    if (judgeWord(w, ctx, mode)) return hit(facts, w.raw, 'bash-write-target');
  }
}

function judgeCopy(name, kind, args, ctx, facts, noAncestor) {
  const anc = noAncestor ? 'under' : 'ancestor';
  const { opts, ops, targets, writes } = parseCopyArgs(name, args);
  for (const w of [...targets, ...writes]) if (judgeWord(w, ctx, 'under')) return hit(facts, w.raw, 'bash-write-target');
  // install -d creates every operand as a directory.
  if (name === 'install' && opts.some((o) => o === '--directory' || /^-[A-Za-z]*d/.test(o))) {
    for (const w of ops) if (judgeWord(w, ctx, 'under')) return hit(facts, w.raw, 'bash-write-target');
    return;
  }
  let sources = ops;
  let dests = targets;
  if (dests.length === 0) {
    if (ops.length >= 2) { sources = ops.slice(0, -1); dests = [ops[ops.length - 1]]; }
    else if (ops.length === 1 && name === 'ln') dests = [DOT_WORD]; // the link lands in the directory
    else if (ops.length === 1 && kind === 'mv') return judgeWord(ops[0], ctx, anc) ? hit(facts, ops[0].raw, 'bash-write-target') : undefined;
  }
  // A move takes its sources away; rsync can remove them or delete in the destination.
  if (kind === 'mv') {
    for (const w of sources) if (judgeWord(w, ctx, anc)) return hit(facts, w.raw, 'bash-write-target');
  }
  if (kind === 'rsync' && opts.includes('--remove-source-files')) {
    for (const w of sources) if (judgeWord(w, ctx, 'under')) return hit(facts, w.raw, 'bash-write-target');
  }
  const destMode = kind === 'rsync' && opts.some((o) => o.startsWith('--delete')) ? anc : 'under';
  for (const d of dests) if (judgeWord(d, ctx, destMode)) return hit(facts, d.raw, 'bash-write-target');
  // A copy or move into a directory lands at dest/basename(source).
  for (const d of dests) {
    const dexps = expandWord(d, ctx);
    for (const src of sources) {
      for (const s of expandWord(src, ctx)) {
        if (s.unresolved || !s.text || (kind === 'rsync' && /[\\/]$/.test(s.text))) continue;
        for (const de of dexps) {
          if (de.unresolved || !de.text) continue;
          const joined = {
            text: pp.join(de.text, pp.basename(s.text)),
            pattern: pp.join(de.pattern, pp.basename(s.pattern)),
            glob: de.glob || s.glob,
            unresolved: false,
          };
          if (judgeExp(joined, d.raw, ctx.cwds, 'under', ctx, TEXT_RE)) return hit(facts, d.raw, 'bash-write-target');
        }
      }
    }
  }
}

// Paths that land inside each base directory: base/member.
function judgeMembers(bases, members, ctx, facts) {
  for (const b of bases) {
    if (judgeWord(b, ctx, 'parent')) return hit(facts, b.raw, 'bash-write-target');
    for (const be of expandWord(b, ctx)) {
      if (be.unresolved) continue;
      for (const m of members) {
        for (const me of expandWord(m, ctx)) {
          if (me.unresolved || !me.text) continue;
          const joined = { text: pp.join(be.text, me.text), pattern: pp.join(be.pattern, me.pattern), glob: be.glob || me.glob, unresolved: false };
          if (judgeExp(joined, m.raw, ctx.cwds, 'under', ctx, TEXT_RE)) return hit(facts, m.raw, 'bash-write-target');
        }
      }
    }
  }
}

// A path built from words in order, each relative to the one before (an
// absolute word starts over), as tar resolves -C and a member under it.
function joinExp(a, b) {
  if (a.unresolved || b.unresolved) return { text: a.text + '/' + b.text, pattern: '', glob: false, unresolved: true };
  if (pp.isAbsolute(msysPath(b.text))) return b;
  return { text: pp.join(a.text, b.text), pattern: pp.join(a.pattern, b.pattern), glob: a.glob || b.glob, unresolved: false };
}
function chainExps(words, ctx) {
  let exps = [{ text: '.', pattern: '.', glob: false, unresolved: false }];
  for (const w of words) {
    const next = [];
    for (const a of exps) for (const e of expandWord(w, ctx)) if (next.length < 64) next.push(joinExp(a, e));
    exps = next;
  }
  return exps;
}
function chainRaw(words) {
  return words.map((w) => w.raw).join('/');
}
function judgeChain(words, ctx, mode) {
  const raw = chainRaw(words);
  return chainExps(words, ctx).some((e) => judgeExp(e, raw, ctx.cwds, mode, ctx, TEXT_RE));
}
// The words a chain stands for, as directories to extract into.
function chainWords(words, ctx) {
  if (words.length === 1) return words;
  return chainExps(words, ctx).map((e) => (e.unresolved ? opaqueWord(chainRaw(words)) : textWord(e.text)));
}

// The replacements of a tar name rewrite: GNU s/regex/repl/flags (several,
// separated by ';') or bsdtar /regex/repl/flags. null when the text does not
// read as one.
function rewriteReplacements(s) {
  const out = [];
  let i = 0;
  while (i < s.length) {
    while (i < s.length && /[\s;]/.test(s[i])) i++;
    if (i >= s.length) break;
    if (s[i] === 's' && i + 1 < s.length && /[^\sA-Za-z0-9\\]/.test(s[i + 1])) i++;
    const d = s[i];
    if (d === undefined || /[\sA-Za-z0-9\\]/.test(d)) return null;
    i++;
    const fields = [];
    for (let f = 0; f < 2; f++) {
      let buf = '';
      while (i < s.length && s[i] !== d) {
        if (s[i] === '\\' && i + 1 < s.length) { buf += s[i] + s[i + 1]; i += 2; continue; }
        buf += s[i];
        i++;
      }
      if (i >= s.length) return null;
      i++;
      fields.push(buf);
    }
    while (i < s.length && /[A-Za-z0-9]/.test(s[i])) i++;
    out.push(fields[1]);
  }
  return out.length ? out : null;
}
// The literal start of a replacement, up to the first back-reference or case
// conversion; escapes stand for the character they escape.
function replacementPrefix(r) {
  let out = '';
  for (let i = 0; i < r.length; i++) {
    const c = r[i];
    if (c === '&') break;
    if (c === '\\') {
      const e = r[i + 1];
      if (e === undefined || /[0-9LUluE]/.test(e)) break;
      out += e;
      i++;
      continue;
    }
    out += c;
  }
  return out;
}

// The directory names bare --one-top-level takes from an archive: its base
// name without the compression suffixes.
function topLevelNames(archive, ctx) {
  const out = [];
  for (const e of expandWord(archive, ctx)) {
    if (e.unresolved) { out.push(opaqueWord(archive.raw)); continue; }
    const b = pp.basename(e.text);
    for (const n of new Set([b, b.replace(/\.[^.]*$/, ''), b.replace(/\.tar(?:\.[^.]*)?$/, '')])) if (n) out.push(textWord(n));
  }
  return out;
}

function judgeTar(args, ctx, facts) {
  let mode = null;
  let toStdout = false;
  let removeFiles = false;
  let oneTop = null; // null, true (named after the archive) or the directory word
  const archives = [];
  const dirs = [];
  const ops = [];
  const opDirs = []; // the -C directories in effect at each operand
  const rewrites = []; // { w, soft }: soft for -s, which GNU tar reads as an option without a value
  let k = 0;
  const takeValue = (letter, w, rest) => {
    const v = rest > 0 ? wordFrom(w, rest) : args[++k];
    if (!v) return;
    if (letter === 'f') archives.push(v);
    else if (letter === 'C') dirs.push(v);
  };
  const cluster = (w, from) => {
    const t = literalOf(w);
    for (let j = from; j < t.length; j++) {
      const ch = t[j];
      if (TAR_MODE_SHORT[ch] && !mode) mode = TAR_MODE_SHORT[ch];
      if (ch === 'O') toStdout = true;
      if (ch === 's') {
        const v = j + 1 < t.length ? wordFrom(w, j + 1) : args[k + 1];
        if (v) rewrites.push({ w: v, soft: true });
        // bsdtar: a pattern attached to -s is the rest of the word.
        if (j + 1 < t.length && /[^A-Za-z0-9]/.test(t[j + 1])) break;
      }
      if (TAR_VALUE_SHORT.includes(ch)) { takeValue(ch, w, j + 1 < t.length ? j + 1 : 0); break; }
    }
  };
  // Old style: the first word is a bundle of letters whose values follow in order.
  if (args.length && !isOptionWord(args[0]) && /^[A-Za-z]+$/.test(literalOf(args[0]))) {
    const t = literalOf(args[0]);
    for (const ch of t) {
      if (TAR_MODE_SHORT[ch] && !mode) mode = TAR_MODE_SHORT[ch];
      if (ch === 'O') toStdout = true;
      if (ch === 's' && args[k + 1]) rewrites.push({ w: args[k + 1], soft: true });
      if (TAR_VALUE_SHORT.includes(ch)) takeValue(ch, null, 0);
    }
    k++;
  }
  let ended = false;
  for (; k < args.length; k++) {
    const w = args[k];
    if (ended || !isOptionWord(w)) { ops.push(w); opDirs.push(dirs.slice()); continue; }
    const t = literalOf(w);
    if (t === '--') { ended = true; continue; }
    if (t.startsWith('--')) {
      const eq = t.indexOf('=');
      const nm = tarLongName(eq < 0 ? t : t.slice(0, eq));
      if (TAR_MODE_LONG[nm] && !mode) mode = TAR_MODE_LONG[nm];
      if (nm === '--to-stdout') toStdout = true;
      if (nm === '--remove-files') removeFiles = true;
      let v = null;
      if (eq >= 0) v = wordFrom(w, eq + 1);
      else if (TAR_VALUE_LONG.has(nm)) v = args[++k] || null;
      if (v && nm === '--file') archives.push(v);
      if (v && nm === '--directory') dirs.push(v);
      if (nm === '--one-top-level') oneTop = v && literalOf(v) !== '' ? v : true;
      if (v && (nm === '--transform' || nm === '--xform')) rewrites.push({ w: v, soft: false });
      continue;
    }
    cluster(w, 1);
  }
  if (mode === 'read') return;
  if (mode === 'write' || mode === null) {
    // --remove-files deletes each member once it is archived.
    if (removeFiles) {
      for (let m = 0; m < ops.length; m++) {
        const chain = [...opDirs[m], ops[m]];
        const found = chain.length === 1 ? judgeWord(ops[m], ctx, 'ancestor') : judgeChain(chain, ctx, 'ancestor');
        if (found) return hit(facts, ops[m].raw, 'bash-write-target');
      }
    }
  }
  if (mode === 'write') {
    for (const a of archives) {
      if (literalOf(a) === '-') continue;
      if (judgeWord(a, ctx, 'under')) return hit(facts, a.raw, 'bash-write-target');
    }
    return;
  }
  if (mode === 'extract') {
    if (toStdout) return;
    // The directory members land in: each -C alone and all of them in turn,
    // then the --one-top-level directory under it.
    let chains = dirs.length ? dirs.map((d) => [d]) : [[]];
    if (dirs.length > 1) chains.push(dirs.slice());
    if (oneTop !== null) {
      const tops = oneTop === true ? archives.flatMap((a) => topLevelNames(a, ctx)) : [oneTop];
      if (tops.length) chains = [...chains, ...chains.flatMap((c) => tops.map((tp) => [...c, tp]))];
    }
    // A name rewrite puts members under the literal start of its replacement.
    for (const { w, soft } of rewrites) {
      for (const e of expandWord(w, ctx)) {
        if (e.unresolved) {
          if (textHit(TEXT_RE, w.raw)) return hit(facts, w.raw, 'bash-write-target');
          continue;
        }
        const reps = rewriteReplacements(e.text);
        if (!reps) {
          if (!soft && textHit(TEXT_RE, e.text)) return hit(facts, w.raw, 'bash-write-target');
          continue;
        }
        for (const r of reps) {
          const pre = replacementPrefix(r);
          if (!pre) continue;
          const sub = textWord(/[\\/]$/.test(pre) ? pre : pp.dirname(pre));
          for (const c of chains) if (judgeChain([...c, sub], ctx, 'parent')) return hit(facts, w.raw, 'bash-write-target');
        }
      }
    }
    const bases = chains.flatMap((c) => (c.length ? chainWords(c, ctx) : [DOT_WORD]));
    return judgeMembers(bases, ops, ctx, facts);
  }
  // Mode not known: every path on the line may be written.
  for (const w of [...archives, ...dirs, ...ops]) if (judgeWord(w, ctx, 'under')) return hit(facts, w.raw, 'bash-write-target');
  for (const { w } of rewrites) if (textHit(TEXT_RE, w.raw)) return hit(facts, w.raw, 'bash-write-target');
  if (oneTop !== null && oneTop !== true && judgeWord(oneTop, ctx, 'under')) return hit(facts, oneTop.raw, 'bash-write-target');
}

function judgeUnzip(args, ctx, facts) {
  const dirs = [];
  const ops = [];
  for (let k = 0; k < args.length; k++) {
    const w = args[k];
    if (!isOptionWord(w)) { ops.push(w); continue; }
    const t = literalOf(w);
    if (t === '--') continue;
    // A cluster of letters; a letter that takes a value takes the rest of the
    // cluster, or the next word.
    for (let j = 1; j < t.length; j++) {
      const ch = t[j];
      if (UNZIP_LIST_SHORT.includes(ch)) return; // lists or prints, writes nothing
      if (UNZIP_VALUE_SHORT.includes(ch)) {
        const v = j + 1 < t.length ? wordFrom(w, j + 1) : args[++k];
        if (v && ch === 'd') dirs.push(v);
        break;
      }
    }
  }
  return judgeMembers(dirs.length ? dirs : [DOT_WORD], ops.slice(1), ctx, facts);
}

function evalFind(args, ctx, facts, depth) {
  let k = 0;
  const starts = [];
  while (k < args.length) {
    const t = literalOf(args[k]);
    if (!args[k].quoted && (t.startsWith('-') || t === '(' || t === '!' || t === ',')) break;
    starts.push(args[k]);
    k++;
  }
  if (starts.length === 0) starts.push(DOT_WORD);
  let deletes = false;
  for (; k < args.length; k++) {
    const t = literalOf(args[k]);
    if (t === '-delete') deletes = true;
    else if (/^-(?:fprint0?|fprintf|fls)$/.test(t) && args[k + 1]) {
      facts.write = true;
      if (judgeWord(args[k + 1], ctx, 'under')) return hit(facts, args[k + 1].raw, 'bash-write-target');
    } else if (/^-(?:exec|execdir|ok|okdir)$/.test(t)) {
      const sub = [];
      for (k++; k < args.length; k++) {
        const u = literalOf(args[k]);
        if (u === ';' || u === '+') break;
        sub.push(args[k]);
      }
      if (sub.length) {
        const n = commandName(literalOf(sub[0]));
        if (WRITERS[n] || SHELLS.has(n)) deletes = true;
        evalCommand({ words: sub, redirs: [], prevSep: null, nextSep: null, depth: 1 }, clone(ctx), facts, depth + 1);
        if (facts.hit) return;
      }
    }
  }
  if (!deletes) return;
  facts.write = true;
  for (const s of starts) if (judgeWord(s, ctx, 'ancestor')) return hit(facts, s.raw, 'bash-write-target');
}

// cd changes the directory later commands resolve against. The new directory
// replaces the old one only when the change surely persists (top level, not
// in a pipeline or the background, and the directory exists); otherwise both
// stay possible.
function changeDir(cmd, name, args, ctx) {
  const ops = args.filter((w) => !isOptionWord(w));
  let next;
  if (name === 'popd') next = [null];
  else if (ops.length === 0) next = name === 'pushd' ? [null] : [pp.resolve(homeDir())];
  else if (literalOf(ops[0]) === '-' && !ops[0].quoted) next = [null];
  else {
    next = [];
    for (const e of expandWord(ops[0], ctx)) {
      if (e.unresolved || e.glob) { next.push(null); continue; }
      const t = msysPath(e.text);
      for (const cwd of ctx.cwds) next.push(pp.isAbsolute(t) ? absFrom(ctx.root, t) : cwd === null ? null : absFrom(cwd, t));
    }
    if (next.length === 0) next = [null];
  }
  const inPipe = ['|', '|&'].includes(cmd.prevSep) || ['|', '|&', '&'].includes(cmd.nextSep);
  const persists = cmd.depth === 0 && !inPipe && next.every((d) => {
    if (d === null) return false;
    try { return fs.statSync(d).isDirectory(); } catch { return false; }
  });
  ctx.cwds = [...new Set(persists ? next : [...ctx.cwds, ...next])];
}

function analyzeBash(command, cwd, entries) {
  const base = pp.resolve(cwd || process.cwd());
  const ctx = { cwds: [base], vars: null, varsOwned: false, entries, root: projectRoot(cwd) };
  const facts = { write: BASH_WRITE_OPERATOR_RE.test(command), floor: [], allWords: [], hit: null, pipedShell: false, itemBudget: 4096 };
  runScript(command, ctx, facts, 0);
  if (facts.hit) return facts.hit;
  // Text piped into a shell is code: judge it by its text.
  if (facts.pipedShell && textHit(TEXT_RE, command)) return { path: command.slice(0, 120), pattern: 'bash-unresolved-protected-text' };
  // Floor kept from the previous rule: a line that writes anywhere and names,
  // outside quotes, a path inside a protected skills/agents/hooks directory.
  if (facts.write) {
    for (const { w, ctx: c } of facts.floor) {
      for (const exp of expandWord(w, c)) {
        for (const e of [exp, valueAfterEquals(exp)]) {
          if (e && judgeExp(e, w.raw, c.cwds, 'strict', c, LEGACY_RE)) return { path: w.raw.trim(), pattern: 'bash-write-line-names-protected' };
        }
      }
    }
  }
  return null;
}

function matchesProtected(toolName, toolInput, cwd) {
  if (typeof cwd !== 'string' || cwd === '') cwd = undefined;
  const entries = protectedEntries(cwd);
  if (toolName === 'Write' || toolName === 'Edit' || toolName === 'MultiEdit') {
    const filePath = toolInput.file_path || toolInput.path || '';
    if (!filePath || typeof filePath !== 'string') return null;
    const resolved = absFrom(pp.resolve(cwd || process.cwd()), filePath);
    if (pathHits(resolved, false, 'under', entries)) {
      return { kind: 'file', path: filePath, pattern: 'file_path-match' };
    }
    return null;
  }

  if (toolName === 'Bash') {
    const command = toolInput.command || '';
    if (!command || typeof command !== 'string') return null;
    const found = analyzeBash(command, cwd, entries);
    if (!found) return null;
    return { kind: 'bash', path: found.path, pattern: found.pattern };
  }

  return null;
}

function buildBlockReason(toolName, match) {
  const reasonCategory = 'self-mod';
  const pathExcerpt = match.path.length > 120 ? match.path.slice(0, 120) + '...' : match.path;
  return [
    `[self-mod-guard] BLOCKED: ${toolName} to protected path`,
    `  Path:     ${pathExcerpt}`,
    `  Reason:   ${reasonCategory}`,
    `  Override: SC_SELF_MOD=1 (use only if you understand the implication)`,
    `  See:      ${SPEC_REF}`,
  ].join('\n');
}

function logDecision(decisionType, data, decision) {
  try {
    const logDir = path.join(__dirname, '.log');
    fs.mkdirSync(logDir, { recursive: true });
    const logPath = path.join(logDir, 'self-mod-guard.jsonl');
    const entry = {
      timestamp: new Date().toISOString(),
      hook: 'self-mod-guard',
      decision: decisionType,
      tool: data.tool_name || null,
      path: decision.matchedPath || (data.tool_input && (data.tool_input.file_path || data.tool_input.path)) || null,
      session_id: data.session_id || null,
      override: decision.override || null,
      reason_category: decisionType === 'block' ? 'self-mod' : null,
      match_pattern: decision.matchedPattern || null,
    };
    fs.appendFileSync(logPath, JSON.stringify(entry) + '\n');
  } catch {
    // Never let logging failure break the hook
  }
}
