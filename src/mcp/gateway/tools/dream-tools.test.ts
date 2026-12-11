/**
 * Tests for the read-only dream gateway tools (dream_latest, dream_ideas,
 * dream_memory, dream_search) against a temp wiki directory fixture.
 *
 * Expected values come from the tool contract: withheld material is never
 * returned, memory bodies never appear, home paths are scrubbed to ~, lists
 * honour their limit and filters, and a missing wiki yields an error.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtemp, rm, mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { registerDreamTools, DREAM_TOOL_NAMES, DREAM_MAX_STRING, DREAM_MAX_MARKDOWN, DREAM_MAX_FILE_BYTES, DREAM_MAX_COUNTS, DREAM_MEMORY_UNREADABLE } from './dream-tools.js';
import { resolveDreamOption, resolveDreamMemoryDir, dreamMemoryDirStatus } from '../../../cli/commands/gateway.js';
import { createGsdGatewayFactory } from '../create-gateway-server.js';
import { getToolScope } from '../auth.js';
import type { DreamSessionRecord } from '../../../dream/types.js';
import type { IdeaEntry } from '../../../dream/ideation.js';

type Handler = (args: Record<string, unknown>, extra: Record<string, unknown>) => Promise<{ content: Array<{ type: string; text: string }>; isError?: boolean }>;

function tools(server: McpServer): Record<string, { handler: Handler }> {
  return (server as unknown as { _registeredTools: Record<string, { handler: Handler }> })._registeredTools;
}

async function call(server: McpServer, name: string, args: Record<string, unknown> = {}) {
  const t = tools(server)[name];
  if (!t) throw new Error('tool not registered: ' + name);
  const res = await t.handler(args, {});
  const text = res.content[0]!.text;
  return { json: JSON.parse(text) as Record<string, any>, text, isError: res.isError === true };
}

const HOUR = 3_600_000;
const DREAM_NOW = Date.UTC(2026, 11, 9, 0, 0, 0);

function idea(id: string, over: Partial<IdeaEntry> = {}): IdeaEntry {
  return {
    id, title: 'Idea ' + id, kinds: ['followup'],
    seeds: [{ kind: 'followup', source: 'docs/' + id + '.md', line: 1, text: 'seed text for ' + id, ts: DREAM_NOW }],
    support: 1, freshness: 0.5, ageDays: 3, momentum: 0, builtOverlap: 0,
    status: 'open', firstSeen: 'd1', timesSeen: 1, ...over,
  };
}

const SECRET_BODY = 'BODY-SENTINEL-never-return-this';

function record(): DreamSessionRecord & Record<string, unknown> {
  return {
    schema: 1, dreamId: 'dream-2026-12-09', now: DREAM_NOW, lastDreamTs: 0, full: false, sourceLabel: 'memory',
    gate: { fire: true, reason: 'test' },
    counts: { docs: 4, withheld: 1, signals: 0, sessionsSinceLast: 2 },
    deviations: [],
    phases: [
      { id: 'index', title: 'Index audit', stage: 'N1', summary: '', papers: [], stats: {}, findings: [
        { id: 'index-1', title: 'Stale index line for alpha', detail: 'Seen at /home/alice/projects/x/MEMORY.md line 4', memoryIds: ['alpha.md'], evidence: [], action: 'Update the index', severity: 'attention' },
        { id: 'index-2', title: 'About the private origins note', detail: 'withheld text', memoryIds: [], evidence: [], action: 'none', severity: 'review' },
      ] },
      { id: 'echo', title: 'Echo', stage: 'N2', summary: '', papers: [], stats: {}, findings: [
        { id: 'echo-1', title: 'Duplicate of beta', detail: 'Overlap with gamma', memoryIds: ['beta.md', 'gamma.md'], evidence: [], action: 'Merge into C:\\Users\\alice\\proj\\beta.md', severity: 'info' },
        { id: 'echo-2', title: 'Echo family of 2: flagged stripes', detail: 'zebra', memoryIds: ['flagged.md'], evidence: [], action: 'Merge', severity: 'info' },
      ] },
    ],
    memories: [
      { id: 'alpha.md', name: 'Alpha rule', description: 'Always lint before commit', type: 'feedback', modifiedMs: DREAM_NOW, withheld: false, indexed: true, findingIds: ['index-1'], links: ['beta', 'Flagged'], body: SECRET_BODY } as any,
      { id: 'beta.md', name: 'Beta project', description: 'Pipeline for tile rendering', type: 'project', modifiedMs: DREAM_NOW, withheld: false, indexed: true, findingIds: [], links: [] },
      { id: 'gamma.md', name: 'Gamma', description: 'Shaders', type: 'reference', modifiedMs: DREAM_NOW, withheld: false, indexed: false, findingIds: [], links: [] },
      { id: 'notes_center-camp.md', name: 'Camp rules', description: 'Consent rules', type: 'user', modifiedMs: DREAM_NOW, withheld: false, indexed: true, findingIds: [], links: [] },
      { id: 'flagged.md', name: 'Flagged', description: 'Lint flagged elsewhere', type: 'user', modifiedMs: DREAM_NOW, withheld: true, indexed: true, findingIds: [], links: [] },
    ],
    ideas: [
      idea('i1', { title: 'Wire the lint pipeline', status: 'accepted', kinds: ['module-wiring'] }),
      idea('i2', { title: 'Tile renderer cache' }),
      idea('i3', { title: 'Done thing', status: 'done' }),
      idea('i4', { title: 'Paper bridge', kinds: ['paper'], bridge: { arxiv: '2601.00001', text: 'bridge', source: 'x' } }),
      idea('i5', { title: 'Rotate the api_key handling' }),
      idea('i6', { title: 'x'.repeat(1000) }),
      idea('i7', { title: 'Harmless title', note: 'ask about the fox companies plan' }),
    ],
  };
}

let wikiDir: string;
let server: McpServer;

async function writeLatest(r: unknown) {
  await mkdir(join(wikiDir, 'api'), { recursive: true });
  await writeFile(join(wikiDir, 'api', 'latest.json'), JSON.stringify(r));
}

beforeEach(async () => {
  wikiDir = await mkdtemp(join(tmpdir(), 'dream-tools-'));
  server = new McpServer({ name: 't', version: '0' });
  registerDreamTools(server, { wikiDir, now: () => DREAM_NOW + 6 * HOUR });
  await writeLatest(record());
});

afterEach(async () => { await rm(wikiDir, { recursive: true, force: true }); });

describe('registration', () => {
  it('registers exactly the four dream tools', () => {
    expect(Object.keys(tools(server)).sort()).toEqual(['dream_ideas', 'dream_latest', 'dream_memory', 'dream_search']);
    expect([...DREAM_TOOL_NAMES].sort()).toEqual(['dream_ideas', 'dream_latest', 'dream_memory', 'dream_search']);
  });

  it('maps every dream tool to the read scope', () => {
    for (const n of DREAM_TOOL_NAMES) expect(getToolScope(n)).toBe('read');
  });

  it('gateway factory registers them only when the dream option is given', () => {
    const off = createGsdGatewayFactory()();
    const on = createGsdGatewayFactory({ dream: { wikiDir } })();
    expect(Object.keys(tools(off as McpServer)).some((n) => n.startsWith('dream_'))).toBe(false);
    for (const n of DREAM_TOOL_NAMES) expect(tools(on as McpServer)).toHaveProperty(n);
  });
});

describe('missing or invalid wiki', () => {
  it('every tool returns an error when api/latest.json is absent', async () => {
    await rm(join(wikiDir, 'api'), { recursive: true, force: true });
    for (const [n, a] of [['dream_latest', {}], ['dream_ideas', {}], ['dream_memory', { id: 'alpha.md' }], ['dream_search', { q: 'lint' }]] as const) {
      const r = await call(server, n, a);
      expect(r.isError).toBe(true);
      expect(r.json.error).toMatch(/No dream found/);
    }
  });

  it('rejects a file that is not a schema-1 record', async () => {
    await writeLatest({ schema: 2, dreamId: 'x', phases: [], memories: [] });
    expect((await call(server, 'dream_latest')).isError).toBe(true);
  });

  it('does not leak the absolute wiki path in the error', async () => {
    await rm(join(wikiDir, 'api'), { recursive: true, force: true });
    const r = await call(server, 'dream_latest');
    expect(r.text).not.toContain(wikiDir);
  });
});

describe('dream_latest', () => {
  it('returns the digest with age from the injected clock', async () => {
    const r = await call(server, 'dream_latest', { limit: 5 });
    expect(r.isError).toBe(false);
    expect(r.json.digest.dreamId).toBe('dream-2026-12-09');
    expect(r.json.digest.ageHours).toBe(6);
    expect(r.json.digest.attention).toEqual(['Stale index line for alpha']);
    // open and accepted only; i5 (api_key) is withheld, i3 is done; i7 stays
    // with its withheld note blanked.
    // Boards (item 8): work ideas (i1, i2, i6, i7) come before the research one (i4, a paper).
    expect(r.json.digest.ideas.map((i: { id: string }) => i.id)).toEqual(['i1', 'i2', 'i6', 'i7', 'i4']);
    expect(r.json.markdown).toContain('## Dream digest (dream-2026-12-09)');
  });

  it('honours limit', async () => {
    const r = await call(server, 'dream_latest', { limit: 2 });
    expect(r.json.digest.ideas).toHaveLength(2);
  });

  it('clips long titles to the string bound', async () => {
    const r = await call(server, 'dream_latest', { limit: 5 });
    for (const i of r.json.digest.ideas) expect(i.title.length).toBeLessThanOrEqual(DREAM_MAX_STRING);
  });
});

describe('dream_ideas', () => {
  it('lists non-withheld ideas in stored order with default limit', async () => {
    const r = await call(server, 'dream_ideas', { limit: 10 });
    expect(r.json.ideas.map((i: { id: string }) => i.id)).toEqual(['i1', 'i2', 'i3', 'i4', 'i6', 'i7']);
    expect(r.json.total).toBe(6);
  });

  it('filters by status', async () => {
    const r = await call(server, 'dream_ideas', { status: 'accepted', limit: 10 });
    expect(r.json.ideas.map((i: { id: string }) => i.id)).toEqual(['i1']);
  });

  it('filters by kind', async () => {
    const r = await call(server, 'dream_ideas', { kind: 'paper', limit: 10 });
    expect(r.json.ideas.map((i: { id: string }) => i.id)).toEqual(['i4']);
    expect(r.json.ideas[0].bridge.arxiv).toBe('2601.00001');
  });

  it('honours limit and reports the total', async () => {
    const r = await call(server, 'dream_ideas', { limit: 2 });
    expect(r.json.ideas).toHaveLength(2);
    expect(r.json.total).toBe(6);
  });

  it('never returns seed texts, only sources', async () => {
    const r = await call(server, 'dream_ideas', { limit: 10 });
    expect(r.text).not.toContain('seed text for');
    expect(r.json.ideas[0].sources).toEqual(['docs/i1.md']);
  });
});

describe('dream_memory', () => {
  it('returns name, description, type and findings, never the body', async () => {
    const r = await call(server, 'dream_memory', { id: 'alpha.md' });
    expect(r.isError).toBe(false);
    expect(r.json.memory).toMatchObject({ id: 'alpha.md', name: 'Alpha rule', description: 'Always lint before commit', type: 'feedback' });
    expect(r.json.memory.findings.map((f: { id: string }) => f.id)).toEqual(['index-1']);
    expect(r.text).not.toContain(SECRET_BODY);
    expect(r.json.memory).not.toHaveProperty('body');
  });

  it('finds findings that cite the memory even without findingIds', async () => {
    const r = await call(server, 'dream_memory', { id: 'gamma.md' });
    expect(r.json.memory.findings.map((f: { id: string }) => f.id)).toEqual(['echo-1']);
  });

  it('accepts the id without .md', async () => {
    const r = await call(server, 'dream_memory', { id: 'beta' });
    expect(r.json.memory.id).toBe('beta.md');
  });

  it('refuses withheld memories (pattern match and withheld flag)', async () => {
    for (const id of ['notes_center-camp.md', 'flagged.md']) {
      const r = await call(server, 'dream_memory', { id });
      expect(r.isError).toBe(true);
      expect(r.text).not.toContain('Consent rules');
      expect(r.text).not.toContain('Lint flagged elsewhere');
    }
    const p = await call(server, 'dream_memory', { id: 'my_credentials.md' });
    expect(p.json.error).toMatch(/withheld/);
  });

  it('errors on an unknown id', async () => {
    const r = await call(server, 'dream_memory', { id: 'nope.md' });
    expect(r.isError).toBe(true);
  });
});

describe('dream_search', () => {
  it('matches across ideas, findings and memories, ranked by matched terms', async () => {
    const r = await call(server, 'dream_search', { q: 'lint pipeline', limit: 10 });
    const ids = r.json.results.map((h: { type: string; id: string }) => h.type + ':' + h.id);
    // i1 matches both terms; alpha.md matches lint; beta.md matches pipeline.
    expect(ids[0]).toBe('idea:i1');
    expect(ids).toContain('memory:alpha.md');
    expect(ids).toContain('memory:beta.md');
    expect(r.json.results[0].score).toBe(2);
  });

  it('never returns a withheld idea note (the note is blanked, the idea stays)', async () => {
    const r = await call(server, 'dream_search', { q: 'plan companies', limit: 50 });
    expect(r.json.results).toEqual([]);
    const h = await call(server, 'dream_search', { q: 'harmless', limit: 50 });
    expect(h.json.results.map((x: { id: string }) => x.id)).toEqual(['i7']);
    expect(h.text.toLowerCase()).not.toContain('companies');
    const ideas = await call(server, 'dream_ideas', { limit: 50 });
    const i7 = ideas.json.ideas.find((i: { id: string }) => i.id === 'i7');
    expect(i7).not.toHaveProperty('note');
    expect(ideas.text.toLowerCase()).not.toContain('companies');
  });

  it('never returns withheld memories, ideas or findings', async () => {
    const a = await call(server, 'dream_search', { q: 'consent camp flagged', limit: 50 });
    expect(a.json.results).toEqual([]);
    const b = await call(server, 'dream_search', { q: 'rotate origins', limit: 50 });
    expect(b.json.results).toEqual([]);
  });

  it('scrubs home paths from finding text', async () => {
    const r = await call(server, 'dream_search', { q: 'MEMORY.md', limit: 10 });
    expect(r.text).not.toContain('/home/alice');
    expect(r.json.results.find((h: { id: string }) => h.id === 'index-1').snippet).toContain('~/projects/x/MEMORY.md');
  });

  it('honours limit', async () => {
    const r = await call(server, 'dream_search', { q: 'seed', limit: 2 });
    expect(r.json.results).toHaveLength(2);
  });
});

describe('references to withheld notes', () => {
  it('dream_memory drops links that name a withheld note', async () => {
    const r = await call(server, 'dream_memory', { id: 'alpha.md' });
    expect(r.json.memory.links).toEqual(['beta']);
  });

  it('dream_search drops a finding whose only memory is withheld', async () => {
    const r = await call(server, 'dream_search', { q: 'flagged zebra', limit: 50 });
    expect(r.json.results.filter((h: { type: string }) => h.type === 'finding')).toEqual([]);
  });
});

describe('MEMORY.md index flags at read time', () => {
  let memDir: string;
  beforeEach(async () => { memDir = await mkdtemp(join(tmpdir(), 'dream-mem-')); });
  afterEach(async () => { await rm(memDir, { recursive: true, force: true }); });

  function withMemDir(): McpServer {
    const s = new McpServer({ name: 't', version: '0' });
    registerDreamTools(s, { wikiDir, memoryDir: memDir, now: () => DREAM_NOW });
    return s;
  }

  it('withholds a note whose index line is flagged after the dream', async () => {
    await writeFile(join(memDir, 'MEMORY.md'), '- [Gamma](gamma.md) never-surface\n- [Beta](beta.md) tiles\n');
    const s = withMemDir();
    const m = await call(s, 'dream_memory', { id: 'gamma.md' });
    expect(m.isError).toBe(true);
    expect(m.text).not.toContain('Shaders');
    const q = await call(s, 'dream_search', { q: 'shaders', limit: 50 });
    expect(q.json.results).toEqual([]);
    // beta stays visible; echo-1 relates beta to the withheld gamma, so the
    // relation finding is dropped whole (a relation describes both members).
    const b = await call(s, 'dream_memory', { id: 'beta.md' });
    expect(b.isError).toBe(false);
    expect(b.json.memory.findings.map((f: { id: string }) => f.id)).toEqual([]);
  });

  it('withholds every finding that names the flagged note, mixed findings included', async () => {
    const rec = record();
    rec.phases[1]!.findings.push({ id: 'prov-1', title: 'alpha.md may derive from gamma.md', detail: 'gamma.md was read first', memoryIds: ['alpha.md', 'gamma.md'], evidence: ['gamma.md'], action: 'add derived from [[gamma]]', severity: 'info' });
    rec.phases[1]!.findings.push({ id: 'prov-2', title: 'beta is orphaned', detail: 'no links', memoryIds: ['beta.md', 'gamma.md'], evidence: [], action: 'Merge into gamma.md', severity: 'info' });
    rec.ideas = [...rec.ideas!, idea('ig', { title: 'Thread', kinds: ['memory-thread'], seeds: [{ kind: 'memory-thread', source: 'MEMORY.md', line: 1, text: '[Gamma](gamma.md) shader thread', ts: DREAM_NOW, files: ['gamma.md'] }] })];
    await writeLatest(rec);
    await writeFile(join(memDir, 'MEMORY.md'), '- [Gamma](gamma.md) never-surface\n- [Beta](beta.md) tiles\n');
    const s = withMemDir();
    const responses = [
      await call(s, 'dream_memory', { id: 'alpha.md' }),
      await call(s, 'dream_memory', { id: 'beta.md' }),
      await call(s, 'dream_search', { q: 'gamma.md derive orphaned merge shader thread', limit: 50 }),
      await call(s, 'dream_latest', { limit: 20 }),
      await call(s, 'dream_ideas', { limit: 50 }),
    ];
    for (const r of responses) {
      // The search echoes its own query; everything else must be clean.
      const text = JSON.stringify({ ...r.json, query: undefined });
      expect(text).not.toContain('gamma.md');
      expect(text).not.toContain('[[gamma]]');
      expect(text).not.toContain('prov-');
      expect(text).not.toContain('shader thread');
    }
    expect(responses[4]!.json.ideas.map((i: { id: string }) => i.id)).not.toContain('ig');
  });

  it('withholds a note whose frontmatter says surface: never after the dream', async () => {
    await writeFile(join(memDir, 'MEMORY.md'), '- [Gamma](gamma.md) shaders\n');
    const s = withMemDir();
    await writeFile(join(memDir, 'gamma.md'), '---\nname: Gamma\ndescription: Shaders\ntype: reference\n---\nplain body\n');
    expect((await call(s, 'dream_memory', { id: 'gamma.md' })).isError).toBe(false);
    // In-place edit: the directory mtime does not change, the file's does.
    await writeFile(join(memDir, 'gamma.md'), '---\nname: Gamma\ndescription: Shaders\ntype: reference\nsurface: never\n---\nplain body\n');
    const m = await call(s, 'dream_memory', { id: 'gamma.md' });
    expect(m.isError).toBe(true);
    expect(m.text).not.toContain('Shaders');
    expect((await call(s, 'dream_search', { q: 'shaders', limit: 50 })).json.results).toEqual([]);
    const latest = await call(s, 'dream_latest', { limit: 20 });
    expect(latest.text).not.toContain('gamma.md');
  });

  it('withholds a note whose body gains a never-surface marker, with no MEMORY.md', async () => {
    await writeFile(join(memDir, 'beta.md'), '---\nname: Beta project\ndescription: Pipeline for tile rendering\ntype: project\n---\nNEVER surface this.\n');
    const s = withMemDir();
    const m = await call(s, 'dream_memory', { id: 'beta.md' });
    expect(m.isError).toBe(true);
    expect(m.text).not.toContain('tile rendering');
    const q = await call(s, 'dream_search', { q: 'pipeline beta', limit: 50 });
    expect(q.text).not.toContain('beta.md');
    expect(q.text).not.toContain('tile rendering');
  });

  it('fails closed when the configured memory dir is missing', async () => {
    const s = new McpServer({ name: 't', version: '0' });
    registerDreamTools(s, { wikiDir, memoryDir: join(memDir, 'nope'), now: () => DREAM_NOW });
    for (const [n, a] of [['dream_latest', {}], ['dream_ideas', {}], ['dream_memory', { id: 'alpha.md' }], ['dream_search', { q: 'lint' }]] as const) {
      const r = await call(s, n, a);
      expect(r.isError).toBe(true);
      expect(r.json.error).toBe(DREAM_MEMORY_UNREADABLE);
      expect(r.text).not.toContain('Alpha rule');
    }
  });

  it('keeps notes visible when their index line is not flagged', async () => {
    await writeFile(join(memDir, 'MEMORY.md'), '- [Gamma](gamma.md) shaders\n');
    const m = await call(withMemDir(), 'dream_memory', { id: 'gamma.md' });
    expect(m.isError).toBe(false);
    expect(m.json.memory.description).toBe('Shaders');
  });
});

describe('home-path scrub', () => {
  it('scrubs Windows user-profile paths in string values', async () => {
    const r = await call(server, 'dream_memory', { id: 'gamma.md' });
    expect(r.text).not.toContain('alice');
    expect(r.json.memory.findings[0].action).toBe('Merge into ~\\proj\\beta.md');
  });
});

describe('output and input bounds', () => {
  it('clips the markdown, gate reason, links and sources', async () => {
    const rec = record();
    rec.gate = { fire: true, reason: 'r'.repeat(1000) };
    rec.phases[0]!.findings = Array.from({ length: 20 }, (_, k) => ({
      id: 'a' + k, title: k + 'T'.repeat(1000), detail: 'd', memoryIds: [], evidence: [], action: 'a', severity: 'attention' as const,
    }));
    rec.memories[0]!.links = ['beta', 'L'.repeat(1000)];
    rec.ideas = [idea('s1', { seeds: [{ kind: 'followup', source: 'S'.repeat(1000), line: 1, text: 't', ts: DREAM_NOW }] })];
    await writeLatest(rec);
    const latest = await call(server, 'dream_latest', { limit: 20 });
    expect(latest.isError).toBe(false);
    expect(latest.json.markdown.length).toBeLessThanOrEqual(DREAM_MAX_MARKDOWN);
    const strings: string[] = [];
    const walk = (v: unknown, key: string) => {
      if (typeof v === 'string') { if (key !== 'markdown') strings.push(v); }
      else if (Array.isArray(v)) v.forEach((x) => walk(x, key));
      else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, k);
    };
    walk(latest.json, '');
    expect(latest.json.digest.attention).toHaveLength(20);
    for (const x of strings) expect(x.length).toBeLessThanOrEqual(DREAM_MAX_STRING);
    const mem = await call(server, 'dream_memory', { id: 'alpha.md' });
    for (const l of mem.json.memory.links) expect(l.length).toBeLessThanOrEqual(DREAM_MAX_STRING);
    const ideas = await call(server, 'dream_ideas', { limit: 10 });
    for (const src of ideas.json.ideas[0].sources) expect(src.length).toBeLessThanOrEqual(DREAM_MAX_STRING);
  });

  it('bounds counts and clips idea ids, status and kinds', async () => {
    const rec = record();
    rec.counts = Object.fromEntries(Array.from({ length: 20_000 }, (_, k) => ['k' + String(k).padStart(5, '0'), k])) as unknown as DreamSessionRecord['counts'];
    rec.ideas = [idea('I'.repeat(1000), { status: 'open', kinds: Array.from({ length: 50 }, (_, k) => 'kind' + k + 'K'.repeat(500)) as IdeaEntry['kinds'] })];
    await writeLatest(rec);
    const latest = await call(server, 'dream_latest', { limit: 5 });
    expect(latest.isError).toBe(false);
    expect(Object.keys(latest.json.counts)).toHaveLength(DREAM_MAX_COUNTS);
    expect(latest.text.length).toBeLessThan(40_000);
    const ideas = await call(server, 'dream_ideas', { limit: 10 });
    const i = ideas.json.ideas[0];
    expect(i.id.length).toBeLessThanOrEqual(DREAM_MAX_STRING);
    expect(i.kinds.length).toBeLessThanOrEqual(8);
    for (const k of i.kinds) expect(k.length).toBeLessThanOrEqual(40);
  });

  it('never returns a seed text as a search snippet', async () => {
    const r = await call(server, 'dream_search', { q: 'seed', limit: 10 });
    expect(r.json.results.length).toBeGreaterThan(0);
    expect(r.text).not.toContain('seed text for');
  });

  it('refuses an export larger than the file cap', async () => {
    const rec = { ...record(), pad: 'x'.repeat(DREAM_MAX_FILE_BYTES + 1) };
    await writeLatest(rec);
    const r = await call(server, 'dream_latest');
    expect(r.isError).toBe(true);
    expect(r.json.error).toMatch(/No dream found/);
  });

  it('sees a rewritten export (no stale cache)', async () => {
    expect((await call(server, 'dream_latest')).json.digest.dreamId).toBe('dream-2026-12-09');
    await writeLatest({ ...record(), dreamId: 'dream-2026-12-10-second' });
    expect((await call(server, 'dream_latest')).json.digest.dreamId).toBe('dream-2026-12-10-second');
  });
});

describe('nested schema validation', () => {
  it('fails closed with NO_DREAM on a schema-1 file with malformed nested entries', async () => {
    await writeLatest({ schema: 1, dreamId: 'd', now: DREAM_NOW, phases: [{ id: 'x', title: 't' }], memories: [] });
    for (const [n, a] of [['dream_latest', {}], ['dream_ideas', {}], ['dream_memory', { id: 'alpha.md' }], ['dream_search', { q: 'lint' }]] as const) {
      const r = await call(server, n, a);
      expect(r.isError).toBe(true);
      expect(r.json.error).toMatch(/No dream found/);
    }
  });

  it('fails closed when a memory has no links array', async () => {
    const rec = record();
    delete (rec.memories[0] as unknown as Record<string, unknown>).links;
    await writeLatest(rec);
    expect((await call(server, 'dream_memory', { id: 'beta.md' })).isError).toBe(true);
  });
});

describe('gateway --dream option', () => {
  const cwd = join(tmpdir(), 'repo');
  it('is off by default', () => {
    expect(resolveDreamOption([], cwd)).toBeUndefined();
    expect(resolveDreamOption(['--port', '0'], cwd)).toBeUndefined();
  });
  it('--dream enables the default wiki dir', () => {
    expect(resolveDreamOption(['--dream'], cwd)).toEqual({ wikiDir: join(cwd, '.planning', 'dream-wiki') });
  });
  it('--dream=<dir> takes a directory', () => {
    expect(resolveDreamOption(['--dream=wiki2'], cwd)).toEqual({ wikiDir: join(cwd, 'wiki2') });
  });
  it('--dream <dir> takes a directory, like every other option', () => {
    expect(resolveDreamOption(['--dream', 'wiki2'], cwd)).toEqual({ wikiDir: join(cwd, 'wiki2') });
    // An absolute directory is kept as given. Built from tmpdir() so that it is
    // absolute on every platform ('/x/wiki' has no drive on Windows).
    const abs = join(tmpdir(), 'x', 'wiki');
    expect(resolveDreamOption(['--dream', abs], cwd)?.wikiDir).toBe(abs);
    expect(resolveDreamOption(['--dream', '--port', '0'], cwd)).toEqual({ wikiDir: join(cwd, '.planning', 'dream-wiki') });
  });
  it('--dream-memory-dir names the withheld-flag memory dir', () => {
    expect(resolveDreamMemoryDir(['--dream', '--dream-memory-dir', 'mem'], cwd, undefined)).toBe(join(cwd, 'mem'));
    expect(resolveDreamMemoryDir(['--dream-memory-dir=mem2'], cwd, undefined)).toBe(join(cwd, 'mem2'));
    // Default: no home dir given, so the project fallback.
    expect(resolveDreamMemoryDir(['--dream', '--memory-dir', 'store'], cwd, undefined)).toBe(join(cwd, '.claude', 'memory'));
  });
  it('reports whether the memory dir and MEMORY.md exist', async () => {
    const d = await mkdtemp(join(tmpdir(), 'dream-memstat-'));
    try {
      expect(dreamMemoryDirStatus(join(d, 'none'))).toBe('missing');
      expect(dreamMemoryDirStatus(d)).toBe('no-index');
      await writeFile(join(d, 'MEMORY.md'), '- [A](a.md)\n');
      expect(dreamMemoryDirStatus(d)).toBe('ok');
    } finally { await rm(d, { recursive: true, force: true }); }
  });
  it('--no-memory turns the dream tools off', () => {
    expect(resolveDreamOption(['--dream', '--no-memory'], cwd)).toBeUndefined();
    expect(resolveDreamOption(['--dream=wiki2', '--no-memory'], cwd)).toBeUndefined();
  });
});
