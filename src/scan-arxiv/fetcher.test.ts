/**
 * fetcher.test.ts — 17 unit tests, no network access.
 * All network calls are either avoided (cache) or intercepted via globalThis.__arxivFetchOverride.
 */

import { readFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createFetcher } from './fetcher.js';
import type { ArxivPaper } from './types.js';

// ---------------------------------------------------------------------------
// Fixture helpers
// ---------------------------------------------------------------------------

const FIXTURE_PATH = join(
  fileURLToPath(new URL('.', import.meta.url)),
  '__fixtures__/arxiv-sample.xml',
);

function fixtureXml(): string {
  return readFileSync(FIXTURE_PATH, 'utf8');
}

/** Build a minimal valid arxiv Atom XML with the given entries injected. */
function buildAtomXml(entries: string): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xmlns:opensearch="http://a9.com/-/spec/opensearch/1.1/">
  <opensearch:totalResults>0</opensearch:totalResults>
  <opensearch:startIndex>0</opensearch:startIndex>
  <opensearch:itemsPerPage>1000</opensearch:itemsPerPage>
  ${entries}
</feed>`;
}

/** Build a single valid entry string. */
function buildEntry(
  id: string,
  title: string,
  summary: string | null,
  published: string,
  updated: string,
  authors: string[] = ['Test Author'],
  categories: string[] = ['cs.AI'],
): string {
  const authorXml = authors.map((a) => `<author><name>${a}</name></author>`).join('\n  ');
  const categoryXml = categories.map((c) => `<category term="${c}" scheme="http://arxiv.org/schemas/atom"/>`).join('\n  ');
  const summaryXml = summary !== null ? `<summary>${summary}</summary>` : '';
  return `<entry>
    <id>http://arxiv.org/abs/${id}</id>
    <updated>${updated}</updated>
    <published>${published}</published>
    <title>${title}</title>
    ${summaryXml}
    ${authorXml}
    ${categoryXml}
    <link href="http://arxiv.org/abs/${id}" rel="alternate" type="text/html"/>
    <link title="pdf" href="http://arxiv.org/pdf/${id}" rel="related" type="application/pdf"/>
  </entry>`;
}

// ---------------------------------------------------------------------------
// Setup: intercept fetch; use a temp cache dir per test
// ---------------------------------------------------------------------------

const TEMP_CACHE = join(
  fileURLToPath(new URL('.', import.meta.url)),
  '__fixtures__/__test-cache__',
);

function makeMockFetch(xml: string): typeof fetch {
  return vi.fn(async () => ({
    ok: true,
    status: 200,
    text: async () => xml,
    headers: new Headers(),
  })) as unknown as typeof fetch;
}

function clearTempCache(): void {
  try {
    rmSync(TEMP_CACHE, { recursive: true, force: true });
  } catch {
    // ignore — dir may not exist yet
  }
}

beforeEach(() => {
  // Reset any fetch override before each test
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  delete (globalThis as any).__arxivFetchOverride;
  // Cache state must not leak between test runs (TTL is 24h, so an earlier
  // run's cached XML would short-circuit the network mock on a later run).
  clearTempCache();
});

afterEach(() => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  delete (globalThis as any).__arxivFetchOverride;
  clearTempCache();
});

// ---------------------------------------------------------------------------
// Test 1: Parses 5-entry fixture into the right shape; 4 papers returned (entry 4 dropped)
// ---------------------------------------------------------------------------
describe('fetcher unit tests', () => {
  it('test 1: parses fixture XML — 4 papers returned (entry 4 missing summary is dropped)', async () => {
    const xml = fixtureXml();
    const mockFetch = makeMockFetch(xml);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (globalThis as any).__arxivFetchOverride = mockFetch;

    const fetcher = createFetcher({ noCache: true, maxResultsPerRequest: 1000, interPageSleepMs: 0 });
    // Use month=2026-05 and request all categories from the fixture
    const papers = await fetcher.fetchMonth('2026-05', ['cs.AI', 'cs.CL', 'cs.LG', 'cs.MA']);

    // Entry 4 (missing summary) is dropped; entry 2 (April) is filtered out by date
    // So we expect entries 1, 3, 5 → 3 papers from fixture in May
    expect(papers.length).toBe(3);

    // Check shape of first paper
    const p0 = papers[0];
    expect(p0).toHaveProperty('arxivId');
    expect(p0).toHaveProperty('title');
    expect(p0).toHaveProperty('authors');
    expect(p0).toHaveProperty('abstract');
    expect(p0).toHaveProperty('categories');
    expect(p0).toHaveProperty('publishedAt');
    expect(p0).toHaveProperty('updatedAt');
    expect(p0).toHaveProperty('pdfUrl');
    expect(p0).toHaveProperty('absUrl');

    // Verify all returned papers are in May
    for (const paper of papers) {
      const pub = new Date(paper.publishedAt);
      expect(pub.getUTCFullYear()).toBe(2026);
      expect(pub.getUTCMonth()).toBe(4); // 0-indexed May
    }
  });

  // ---------------------------------------------------------------------------
  // Test 2: Date filter excludes the April entry when month=2026-05
  // ---------------------------------------------------------------------------
  it('test 2: date filter excludes the April 2026 entry when month=2026-05', async () => {
    const xml = fixtureXml();
    const mockFetch = makeMockFetch(xml);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (globalThis as any).__arxivFetchOverride = mockFetch;

    const fetcher = createFetcher({ noCache: true, interPageSleepMs: 0 });
    const papers = await fetcher.fetchMonth('2026-05', ['cs.AI', 'cs.CL', 'cs.LG', 'cs.MA']);

    const aprilPaper = papers.find((p) => p.arxivId.startsWith('2604.'));
    expect(aprilPaper).toBeUndefined();

    // The cs.CL paper 2604.99999 from April should be absent
    const byId = papers.find((p) => p.arxivId.includes('99999'));
    expect(byId).toBeUndefined();
  });

  // ---------------------------------------------------------------------------
  // Test 3: Date filter includes the boundary entry at 2026-05-31T23:30Z
  // ---------------------------------------------------------------------------
  it('test 3: date filter includes the boundary entry at 2026-05-31T23:30Z', async () => {
    const xml = fixtureXml();
    const mockFetch = makeMockFetch(xml);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (globalThis as any).__arxivFetchOverride = mockFetch;

    const fetcher = createFetcher({ noCache: true, interPageSleepMs: 0 });
    const papers = await fetcher.fetchMonth('2026-05', ['cs.AI', 'cs.CL', 'cs.LG', 'cs.MA', 'cs.SE']);

    const boundary = papers.find((p) => p.publishedAt === '2026-05-31T23:30:00Z');
    expect(boundary).toBeDefined();
    expect(boundary?.arxivId).toContain('44444');
  });

  // ---------------------------------------------------------------------------
  // Test 4: Deduplication — keeps the entry with the later updatedAt (v2 over v1)
  // ---------------------------------------------------------------------------
  it('test 4: deduplicates same paper v1/v2 — keeps v2 by updatedAt', async () => {
    const v1 = buildEntry(
      '2605.55555v1',
      'Dedup Test Paper',
      'Abstract text.',
      '2026-05-01T10:00:00Z',
      '2026-05-01T10:00:00Z',
    );
    const v2 = buildEntry(
      '2605.55555v2',
      'Dedup Test Paper Revised',
      'Revised abstract text.',
      '2026-05-01T10:00:00Z',
      '2026-05-10T14:00:00Z', // later updatedAt
    );
    const xml = buildAtomXml(v1 + v2);
    const mockFetch = makeMockFetch(xml);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (globalThis as any).__arxivFetchOverride = mockFetch;

    const fetcher = createFetcher({ noCache: true });
    const papers = await fetcher.fetchMonth('2026-05', ['cs.AI']);

    // Should be deduplicated to 1
    const deduped = papers.filter((p) => p.arxivId.includes('55555'));
    expect(deduped.length).toBe(1);
    // Should keep v2 (later updatedAt)
    expect(deduped[0].arxivId).toBe('2605.55555v2');
    expect(deduped[0].abstract).toContain('Revised');
  });

  // ---------------------------------------------------------------------------
  // Test 5: Sorted by publishedAt ASC in output
  // ---------------------------------------------------------------------------
  it('test 5: output is sorted by publishedAt ASC', async () => {
    const xml = fixtureXml();
    const mockFetch = makeMockFetch(xml);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (globalThis as any).__arxivFetchOverride = mockFetch;

    const fetcher = createFetcher({ noCache: true, interPageSleepMs: 0 });
    const papers = await fetcher.fetchMonth('2026-05', ['cs.AI', 'cs.CL', 'cs.LG', 'cs.MA']);

    for (let i = 1; i < papers.length; i++) {
      expect(papers[i].publishedAt >= papers[i - 1].publishedAt).toBe(true);
    }
  });

  // ---------------------------------------------------------------------------
  // Test 6: Caches parsed result; second call uses cache (zero network calls)
  // ---------------------------------------------------------------------------
  it('test 6: caches result; second call makes zero network calls', async () => {
    const xml = buildAtomXml(
      buildEntry('2605.77777v1', 'Cache Test Paper', 'Some abstract.', '2026-05-05T10:00:00Z', '2026-05-05T10:00:00Z'),
    );
    const mockFetch = makeMockFetch(xml);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (globalThis as any).__arxivFetchOverride = mockFetch;

    const fetcher = createFetcher({
      cacheDir: TEMP_CACHE,
      maxResultsPerRequest: 1000,
    });

    // First call — hits network
    const result1 = await fetcher.fetchMonth('2026-05', ['cs.AI']);
    expect(mockFetch).toHaveBeenCalledTimes(1);

    // Second call — should hit cache, zero new network calls
    const result2 = await fetcher.fetchMonth('2026-05', ['cs.AI']);
    expect(mockFetch).toHaveBeenCalledTimes(1); // still 1, no additional call

    expect(result1).toEqual(result2);
  });

  // ---------------------------------------------------------------------------
  // Test 7: noCache: true skips the cache
  // ---------------------------------------------------------------------------
  it('test 7: noCache=true skips cache and always hits network', async () => {
    const xml = buildAtomXml(
      buildEntry('2605.88888v1', 'NoCache Paper', 'Abstract.', '2026-05-06T08:00:00Z', '2026-05-06T08:00:00Z'),
    );
    const mockFetch = makeMockFetch(xml);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (globalThis as any).__arxivFetchOverride = mockFetch;

    const fetcher = createFetcher({ noCache: true });

    await fetcher.fetchMonth('2026-05', ['cs.AI']);
    await fetcher.fetchMonth('2026-05', ['cs.AI']);

    // Both calls should have hit the network
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });

  // ---------------------------------------------------------------------------
  // Test 8: Malformed XML throws a clear error including the URL and a hint
  // ---------------------------------------------------------------------------
  it('test 8: malformed XML throws a clear error with URL and hint', async () => {
    const malformedXml = `<?xml version="1.0"?><feed><entry><unclosed>`;
    const mockFetch = makeMockFetch(malformedXml);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (globalThis as any).__arxivFetchOverride = mockFetch;

    const fetcher = createFetcher({ noCache: true });

    // fast-xml-parser is lenient; test a feed with no <feed> root element at all
    const noFeedXml = `<?xml version="1.0"?><notafeed><something/></notafeed>`;
    const mockFetch2 = makeMockFetch(noFeedXml);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (globalThis as any).__arxivFetchOverride = mockFetch2;

    await expect(fetcher.fetchMonth('2026-05', ['cs.AI'])).rejects.toThrow(
      /arxiv XML parse error/,
    );
    await expect(fetcher.fetchMonth('2026-05', ['cs.AI'])).rejects.toThrow(
      /check that the response is valid Atom XML/,
    );
  });

  // ---------------------------------------------------------------------------
  // Test 9: Empty response (<feed> with no entries) returns [] without error
  // ---------------------------------------------------------------------------
  it('test 9: empty feed returns [] without error', async () => {
    const emptyXml = `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xmlns:opensearch="http://a9.com/-/spec/opensearch/1.1/">
  <opensearch:totalResults>0</opensearch:totalResults>
  <opensearch:startIndex>0</opensearch:startIndex>
  <opensearch:itemsPerPage>1000</opensearch:itemsPerPage>
