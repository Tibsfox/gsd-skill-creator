/**
 * Finding verdicts in the rendered wiki, the api/ export and the eval page.
 *
 * Expected values come from the verdict-ledger design, not from current
 * output (dream session notes, 2026-12-10, pre-registered check H4): every
 * stored verdict that matches a finding is visible as a badge, and no finding
 * changes severity, order or visibility because of one. The badge wording
 * ("judged <verdict> <date>", ", evidence changed since: review again",
 * ", verdict expired"; for a list or relation finding, ", <k> of <n> members
 * new or edited since: review those" or "... pairs ...: review the group
 * again", finding-identity.ts), the count line and the eval table columns
 * are the ones the design states. Fixtures are synthetic.
 */

import { describe, it, expect, afterEach } from 'vitest';
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { renderDreamWiki } from '../wiki.js';
import { renderExtraViews } from '../views.js';
import { evaluateDreams, formatEvalMarkdown, renderEvalPage } from '../eval.js';
import { gatherVerdicts } from '../gather.js';
import { writeWiki } from '../run.js';
import { bodyHashOf, findingKey, judgeFinding, rulePrecision, type FindingVerdict, type FindingVerdicts } from '../verdicts.js';
import { loadLatestDream } from '../../mcp/gateway/tools/dream-tools.js';
import type { DreamFinding, DreamPhase, DreamSessionRecord, MemoryDoc, MemoryNote } from '../types.js';

const DAY = 86_400_000;
const T1 = Date.parse('2026-12-08T09:00:00Z'); // the earlier dream
const T2 = Date.parse('2026-12-10T09:00:00Z'); // the latest dream
const NOW = Date.parse('2026-12-10T12:00:00Z'); // when the reviewer judged, and when the wiki is rendered

const BODIES: Record<string, string> = {
  'feedback_alpha.md': 'alpha body',
  'feedback_bravo.md': 'bravo body',
  'project_charlie.md': 'charlie body',
  'reference_delta.md': 'delta body',
};

function mem(id: string, body: string | null): MemoryNote {
  return {
    id, name: id.replace(/\.md$/, ''), description: 'about ' + id, type: id.split('_')[0], modifiedMs: T1 - DAY, withheld: false, indexed: true,
    findingIds: [], links: [], ...(body === null ? {} : { bodyHash: bodyHashOf(body) }),
  };
}
function finding(id: string, title: string, memoryIds: string[], severity: DreamFinding['severity'], detail = 'detail of ' + id): DreamFinding {
  return { id, title, detail, memoryIds, evidence: [], action: 'check ' + id, severity };
}
function phase(id: string, findings: DreamFinding[]): DreamPhase {
  return { id, title: 'Phase ' + id, stage: 'NREM', summary: 'summary of ' + id, papers: [], findings, stats: {} };
}
/** Two echo families (one review, one attention), an info family, a member-less cliff and an authority flag. */
function phases(): DreamPhase[] {
  return [
    phase('echo', [
      finding('echo/echo-0', 'Echo family of 2 memories', ['feedback_alpha.md', 'feedback_bravo.md'], 'review'),
      finding('echo/echo-1', 'Echo family of 2 memories', ['feedback_bravo.md', 'project_charlie.md'], 'attention'),
      finding('echo/echo-2', 'Consolidated echo family', ['project_charlie.md', 'reference_delta.md'], 'info'),
    ]),
    phase('thresholds', [finding('thresholds/cliff-0', 'Cliff at the cluster threshold', [], 'review', 'count moves from 14 to 9')]),
    phase('authority', [finding('authority/authority-0', 'Approval without a source', ['reference_delta.md'], 'review')]),
  ];
}
function record(dreamId: string, now: number, bodies: Record<string, string | null> = BODIES): DreamSessionRecord {
  const memories = Object.entries(bodies).map(([id, b]) => mem(id, b));
  return {
    schema: 1, dreamId, now, lastDreamTs: 0, full: true, sourceLabel: 'memory', gate: { fire: false, reason: '' },
    counts: { docs: memories.length, withheld: 0, signals: 0, sessionsSinceLast: 0 }, phases: phases(), memories, deviations: [], ideas: [],
  };
}
const LATEST = () => record('dream-2', T2);
const EARLIER = () => record('dream-1', T1, { ...BODIES, 'feedback_alpha.md': 'alpha body as it was two days before' });

