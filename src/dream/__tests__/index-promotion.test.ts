import { describe, it, expect } from 'vitest';
import { parseMemoryDoc, parseMemoryIndex } from '../memory-docs.js';
import { indexPromotion, protectedIndexLines, indexWikilinks } from '../index-promotion.js';
import type { MemoryDoc } from '../types.js';
import type { TraceEvent } from '../trace-events.js';

const DAY = 86_400_000;
const NOW = Date.parse('2026-12-09T12:00:00Z');
const OLD = NOW - 200 * DAY;

function doc(id: string, modifiedMs = OLD, name = id.replace(/\.md$/, '')): MemoryDoc {
  const raw = '---\nname: ' + name + '\ndescription: "d"\ntype: project\n---\n\nBody.\n';
  return parseMemoryDoc(id, raw, modifiedMs);
}

function ev(sessionId: string, daysAgo: number, memoryFile: string, tool: TraceEvent['tool'] = 'Read'): TraceEvent {
  return { sessionId, t: NOW - daysAgo * DAY, tool, memoryFile };
}

/** One filler read per day for the last n days in its own session, on an unrelated file. */
function fullCoverage(n: number): TraceEvent[] {
  return Array.from({ length: n }, (_, i) => ev('fill-' + i, i, 'filler.md'));
}

const INDEX_RAW = [
  '# Memory',
  '## CURRENT HEAD',
  '- [Head](head.md) — head',
  '## IDENTITY',
  '- [Ident](ident.md) — ident',
  '## HOT — Current State',
  '- [Hot](hot.md) — hot',
  '### Standing Rules',
  '- [Rule](rule.md) — rule, see [[wiki-named]]',
  '## WARM',
  '- [Ghost](ghost.md) — no file',
  '',
].join('\n');

const opts = (extra: Record<string, unknown> = {}) => ({ nowMs: NOW, ignoreSessions: new Set(['current']), ...extra });

describe('protectedIndexLines', () => {
  it('protects lines whose nearest heading is CURRENT HEAD or HOT', () => {
    const p = protectedIndexLines(INDEX_RAW);
    expect(p.has(3)).toBe(true);
    expect(p.has(5)).toBe(false);
    expect(p.has(7)).toBe(true);
    expect(p.has(9)).toBe(false); // nearest heading is Standing Rules
  });
  it('enclosing scope protects a subsection under HOT', () => {
    expect(protectedIndexLines(INDEX_RAW, 'enclosing').has(9)).toBe(true);
  });
  it('ignores headings inside fenced blocks', () => {
    const raw = '## IDENTITY\n\`\`\`\n## HOT\n\`\`\`\n- [A](a.md)\n';
    expect(protectedIndexLines(raw).has(5)).toBe(false);
  });
});

describe('indexWikilinks', () => {
  it('collects [[slug]] targets', () => {
    expect([...indexWikilinks(INDEX_RAW)]).toEqual(['wiki-named']);
  });
});

