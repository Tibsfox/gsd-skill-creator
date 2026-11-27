import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { XMLParser } from 'fast-xml-parser';
import { ensureEgressAllowed, type EgressContext } from '../security/egress-context.js';
import type { ArxivPaper, Fetcher } from './types.js';

// ---------------------------------------------------------------------------
// Public types
// ---------------------------------------------------------------------------

export interface FetcherOptions {
  /** default 'http://export.arxiv.org/api/query' */
  baseUrl?: string;
  /** default 1000 (arxiv API limit is 2000; we play conservative) */
  maxResultsPerRequest?: number;
  /** default '.planning/arxiv-cache/api' */
  cacheDir?: string;
  noCache?: boolean;
  /** default 30_000 */
  timeoutMs?: number;
  /** default 3 with exponential backoff */
  retryAttempts?: number;
  /**
   * Polite delay before every network request of one fetchMonth call except
   * the first (later pages, split sub-windows, empty-page retries, and the
   * first page of the next category). Default 3000 — arxiv asks for ~3s
   * between API calls. Pages served from the cache do not wait. Tests pass 0.
   */
  interPageSleepMs?: number;
  /**
   * Tier-E egress chokepoint. When provided, every outbound arxiv API request
   * is gated through `ensureEgressAllowed` before the fetch happens (the live
   * fetch goes through an indirected `fetchFn`/`getFetch()` seam that the
   * `fetch(`-grep egress audit cannot see, so the guard is threaded explicitly
   * here). Omit for the historical permissive behavior (existing `npx tsx`
   * callers + injected-fetch tests).
   */
  ctx?: EgressContext;
}

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

const DEFAULT_BASE_URL = 'http://export.arxiv.org/api/query';
const DEFAULT_MAX_RESULTS = 1000;
const DEFAULT_CACHE_DIR = '.planning/arxiv-cache/api';
const DEFAULT_TIMEOUT_MS = 30_000;
const DEFAULT_RETRY_ATTEMPTS = 3;
const INTER_PAGE_SLEEP_MS = 3_000;
const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
/** arxiv refuses `start` offsets at or beyond this (HTTP 500), per query. */
const ARXIV_PAGINATION_CAP = 10_000;
/** arxiv intermittently serves an empty page mid-listing; re-ask this many times. */
const EMPTY_PAGE_RETRIES = 2;
/** A window narrower than this is never split further. */
const MIN_SPLIT_WINDOW_MS = 2 * 60 * 1000;

/** Entries the server sent in a page, before any are dropped as unparseable. */
function countEntries(xml: string): number {
  return (xml.match(/<entry[\s>]/g) ?? []).length;
}

/** Network requests made so far by one fetchMonth call, for request pacing. */
interface Pace {
  requests: number;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Build a cache key hash from (month, categories, page).
 */
function cacheKey(month: string, categories: string[], page: number, window = ''): string {
  const base = `${month}|${[...categories].sort().join(',')}|${page}`;
  const raw = window ? `${base}|${window}` : base;
  return createHash('sha256').update(raw).digest('hex');
}

/**
 * Format a UTC instant as an arxiv `submittedDate` bound (YYYYMMDDHHMM, GMT).
 */
function arxivDateStamp(d: Date): string {
  const p = (n: number, width = 2): string => String(n).padStart(width, '0');
  return (
    p(d.getUTCFullYear(), 4) +
    p(d.getUTCMonth() + 1) +
    p(d.getUTCDate()) +
    p(d.getUTCHours()) +
    p(d.getUTCMinutes())
  );
}

/**
 * Read `<opensearch:totalResults>` from a feed. Returns null when the element
 * is absent or unparseable, so callers fall back to page-length heuristics.
 */
function parseTotalResults(xml: string): number | null {
  const m = xml.match(/<opensearch:totalResults[^>]*>\s*(\d+)\s*</);
  return m ? parseInt(m[1], 10) : null;
}

/**
 * Compute the inclusive UTC date range for a given YYYY-MM month string.
 */
function monthBounds(month: string): { start: Date; end: Date } {
  const [yyyy, mm] = month.split('-').map(Number);
  const start = new Date(Date.UTC(yyyy, mm - 1, 1, 0, 0, 0));
  // Last day of the month: go to first of next month, subtract 1ms
  const end = new Date(Date.UTC(yyyy, mm, 1, 0, 0, 0) - 1);
  // Set to 23:59:59 on the last day (we already subtracted 1ms → 23:59:59.999; floor to :59)
  end.setUTCMilliseconds(0);
  return { start, end };
}

/**
 * Fetch a URL with retry + exponential backoff, honouring Retry-After headers.
 * Throws with a descriptive message that includes the URL.
 */
async function fetchWithRetry(
  url: string,
  timeoutMs: number,
  retryAttempts: number,
  fetchFn: typeof fetch,
): Promise<string> {
  let lastError: Error | undefined;
  for (let attempt = 0; attempt < retryAttempts; attempt++) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      let resp: Response;
      try {
        resp = await fetchFn(url, { signal: controller.signal });
      } finally {
        clearTimeout(timer);
      }

      if (resp.status === 429 || resp.status === 503) {
        const retryAfter = resp.headers.get('Retry-After');
        const waitMs = retryAfter ? parseInt(retryAfter, 10) * 1000 : 2 ** attempt * 1000;
        await sleep(waitMs);
        continue;
      }

      if (!resp.ok) {
        throw new Error(`arxiv API returned HTTP ${resp.status} for URL: ${url}`);
      }

      return await resp.text();
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      if (attempt < retryAttempts - 1) {
        await sleep(2 ** attempt * 1000);
      }
    }
  }
  throw lastError ?? new Error(`Failed to fetch ${url} after ${retryAttempts} attempts`);
}

