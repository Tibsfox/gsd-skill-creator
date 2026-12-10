/**
 * Lane "ideas", item 9 of the 2026-12-10 review: `dream decide`, which writes
 * only <outDir>/ideas-decisions.json, keeps every other entry and the file's
 * 2-space JSON convention, records the decision time; plus --force plumbing
 * and stub handling in history and digest. Temp dirs only.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { dreamCommand, formatHistoryWithStubs, latestNonStub, parseDreamArgs, recordIdeaDecision } from '../../cli/commands/dream.js';
import type { DreamSessionRecord } from '../types.js';
import type { IdeaEntry } from '../ideation.js';

const NOW = Date.UTC(2026, 11, 10, 12, 0, 0);
const dirs: string[] = [];
function tmp(): string { const d = mkdtempSync(join(tmpdir(), 'dream-decide-')); dirs.push(d); return d; }
afterEach(() => { vi.restoreAllMocks(); while (dirs.length) rmSync(dirs.pop()!, { recursive: true, force: true }); });

const EXISTING = {
  'idea-00000001': { status: 'done', note: 'Verified by hand.' },
  'idea-00000002': { status: 'open', note: 'Needs an operator decision.' },
};
const EXISTING_TEXT = JSON.stringify(EXISTING, null, 2) + '\n';

function rec(dreamId: string, now: number, extra: Partial<DreamSessionRecord> = {}): DreamSessionRecord {
  return {
    schema: 1, dreamId, now, lastDreamTs: 0, full: false, sourceLabel: 'test',
    gate: { fire: false, reason: '' }, counts: { docs: 0, withheld: 0, signals: 0, sessionsSinceLast: 0 },
    phases: [], memories: [], deviations: [], ...extra,
  };
}
const idea = (id: string): IdeaEntry => ({ id, title: 'T ' + id, kinds: ['followup'], seeds: [], support: 1, freshness: 1, ageDays: 0, momentum: 0, builtOverlap: 0, status: 'open', firstSeen: 'd', timesSeen: 1 });

describe('parseDreamArgs: decide and --force', () => {
  it('parses dream decide <id> <action> --note', () => {
    expect(parseDreamArgs(['decide', 'idea-0a1b2c3d', 'accept', '--note', 'do it'])).toMatchObject({ subcommand: 'decide', ideaId: 'idea-0a1b2c3d', action: 'accept', note: 'do it' });
    expect(parseDreamArgs(['decide', 'idea-0a1b2c3d', 'done']).error).toBeUndefined();
  });
  it('rejects a missing action, an unknown action, a bad id and stray flags', () => {
    expect(parseDreamArgs(['decide', 'idea-0a1b2c3d']).error).toMatch(/needs an idea id and an action/);
    expect(parseDreamArgs(['decide', 'idea-0a1b2c3d', 'maybe']).error).toMatch(/unknown decision/);
    expect(parseDreamArgs(['decide', '../x', 'accept']).error).toMatch(/not an idea id/);
    expect(parseDreamArgs(['decide', 'idea-0a1b2c3d', 'accept', '--dry-run']).error).toMatch(/dry-run/);
    expect(parseDreamArgs(['digest', '--note', 'x']).error).toMatch(/--note applies only/);
  });
  it('takes --force for a run only', () => {
    expect(parseDreamArgs(['--force']).force).toBe(true);
    expect(parseDreamArgs(['run', '--force', '--full'])).toMatchObject({ force: true, full: true });
    expect(parseDreamArgs(['digest', '--force']).error).toMatch(/--force applies only to a dream run/);
  });
});

describe('recordIdeaDecision', () => {
  it('adds an entry with the decision time and keeps every other entry, order and format', () => {
    const out = tmp();
    writeFileSync(join(out, 'ideas-decisions.json'), EXISTING_TEXT);
    recordIdeaDecision(out, 'idea-0000000a', 'accept', NOW, 'pick this up');
    const text = readFileSync(join(out, 'ideas-decisions.json'), 'utf8');
    const v = JSON.parse(text);
    expect(Object.keys(v)).toEqual(['idea-00000001', 'idea-00000002', 'idea-0000000a']);
    expect(v['idea-00000001']).toEqual(EXISTING['idea-00000001']);
    expect(v['idea-00000002']).toEqual(EXISTING['idea-00000002']);
    expect(v['idea-0000000a']).toEqual({ status: 'accepted', decidedAt: '2026-12-10T12:00:00.000Z', note: 'pick this up' });
    expect(text).toBe(JSON.stringify(v, null, 2) + '\n');
    expect(readdirSync(out)).toEqual(['ideas-decisions.json']);
  });
  it('updates an existing entry in place and keeps its note when no note is given', () => {
    const out = tmp();
    writeFileSync(join(out, 'ideas-decisions.json'), EXISTING_TEXT);
    const r = recordIdeaDecision(out, 'idea-00000002', 'dismiss', NOW);
    expect(r.previous).toBe('open');
    const v = JSON.parse(readFileSync(join(out, 'ideas-decisions.json'), 'utf8'));
    expect(Object.keys(v)).toEqual(['idea-00000001', 'idea-00000002']);
    expect(v['idea-00000002']).toEqual({ status: 'dismissed', note: 'Needs an operator decision.', decidedAt: '2026-12-10T12:00:00.000Z' });
  });
  it('maps done to done and creates the file when there is none', () => {
    const out = tmp();
    recordIdeaDecision(out, 'idea-0000000b', 'done', NOW);
    expect(JSON.parse(readFileSync(join(out, 'ideas-decisions.json'), 'utf8'))).toEqual({ 'idea-0000000b': { status: 'done', decidedAt: '2026-12-10T12:00:00.000Z' } });
  });
  it('refuses to overwrite a file that is not a JSON object', () => {
    const out = tmp();
    writeFileSync(join(out, 'ideas-decisions.json'), '{ broken');
    expect(() => recordIdeaDecision(out, 'idea-0000000a', 'accept', NOW)).toThrow(/not valid JSON/);
    expect(readFileSync(join(out, 'ideas-decisions.json'), 'utf8')).toBe('{ broken');
    writeFileSync(join(out, 'ideas-decisions.json'), '[]');
    expect(() => recordIdeaDecision(out, 'idea-0000000a', 'accept', NOW)).toThrow(/not a JSON object/);
    expect(readdirSync(out)).toEqual(['ideas-decisions.json']);
  });
});

describe('dream decide command', () => {
  it('writes only ideas-decisions.json and warns when the id is not in the latest non-stub record', async () => {
    const out = tmp();
    const mem = tmp();
    mkdirSync(join(out, 'data'));
    writeFileSync(join(out, 'data', 'dream-a.json'), JSON.stringify(rec('dream-a', NOW - 1000, { ideas: [idea('idea-000000aa')] })));
    writeFileSync(join(out, 'data', 'dream-b.json'), JSON.stringify(rec('dream-b', NOW, { stubOf: 'dream-a' })));
    writeFileSync(join(out, 'ideas-decisions.json'), EXISTING_TEXT);
    const before = readdirSync(out).sort();
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(console, 'log').mockImplementation(() => {});
    expect(await dreamCommand(['decide', 'idea-000000aa', 'accept', '--out', out, '--memory-dir', mem])).toBe(0);
    expect(err).not.toHaveBeenCalled();
    expect(await dreamCommand(['decide', 'idea-000000ff', 'dismiss', '--out', out, '--memory-dir', mem])).toBe(0);
    expect(err.mock.calls.map((c) => String(c[0])).join('\n')).toMatch(/not among the ideas of the latest dream \(dream-a\)/);
    expect(readdirSync(out).sort()).toEqual(before);
    expect(readdirSync(join(out, 'data')).sort()).toEqual(['dream-a.json', 'dream-b.json']);
    const v = JSON.parse(readFileSync(join(out, 'ideas-decisions.json'), 'utf8'));
    expect(v['idea-000000aa'].status).toBe('accepted');
    expect(v['idea-000000ff'].status).toBe('dismissed');
    expect(v['idea-00000001']).toEqual(EXISTING['idea-00000001']);
  });
});

describe('stub records in history and digest', () => {
  const a = rec('dream-a', NOW - 2000, { ideas: [idea('idea-000000aa')] });
  const b = rec('dream-b', NOW - 1000, { ideas: [idea('idea-000000aa')] });
  const s = rec('dream-c', NOW, { stubOf: 'dream-b' });
  it('chooses the newest non-stub record as latest', () => {
    expect(latestNonStub([a, s, b])?.dreamId).toBe('dream-b');
    expect(latestNonStub([s])).toBeUndefined();
  });
  it('lists a stub in history as unchanged, newest first, without idea text', () => {
    const md = formatHistoryWithStubs([a, b, s]);
    const lines = md.split('\n').filter((l) => l.startsWith('- '));
    expect(lines.map((l) => /\*\*([^*]+)\*\*/.exec(l)![1])).toEqual(['dream-c', 'dream-b', 'dream-a']);
    expect(lines[0]).toMatch(/unchanged/);
    expect(lines[0]).toContain('dream-b');
    expect(md).toContain('3 dreams (1 unchanged)');
    expect(md).not.toContain('T idea-');
  });
  it('digest command reads the latest non-stub record', async () => {
    const out = tmp();
    const mem = tmp();
    mkdirSync(join(out, 'data'));
    for (const r of [a, b, s]) writeFileSync(join(out, 'data', r.dreamId + '.json'), JSON.stringify(r));
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    expect(await dreamCommand(['digest', '--json', '--out', out, '--memory-dir', mem])).toBe(0);
    const d = JSON.parse(String(log.mock.calls[0][0]));
    expect(d.dreamId).toBe('dream-b');
    expect(d.ideas.map((i: { id: string }) => i.id)).toEqual(['idea-000000aa']);
  });
});