describe('indexPromotion: promotion', () => {
  const docs = [doc('head.md'), doc('ident.md'), doc('hot.md'), doc('rule.md'), doc('loose.md'), doc('once.md'), doc('wiki-named.md')];
  const index = parseMemoryIndex(INDEX_RAW);

  it('proposes an unindexed memory opened in 2 distinct non-sweep sessions (review)', () => {
    const events = [ev('s1', 3, 'loose.md'), ev('s2', 4, 'loose.md', 'Bash'), ev('s1', 3, 'once.md'), ev('s1', 2, 'once.md')];
    const r = indexPromotion(index, INDEX_RAW, docs, events, opts(), new Set());
    const p = r.findings.filter((f) => f.id.startsWith('promote-'));
    expect(p.map((f) => f.memoryIds)).toEqual([['loose.md']]);
    expect(p[0].severity).toBe('review');
    expect(r.stats['promotion candidates']).toBe(1);
  });

  it('does not count writes as opens', () => {
    const events = [ev('s1', 3, 'loose.md', 'Write'), ev('s2', 4, 'loose.md', 'Edit')];
    const r = indexPromotion(index, INDEX_RAW, docs, events, opts(), new Set());
    expect(r.findings.filter((f) => f.id.startsWith('promote-'))).toEqual([]);
  });

  it('ignores reads from ignored sessions', () => {
    const events = [ev('s1', 3, 'loose.md'), ev('current', 0, 'loose.md')];
    const r = indexPromotion(index, INDEX_RAW, docs, events, opts(), new Set());
    expect(r.stats['promotion candidates']).toBe(0);
  });

  it('treats a session reading more than 50 distinct memory files as a sweep, 50 as not', () => {
    const files = (n: number) => Array.from({ length: n }, (_, i) => 'bulk-' + i + '.md');
    const base = [ev('s1', 3, 'loose.md')];
    const at50 = [...base, ...files(49).map((f) => ev('s2', 2, f)), ev('s2', 2, 'loose.md')];
    const at51 = [...base, ...files(50).map((f) => ev('s2', 2, f)), ev('s2', 2, 'loose.md')];
    expect(indexPromotion(index, INDEX_RAW, docs, at50, opts(), new Set()).stats['promotion candidates']).toBe(1);
    const r51 = indexPromotion(index, INDEX_RAW, docs, at51, opts(), new Set());
    expect(r51.stats['promotion candidates']).toBe(0);
    expect(r51.stats['sweep sessions']).toBe(1);
  });

  it('never proposes indexed memories or index-wikilink-named ones for promotion', () => {
    const events = ['s1', 's2', 's3'].flatMap((s) => [ev(s, 1, 'ident.md'), ev(s, 1, 'wiki-named.md')]);
    const r = indexPromotion(index, INDEX_RAW, docs, events, opts(), new Set());
    expect(r.stats['promotion candidates']).toBe(0);
    expect(r.stats['named by index wikilink (not proposed)']).toBe(1);
  });

  it('does not count a read the same session follows with an edit of that memory within minutes (maintenance)', () => {
    // Shape of the reviewed case: three sessions Read then Edit the memory 14-29 s later,
    // one session only reads it. Rule: maintenance reads do not count, so 1 session < minSessions 2.
    const at = (s: string, daysAgo: number, sec: number, tool: TraceEvent['tool']): TraceEvent =>
      ({ sessionId: s, t: NOW - daysAgo * DAY + sec * 1000, tool, memoryFile: 'loose.md' });
    const events = [
      at('m1', 20, 0, 'Read'), at('m1', 20, 14, 'Edit'),
      at('m2', 15, 0, 'Read'), at('m2', 15, 29, 'Edit'),
      at('m3', 10, 0, 'Read'), at('m3', 10, 27, 'Write'),
      at('pure', 5, 0, 'Read'),
    ];
    const r = indexPromotion(index, INDEX_RAW, docs, events, opts(), new Set());
    expect(r.findings.filter((f) => f.id.startsWith('promote-'))).toEqual([]);
    expect(r.stats['promotion candidates']).toBe(0);
    expect(r.stats['maintenance reads (read then edited, not counted)']).toBe(3);
  });

  it('still counts a read whose edit is in another session, or long after, or before it', () => {
    const at = (s: string, daysAgo: number, sec: number, tool: TraceEvent['tool']): TraceEvent =>
      ({ sessionId: s, t: NOW - daysAgo * DAY + sec * 1000, tool, memoryFile: 'loose.md' });
    // Other session edits right after s1's read: s1's read is not maintenance.
    const cross = [at('s1', 5, 0, 'Read'), at('s9', 5, 10, 'Edit'), at('s2', 4, 0, 'Read')];
    expect(indexPromotion(index, INDEX_RAW, docs, cross, opts(), new Set()).stats['promotion candidates']).toBe(1);
    // Same-session edit two hours later is outside the few-minute window.
    const late = [at('s1', 5, 0, 'Read'), at('s1', 5, 7200, 'Edit'), at('s2', 4, 0, 'Read')];
    expect(indexPromotion(index, INDEX_RAW, docs, late, opts(), new Set()).stats['promotion candidates']).toBe(1);
    // An edit before the read does not make the read maintenance.
    const before = [at('s1', 5, -30, 'Edit'), at('s1', 5, 0, 'Read'), at('s2', 4, 0, 'Bash')];
    expect(indexPromotion(index, INDEX_RAW, docs, before, opts(), new Set()).stats['promotion candidates']).toBe(1);
  });

  it('counts a session with one pure read even when it also has a maintenance read', () => {
    const at = (s: string, daysAgo: number, sec: number, tool: TraceEvent['tool']): TraceEvent =>
      ({ sessionId: s, t: NOW - daysAgo * DAY + sec * 1000, tool, memoryFile: 'loose.md' });
    const events = [at('s1', 5, 0, 'Read'), at('s1', 5, 3600, 'Read'), at('s1', 5, 3620, 'Edit'), at('s2', 4, 0, 'Read')];
    expect(indexPromotion(index, INDEX_RAW, docs, events, opts(), new Set()).stats['promotion candidates']).toBe(1);
  });

  it('ignores reads after nowMs', () => {
    const events = [ev('s1', 3, 'loose.md'), ev('s2', -1, 'loose.md')];
    expect(indexPromotion(index, INDEX_RAW, docs, events, opts(), new Set()).stats['promotion candidates']).toBe(0);
  });
});

