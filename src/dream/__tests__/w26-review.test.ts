/**
 * Adversarial review of W26: the marked-lexer structural pass unioned with the
 * hand scanner, block-level filtering of hand-written notes, and the rendered
 * link-target allowlist. Expected values come from the privacy rules, not from
 * current output: a memory below an explicit marker heading is withheld
 * whatever CommonMark shape carries the heading (over-withholding is allowed,
 * under-withholding is not); a withheld name, id or slug never appears in the
 * text a reader of any rendered page sees; a rendered href is only relative,
 * a #fragment, http(s): or mailto:.
 */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { parseMemoryIndex, withheldIdsOf } from '../memory-docs.js';
import { filterWithheldLines } from '../privacy.js';
import { renderDreamWiki, renderMarkdown, safeHref } from '../wiki.js';
import type { DreamSessionRecord } from '../types.js';

const md = (...l: string[]) => l.join('\n') + '\n';
const ids = (raw: string) => new Set([...withheldIdsOf([], parseMemoryIndex(raw))].map((x) => x.split('/').pop() as string));
const wLines = (raw: string) => (parseMemoryIndex(raw) as unknown as { withheldLines: Set<number> }).withheldLines;
/** Visible page text: tags dropped, the common entities decoded, whitespace collapsed. */
const flat = (html: string) => html.replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, ' ');

/** A visible control entry in a public section ahead of every marker. */
const HEAD = ['# Memory index', '', '## Public', '- [Gannet](gannet.md) — public entry', ''];

describe('setext marker after a list item (lazy continuation residual)', () => {
  const cases: Record<string, string> = {
    'PRIVATE then ===': md(...HEAD, '- [Avocet](avocet.md) — notes', 'PRIVATE', '===', '- [Bunting](bunting.md) — vendor deal', '- [Chough](chough.md) — more'),
    'PRIVATE then ---': md(...HEAD, '- [Avocet](avocet.md) — notes', 'PRIVATE', '---', '- [Bunting](bunting.md) — vendor deal', '- [Chough](chough.md) — more'),
    'never-surface then ===': md(...HEAD, '- [Avocet](avocet.md) — notes', 'never-surface', '===', '- [Bunting](bunting.md) — vendor deal', '- [Chough](chough.md) — more'),
    'inside a blockquote': md(...HEAD, '> - [Avocet](avocet.md) — notes', '> PRIVATE', '> ===', '> - [Bunting](bunting.md) — vendor deal', '> - [Chough](chough.md) — more'),
    'marker on the item line itself': md(...HEAD, '- PRIVATE', '===', '- [Bunting](bunting.md) — vendor deal', '- [Chough](chough.md) — more'),
    'CRLF line ends': md(...HEAD, '- [Avocet](avocet.md) — notes', 'PRIVATE', '===', '- [Bunting](bunting.md) — vendor deal', '- [Chough](chough.md) — more').replace(/\n/g, '\r\n'),
  };
  for (const [name, raw] of Object.entries(cases)) {
    it('withholds every entry below the marker: ' + name, () => {
      const w = ids(raw);
      expect(w.has('bunting.md')).toBe(true);
      expect(w.has('chough.md')).toBe(true);
      expect(w.has('gannet.md')).toBe(false);
      const l = wLines(raw);
      const at = raw.split(/\r?\n/).findIndex((x) => x.includes('bunting.md')) + 1;
      expect(l.has(at)).toBe(true);
    });
  }
  it('withholds under a lexer failure too (hand scanner alone)', async () => {
    vi.resetModules();
    vi.doMock('marked', () => ({ Lexer: class { lex(): never { throw new Error('lexer failure'); } } }));
    const mod = await import('../memory-docs.js');
    const raw = cases['PRIVATE then ==='];
    const w = new Set([...mod.withheldIdsOf([], mod.parseMemoryIndex(raw))]);
    expect(w.has('bunting.md')).toBe(true);
    expect(w.has('gannet.md')).toBe(false);
  });
  afterEach(() => { vi.doUnmock('marked'); vi.resetModules(); });
  it('a marker and underline inside a closed fence open no section', () => {
    const raw = md(...HEAD, '\x60\x60\x60', 'PRIVATE', '===', '\x60\x60\x60', '- [Bunting](bunting.md) — vendor deal');
    expect(ids(raw).has('bunting.md')).toBe(false);
  });
});

describe('malformed MEMORY.md input never throws and still fails closed', () => {
  const nasty: Record<string, string> = {
    empty: '', newlines: '\n\n\n', crOnly: '# M\r\r## PRIVATE\r- [Bunting](bunting.md)\r', bom: '﻿## PRIVATE\n- [Bunting](bunting.md)\n',
    nul: '## PRIVATE\n- [Bun\u0000ting](bunting.md)\n', openBracket: '## PRIVATE\n- [Bunting](bunting.md\n- [\n- ](\n- [x](<\n',
    badPercent: '## PRIVATE\n- [Bunting](bunting%E0%A4%A.md)\n- [Chough](chough.md)\n', unclosedFence: '\x60\x60\x60\n## PRIVATE\n- [Bunting](bunting.md)\n',
    unclosedComment: '<!-- open\n## PRIVATE\n- [Bunting](bunting.md)\n', deepQuote: '> '.repeat(3000) + '- [Bunting](bunting.md) PRIVATE\n',
    longLine: '- PRIVATE ' + 'x'.repeat(200_000) + ' [Bunting](bunting.md)\n', refOnly: '## PRIVATE\n- [Bunting]\n\n[bunting]: bunting.md\n',
    emptyLink: '## PRIVATE\n- []()\n- [Bunting]()\n- [Chough](chough.md)\n',
  };
  for (const [name, raw] of Object.entries(nasty)) {
    it(name, () => {
      expect(() => parseMemoryIndex(raw)).not.toThrow();
      const w = ids(raw);
      if (/chough\.md/.test(raw)) expect(w.has('chough.md')).toBe(true);
      else if (/bunting\.md/.test(raw) && name !== 'nul') expect(w.has('bunting.md')).toBe(true);
    });
  }
});