// ---------------------------------------------------------------------------
// XML parsing
// ---------------------------------------------------------------------------

interface AtomEntry {
  id?: unknown;
  title?: unknown;
  summary?: unknown;
  published?: unknown;
  updated?: unknown;
  author?: unknown;
  category?: unknown;
  link?: unknown;
}

interface AtomFeed {
  feed?: {
    entry?: AtomEntry | AtomEntry[];
  };
}

/**
 * Parse the atom XML text from arxiv into ArxivPaper[].
 * Drops entries missing required fields (with console.warn) rather than throwing.
 */
function parseAtomXml(xml: string, sourceUrl: string): ArxivPaper[] {
  let parsed: AtomFeed;
  try {
    const parser = new XMLParser({
      ignoreAttributes: false,
      attributeNamePrefix: '@_',
      isArray: (tagName) => tagName === 'entry' || tagName === 'author' || tagName === 'category' || tagName === 'link',
      parseTagValue: true,
      trimValues: true,
    });
    parsed = parser.parse(xml) as AtomFeed;
  } catch (err) {
    const hint = err instanceof Error ? err.message : String(err);
    throw new Error(`arxiv XML parse error at ${sourceUrl}: ${hint} — check that the response is valid Atom XML`);
  }

  const feed = parsed?.feed;
  if (!feed) {
    // Malformed — no <feed> root
    throw new Error(`arxiv XML parse error at ${sourceUrl}: no <feed> root element found — check that the response is valid Atom XML`);
  }

  const rawEntries = feed.entry;
  if (!rawEntries) {
    return [];
  }

  const entries: AtomEntry[] = Array.isArray(rawEntries) ? rawEntries : [rawEntries];
  const papers: ArxivPaper[] = [];

  for (const entry of entries) {
    // --- id ---
    const rawId = typeof entry.id === 'string' ? entry.id.trim() : '';
    if (!rawId) {
      console.warn('[arxiv-fetcher] Dropping entry: missing <id>');
      continue;
    }
    // e.g. "http://arxiv.org/abs/2605.12345v1" → "2605.12345"
    const idMatch = rawId.match(/\/abs\/(\d{4}\.\d{4,6})(v\d+)?$/);
    if (!idMatch) {
      console.warn(`[arxiv-fetcher] Dropping entry: cannot parse arxivId from id="${rawId}"`);
      continue;
    }
    const baseId = idMatch[1];
    const versionSuffix = idMatch[2] ?? '';
    const arxivId = baseId + versionSuffix; // e.g. "2605.12345v1"

    // --- title ---
    const rawTitle = entry.title;
    const title = typeof rawTitle === 'string' ? rawTitle.trim() : (rawTitle != null ? String(rawTitle).trim() : '');
    if (!title) {
      console.warn(`[arxiv-fetcher] Dropping entry ${arxivId}: missing <title>`);
      continue;
    }

    // --- summary (abstract) ---
    const rawSummary = entry.summary;
    if (rawSummary == null || rawSummary === '') {
      console.warn(`[arxiv-fetcher] Dropping entry ${arxivId}: missing <summary>`);
      continue;
    }
    const abstract = String(rawSummary).trim();

    // --- published / updated ---
    const rawPublished = entry.published;
    const rawUpdated = entry.updated;
    if (!rawPublished || !rawUpdated) {
      console.warn(`[arxiv-fetcher] Dropping entry ${arxivId}: missing <published> or <updated>`);
      continue;
    }
    const publishedAt = String(rawPublished).trim();
    const updatedAt = String(rawUpdated).trim();

    // --- authors ---
    const rawAuthor = entry.author;
    const authorArr = rawAuthor == null ? [] : (Array.isArray(rawAuthor) ? rawAuthor : [rawAuthor]);
    const authors: string[] = authorArr
      .map((a: unknown) => {
        if (typeof a === 'object' && a !== null && 'name' in a) {
          return String((a as Record<string, unknown>).name).trim();
        }
        return '';
      })
      .filter(Boolean);

    // --- categories ---
    const rawCategory = entry.category;
    const categoryArr = rawCategory == null ? [] : (Array.isArray(rawCategory) ? rawCategory : [rawCategory]);
    const categories: string[] = categoryArr
      .map((c: unknown) => {
        if (typeof c === 'object' && c !== null && '@_term' in c) {
          return String((c as Record<string, unknown>)['@_term']).trim();
        }
        return '';
      })
      .filter(Boolean);

    // --- links ---
    const rawLink = entry.link;
    const linkArr = rawLink == null ? [] : (Array.isArray(rawLink) ? rawLink : [rawLink]);
    let pdfUrl = '';
    let absUrl = '';
    for (const l of linkArr) {
      if (typeof l === 'object' && l !== null) {
        const lObj = l as Record<string, unknown>;
        const rel = String(lObj['@_rel'] ?? '');
        const href = String(lObj['@_href'] ?? '');
        const title = String(lObj['@_title'] ?? '');
        if (title === 'pdf' || rel === 'related') {
          // Normalise PDF URL: ensure it ends with .pdf
          pdfUrl = href.endsWith('.pdf') ? href : href + '.pdf';
        } else if (rel === 'alternate') {
          absUrl = href;
        }
      }
    }
    // Fallback: construct URLs from baseId
    if (!absUrl) absUrl = `http://arxiv.org/abs/${arxivId}`;
    if (!pdfUrl) pdfUrl = `http://arxiv.org/pdf/${arxivId}.pdf`;

    papers.push({
      arxivId,
      title,
      authors,
      abstract,
      categories,
      publishedAt,
      updatedAt,
      pdfUrl,
      absUrl,
    });
  }

  return papers;
}