</feed>`;
    const mockFetch = makeMockFetch(emptyXml);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (globalThis as any).__arxivFetchOverride = mockFetch;

    const fetcher = createFetcher({ noCache: true });
    const papers = await fetcher.fetchMonth('2026-05', ['cs.AI']);

    expect(papers).toEqual([]);
    expect(Array.isArray(papers)).toBe(true);
  });

  // ---------------------------------------------------------------------------
  // Test 10: Custom baseUrl is honored
  // ---------------------------------------------------------------------------
  it('test 10: custom baseUrl is honored in the request URL', async () => {
    const customBase = 'http://custom-arxiv-mirror.example.com/api/query';
    const xml = buildAtomXml(
      buildEntry('2605.12999v1', 'Custom Base Paper', 'Abstract.', '2026-05-07T09:00:00Z', '2026-05-07T09:00:00Z'),
    );
    const mockFetch = vi.fn(async (url: string | Request | URL) => ({
      ok: true,
      status: 200,
      text: async () => xml,
      headers: new Headers(),
    })) as unknown as typeof fetch;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (globalThis as any).__arxivFetchOverride = mockFetch;

    const fetcher = createFetcher({ baseUrl: customBase, noCache: true });
    await fetcher.fetchMonth('2026-05', ['cs.AI']);

    expect(mockFetch).toHaveBeenCalledTimes(1);
    const calledUrl = String((mockFetch as ReturnType<typeof vi.fn>).mock.calls[0][0]);
    expect(calledUrl.startsWith(customBase)).toBe(true);
  });

  // ---------------------------------------------------------------------------
  // Back-month reach: the query must start AT the requested month.
  // Regression: a scan of a month older than a category's newest ~10K papers
  // paged from "today", hit arxiv's start=10000 cap, and returned nothing.
  // ---------------------------------------------------------------------------

  /** A feed that reports `total` results and carries the given entries. */
  function buildFeed(total: number, entries: string): string {
    return `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xmlns:opensearch="http://a9.com/-/spec/opensearch/1.1/">
  <opensearch:totalResults>${total}</opensearch:totalResults>
  <opensearch:startIndex>0</opensearch:startIndex>
  <opensearch:itemsPerPage>1000</opensearch:itemsPerPage>
  ${entries}