/** A ledger written the way dream judge writes it: judgeFinding over the latest dream. */
function ledger(entries: Array<[id: string, verdict: FindingVerdict, note?: string, expiresDays?: number]>, rec: DreamSessionRecord = LATEST()): FindingVerdicts {
  let out: FindingVerdicts = {};
  for (const [id, verdict, note, expiresDays] of entries) {
    const r = judgeFinding(rec, id, verdict, { nowMs: NOW, ...(note ? { note } : {}), ...(expiresDays ? { expiresDays } : {}) }, out);
    if ('error' in r) throw new Error(r.error);
    out = r.verdicts;
  }
  return out;
}

const BADGE = / <span class="badge verdict[^>]*>[^<]*<\/span>/g;
const NOTE_LINE = /<div class="small dim verdict-note">[^<]*<\/div>/g;
const COUNT_LINE = /<p class="small verdict-count"[^>]*>[^<]*<\/p>/g;
/** A page with everything a verdict adds taken out again. */
const withoutVerdicts = (html: string) => html.replace(BADGE, '').replace(NOTE_LINE, '').replace(COUNT_LINE, '');
/** Finding cards in page order: [class, anchor]. The class carries the severity. */
const cards = (html: string) => [...html.matchAll(/<div class="(card[^"]*)" id="(f-[^"]+)">/g)].map((m) => [m[1], m[2]]);
/** Every finding anchor a page links to or defines, in page order. */
const anchors = (html: string) => [...html.matchAll(/(?:#|id=")(f-[A-Za-z0-9_-]+)"/g)].map((m) => m[1]);
/** An api record with the verdict objects removed. */
function dropVerdictKeys(json: string): unknown {
  return JSON.parse(json, (k, v) => (k === 'verdict' && v !== null && typeof v === 'object' ? undefined : v));
}
const SESSION = 'sessions/dream-2.html';

describe('H4: a verdict is a badge and changes no finding', () => {
  const records = [EARLIER(), LATEST()];
  const plain = renderDreamWiki(records, { now: NOW });
  const judged = renderDreamWiki(records, { now: NOW, verdicts: ledger([['echo/echo-0', 'false-positive', 'notes/dream-2026-12-10-echo.md']]) });

  it('the report still lists the judged finding in the same row, with the badge after its title', () => {
    const a = plain.get('report.html')!, b = judged.get('report.html')!;
    expect(anchors(b)).toEqual(anchors(a));
    expect(anchors(b)).toContain('f-echo_echo-0');
    expect(b).toMatch(/#f-echo_echo-0">Echo family of 2 memories<\/a> <span class="badge verdict carried"[^>]*>judged false-positive 2026-12-10<\/span>/);
    expect(a).not.toContain('judged false-positive');
  });

  it('the finding card keeps its severity class and its position on every page', () => {
    let seen = 0;
    for (const [path, html] of judged) {
      if (!path.endsWith('.html')) continue;
      expect(cards(html), path).toEqual(cards(plain.get(path)!));
      seen += cards(html).filter(([, id]) => id === 'f-echo_echo-0').length;
    }
    expect(seen).toBeGreaterThan(1); // the session pages and the member memory pages
    const page = judged.get(SESSION)!;
    expect(page).toMatch(/<div class="card review" id="f-echo_echo-0"><span class="badge review">review<\/span><b>Echo family of 2 memories<\/b> <span class="badge verdict carried" title="notes\/dream-2026-12-10-echo\.md">judged false-positive 2026-12-10<\/span>/);
    // The attention sibling with the same title is not judged and gets no badge.
    expect(page).toMatch(/<div class="card attention" id="f-echo_echo-1"><span class="badge attention">attention<\/span><b>Echo family of 2 memories<\/b><div>/);
  });

  it('taking the badges, note lines and count line out again gives back the pages rendered without a ledger', () => {
    expect([...judged.keys()]).toEqual([...plain.keys()]);
    let changed = 0;
    for (const [path, text] of judged) {
      if (path.startsWith('api/') && path.endsWith('.json')) { expect(dropVerdictKeys(text), path).toEqual(JSON.parse(plain.get(path)!)); continue; }
      if (text !== plain.get(path)) changed++;
      expect(withoutVerdicts(text), path).toBe(plain.get(path));
    }
    expect(changed).toBeGreaterThan(0);
  });

  it('the report counts standing verdicts over the attention and review findings', () => {
    // Four findings are attention or review (the info family is not judged); one carries a verdict.
    expect(judged.get('report.html')).toContain('>1 of 4 review findings carry a verdict; 3 need a reviewer.</p>');
    expect(plain.get('report.html')).not.toContain('carry a verdict');
  });

  it('the api export gains {verdict, judgedAt, state} on the judged finding only, with no note and no key', () => {
    const key = findingKey('echo', { title: 'Echo family of 2 memories', memoryIds: ['feedback_alpha.md', 'feedback_bravo.md'] });
    for (const path of ['api/latest.json', 'api/sessions/dream-2.json']) {
      const text = judged.get(path)!;
      const all = (JSON.parse(text) as DreamSessionRecord).phases.flatMap((p) => p.findings) as Array<DreamFinding & { verdict?: unknown }>;
      expect(all.map((f) => f.id), path).toEqual(phases().flatMap((p) => p.findings.map((f) => f.id)));
      expect(all.find((f) => f.id === 'echo/echo-0')!.verdict, path).toEqual({ verdict: 'false-positive', judgedAt: '2026-12-10T12:00:00.000Z', state: 'carried' });
      expect(all.filter((f) => f.verdict !== undefined).length, path).toBe(1);
      expect(text, path).not.toContain('notes/dream-2026-12-10-echo.md');
      expect(text, path).not.toContain(key);
    }
  });

  it('the home page card and the store-wide list on a memory page carry the badge too', () => {
    const wide = Array.from({ length: 30 }, (_, i) => 'feedback_wide_' + String(i).padStart(2, '0') + '.md');
    const rec = record('dream-2', T2, { ...BODIES, ...Object.fromEntries(wide.map((id) => [id, 'body of ' + id])) });
    rec.phases.push(phase('index-audit', [finding('index-audit/index-0', '30 memories are not in the index', wide, 'review')]));
    const verdicts = ledger([['echo/echo-1', 'real'], ['index-audit/index-0', 'stale']], rec);
    const without = renderDreamWiki([rec], { now: NOW });
    const files = renderDreamWiki([rec], { now: NOW, verdicts });
    // Home: the attention finding under "Needs attention" is still an attention card, now with its badge.
    expect(files.get('index.html')).toMatch(/<div class="card attention" id="f-echo_echo-1"><span class="badge attention">attention<\/span><b>Echo family of 2 memories<\/b> <span class="badge verdict carried">judged real 2026-12-10<\/span>/);
    expect(cards(files.get('index.html')!)).toEqual(cards(without.get('index.html')!));
    // A member's page links the store-wide finding instead of repeating its card; the badge follows the link.
    const page = files.get('memories/feedback_wide_00.html')!;
    expect(page).toMatch(/<span class="badge review">review<\/span><a href="[^"]*#f-index-audit_index-0">30 memories are not in the index<\/a> <span class="badge verdict carried">judged stale 2026-12-10<\/span>/);
    expect(withoutVerdicts(page)).toBe(without.get('memories/feedback_wide_00.html'));
  });

  it('the journal shows the badge beside a finding it lists, and none without the lookup', () => {
    const older = record('dream-1', T1);
    older.phases = older.phases.filter((p) => p.id !== 'echo'); // the echo findings are new in dream-2
    const views = renderDreamWiki([older, LATEST()], { now: NOW, verdicts: ledger([['echo/echo-0', 'real']]) });
    expect(views.get('journal.html')).toMatch(/#f-echo_echo-0">Echo family of 2 memories<\/a> <span class="badge verdict carried">judged real 2026-12-10<\/span>/);
    expect(renderExtraViews([older, LATEST()]).get('journal.html')).not.toContain('badge verdict');
  });
});

describe('a verdict that no longer stands', () => {
  const judgedOnLatest = ledger([['echo/echo-0', 'false-positive']]);

  it('a member edited since the verdict renders the changed pairs of the echo relation: "review the group again"', () => {
    const edited = record('dream-3', T2 + DAY, { ...BODIES, 'feedback_alpha.md': 'alpha body, rewritten after the verdict' });
    const files = renderDreamWiki([LATEST(), edited], { now: T2 + 2 * DAY, verdicts: judgedOnLatest });
    expect(files.get('sessions/dream-3.html')).toContain('>judged false-positive 2026-12-10, 1 of 1 pairs new or edited since: review the group again</span>');
    expect(files.get('report.html')).toContain('>judged false-positive 2026-12-10, 1 of 1 pairs new or edited since: review the group again</span>');
    // It counts as needing a reviewer again, and the finding is still a review card.
    expect(files.get('report.html')).toContain('>0 of 4 review findings carry a verdict; 4 need a reviewer (1 of them judged before: the evidence changed or the verdict expired).</p>');
    expect(cards(files.get('sessions/dream-3.html')!)).toContainEqual(['card review', 'f-echo_echo-0']);
    // The dream the verdict was given on still shows it as standing.
    expect(files.get(SESSION)).toContain('>judged false-positive 2026-12-10</span>');
  });

  it('an older saved dream is matched against its own memories, with or without body hashes', () => {
    const noHashes = record('dream-0', T1 - DAY, Object.fromEntries(Object.keys(BODIES).map((id) => [id, null])));
    const files = renderDreamWiki([noHashes, EARLIER(), LATEST()], { now: NOW, verdicts: judgedOnLatest });
    expect(files.get(SESSION)).toContain('>judged false-positive 2026-12-10</span>');
    for (const older of ['sessions/dream-1.html', 'sessions/dream-0.html']) {
      expect(files.get(older), older).toContain('>judged false-positive 2026-12-10, 1 of 1 pairs new or edited since: review the group again</span>');
      expect(cards(files.get(older)!), older).toEqual(cards(files.get(SESSION)!));
    }
    // A memory page lists the earlier dreams' findings as rows, each with that dream's own badge.
    const page = files.get('memories/feedback_alpha.html')!;
    expect(page).toMatch(/sessions\/dream-1\.html#f-echo_echo-0">Echo family of 2 memories<\/a> <span class="badge verdict delta">/);
  });

  it('an expired verdict renders "verdict expired" once the render time passes the expiry', () => {
    const expiring = ledger([['echo/echo-0', 'false-positive', undefined, 30]]);
    const before = renderDreamWiki([LATEST()], { now: NOW + 29 * DAY, verdicts: expiring }).get(SESSION)!;
    const after = renderDreamWiki([LATEST()], { now: NOW + 31 * DAY, verdicts: expiring }).get(SESSION)!;
    expect(before).toContain('>judged false-positive 2026-12-10</span>');
    expect(before).not.toContain('verdict expired');
    expect(after).toContain('>judged false-positive 2026-12-10, verdict expired</span>');
    // Without a render time the newest dream's time is used: no clock is read.
    expect(renderDreamWiki([LATEST()], { verdicts: expiring }).get(SESSION)).toBe(renderDreamWiki([LATEST()], { now: T2, verdicts: expiring }).get(SESSION));
  });
});

describe('the reviewer note', () => {
  const NAME = 'Bluebird Rollout Plan';
  const withheld = Object.assign(new Set(['project_bluebird.md']), { names: [NAME] });

  it('a note the withheld matcher rejects is nowhere in the output; the verdict and other notes stay', () => {
    const verdicts = ledger([
      ['echo/echo-0', 'false-positive', 'same cause as the Bluebird Rollout Plan memory'],
      ['authority/authority-0', 'stale', 'superseded, see project_bluebird.md'],
      ['thresholds/cliff-0', 'real', 'notes/threshold-check.md'],
    ]);
    // The judged findings are about visible memories, so all three badges render.
    const files = renderDreamWiki([EARLIER(), LATEST()], { now: NOW, verdicts, withheldIds: withheld });
    for (const [path, text] of files) expect(text, path).not.toMatch(/bluebird/i);
    const page = files.get(SESSION)!;
    expect(page).toContain('<b>Echo family of 2 memories</b> <span class="badge verdict carried">judged false-positive 2026-12-10</span>');
    expect(page).toContain('<b>Approval without a source</b> <span class="badge verdict carried">judged stale 2026-12-10</span>');
    expect(page).toContain('<span class="badge verdict carried" title="notes/threshold-check.md">judged real 2026-12-10</span>');
    expect(page).toContain('Reviewer note: notes/threshold-check.md');
    // Without the withheld set the same notes are shown, so the check above is not vacuous.
    expect(renderDreamWiki([LATEST()], { now: NOW, verdicts }).get(SESSION)).toContain('same cause as the Bluebird Rollout Plan memory');
  });

  it('a note containing HTML is escaped wherever it is shown, and never exported', () => {
    const raw = '<img src=x onerror=alert(1)> "quoted" & <b>bold</b>';
    const files = renderDreamWiki([EARLIER(), LATEST()], { now: NOW, verdicts: ledger([['echo/echo-0', 'mixed', raw]]) });
    for (const [path, text] of files) {
      expect(text, path).not.toContain('<img src=x');
      expect(text, path).not.toContain('<b>bold</b>');
      if (path.startsWith('api/')) expect(text, path).not.toContain('onerror');
    }
    const page = files.get(SESSION)!;
    expect(page).toContain('title="&lt;img src=x onerror=alert(1)&gt; &quot;quoted&quot; &amp; &lt;b&gt;bold&lt;/b&gt;"');
    expect(page).toContain('Reviewer note: &lt;img src=x onerror=alert(1)&gt; &quot;quoted&quot; &amp; &lt;b&gt;bold&lt;/b&gt;</div>');
  });
});

describe('eval: finding verdicts by rule', () => {
  const verdicts = ledger([['echo/echo-0', 'false-positive'], ['echo/echo-1', 'real'], ['thresholds/cliff-0', 'stale'], ['authority/authority-0', 'mixed']]);
  /** The table's body rows as cell text. */
  function tableRows(html: string): string[][] {
    const section = html.slice(html.indexOf('Finding verdicts by rule'));
    const table = section.slice(section.indexOf('<table>'), section.indexOf('</table>'));
    return [...table.matchAll(/<tr><td>(.*?)<\/td><\/tr>/g)].map((m) => m[1].split('</td><td>'));
  }

  it('the table rows match rulePrecision: phase, rule, n, real, stale, false positive, mixed, precision', () => {
    const report = evaluateDreams([LATEST()], { docs: [], verdicts }, {});
    expect(report.findingVerdicts).toEqual({ total: 4, byRule: rulePrecision(verdicts) });
    const html = renderEvalPage(report);
    expect(html).toContain('<th>Phase</th><th>Rule</th><th>n</th><th>Real</th><th>Stale</th><th>False positive</th><th>Mixed</th><th>Precision</th>');
    // By hand: precision is (real + stale) / (real + stale + false positive), two decimals, a dash when there is nothing to divide by.
    expect(tableRows(html)).toEqual([
      ['authority', 'authority', '1', '0', '0', '0', '1', '-'],
      ['echo', 'echo', '2', '1', '0', '1', '0', '0.50'],
      ['thresholds', 'cliff', '1', '0', '1', '0', '0', '1.00'],
    ]);
    expect(tableRows(html)).toEqual(rulePrecision(verdicts).map((r) => [r.phase, r.rule, r.n, r.real, r.stale, r.falsePositive, r.mixed, r.precision === null ? '-' : r.precision.toFixed(2)].map(String)));
    expect(html).toContain('Rules with fewer than 5 verdicts are too thin to rank, and nothing is reordered by this table.');
    expect(formatEvalMarkdown(report)).toContain('| echo | echo | 2 | 1 | 0 | 1 | 0 | 0.50 |');
  });

  it('the JSON report carries findingVerdicts {total, byRule} and nothing else changes', () => {
    const without = evaluateDreams([LATEST()], { docs: [] }, {});
    const withLedger = evaluateDreams([LATEST()], { docs: [], verdicts }, {});
    expect('findingVerdicts' in without).toBe(false);
    const { findingVerdicts, ...rest } = JSON.parse(JSON.stringify(withLedger)) as Record<string, unknown>;
    expect(Object.keys(findingVerdicts as object).sort()).toEqual(['byRule', 'total']);
    expect(rest).toEqual(JSON.parse(JSON.stringify(without)));
  });

  it('an empty ledger adds no section, and the page is the one rendered without a ledger', () => {
    const without = renderEvalPage(evaluateDreams([LATEST()], { docs: [] }, {}));
    const empty = evaluateDreams([LATEST()], { docs: [], verdicts: {} }, {});
    expect(empty.findingVerdicts).toEqual({ total: 0, byRule: [] });
    expect(renderEvalPage(empty)).toBe(without);
    expect(without).not.toContain('Finding verdicts by rule');
    expect(formatEvalMarkdown(empty)).not.toContain('Finding verdicts');
  });

  it('phase and rule are escaped, and a row that names a withheld memory is left out', () => {
    const [key, entry] = Object.entries(verdicts)[0];
    const odd: FindingVerdicts = {
      [key]: { ...entry, phase: '<i>echo</i>', rule: 'a&b' },
      ['fk-' + '1'.repeat(20)]: { ...entry, phase: 'survey', rule: 'unwired-project_bluebird' },
    };
    const report = evaluateDreams([LATEST()], { docs: [], verdicts: odd, withheldIds: new Set(['project_bluebird.md']) }, {});
    expect(report.findingVerdicts!.total).toBe(1);
    const html = renderEvalPage(report);
    expect(html).toContain('<td>&lt;i&gt;echo&lt;/i&gt;</td><td>a&amp;b</td>');
    expect(html).not.toContain('<i>echo</i>');
    expect(JSON.stringify(report) + html + formatEvalMarkdown(report)).not.toMatch(/bluebird/i);
  });
});

describe('the ledger file: read-only, and harmless when missing or broken', () => {
  const roots: string[] = [];
  afterEach(() => { for (const r of roots.splice(0)) rmSync(r, { recursive: true, force: true }); });

  const DOCS: MemoryDoc[] = Object.entries(BODIES).map(([id, body]) => ({
    id, name: id.replace(/\.md$/, ''), description: 'about ' + id, type: id.split('_')[0], modifiedMs: T1 - DAY, body, links: [], withheld: false, missingFields: [],
  }));
  /** Render into a fresh wiki directory holding the given findings-decisions.json (null: no file); returns every file written. */
  function rendered(ledgerText: string | null, docs: MemoryDoc[] = DOCS): { out: string; files: Map<string, string> } {
    const out = mkdtempSync(join(tmpdir(), 'dream-verdicts-'));
    roots.push(out);
    if (ledgerText !== null) writeFileSync(join(out, 'findings-decisions.json'), ledgerText);
    writeWiki(out, [EARLIER(), LATEST()], undefined, docs, { warn: () => {}, now: NOW });
    const files = new Map<string, string>();
    const walk = (dir: string, rel: string) => {
      for (const f of readdirSync(dir).sort()) {
        const p = join(dir, f), r = rel ? rel + '/' + f : f;
        if (statSync(p).isDirectory()) walk(p, r); else if (r !== 'findings-decisions.json') files.set(r, readFileSync(p, 'utf8'));
      }
    };
    walk(out, '');
    return { out, files };
  }

  it('a missing, unparsable or wrongly shaped file renders exactly as no ledger at all', () => {
    const none = rendered(null).files;
    expect(none.get('eval.html')).toContain('Probe answerability'); // the eval page is rendered too
    const direct = renderDreamWiki([EARLIER(), LATEST()], { now: NOW });
    for (const p of ['report.html', 'index.html', SESSION, 'memories/feedback_alpha.html', 'journal.html', 'api/latest.json', 'style.css']) expect(none.get(p), p).toBe(direct.get(p));
    for (const garbage of ['not json {', '[1, 2, 3]', '"text"', JSON.stringify({ 'fk-00000000000000000000': { verdict: 'perhaps' }, 'not-a-key': { verdict: 'real' } })]) {
      const { out, files } = rendered(garbage);
      expect([...files.keys()], garbage).toEqual([...none.keys()]);
      for (const [p, text] of files) expect(text, garbage + ' -> ' + p).toBe(none.get(p));
      expect(gatherVerdicts(out), garbage).toEqual({});
      // The render leaves the operator's file alone, even a broken one.
      expect(readFileSync(join(out, 'findings-decisions.json'), 'utf8')).toBe(garbage);
    }
    expect(gatherVerdicts(join(tmpdir(), 'dream-verdicts-does-not-exist'))).toEqual({});
  });

  it('a ledger on disk reaches the pages, the api export and eval.html, and is not rewritten', async () => {
    const text = JSON.stringify(ledger([['echo/echo-0', 'false-positive', 'notes/x.md'], ['thresholds/cliff-0', 'stale']]), null, 2) + '\n';
    const { out, files } = rendered(text);
    expect(readFileSync(join(out, 'findings-decisions.json'), 'utf8')).toBe(text);
    expect(files.get('report.html')).toContain('>judged false-positive 2026-12-10</span>');
    expect(files.get('report.html')).toContain('>2 of 4 review findings carry a verdict; 2 need a reviewer.</p>');
    expect(files.get(SESSION)).toContain('>judged stale 2026-12-10</span>');
    expect(files.get('api/latest.json')).toContain('"state": "carried"');
    expect(files.get('eval.html')).toContain('Finding verdicts by rule');
    expect(files.get('eval.html')).toContain('<tr><td>echo</td><td>echo</td><td>1</td><td>0</td><td>0</td><td>1</td><td>0</td><td>0.00</td></tr>');
    expect(files.get('style.css')).toContain('.badge.verdict');
    // The MCP dream tools read api/latest.json: the export with verdicts still loads, and the verdict comes through.
    const served = await loadLatestDream(out);
    const echo0 = served?.phases.flatMap((p) => p.findings).find((f) => f.id === 'echo/echo-0') as (DreamFinding & { verdict?: unknown }) | undefined;
    expect(echo0?.verdict).toEqual({ verdict: 'false-positive', judgedAt: '2026-12-10T12:00:00.000Z', state: 'carried' });
  });

  it('a note naming a memory withheld in the current store is dropped on the way in', () => {
    const hidden: MemoryDoc = { id: 'project_bluebird.md', name: 'Bluebird Rollout Plan', description: 'kept out', type: 'project', modifiedMs: T1, body: 'kept out', links: [], withheld: true, missingFields: [] };
    const text = JSON.stringify(ledger([['echo/echo-0', 'false-positive', 'duplicate of project_bluebird.md'], ['thresholds/cliff-0', 'stale', 'notes/y.md']]));
    const { files } = rendered(text, [...DOCS, hidden]);
    for (const [p, t] of files) expect(t, p).not.toMatch(/bluebird/i);
    expect(files.get(SESSION)).toContain('<span class="badge verdict carried">judged false-positive 2026-12-10</span>');
    expect(files.get(SESSION)).toContain('Reviewer note: notes/y.md');
  });
});