/**
 * Deduplicate by base arxivId (strip version), keeping the entry with the most recent updatedAt.
 */
function deduplicate(papers: ArxivPaper[]): ArxivPaper[] {
  const map = new Map<string, ArxivPaper>();
  for (const paper of papers) {
    const baseId = paper.arxivId.replace(/v\d+$/, '');
    const existing = map.get(baseId);
    if (!existing || paper.updatedAt > existing.updatedAt) {
      map.set(baseId, paper);
    }
  }
  return Array.from(map.values());
}

// ---------------------------------------------------------------------------
// createFetcher
// ---------------------------------------------------------------------------

export function createFetcher(opts?: FetcherOptions): Fetcher {
  const baseUrl = opts?.baseUrl ?? DEFAULT_BASE_URL;
  const maxResultsPerRequest = opts?.maxResultsPerRequest ?? DEFAULT_MAX_RESULTS;
  const cacheDir = opts?.cacheDir ?? DEFAULT_CACHE_DIR;
  const noCache = opts?.noCache ?? false;
  const timeoutMs = opts?.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const retryAttempts = opts?.retryAttempts ?? DEFAULT_RETRY_ATTEMPTS;
  const interPageSleepMs = opts?.interPageSleepMs ?? INTER_PAGE_SLEEP_MS;
  const egressCtx = opts?.ctx;

  // Allow tests to inject a custom fetch function via a symbol on globalThis
  // (not part of the public API; only used in tests).
  function getFetch(): typeof fetch {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (globalThis as any).__arxivFetchOverride ?? fetch;
  }

  async function fetchPage(
    searchQuery: string,
    start: number,
  ): Promise<{ xml: string; url: string }> {
    const params = new URLSearchParams({
      start: String(start),
      max_results: String(maxResultsPerRequest),
      sortBy: 'submittedDate',
      sortOrder: 'descending',
    });
    // arxiv API treats `+` as logical OR in search_query and `%2B` as a literal plus.
    // URLSearchParams encodes `+` as `%2B`, breaking multi-category queries; encode the
    // rest of the query but restore `+` so the OR semantics survive.
    const safeQuery = encodeURIComponent(searchQuery).replace(/%2B/g, '+');
    const url = `${baseUrl}?search_query=${safeQuery}&${params.toString()}`;
    // Tier-E egress gate (no-op when ctx is undefined). Hoisted BEFORE the
    // network request so an EgressContextDenied surfaces before any bytes leave.
    ensureEgressAllowed(egressCtx, 'scan-arxiv/fetcher', 'fetch', url);
    const xml = await fetchWithRetry(url, timeoutMs, retryAttempts, getFetch());
    return { xml, url };
  }

  function getCachedXml(key: string): string | null {
    if (noCache) return null;
    const path = join(cacheDir, `${key}.xml`);
    if (!existsSync(path)) return null;
    try {
      const stat = statSync(path);
      if (Date.now() - stat.mtimeMs > CACHE_TTL_MS) return null;
      return readFileSync(path, 'utf8');
    } catch {
      return null;
    }
  }

  function setCachedXml(key: string, xml: string): void {
    if (noCache) return;
    try {
      if (!existsSync(cacheDir)) mkdirSync(cacheDir, { recursive: true });
      writeFileSync(join(cacheDir, `${key}.xml`), xml, 'utf8');
    } catch (err) {
      console.warn(`[arxiv-fetcher] Cache write failed: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  // Pull every paper one category has inside [windowStart, windowEnd].
  //
  // The query carries a `submittedDate` range, so the listing starts AT the
  // window instead of at "today". Without it a scan of any month older than
  // the newest ~10K papers of a category pages through later months, hits
  // arxiv's start=10000 cap, and returns nothing for the month it was asked
  // for. A window that itself holds more than the cap is split in half and
  // each half fetched on its own budget.
  async function fetchWindow(
    month: string,
    category: string,
    windowStart: Date,
    windowEnd: Date,
    pace: Pace,
  ): Promise<ArxivPaper[]> {
    const fromStamp = arxivDateStamp(windowStart);
    const toStamp = arxivDateStamp(windowEnd);
    const windowTag = `${fromStamp}-${toStamp}`;
    const searchQuery = `cat:${category}+AND+submittedDate:[${fromStamp}+TO+${toStamp}]`;
    const collected: ArxivPaper[] = [];
    let total: number | null = null;
    let page = 0;

    for (;;) {
      const key = cacheKey(month, [category], page, windowTag);
      let xml = getCachedXml(key);
      let url = `${baseUrl} (cached page ${page})`;
      let pagePapers: ArxivPaper[] = [];
      let pageTotal: number | null = null;

      if (xml !== null) {
        pagePapers = parseAtomXml(xml, url);
        pageTotal = parseTotalResults(xml);
      } else {
        let softEof = false;
        // An empty page while the feed says more results exist is an arxiv
        // hiccup, not the end of the listing: ask again before believing it.
        for (let attempt = 0; attempt <= EMPTY_PAGE_RETRIES; attempt++) {
          try {
            // Pause before every request of this run except the very first,
            // whichever page, window or category it belongs to.
            if (pace.requests > 0) await sleep(interPageSleepMs);
            pace.requests++;
            const result = await fetchPage(searchQuery, page * maxResultsPerRequest);
            xml = result.xml;
            url = result.url;
          } catch (err) {
            // Past page 0 an HTTP failure ends this window with what we have
            // (reported below as INCOMPLETE) rather than killing the run.
            if (page > 0) {
              const msg = err instanceof Error ? err.message : String(err);
              console.warn(
                `[arxiv-fetcher] category=${category} window=${windowTag} page=${page} aborting pagination: ${msg.slice(0, 200)}`,
              );
              softEof = true;
              break;
            }
            throw err;
          }
          pagePapers = parseAtomXml(xml, url);
          pageTotal = parseTotalResults(xml);
          const expected = pageTotal ?? total ?? 0;
          if (pagePapers.length > 0 || page * maxResultsPerRequest >= expected) break;
        }
        if (softEof || xml === null) break;
        // Cache only a page that is complete for its position: a full page, or
        // one carrying everything the feed says is left. An empty or short page
        // while results remain is an arxiv hiccup, and a cached hiccup would
        // hide those papers for the whole TTL.
        const expected = pageTotal ?? total ?? 0;
        const remaining = expected - page * maxResultsPerRequest;
        if (countEntries(xml) >= Math.min(maxResultsPerRequest, remaining)) {
          setCachedXml(key, xml);
        }
      }

      if (page === 0) {
        total = pageTotal;
        const span = windowEnd.getTime() - windowStart.getTime();
        if (total !== null && total > ARXIV_PAGINATION_CAP && span >= MIN_SPLIT_WINDOW_MS) {
          const mid = new Date(
            Math.floor((windowStart.getTime() + windowEnd.getTime()) / 2 / 60_000) * 60_000,
          );
          console.log(
            `[arxiv-fetcher] category=${category} window=${windowTag} total=${total} exceeds the ${ARXIV_PAGINATION_CAP} pagination cap; splitting`,
          );
          const older = await fetchWindow(month, category, windowStart, mid, pace);
          const newer = await fetchWindow(month, category, new Date(mid.getTime() + 60_000), windowEnd, pace);
          return [...older, ...newer];
        }
      }

      console.log(
        `[arxiv-fetcher] category=${category} window=${windowTag} page=${page} results=${pagePapers.length}`,
      );
      collected.push(...pagePapers);

      const fullPage = pagePapers.length >= maxResultsPerRequest;
      const moreByTotal = total !== null && (page + 1) * maxResultsPerRequest < total;
      if (pagePapers.length === 0 || !(fullPage || moreByTotal)) break;
      page++;
    }

    if (total !== null && collected.length < total) {
      console.warn(
        `[arxiv-fetcher] INCOMPLETE category=${category} window=${windowTag} fetched=${collected.length} totalResults=${total}`,
      );
    }
    return collected;
  }

  // Pull all papers for ONE category (which may itself be a wildcard like
  // "cs.*") for the month. The date filter below is a second line of defence
  // behind the query's submittedDate range.
  async function fetchOneCategory(
    month: string,
    category: string,
    pace: Pace,
  ): Promise<ArxivPaper[]> {
    const { start: monthStart, end: monthEnd } = monthBounds(month);
    const allPapers = await fetchWindow(month, category, monthStart, monthEnd, pace);
    return allPapers.filter((p) => {
      const pub = new Date(p.publishedAt);
      return pub >= monthStart && pub <= monthEnd;
    });
  }

  return {
    async fetchMonth(month: string, categories: string[]): Promise<ArxivPaper[]> {
      // arxiv API has a 10K-result pagination cap per query; combining many
      // categories with +OR+ trips this. Fetch each category as its own
      // query and merge — each gets its own 10K budget. The cache key is
      // per-category so re-runs reuse partial results cleanly.
      const merged: ArxivPaper[] = [];
      const pace: Pace = { requests: 0 };
      for (const cat of categories) {
        const subset = await fetchOneCategory(month, cat, pace);
        merged.push(...subset);
      }

      // Deduplicate by base arxivId (a paper cross-listed under cs.AI and
      // cs.LG would otherwise appear twice).
      const deduped = deduplicate(merged);

      // Sort by publishedAt ASC for stable downstream ordering
      deduped.sort((a, b) => a.publishedAt.localeCompare(b.publishedAt));

      console.log(
        `[arxiv-fetcher] month=${month} categories=${categories.length} fetched=${merged.length} deduped=${deduped.length}`,
      );

      return deduped;
    },
  };
}
