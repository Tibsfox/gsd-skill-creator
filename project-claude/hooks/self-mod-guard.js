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
  return path.resolve(process.env.CLAUDE_PROJECT_DIR || cwd || process.cwd());
}

// Resolve symlinks on the longest existing prefix of an absolute path.
function realForm(p) {
  let cur = p;
  const rest = [];
  for (let k = 0; k < 4096; k++) {
    try {
      return path.join(fs.realpathSync(cur), ...rest);
    } catch {
      const parent = path.dirname(cur);
      if (parent === cur) return p;
      rest.unshift(path.basename(cur));
      cur = parent;
    }
  }
  return p;
}

function segsOf(p) {
  return p.split('/').filter(Boolean);
}

function protectedEntries(cwd) {
  const dirs = [path.join(projectRoot(cwd), '.claude'), path.join(path.resolve(homeDir()), '.claude')];
  if (process.env.CLAUDE_CONFIG_DIR) dirs.push(path.resolve(process.env.CLAUDE_CONFIG_DIR));
  const out = [];
  const seen = new Set();
  for (const d of dirs) {
    for (const form of [d, realForm(d)]) {
      for (const e of CLAUDE_DIR_ENTRIES) {
        const p = path.join(form, e.name);
        if (seen.has(p)) continue;
        seen.add(p);
        out.push({ path: p, segs: segsOf(p), floor: e.floor });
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
    if (c === '\\' && i + 1 < pat.length) { re += escapeRe(pat[++i]); continue; }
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
  const dotOk = pat[0] === '.' || (pat[0] === '\\' && pat[1] === '.');
  try {
    return new RegExp('^' + (dotOk ? '' : '(?!\\.)') + re + '$');
  } catch {
    return /^/; // an unreadable pattern may match anything
  }
}

// mode 'under':    the entry itself or a path inside it
// mode 'strict':   a path strictly inside a floor directory (the legacy rule)
// mode 'ancestor': 'under', or a directory that contains the entry
function hitEntry(p, glob, mode, entries) {
  const cs = segsOf(p);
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
  }
  return null;
}

function pathHits(abs, glob, mode, entries) {
  if (hitEntry(abs, glob, mode, entries)) return true;
  if (!glob) return !!hitEntry(realForm(abs), false, mode, entries);
  // For a glob, resolve symlinks on the literal prefix only.
  const s = abs.split('/');
  const k = s.findIndex((x) => /[*?[]/.test(x));
  if (k <= 0) return false;
  const pre = realForm(s.slice(0, k).join('/') || '/');
  return !!hitEntry(path.join(pre, ...s.slice(k)), true, mode, entries);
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
  if (ctx.vars.has(name)) return ctx.vars.get(name);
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

// Canonical forms of a word: [{ text, pattern, glob, unresolved }].
function expandWord(w, ctx) {
  const chars = [];
  let unresolved = false;
  const push = (s, q) => { for (const ch of s) chars.push({ ch, q }); };
  for (const p of w.parts) {
    if (p.k === 'c') chars.push(p);
    else if (p.k === '~') push(ctx.vars.get('HOME') || homeDir(), true);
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
    pattern: cs.map((c) => (c.q && /[*?[\]\\]/.test(c.ch) ? '\\' + c.ch : c.ch)).join(''),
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
  if (exp.unresolved) return textRe.test(raw);
  const t = exp.glob ? exp.pattern : exp.text;
  if (t.startsWith('/')) return pathHits(path.resolve(t), exp.glob, mode, ctx.entries);
  for (const cwd of cwds) {
    if (cwd === null) { if (textRe.test(raw)) return true; continue; }
    if (pathHits(path.resolve(cwd, t), exp.glob, mode, ctx.entries)) return true;
  }
  return false;
}

function judgeWord(w, ctx, mode) {
  for (const exp of expandWord(w, ctx)) {
    if (judgeExp(exp, w.raw, ctx.cwds, mode, ctx, TEXT_PROTECTED_RE)) return true;
    const v = valueAfterEquals(exp);
    if (v && judgeExp(v, w.raw, ctx.cwds, mode, ctx, TEXT_PROTECTED_RE)) return true;
  }
  return false;
}

const KEYWORDS = new Set(['if', 'then', 'else', 'elif', 'fi', 'do', 'done', 'while', 'until', '!', '{', '}', 'time', 'coproc']);
const NOT_COMMANDS = new Set(['for', 'case', 'select', 'in', 'esac', 'function', '[[', ']]']);
const SHELLS = new Set(['sh', 'bash', 'zsh', 'dash', 'ksh', 'ash', 'mksh', 'rbash', 'yash', 'posh']);
const WRITERS = {
  rm: 'anc', rmdir: 'anc', unlink: 'anc', shred: 'anc',
  mv: 'mv', cp: 'copy', ln: 'copy', install: 'copy', rsync: 'rsync',
  tee: 'under', truncate: 'under', touch: 'under', mkdir: 'under', dd: 'under', sponge: 'under',
  curl: 'under', wget: 'under', tar: 'under', unzip: 'under', ed: 'under', ex: 'under', patch: 'under',
  chmod: 'perm', chown: 'perm', chgrp: 'perm', chattr: 'perm', setfacl: 'perm',
  sed: 'inplace', perl: 'inplace', ruby: 'inplace',
};
const OUTPUT_REDIRS = new Set(['>', '>>', '>|', '&>', '&>>', '<>', '>&']);
// Wrappers that run the rest of the line as the command, with the short
// options of each that take a separate value.
const WRAPPERS = {
  sudo: /^-[ugpCDhrtUT]$/, doas: /^-[uC]$/, nice: /^-n$/, ionice: /^-[cnp]$/, stdbuf: /^-[ioe]$/,
  timeout: /^-[sk]$/, command: null, builtin: null, exec: /^-a$/, nohup: null, setsid: null,
  chronic: null, unbuffer: null, xargs: /^-[IndPLsaE]$/, time: null,
};

function clone(ctx) {
  return { ...ctx, cwds: ctx.cwds.slice(), vars: new Map(ctx.vars) };
}

function hit(facts, raw, pattern) {
  if (!facts.hit) facts.hit = { path: String(raw).trim(), pattern };
}

function runScript(text, ctx, facts, depth) {
  if (facts.hit) return;
  if (depth > 8) {
    if (TEXT_PROTECTED_RE.test(text)) hit(facts, text.slice(0, 120), 'bash-unreadable-nesting');
    return;
  }
  const cmds = simpleCommands(tokenize(text));
  for (const cmd of cmds) {
    evalCommand(cmd, ctx, facts, depth);
    if (facts.hit) return;
  }
}

function collect(facts, w, ctx) {
  if (!w) return;
  const entry = { w, ctx: clone(ctx) };
  facts.allWords.push(entry);
  if (!w.quoted) facts.floor.push(entry);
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
    const name = assignmentName(words[i]);
    if (name) {
      const at = words[i].parts.findIndex((p) => p.k === 'c' && p.ch === '=');
      const exps = expandWord({ parts: words[i].parts.slice(at + 1) }, ctx);
      ctx.vars.set(name, exps.length === 1 && !exps[0].unresolved ? exps[0].text : null);
      i++;
      continue;
    }
    break;
  }
  if (i >= words.length) return;
  if (!words[i].quoted && NOT_COMMANDS.has(literalOf(words[i]))) return;

  // Wrappers (env, sudo, nice, timeout, xargs, ...).
  let viaXargs = false;
  for (let guard = 0; guard < 16 && i < words.length; guard++) {
    const name = path.basename(literalOf(words[i]));
    if (name === 'env') {
      i++;
      while (i < words.length) {
        const t = literalOf(words[i]);
        if (/^-(?:[uCS]|-unset|-chdir|-split-string)$/.test(t)) { i += 2; continue; }
        if (t.startsWith('-') || assignmentName(words[i])) { i++; continue; }
        break;
      }
      continue;
    }
    if (Object.prototype.hasOwnProperty.call(WRAPPERS, name)) {
      if (name === 'command' && words[i + 1] && /^-[vV]/.test(literalOf(words[i + 1]))) return;
      if (name === 'xargs') viaXargs = true;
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

  const cmdExps = expandWord(words[i], ctx);
  const name = cmdExps.length && !cmdExps[0].unresolved ? path.basename(cmdExps[0].text) : null;
  const args = words.slice(i + 1);

  if (name === 'cd' || name === 'pushd' || name === 'popd') return changeDir(cmd, name, args, ctx);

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
      for (const e of expandWord(args[k], ctx)) {
        if (e.unresolved) {
          if (TEXT_PROTECTED_RE.test(args[k].raw)) return hit(facts, args[k].raw, 'bash-unresolved-protected-text');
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
  facts.write = true;
  if (viaXargs) facts.xargsWriter = true;
  judgeWriter(kind, args, ctx, facts);
}

function judgeWriter(kind, args, ctx, facts) {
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
  const rsyncDeletes = opts.some((o) => o.startsWith('--delete') || o === '--remove-source-files');
  const last = ops.length - 1;
  for (let k = 0; k < ops.length; k++) {
    let mode = 'under';
    if (kind === 'anc') mode = 'ancestor';
    else if (kind === 'perm' && recursive) mode = 'ancestor';
    else if (kind === 'mv' && (k < last || ops.length === 1)) mode = 'ancestor';
    else if (kind === 'rsync' && rsyncDeletes) mode = 'ancestor';
    if (judgeWord(ops[k], ctx, mode)) return hit(facts, ops[k].raw, 'bash-write-target');
  }
  // A copy or move into a directory lands at dest/basename(source).
  if ((kind === 'mv' || kind === 'copy' || kind === 'rsync') && ops.length >= 2) {
    const dests = expandWord(ops[last], ctx);
    for (let k = 0; k < last; k++) {
      for (const s of expandWord(ops[k], ctx)) {
        if (s.unresolved || !s.text || (kind === 'rsync' && s.text.endsWith('/'))) continue;
        for (const d of dests) {
          if (d.unresolved || !d.text) continue;
          const joined = {
            text: path.join(d.text, path.basename(s.text)),
            pattern: path.join(d.pattern, path.basename(s.pattern)),
            glob: d.glob || s.glob,
            unresolved: false,
          };
          if (judgeExp(joined, ops[last].raw, ctx.cwds, 'under', ctx, TEXT_PROTECTED_RE)) return hit(facts, ops[last].raw, 'bash-write-target');
        }
      }
    }
  }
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
  if (starts.length === 0) starts.push({ parts: [{ k: 'c', ch: '.', q: false }], raw: '.' });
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
        const n = path.basename(literalOf(sub[0]));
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
  else if (ops.length === 0) next = name === 'pushd' ? [null] : [homeDir()];
  else if (literalOf(ops[0]) === '-' && !ops[0].quoted) next = [null];
  else {
    next = [];
    for (const e of expandWord(ops[0], ctx)) {
      if (e.unresolved || e.glob) { next.push(null); continue; }
      for (const cwd of ctx.cwds) next.push(e.text.startsWith('/') ? path.resolve(e.text) : cwd === null ? null : path.resolve(cwd, e.text));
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
  const base = path.resolve(cwd || process.cwd());
  const ctx = { cwds: [base], vars: new Map(), entries, root: projectRoot(cwd) };
  const facts = { write: BASH_WRITE_OPERATOR_RE.test(command), floor: [], allWords: [], hit: null, xargsWriter: false, pipedShell: false };
  runScript(command, ctx, facts, 0);
  if (facts.hit) return facts.hit;
  // A writer fed by xargs takes its operands from the line: every word counts.
  if (facts.xargsWriter) {
    for (const { w, ctx: c } of facts.allWords) if (judgeWord(w, c, 'under')) return { path: w.raw.trim(), pattern: 'bash-write-target' };
  }
  // Text piped into a shell is code: judge it by its text.
  if (facts.pipedShell && TEXT_PROTECTED_RE.test(command)) return { path: command.slice(0, 120), pattern: 'bash-unresolved-protected-text' };
  // Floor kept from the previous rule: a line that writes anywhere and names,
  // outside quotes, a path inside a protected skills/agents/hooks directory.
  if (facts.write) {
    for (const { w, ctx: c } of facts.floor) {
      for (const exp of expandWord(w, c)) {
        for (const e of [exp, valueAfterEquals(exp)]) {
          if (e && judgeExp(e, w.raw, c.cwds, 'strict', c, LEGACY_TOKEN_RE)) return { path: w.raw.trim(), pattern: 'bash-write-line-names-protected' };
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
    const resolved = path.resolve(cwd || process.cwd(), filePath);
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