describe('hand-written notes: a withheld name is judged as the page shows it', () => {
  const NAME = 'Kingfisher Harbor Plan';
  const WITHHELD = Object.assign(new Set(['project_kingfisher.md']), { names: [NAME] });
  const shown = (src: string) => flat(renderMarkdown(filterWithheldLines(src, WITHHELD, [NAME]).markdown)).replace(/\\/g, '');
  const leaks: Record<string, string> = {
    bold: 'Notes on **Kingfisher** Harbor Plan here.',
    'code span': 'The \x60Kingfisher\x60 Harbor Plan is late.',
    'link text': 'See [Kingfisher Harbor](x.html) Plan.',
    'doubled space and tab': 'Kingfisher  Harbor\tPlan again.',
    'no-break space': 'Kingfisher Harbor Plan again.',
    'escaped id': 'quoted from project\\_kingfisher.md here',
    'heading then paragraph': '## Kingfisher Harbor\nPlan timing is set.',
    'adjacent list items': '- Kingfisher Harbor\n- Plan timing',
    'paragraph then list item': 'About Kingfisher\n- Harbor Plan timing',
  };
  for (const [name, body] of Object.entries(leaks)) {
    it(name, () => {
      const src = '# Notes\n\nAn unrelated opening paragraph.\n\n' + body + '\n\nA closing line that stays.\n';
      const out = shown(src);
      expect(out).not.toMatch(/kingfisher harbor plan/i);
      expect(out).not.toMatch(/project_kingfisher/i);
      expect(out).toContain('An unrelated opening paragraph.');
      expect(out).toContain('A closing line that stays.');
    });
  }
});

describe('note and creative slugs', () => {
  const T = Date.parse('2026-12-09T10:00:00Z');
  const rec = {
    schema: 1, dreamId: 'dream-1', now: T, lastDreamTs: 0, full: true, sourceLabel: 'memory', gate: { fire: false, reason: '' },
    counts: { docs: 1, withheld: 0, signals: 0, sessionsSinceLast: 0 }, phases: [], memories: [], deviations: [], ideas: [],
  } as unknown as DreamSessionRecord;
  it('a note or piece named after a withheld memory, or in a withheld class, is not rendered or listed', () => {
    const ws = Object.assign(new Set(['project_kingfisher.md']), { names: ['Kingfisher Harbor Plan'] });
    const files = renderDreamWiki([rec], {
      withheldIds: ws,
      notes: [{ slug: 'project_kingfisher', markdown: 'body' }, { slug: 'private-plans', markdown: 'body two' }, { slug: 'experiment-visible', markdown: '# Visible note\n\nkept\n' }],
      creative: [{ slug: 'project_kingfisher', markdown: 'poem' }],
    });
    for (const [p, t] of files) {
      expect(p + ' ' + t, p).not.toMatch(/kingfisher/i);
      expect(p + ' ' + t, p).not.toMatch(/private-plans/i);
    }
    expect(files.has('notes/experiment-visible.html')).toBe(true);
  });
});

describe('rendered link targets', () => {
  /** The URL a browser would use for an href attribute value. */
  const browserUrl = (attr: string) => attr
    .replace(/&#x([0-9a-f]+);?/gi, (_m, h: string) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);?/g, (_m, d: string) => String.fromCodePoint(Number(d)))
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
    .replace(/^[\u0000-\u0020]+|[\u0000-\u0020]+$/g, '').replace(/[\t\n\r]/g, '').toLowerCase();
  const allowed = (url: string) => {
    if (url.startsWith('//') || url.startsWith('\\') || url.startsWith('/\\')) return false;
    const s = /^([a-z][a-z0-9+.-]*):/.exec(url);
    return s === null ? true : ['http', 'https', 'mailto'].includes(s[1]);
  };
  const vectors = [
    'javascript:alert(1)', 'JAVASCRIPT:alert(1)', ' javascript:alert(1)', 'java\tscript:alert(1)', 'java\nscript:alert(1)', 'java\u0000script:x',
    '\u0001javascript:x', 'javascript&#58;alert(1)', 'javascript&colon;alert(1)', '&#106;avascript:alert(1)', 'jav&#x09;ascript:alert(1)',
    'java**script**:alert(1)', 'java\x60script\x60:alert(1)', 'data:text/html,<b>x</b>', 'DATA:text/html,x', 'vbscript:msgbox(1)', 'VbScRiPt:x',
    '//evil.example/x', '\\\\evil.example', '/\\evil.example', '\\/evil.example', 'file:///etc/hosts', 'javascript­:x', 'java​script:x',
    'http:javascript:x', 'x" onmouseover="alert(1)', "x' onmouseover='alert(1)",
  ];
  for (const v of vectors) {
    it(JSON.stringify(v), () => {
      const html = renderMarkdown('[t](' + v + ')');
      for (const m of html.matchAll(/<a\s+href="([^"]*)"/g)) expect(allowed(browserUrl(m[1])), m[1]).toBe(true);
      // The anchor never gains an attribute: every <a has exactly one href and nothing else.
      for (const m of html.matchAll(/<a\b[^>]*>/g)) expect(m[0], m[0]).toMatch(/^<a href="[^"]*">$/);
    });
  }
  it('an entity-spelled colon reaches the page escaped, not as a scheme', () => {
    expect(renderMarkdown('[t](javascript&#58;x)')).toContain('&amp;#58;');
    expect(safeHref('https://example.com/a')).toBe(true);
  });
});
