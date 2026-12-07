import type { TocEntry } from '../types.js';

/** Regex to match opening heading tags h1-h6, their attributes and their content. */
const HEADING_RE = /<h([1-6])([^>]*)>([\s\S]*?)<\/h\1>/gi;

/** Regex to read an id attribute from a heading tag's attribute text. */
const ID_ATTR_RE = /(?:^|\s)id="([^"]*)"/i;

/** Regex to strip HTML tags from heading content. */
const STRIP_TAGS_RE = /<[^>]+>/g;

/**
 * Slugify text for use as an HTML id attribute.
 *
 * Lowercase, replace spaces/non-alphanum with hyphens,
 * collapse runs, trim leading/trailing hyphens.
 */
function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-|-$/g, '');
}

/** Entities marked emits when it escapes text, mapped back to characters. */
const BASIC_ENTITIES: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
};

/**
 * Plain text of a heading's inner HTML, used to derive its id:
 * tags stripped, basic entities decoded, whitespace trimmed.
 */
export function headingPlainText(innerHtml: string): string {
  return innerHtml
    .replace(STRIP_TAGS_RE, '')
    .replace(/&(?:amp|lt|gt|quot|#39);/g, (e) => BASIC_ENTITIES[e] ?? e)
    .trim();
}

/**
 * Create a heading id allocator for one document.
 *
 * Each call slugifies the given plain text; a repeated slug gets
 * `-1`, `-2`, etc. appended. The markdown renderer and `extractToc`
 * use the same rule so heading ids and TOC links agree.
 */
export function createHeadingIdAllocator(): (text: string) => string {
  const idCounts = new Map<string, number>();
  return (text: string): string => {
    const base = slugify(text);
    const count = idCounts.get(base) ?? 0;
    idCounts.set(base, count + 1);
    return count > 0 ? `${base}-${count}` : base;
  };
}

/**
 * Extract a table of contents from an HTML string.
 *
 * Parses `<h1>` through `<h6>` tags, generates slugified IDs,
 * and handles duplicate headings by appending `-1`, `-2`, etc.
 * A heading that already carries an id attribute keeps that id.
 */
export function extractToc(html: string): TocEntry[] {
  const entries: TocEntry[] = [];
  const allocateId = createHeadingIdAllocator();

  let match: RegExpExecArray | null;
  // Reset regex state
  HEADING_RE.lastIndex = 0;

  while ((match = HEADING_RE.exec(html)) !== null) {
    const level = parseInt(match[1], 10);
    const attrs = match[2];
    const rawContent = match[3];

    // Strip nested HTML tags to get plain text
    const text = rawContent.replace(STRIP_TAGS_RE, '').trim();

    // Use the heading's own id when it has one, else generate a unique id
    const existingId = ID_ATTR_RE.exec(attrs)?.[1];
    const id = existingId ?? allocateId(headingPlainText(rawContent));

    entries.push({ level, text, id });
  }

  return entries;
}