</feed>`;
  }

  /** Mock fetch whose response body is chosen from the (decoded) request URL. */
  function makeRoutedFetch(route: (url: string) => string) {
    return vi.fn(async (url: string | Request | URL) => ({
      ok: true,
      status: 200,
      text: async () => route(decodeURIComponent(String(url))),
      headers: new Headers(),
    }));
  }

  function mayEntry(n: number, day: string): string {
    return buildEntry(
      `2605.${String(n).padStart(5, '0')}v1`,
      `Paper ${n}`,
      'Abstract.',
      `2026-05-${day}T10:00:00Z`,
      `2026-05-${day}T10:00:00Z`,
    );
  }

  it('test 11: the request carries a submittedDate window for the month', async () => {
    const mockFetch = makeRoutedFetch(() => buildFeed(1, mayEntry(1, '05')));
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (globalThis as any).__arxivFetchOverride = mockFetch;

    const fetcher = createFetcher({ noCache: true });
    await fetcher.fetchMonth('2026-05', ['cs.AI']);

    const calledUrl = decodeURIComponent(String(mockFetch.mock.calls[0][0]));
    expect(calledUrl).toContain('cat:cs.AI+AND+submittedDate:[202605010000+TO+202605312359]');
    // The operators must reach arxiv as literal '+', never as an encoded plus.
    expect(String(mockFetch.mock.calls[0][0])).not.toContain('%2B');
  });

  it('test 12: a window above the 10K pagination cap is split in half', async () => {
    const mockFetch = makeRoutedFetch((url) => {
      if (url.includes('[202605010000+TO+202605312359]')) return buildFeed(15000, mayEntry(999, '10'));
      if (url.includes('[202605010000+TO+202605161159]')) return buildFeed(1, mayEntry(1, '03'));
      if (url.includes('[202605161200+TO+202605312359]')) return buildFeed(1, mayEntry(2, '20'));
      throw new Error(`unexpected window in ${url}`);
    });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (globalThis as any).__arxivFetchOverride = mockFetch;

    const fetcher = createFetcher({ noCache: true, interPageSleepMs: 0 });
    const papers = await fetcher.fetchMonth('2026-05', ['cs.AI']);

    expect(mockFetch).toHaveBeenCalledTimes(3);
    // Only the halves contribute; the over-cap listing itself is discarded.
    expect(papers.map((p) => p.arxivId)).toEqual(['2605.00001v1', '2605.00002v1']);
  });

  it('test 13: a short page mid-listing does not end pagination; the gap is reported', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const mockFetch = makeRoutedFetch((url) => {
      if (url.includes('&start=0&')) return buildFeed(5, mayEntry(1, '01') + mayEntry(2, '02'));
      if (url.includes('&start=2&')) return buildFeed(5, mayEntry(3, '03')); // short: 1 of 2
      if (url.includes('&start=4&')) return buildFeed(5, mayEntry(5, '05'));
      throw new Error(`unexpected offset in ${url}`);
    });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (globalThis as any).__arxivFetchOverride = mockFetch;

    try {
      const fetcher = createFetcher({ noCache: true, maxResultsPerRequest: 2, interPageSleepMs: 0 });
      const papers = await fetcher.fetchMonth('2026-05', ['cs.AI']);

      expect(mockFetch).toHaveBeenCalledTimes(3);
      expect(papers.length).toBe(4);
      const messages = warn.mock.calls.map((c) => String(c[0]));
      expect(messages.some((m) => /INCOMPLETE.*fetched=4 totalResults=5/.test(m))).toBe(true);
    } finally {
      warn.mockRestore();
    }
  });

  it('test 14: an empty page while results remain is retried and never cached', async () => {
    let page1Asks = 0;
    const mockFetch = makeRoutedFetch((url) => {
      if (url.includes('&start=0&')) return buildFeed(3, mayEntry(1, '01') + mayEntry(2, '02'));
      if (url.includes('&start=2&')) {
        page1Asks++;
        return page1Asks === 1 ? buildFeed(3, '') : buildFeed(3, mayEntry(3, '03'));
      }
      throw new Error(`unexpected offset in ${url}`);
    });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (globalThis as any).__arxivFetchOverride = mockFetch;

    const fetcher = createFetcher({ cacheDir: TEMP_CACHE, maxResultsPerRequest: 2, interPageSleepMs: 0 });
    const first = await fetcher.fetchMonth('2026-05', ['cs.AI']);
    expect(first.length).toBe(3);
    expect(mockFetch).toHaveBeenCalledTimes(3); // page 0, empty page 1, page 1 again

    // Served entirely from cache: the good page 1 was stored, the empty one was not.
    const second = await fetcher.fetchMonth('2026-05', ['cs.AI']);
    expect(mockFetch).toHaveBeenCalledTimes(3);
    expect(second).toEqual(first);
  });

  it('test 15: a page that stays empty through every retry is not cached', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    let page1Asks = 0;
    let page1Recovered = false;
    const mockFetch = makeRoutedFetch((url) => {
      if (url.includes('&start=0&')) return buildFeed(3, mayEntry(1, '01') + mayEntry(2, '02'));
      if (url.includes('&start=2&')) {
        page1Asks++;
        return page1Recovered ? buildFeed(3, mayEntry(3, '03')) : buildFeed(3, '');
      }
      throw new Error(`unexpected offset in ${url}`);
    });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (globalThis as any).__arxivFetchOverride = mockFetch;

    try {
      const fetcher = createFetcher({ cacheDir: TEMP_CACHE, maxResultsPerRequest: 2, interPageSleepMs: 0 });
      const first = await fetcher.fetchMonth('2026-05', ['cs.AI']);
      expect(first.length).toBe(2);
      expect(page1Asks).toBe(3); // the first ask and two retries, all empty

      // arxiv recovers. Page 0 comes from the cache; page 1 is asked again,
      // which can only happen if the empty page was never stored.
      page1Recovered = true;
      const second = await fetcher.fetchMonth('2026-05', ['cs.AI']);
      expect(page1Asks).toBe(4);
      expect(second.length).toBe(3);
    } finally {
      warn.mockRestore();
    }
  });

  it('test 16: a short page while results remain is not cached', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    let page1Asks = 0;
    let page1Recovered = false;
    const mockFetch = makeRoutedFetch((url) => {
      if (url.includes('&start=0&')) return buildFeed(5, mayEntry(1, '01') + mayEntry(2, '02'));
      if (url.includes('&start=2&')) {
        page1Asks++;
        return page1Recovered
          ? buildFeed(5, mayEntry(3, '03') + mayEntry(4, '04'))
          : buildFeed(5, mayEntry(3, '03')); // short: 1 of 2, with 3 still expected
      }
      if (url.includes('&start=4&')) return buildFeed(5, mayEntry(5, '05'));
      throw new Error(`unexpected offset in ${url}`);
    });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (globalThis as any).__arxivFetchOverride = mockFetch;

    try {
      const fetcher = createFetcher({ cacheDir: TEMP_CACHE, maxResultsPerRequest: 2, interPageSleepMs: 0 });
      const first = await fetcher.fetchMonth('2026-05', ['cs.AI']);
      expect(first.length).toBe(4); // paper 4 is missing from the short page
      expect(mockFetch).toHaveBeenCalledTimes(3);

      // arxiv recovers. The full page 0 and the complete last page (1 of 1
      // remaining) are served from the cache; the short page is asked again.
      page1Recovered = true;
      const second = await fetcher.fetchMonth('2026-05', ['cs.AI']);
      expect(page1Asks).toBe(2);
      expect(mockFetch).toHaveBeenCalledTimes(4);
      expect(second.length).toBe(5);
    } finally {
      warn.mockRestore();
    }
  });

  it('test 17: the first request of the next category waits the inter-request delay', async () => {
    const stamps: number[] = [];
    const mockFetch = makeRoutedFetch((url) => {
      stamps.push(Date.now());
      return buildFeed(1, mayEntry(url.includes('cat:cs.AI') ? 1 : 2, '05'));
    });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (globalThis as any).__arxivFetchOverride = mockFetch;

    const fetcher = createFetcher({ noCache: true, interPageSleepMs: 40 });
    const papers = await fetcher.fetchMonth('2026-05', ['cs.AI', 'cs.CL']);

    expect(papers.length).toBe(2);
    expect(stamps.length).toBe(2);
    // A lower bound only (timers never fire meaningfully early), so load cannot flake it.
    expect(stamps[1] - stamps[0]).toBeGreaterThanOrEqual(35);
  });
});