describe('indexPromotion: fade', () => {
  const index = parseMemoryIndex(INDEX_RAW);
  const idleDocs = [doc('head.md'), doc('ident.md'), doc('hot.md'), doc('rule.md')];

  it('lists idle indexed memories outside CURRENT HEAD / HOT as info fade candidates, with full coverage', () => {
    const r = indexPromotion(index, INDEX_RAW, idleDocs, fullCoverage(120), opts(), new Set());
    const f = r.findings.filter((x) => x.id.startsWith('fade-') && x.id !== 'fade-coverage');
    expect(f.map((x) => x.memoryIds[0]).sort()).toEqual(['ident.md', 'rule.md']);
    expect(f.every((x) => x.severity === 'info')).toBe(true);
    expect(r.stats['idle indexed (HEAD/HOT, kept)']).toBe(2);
    expect(r.stats['fade gate']).toBe('open');
    expect(r.findings.some((x) => x.id === 'fade-coverage')).toBe(false);
  });

  it('uses 90 days as the idle threshold for modification (89 days is not idle, 90 is)', () => {
    const docs89 = [doc('ident.md', NOW - 89 * DAY)];
    const docs90 = [doc('ident.md', NOW - 90 * DAY)];
    const fades = (d: MemoryDoc[]) => indexPromotion(index, INDEX_RAW, d, fullCoverage(120), opts(), new Set()).stats['fade candidates'];
    expect(fades(docs89)).toBe(0);
    expect(fades(docs90)).toBe(1);
  });

  it('a read within 90 days keeps an indexed memory; a write event does too', () => {
    const read = indexPromotion(index, INDEX_RAW, idleDocs, [...fullCoverage(120), ev('s1', 89, 'ident.md')], opts(), new Set());
    expect(read.findings.some((x) => x.memoryIds.includes('ident.md'))).toBe(false);
    const wrote = indexPromotion(index, INDEX_RAW, idleDocs, [...fullCoverage(120), ev('s1', 10, 'ident.md', 'Edit')], opts(), new Set());
    expect(wrote.findings.some((x) => x.memoryIds.includes('ident.md'))).toBe(false);
  });

  it('a read only by an ignored (dream) session does not keep a memory from fading', () => {
    const r = indexPromotion(index, INDEX_RAW, idleDocs, [...fullCoverage(120), ev('current', 0, 'ident.md')], opts(), new Set());
    expect(r.findings.some((x) => x.id.startsWith('fade-') && x.memoryIds.includes('ident.md'))).toBe(true);
  });

  it('emits no fade candidates and says so when coverage is below 50%', () => {
    // 30 lit days of a 120-day window, all in the last 90 days: window 25%, horizon 33%.
    const events = [ev('a', 119, 'filler.md'), ...fullCoverage(29)];
    const r = indexPromotion(index, INDEX_RAW, idleDocs, events, opts(), new Set());
    expect(r.stats['fade candidates']).toBe(0);
    const c = r.findings.find((x) => x.id === 'fade-coverage');
    expect(c?.severity).toBe('info');
    expect(c?.title).toMatch(/too thin/);
    expect(r.stats['trace coverage']).toBe('25%');
    expect(r.stats['window days']).toBe(120);
  });

  it('closes the gate when the window is lit but the last 90 days are not', () => {
    // Days 200..100 ago lit (101 days), nothing since: window 101/201 ≈ 50%, horizon 0%.
    const events = Array.from({ length: 101 }, (_, i) => ev('old-' + i, 100 + i, 'filler.md'));
    const r = indexPromotion(index, INDEX_RAW, idleDocs, events, opts(), new Set());
    expect(r.stats['fade candidates']).toBe(0);
    expect(r.stats['coverage, last 90 days']).toBe('0%');
  });

  const dayStr = (daysAgo: number) => new Date(NOW - daysAgo * DAY).toISOString().slice(0, 10);
  const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
  const fadeRun = (days: string[]) => indexPromotion(index, INDEX_RAW, idleDocs, [], opts({ tracedDays: days }), new Set());

  it('closes the gate when the last 90 days are fully lit but the whole window is thin', () => {
    // Last 90 days plus one day 400 days ago: window 401 days, 91 lit (about 23%), horizon 100%.
    const r = fadeRun([...range(0, 89).map(dayStr), dayStr(400)]);
    expect(r.stats['window days']).toBe(401);
    expect(r.stats['coverage, last 90 days']).toBe('100%');
    expect(r.stats['fade gate']).toMatch(/^closed/);
    expect(r.stats['fade candidates']).toBe(0);
    expect(r.findings.filter((x) => x.id.startsWith('fade-') && x.id !== 'fade-coverage')).toEqual([]);
    expect(r.findings.some((x) => x.id === 'fade-coverage')).toBe(true);
  });

  it('opens the gate at exactly 50% horizon coverage and closes it just below', () => {
    // Every other day of the last 90 (days 0,2,..,88): 45/90 = 50% horizon; window 45/89.
    const at50 = fadeRun(range(0, 44).map((i) => dayStr(2 * i)));
    expect(at50.stats['coverage, last 90 days']).toBe('50%');
    expect(at50.stats['fade gate']).toBe('open');
    expect(at50.stats['fade candidates']).toBe(2);
    // 44 of those days: 44/90 < 50%.
    const below = fadeRun(range(0, 43).map((i) => dayStr(2 * i)));
    expect(below.stats['fade gate']).toMatch(/^closed/);
    expect(below.stats['fade candidates']).toBe(0);
  });

  it('opens the gate at exactly 50% window coverage and closes it just below', () => {
    // Days 0..88 plus day 179: window 180 days, 90 lit = 50%; horizon 89/90.
    const at50 = fadeRun([...range(0, 88).map(dayStr), dayStr(179)]);
    expect(at50.stats['window days']).toBe(180);
    expect(at50.stats['trace coverage']).toBe('50%');
    expect(at50.stats['fade gate']).toBe('open');
    expect(at50.stats['fade candidates']).toBe(2);
    // Days 0..87 plus day 179: 89/180 < 50%.
    const below = fadeRun([...range(0, 87).map(dayStr), dayStr(179)]);
    expect(below.stats['fade gate']).toMatch(/^closed/);
    expect(below.stats['fade candidates']).toBe(0);
  });

  it('ignores future and malformed tracedDays entries when computing coverage', () => {
    // 40 real days (horizon 40/90 = 44%), plus 199 dates after now and junk: the gate stays closed.
    const future = range(1, 199).map((i) => new Date(NOW + i * DAY).toISOString().slice(0, 10));
    const r = fadeRun([...range(0, 39).map(dayStr), ...future, 'garbage', '2026-1-01', '']);
    expect(r.stats['traced days']).toBe(40);
    expect(r.stats['window days']).toBe(40);
    expect(r.stats['coverage, last 90 days']).toBe('44%');
    expect(r.stats['fade gate']).toMatch(/^closed/);
    expect(r.stats['fade candidates']).toBe(0);
  });

  it('accepts tracedDays from the gatherer for coverage', () => {
    const days = Array.from({ length: 100 }, (_, i) => new Date(NOW - i * DAY).toISOString().slice(0, 10));
    const r = indexPromotion(index, INDEX_RAW, idleDocs, [], opts({ tracedDays: days }), new Set());
    expect(r.stats['coverage source']).toBe('trace files');
    expect(r.stats['fade candidates']).toBe(2);
  });

  it('never proposes indexed memories for demotion on low read counts alone', () => {
    const fresh = [doc('ident.md', NOW - DAY), doc('rule.md', NOW - DAY)];
    const r = indexPromotion(index, INDEX_RAW, fresh, fullCoverage(120), opts(), new Set());
    expect(r.findings.filter((x) => x.memoryIds.length > 0)).toEqual([]);
  });
});

describe('indexPromotion: ordering and overflow', () => {
  it('orders promotions by sessions descending then id, and summarises beyond maxListed', () => {
    const docs = ['b.md', 'a.md', 'c.md'].map((id) => doc(id));
    const evs = [
      ev('s1', 1, 'b.md'), ev('s2', 1, 'b.md'),
      ev('s1', 1, 'a.md'), ev('s2', 1, 'a.md'),
      ev('s1', 1, 'c.md'), ev('s2', 1, 'c.md'), ev('s3', 1, 'c.md'),
    ];
    const r = indexPromotion(null, '', docs, evs, opts({ maxListed: 2 }), new Set());
    const p = r.findings.filter((f) => f.id.startsWith('promote-'));
    expect(p.map((f) => f.memoryIds)).toEqual([['c.md'], ['a.md'], ['b.md']]);
    expect(p[2].id).toBe('promote-2');
    expect(p[2].title).toMatch(/^1 more/);
  });

  it('summarises fade candidates beyond maxListed', () => {
    const raw = '## WARM\n- [A](a.md)\n- [B](b.md)\n- [C](c.md)\n';
    const r = indexPromotion(parseMemoryIndex(raw), raw, ['a.md', 'b.md', 'c.md'].map((id) => doc(id)), fullCoverage(120), opts({ maxListed: 1 }), new Set());
    const f = r.findings.filter((x) => x.id.startsWith('fade-'));
    expect(f.map((x) => x.memoryIds)).toEqual([['a.md'], ['b.md', 'c.md']]);
    expect(f[1].evidence).toEqual(['MEMORY.md line 3', 'MEMORY.md line 4']);
  });
});

describe('indexPromotion: withheld and advisory', () => {
  const raw = '## IDENTITY\n- [Secret thing](zz-hidden-topic.md) — x\n- [Rule](rule.md) — r\n## WARM\n';
  const index = parseMemoryIndex(raw);
  const docs = [doc('zz-hidden-topic.md', OLD, 'zz-hidden-name'), doc('rule.md'), doc('zz-hidden-loose.md', OLD, 'zz-loose-name'), doc('loose.md')];
  const withheld = new Set(['zz-hidden-topic.md', 'zz-hidden-loose.md']);
  const events = [
    ...fullCoverage(120),
    ev('s1', 3, 'zz-hidden-loose.md'), ev('s2', 3, 'zz-hidden-loose.md'),
    ev('s1', 3, 'loose.md'), ev('s2', 3, 'loose.md'),
  ];

  it('never puts a withheld id or name in output, on promotion or fade paths', () => {
    const r = indexPromotion(index, raw, docs, events, opts(), withheld);
    const out = JSON.stringify(r);
    for (const s of ['zz-hidden', 'zz-loose-name', 'Secret thing']) expect(out).not.toContain(s);
    expect(r.findings.filter((f) => f.id.startsWith('promote-')).map((f) => f.memoryIds)).toEqual([['loose.md']]);
    expect(r.findings.filter((f) => f.id.startsWith('fade-')).map((f) => f.memoryIds)).toEqual([['rule.md']]);
    expect(r.stats['withheld (not counted)']).toBe(2);
  });

  it('treats docs flagged withheld as withheld even without withheldIds', () => {
    const flagged = docs.map((d) => (d.id.startsWith('zz-') ? { ...d, withheld: true } : d));
    const out = JSON.stringify(indexPromotion(index, raw, flagged, events, opts(), new Set()));
    expect(out).not.toContain('zz-hidden');
  });

  it('emits only info or review severities', () => {
    const r = indexPromotion(index, raw, docs, [...events, ev('a', 119, 'f.md')], opts(), withheld);
    const thin = indexPromotion(index, raw, docs, [ev('s1', 3, 'loose.md'), ev('s2', 3, 'loose.md')], opts(), withheld);
    for (const f of [...r.findings, ...thin.findings]) expect(['info', 'review']).toContain(f.severity);
  });

  it('withholds a memory flagged on its index line even when withheldIds is empty', () => {
    const rawF = '## IDENTITY\n- [Flagged](zz-flag-topic.md) — never surface\n## WARM\n';
    const idx = parseMemoryIndex(rawF);
    expect(idx.entries[0].flagged).toBe(true);
    const ds = [doc('zz-flag-topic.md', OLD, 'zz-flag-name')];
    const r = indexPromotion(idx, rawF, ds, [...fullCoverage(120), ev('s1', 3, 'zz-flag-topic.md'), ev('s2', 3, 'zz-flag-topic.md')], opts(), new Set());
    const out = JSON.stringify(r);
    expect(out).not.toContain('zz-flag');
    expect(r.stats['promotion candidates']).toBe(0);
  });

  it('a sweep counts withheld files toward its 51 distinct reads', () => {
    const files = Array.from({ length: 40 }, (_, i) => 'bulk-' + i + '.md');
    const hidden = Array.from({ length: 11 }, (_, i) => 'zz-h' + i + '.md');
    const evs = [ev('s1', 3, 'loose.md'), ...[...files, ...hidden].map((f) => ev('s2', 2, f)), ev('s2', 2, 'loose.md')];
    const r = indexPromotion(index, raw, docs, evs, opts(), new Set([...withheld, ...hidden]));
    expect(r.stats['sweep sessions']).toBe(1);
    expect(r.stats['promotion candidates']).toBe(0);
  });

  it('handles a missing index: everything unindexed, no fade', () => {
    const r = indexPromotion(null, '', [doc('loose.md')], [ev('s1', 3, 'loose.md'), ev('s2', 3, 'loose.md')], opts(), new Set());
    expect(r.stats['promotion candidates']).toBe(1);
    expect(r.stats['fade candidates']).toBe(0);
  });
});
