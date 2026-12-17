/**
 * CollegeLoader -- progressive disclosure loader for the College Structure.
 *
 * Loads department content at three tiers:
 *   - Summary (~3K tokens) -- always loaded, lightweight overview
 *   - Active (~12K tokens) -- on demand per wing, full concept content
 *   - Deep (~50K+ tokens) -- on explicit request, reference material
 *
 * Departments are auto-discovered from the filesystem -- adding a new
 * department directory with a DEPARTMENT.md makes it discoverable
 * without any framework code changes (COLL-05).
 *
 * @module college/college-loader
 */

import { readFileSync, readdirSync, existsSync, statSync, type Dirent } from 'node:fs';
import { join, basename, relative, sep, type PlatformPath } from 'node:path';
import type {
  RosettaConcept,
  DepartmentWing,
  TokenBudgetConfig,
  ComplexPosition,
} from '../rosetta-core/types.js';
import { ConceptRegistry } from '../rosetta-core/concept-registry.js';
import type { DepartmentSummary, WingContent, DeepReference, TrySessionListing } from './types.js';
import { countTokens, truncateToTokenBudget } from './token-counter.js';
import { readConceptSource, readTrySessionSource } from './source-reader.js';

// ─── Concept Source Extraction ───────────────────────────────────────────────

const FORBIDDEN_TOKEN =
  /\b(require|process|globalThis|global|eval|Function|import|module|exports|constructor|prototype|window|self|document|arguments|__proto__|await|async|new|delete|void|typeof|class|function|return|const|let|var|do|while|for|if|else|switch|throw|try|with)\b/;
const SAFE_RHS = /^[\sA-Za-z0-9_.+\-*/(),]+$/;
const SAFE_BLOCK = /^[\sA-Za-z0-9_.+\-*/(),:]+$/;
const MATH_MEMBERS = new Set(Object.getOwnPropertyNames(Math));
const NAME_RE = /(?<![\w$.])[A-Za-z_$][\w$]*(?:\s*\.\s*[A-Za-z_$][\w$]*)*/g;
const OBJECT_KEY_RE = /(?<![\w$.])[A-Za-z_$][\w$]*\s*:/g;

/**
 * True when every name in `expr` is an earlier local const or a direct
 * `Math.<member>` reference. Anything else (another global, a property chain
 * off a Math member) is outside the arithmetic grammar.
 */
function usesOnlyKnownNames(expr: string, locals: ReadonlySet<string>): boolean {
  for (const m of expr.matchAll(NAME_RE)) {
    const parts = m[0].split('.').map((s) => s.trim());
    if (parts.length === 1 && locals.has(parts[0])) continue;
    if (parts.length === 2 && parts[0] === 'Math' && MATH_MEMBERS.has(parts[1])) continue;
    return false;
  }
  return true;
}

/**
 * Extract the Complex Plane position by evaluating the numeric
 * `complexPlanePosition` object literal. Handles both inline-literal positions
 * and positions computed from top-level `const` declarations (e.g.
 * `const real = radius * Math.cos(theta)`). Before evaluation every expression
 * must pass the character allow-list and may name only `Math.<member>` and
 * earlier accepted local consts; a const outside that grammar is dropped
 * unevaluated. Returns undefined when the source cannot be parsed within the
 * allow-listed grammar.
 */
function extractComplexPlanePosition(content: string): ComplexPosition | undefined {
  const blockMatch = content.match(/complexPlanePosition:\s*\{([^{}]*)\}/);
  if (!blockMatch) return undefined;
  const block = blockMatch[1];
  if (!SAFE_BLOCK.test(block) || FORBIDDEN_TOKEN.test(block)) return undefined;

  const constLines: string[] = [];
  const locals = new Set<string>();
  const constRe = /const\s+([A-Za-z_$][\w$]*)\s*=\s*([^;]+);/g;
  let cm: RegExpExecArray | null;
  while ((cm = constRe.exec(content)) !== null) {
    const name = cm[1];
    const rhs = cm[2].trim();
    if (!SAFE_RHS.test(rhs) || FORBIDDEN_TOKEN.test(rhs)) continue;
    if (!usesOnlyKnownNames(rhs, locals)) continue;
    constLines.push(`const ${name} = ${rhs};`);
    locals.add(name);
  }
  if (!usesOnlyKnownNames(block.replace(OBJECT_KEY_RE, ' '), locals)) return undefined;

  try {
    const body = `"use strict";\n${constLines.join('\n')}\nreturn ({${block}});`;
    // eslint-disable-next-line no-new-func
    const fn = new Function('Math', body) as (m: typeof Math) => unknown;
    const pos = fn(Math) as Partial<ComplexPosition> | null;
    if (
      pos &&
      typeof pos.real === 'number' &&
      typeof pos.imaginary === 'number' &&
      typeof pos.magnitude === 'number' &&
      typeof pos.angle === 'number' &&
      Number.isFinite(pos.real) &&
      Number.isFinite(pos.imaginary) &&
      Number.isFinite(pos.magnitude) &&
      Number.isFinite(pos.angle)
    ) {
      return {
        real: pos.real,
        imaginary: pos.imaginary,
        magnitude: pos.magnitude,
        angle: pos.angle,
      };
    }
  } catch {
    // Non-conforming source -- degrade to no position.
  }
  return undefined;
}

// ─── Error Classes ───────────────────────────────────────────────────────────

export class DepartmentNotFoundError extends Error {
  constructor(id: string) {
    super(`Department not found: '${id}'`);
    this.name = 'DepartmentNotFoundError';
  }
}

export class WingNotFoundError extends Error {
  constructor(deptId: string, wingId: string) {
    super(`Wing '${wingId}' not found in department '${deptId}'`);
    this.name = 'WingNotFoundError';
  }
}

// ─── Wing Lines & Concept Files ──────────────────────────────────────────────

/** Separators between a wing's name and its description, earliest wins. */
const WING_SEPARATORS = [' -- ', ' — ', ' – '];

/** Slug used as a wing id: lowercase, non-alphanumerics collapsed to '-'. */
function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

/**
 * Parse one `## Wings` list item: an optional `1.` number, the wing name,
 * then a description after the earliest of ` -- `, ` — ` or ` – `.
 */
function parseWingLine(text: string): { id: string; name: string; description: string } {
  const numbered = text.match(/^\d+\.\s*(.*)/);
  const clean = (numbered ? numbered[1] : text).trim();
  let cut = -1;
  let sepLen = 0;
  for (const sep of WING_SEPARATORS) {
    const i = clean.indexOf(sep);
    if (i >= 0 && (cut < 0 || i < cut)) {
      cut = i;
      sepLen = sep.length;
    }
  }
  const name = (cut >= 0 ? clean.slice(0, cut) : clean).replace(/\*\*/g, '').trim();
  const description = cut >= 0 ? clean.slice(cut + sepLen).trim() : '';
  return { id: slugify(name), name, description };
}

/** True for a concept source file: `.ts`, not a test, barrel or department aggregate. */
function isConceptFileName(name: string): boolean {
  return (
    name.endsWith('.ts') &&
    !name.endsWith('.test.ts') &&
    name !== 'index.ts' &&
    !name.endsWith('-department.ts')
  );
}

/** Name of the optional wing-assignment file beside DEPARTMENT.md. */
export const WING_MAP_FILE = 'wing-map.json';

/**
 * Declared wing membership, read from `wing-map.json`. Values are wing ids
 * (the slug of a `## Wings` entry). Use it where directory names cannot say
 * which wing a concept belongs to: a flat `concepts/` root, or directories
 * named for a sub-topic rather than a wing.
 */
export interface WingMap {
  /** `concepts/` subdirectory -> wing id; overrides name matching. */
  directories?: Record<string, string>;
  /** Concept file path under `concepts/`, without `.ts` -> wing id; overrides its directory. */
  files?: Record<string, string>;
}

/** The path functions sortConceptPaths uses; a test passes `path.win32`. */
type PathApi = Pick<PlatformPath, 'relative' | 'sep'>;

/**
 * Sort concept file paths by their path under `root` written with '/'.
 * The order decides a wing's last member and which concepts a budgeted wing
 * load leaves out, so it must be the same on every platform. Sorting the
 * joined paths compares the separator itself, and digits and capitals sort
 * after '/' but before '\': `power/a.ts` sorts before `power2/b.ts` on
 * Linux and after it on Windows.
 */
export function sortConceptPaths(
  paths: readonly string[],
  root: string,
  pathApi: PathApi = { relative, sep },
): string[] {
  const keyed = paths.map((p) => ({ p, key: pathApi.relative(root, p).split(pathApi.sep).join('/') }));
  keyed.sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
  return keyed.map((k) => k.p);
}

/** Concept source files under `root`, recursively, in sortConceptPaths order. */
function walkConceptDir(root: string): string[] {
  const out: string[] = [];
  if (!existsSync(root)) return out;
  const stack: string[] = [root];
  while (stack.length > 0) {
    const dir = stack.pop()!;
    let entries: Dirent[];
    try {
      entries = readdirSync(dir, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      const p = join(dir, entry.name);
      if (entry.isDirectory()) stack.push(p);
      else if (entry.isFile() && isConceptFileName(entry.name)) out.push(p);
    }
  }
  return sortConceptPaths(out, root);
}

/**
 * Map each wing to the `concepts/` subdirectories that hold its concepts.
 *
 * A directory named exactly as the wing id matches first. Otherwise a
 * directory matches a wing when every token of the directory name appears in
 * the wing id (`economic-organization` matches `economic-organization-markets`);
 * a directory token of four or more letters also matches a wing token it
 * begins (`patterns-algebra` matches `patterns-algebraic-thinking`).
 * A directory that matches several wings goes to the one with the fewest
 * extra tokens and stays unassigned on a tie. Directories matching no wing,
 * and concepts sitting directly in `concepts/`, are unassigned.
 */
function tokenIn(token: string, wingTokens: Set<string>): boolean {
  if (wingTokens.has(token)) return true;
  if (token.length < 4) return false;
  for (const w of wingTokens) if (w.startsWith(token)) return true;
  return false;
}

export function resolveWingDirectories(
  wingIds: string[],
  conceptDirs: string[],
): Map<string, string[]> {
  const result = new Map<string, string[]>(wingIds.map((id) => [id, []]));
  const wingTokens = new Map(wingIds.map((id) => [id, new Set(id.split('-').filter(Boolean))]));
  for (const dir of [...conceptDirs].sort()) {
    if (result.has(dir)) {
      result.get(dir)!.push(dir);
      continue;
    }
    const tokens = dir.split('-').filter(Boolean);
    let best: string | undefined;
    let bestExtra = Infinity;
    let tie = false;
    for (const id of wingIds) {
      const wt = wingTokens.get(id)!;
      if (!tokens.every((t) => tokenIn(t, wt))) continue;
      const extra = wt.size - tokens.length;
      if (extra < bestExtra) {
        best = id;
        bestExtra = extra;
        tie = false;
      } else if (extra === bestExtra) {
        tie = true;
      }
    }
    if (best && !tie) result.get(best)!.push(dir);
  }
  return result;
}

// ─── Department Markdown Parser ──────────────────────────────────────────────

interface ParsedDepartment {
  name: string;
  domain: string;
  description: string;
  wings: Array<{ id: string; name: string; description: string }>;
  entryPoint: string;
  rawContent: string;
}

/**
 * Parse a DEPARTMENT.md file into structured department metadata.
 */
function parseDepartmentMd(content: string): ParsedDepartment {
  const lines = content.split('\n');
  let name = '';
  let domain = '';
  let entryPoint = '';
  const wings: Array<{ id: string; name: string; description: string }> = [];

  let section = '';

  for (const line of lines) {
    const trimmed = line.trim();

    // Parse title
    if (trimmed.startsWith('# ') && !name) {
      name = trimmed.slice(2).trim();
      continue;
    }

    // Parse domain
    if (trimmed.startsWith('**Domain:**')) {
      domain = trimmed.replace('**Domain:**', '').trim();
      continue;
    }

    // Track section headers
    if (trimmed.startsWith('## ')) {
      section = trimmed.slice(3).trim().toLowerCase();
      continue;
    }

    // Parse wings
    if (section === 'wings' && trimmed.startsWith('- ')) {
      wings.push(parseWingLine(trimmed.slice(2)));
      continue;
    }

    // Parse entry point
    if (section === 'entry point' && trimmed && !trimmed.startsWith('#')) {
      // The entry point is the first token of the line (a concept id, with
      // optional backticks); any prose after it is commentary.
      entryPoint = trimmed.split(/\s+/)[0].replace(/^`+|`+$/g, '');
      section = ''; // Only take the first non-empty line
      continue;
    }
  }

  // Build description from non-structural lines between title and first section
  const descLines: string[] = [];
  let inPreamble = false;
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('# ') && !inPreamble) {
      inPreamble = true;
      continue;
    }
    if (inPreamble) {
      if (trimmed.startsWith('## ')) break;
      if (trimmed.startsWith('**Domain:**') || trimmed.startsWith('**Source:**') || trimmed.startsWith('**Status:**') || trimmed.startsWith('**Purpose:**')) continue;
      if (trimmed) descLines.push(trimmed);
    }
  }

  return {
    name,
    domain: domain || name.toLowerCase().replace(/\s+/g, '-'),
    description: descLines.join(' '),
    wings,
    entryPoint,
    rawContent: content,
  };
}

// ─── CollegeLoader ───────────────────────────────────────────────────────────

export class CollegeLoader {
  private basePath: string;
  private defaultBudget: TokenBudgetConfig = {
    summaryLimit: 3000,
    activeLimit: 12000,
    deepLimit: 50000,
  };

  constructor(basePath: string = '.college/departments') {
    this.basePath = basePath;
  }

  /**
   * List all discovered department IDs from the filesystem.
   *
   * Scans basePath for directories containing DEPARTMENT.md.
   * No hardcoded department list -- new departments are auto-discovered.
   */
  listDepartments(): string[] {
    if (!existsSync(this.basePath)) return [];

    return readdirSync(this.basePath)
      .filter((entry) => {
        const entryPath = join(this.basePath, entry);
        return (
          statSync(entryPath).isDirectory() &&
          existsSync(join(entryPath, 'DEPARTMENT.md'))
        );
      })
      .sort();
  }

  /**
   * Load summary tier (<3K tokens) for a department.
   *
   * Reads DEPARTMENT.md, parses wings, counts concepts per wing (through the
   * wing's resolved `concepts/` subdirectories), counts every concept in the
   * department, lists try-sessions, and enforces the summaryLimit token
   * budget. When the budget is tight the description is shortened first and
   * the try-session list is cut to what fits; `trySessionCount` always holds
   * the full count.
   */
  async loadSummary(departmentId: string): Promise<DepartmentSummary> {
    const deptPath = join(this.basePath, departmentId);
    const deptMdPath = join(deptPath, 'DEPARTMENT.md');

    if (!existsSync(deptMdPath)) {
      throw new DepartmentNotFoundError(departmentId);
    }

    const content = readFileSync(deptMdPath, 'utf-8');
    const parsed = parseDepartmentMd(content);

    const filesByWing = this.wingFiles(deptPath, parsed.wings.map((w) => w.id));
    const wingsWithCounts = parsed.wings.map((w) => ({
      ...w,
      conceptCount: filesByWing.get(w.id)?.length ?? 0,
    }));
    const conceptCount = walkConceptDir(join(deptPath, 'concepts')).length;
    const assigned = wingsWithCounts.reduce((acc, w) => acc + w.conceptCount, 0);

    const allSessions = this.listTrySessions(departmentId);

    // Token budget: name and wings are fixed, the description yields first,
    // then try-session lines are listed while they fit.
    const limit = this.defaultBudget.summaryLimit;
    const fixedText = [
      parsed.name,
      ...wingsWithCounts.map((w) => `${w.name}: ${w.description} (${w.conceptCount} concepts)`),
    ].join('\n');
    let description = parsed.description;
    const fixedTokens = countTokens(fixedText);
    if (countTokens(`${fixedText}\n${description}`) > limit) {
      const room = Math.max(0, limit - fixedTokens - 1);
      description = room > 0 ? truncateToTokenBudget(description, room).content : '';
    }
    let text = `${fixedText}\n${description}`;
    const trySessions: DepartmentSummary['trySessions'] = [];
    for (const s of allSessions) {
      const line = `\n${s.name} (${s.estimatedDuration})`;
      if (countTokens(text + line) > limit) break;
      text += line;
      trySessions.push({ id: s.id, name: s.name, estimatedDuration: s.estimatedDuration });
    }

    return {
      id: departmentId,
      name: parsed.name,
      description,
      wings: wingsWithCounts,
      entryPoint: parsed.entryPoint,
      trySessions,
      trySessionCount: allSessions.length,
      conceptCount,
      unassignedConceptCount: Math.max(0, conceptCount - assigned),
      tokenCost: countTokens(text),
    };
  }

  /**
   * List every try-session in a department's `try-sessions/` directory,
   * sorted by file name. JSON sessions are parsed; TypeScript sessions are
   * read as text (never executed). `file` is the name `loadSession` resolves.
   */
  listTrySessions(departmentId: string): TrySessionListing[] {
    const dir = join(this.basePath, departmentId, 'try-sessions');
    if (!existsSync(dir)) return [];
    const out: TrySessionListing[] = [];
    for (const file of readdirSync(dir).sort()) {
      const full = join(dir, file);
      if (file.endsWith('.json')) {
        try {
          const data = JSON.parse(readFileSync(full, 'utf-8'));
          const stem = basename(file, '.json');
          out.push({
            id: data.id || stem,
            name: data.title || data.name || stem,
            estimatedDuration: data.estimatedMinutes
              ? `${data.estimatedMinutes} min`
              : data.estimatedDuration || 'unknown',
            file: stem,
          });
        } catch {
          // Skip unparseable sessions
        }
      } else if (file.endsWith('.ts') && !file.endsWith('.test.ts') && file !== 'index.ts') {
        let source: string;
        try {
          source = readFileSync(full, 'utf-8');
        } catch {
          continue;
        }
        const stem = basename(file, '.ts');
        for (const s of readTrySessionSource(source)) {
          out.push({
            id: s.id,
            name: s.title || stem,
            estimatedDuration: s.estimatedMinutes ? `${s.estimatedMinutes} min` : 'unknown',
            file: stem,
          });
        }
      }
    }
    return out;
  }

  /**
   * Load wing at active tier (<12K tokens).
   *
   * Reads concept files from the wing's resolved `concepts/` subdirectories.
   * Concepts are listed in file order until the activeLimit budget is
   * reached; `truncated` reports whether any were left out.
   */
  async loadWing(departmentId: string, wingId: string): Promise<WingContent> {
    const deptPath = join(this.basePath, departmentId);
    const deptMdPath = join(deptPath, 'DEPARTMENT.md');

    if (!existsSync(deptMdPath)) {
      throw new DepartmentNotFoundError(departmentId);
    }

    const content = readFileSync(deptMdPath, 'utf-8');
    const parsed = parseDepartmentMd(content);
    const wingDef = parsed.wings.find((w) => w.id === wingId);

    if (!wingDef) {
      throw new WingNotFoundError(departmentId, wingId);
    }

    const files = this.wingFiles(deptPath, parsed.wings.map((w) => w.id)).get(wingId) ?? [];

    const limit = this.defaultBudget.activeLimit;
    const concepts: RosettaConcept[] = [];
    let tokenCost = countTokens(wingDef.description);
    let truncated = false;
    for (const filePath of files) {
      let concept: RosettaConcept | null = null;
      try {
        concept = this.parseConceptFile(readFileSync(filePath, 'utf-8'), basename(filePath));
      } catch {
        // Skip unparseable concept files
      }
      if (!concept) continue;
      const cost = countTokens(`${concept.name}: ${concept.description}\n`);
      if (tokenCost + cost > limit) {
        truncated = true;
        break;
      }
      concepts.push(concept);
      tokenCost += cost;
    }

    const wing: DepartmentWing = {
      id: wingDef.id,
      name: wingDef.name,
      description: wingDef.description,
      concepts: concepts.map((c) => c.id),
    };

    return {
      departmentId,
      wing,
      concepts,
      truncated,
      tokenCost,
    };
  }

  /**
   * Whether a department is a test fixture (`**Status:** Fixture` in its
   * DEPARTMENT.md). Fixtures stay loadable for tests and exploration;
   * `college list` and `college doctor` leave them out.
   */
  isFixture(departmentId: string): boolean {
    const deptMdPath = join(this.basePath, departmentId, 'DEPARTMENT.md');
    if (!existsSync(deptMdPath)) return false;
    const status = readFileSync(deptMdPath, 'utf-8').match(/^\*\*Status:\*\*\s*(\S+)/m);
    return status !== null && status[1].toLowerCase() === 'fixture';
  }

  /**
   * Every concept id in each wing, in file order, with no token budget.
   * loadWing stops at the active-tier budget, so ask this method, not
   * loadWing, which wing holds a concept.
   */
  listWingMembers(departmentId: string): Map<string, string[]> {
    const deptPath = join(this.basePath, departmentId);
    const deptMdPath = join(deptPath, 'DEPARTMENT.md');
    if (!existsSync(deptMdPath)) {
      throw new DepartmentNotFoundError(departmentId);
    }
    const parsed = parseDepartmentMd(readFileSync(deptMdPath, 'utf-8'));
    const members = new Map<string, string[]>();
    for (const [wing, files] of this.wingFiles(deptPath, parsed.wings.map((w) => w.id))) {
      const ids: string[] = [];
      for (const f of files) {
        try {
          const c = this.parseConceptFile(readFileSync(f, 'utf-8'), basename(f));
          if (c) ids.push(c.id);
        } catch {
          // Skip unreadable files
        }
      }
      members.set(wing, ids);
    }
    return members;
  }

  /**
   * Load every concept in a department, wherever it sits under `concepts/`
   * (wing subdirectories or the flat root). Unparseable files are skipped.
   */
  loadDepartmentConcepts(departmentId: string): RosettaConcept[] {
    const deptPath = join(this.basePath, departmentId);
    if (!existsSync(join(deptPath, 'DEPARTMENT.md'))) {
      throw new DepartmentNotFoundError(departmentId);
    }
    const concepts: RosettaConcept[] = [];
    for (const file of walkConceptDir(join(deptPath, 'concepts'))) {
      try {
        const concept = this.parseConceptFile(readFileSync(file, 'utf-8'), basename(file));
        if (concept) concepts.push(concept);
      } catch {
        // Skip unreadable files
      }
    }
    return concepts;
  }

  /**
   * Load deep reference material (on explicit request).
   *
   * Reads from references/ directory. No token truncation for deep tier,
   * but reports tokenCost.
   */
  async loadDeep(departmentId: string, topic: string): Promise<DeepReference> {
    const deptPath = join(this.basePath, departmentId);

    if (!existsSync(join(deptPath, 'DEPARTMENT.md'))) {
      throw new DepartmentNotFoundError(departmentId);
    }

    const refPath = join(deptPath, 'references', `${topic}.md`);

    if (!existsSync(refPath)) {
      return {
        departmentId,
        topic,
        content: `No deep reference available for '${topic}'. This topic has no deep reference available yet.`,
        relatedConcepts: [],
        tokenCost: countTokens(`no deep reference available for '${topic}'`),
      };
    }

    const refContent = readFileSync(refPath, 'utf-8');

    // Related concepts: the ids that open the bullets of the page's
    // '## Cross-References' list (CONCEPT-AUTHORING.md §8). Pages with no such
    // ids fall back to every hyphenated word, which also catches ordinary words.
    const relatedConcepts: string[] = [];
    const xref = refContent.split(/\n## Cross-References\n/)[1];
    if (xref !== undefined) {
      for (const line of xref.split('\n')) {
        if (/^#{1,6} /.test(line)) break;
        const item = line.match(/^- `?([a-z0-9][a-z0-9.]*-[a-z0-9.-]*)`?(?:\s|$)/);
        if (item && !relatedConcepts.includes(item[1])) relatedConcepts.push(item[1]);
      }
    }
    if (relatedConcepts.length === 0) {
      const matches = refContent.match(/\b[a-z]+-[a-z-]+\b/g);
      if (matches) relatedConcepts.push(...new Set(matches));
    }

    return {
      departmentId,
      topic,
      content: refContent,
      relatedConcepts,
      tokenCost: countTokens(refContent),
    };
  }

  /**
   * Get the raw DEPARTMENT.md content for a department.
   * Used by DepartmentExplorer for pedagogical context.
   */
  getDepartmentContent(departmentId: string): string {
    const deptMdPath = join(this.basePath, departmentId, 'DEPARTMENT.md');
    if (!existsSync(deptMdPath)) {
      throw new DepartmentNotFoundError(departmentId);
    }
    return readFileSync(deptMdPath, 'utf-8');
  }

  /**
   * Get the base path for a department.
   * Used by TrySessionRunner to locate try-session files.
   */
  getDepartmentPath(departmentId: string): string {
    const deptPath = join(this.basePath, departmentId);
    if (!existsSync(join(deptPath, 'DEPARTMENT.md'))) {
      throw new DepartmentNotFoundError(departmentId);
    }
    return deptPath;
  }

  // ─── Private Helpers ────────────────────────────────────────────────────────

  /**
   * Map wing ids to their `concepts/` subdirectories (see resolveWingDirectories).
   */
  private resolveWings(deptPath: string, wingIds: string[]): Map<string, string[]> {
    const conceptsRoot = join(deptPath, 'concepts');
    let dirs: string[] = [];
    if (existsSync(conceptsRoot)) {
      try {
        dirs = readdirSync(conceptsRoot, { withFileTypes: true })
          .filter((e) => e.isDirectory())
          .map((e) => e.name);
      } catch {
        dirs = [];
      }
    }
    // Directories the wing map names go to that wing; the rest are matched
    // by name.
    const declared = this.readWingMap(deptPath).directories ?? {};
    const wingSet = new Set(wingIds);
    const mapped = dirs.filter((d) => wingSet.has(declared[d] ?? ''));
    const result = resolveWingDirectories(
      wingIds,
      dirs.filter((d) => !mapped.includes(d)),
    );
    for (const d of mapped) result.get(declared[d]!)!.push(d);
    return result;
  }

  /**
   * Read the optional `wing-map.json` beside DEPARTMENT.md. A missing or
   * malformed file yields an empty map; the integrity test reports entries
   * that name a missing file, directory or wing.
   */
  private readWingMap(deptPath: string): WingMap {
    const p = join(deptPath, WING_MAP_FILE);
    if (!existsSync(p)) return {};
    try {
      const raw = JSON.parse(readFileSync(p, 'utf-8')) as Record<string, unknown>;
      const strings = (v: unknown): Record<string, string> | undefined => {
        if (!v || typeof v !== 'object' || Array.isArray(v)) return undefined;
        return Object.fromEntries(
          Object.entries(v as Record<string, unknown>).filter(
            (e): e is [string, string] => typeof e[1] === 'string',
          ),
        );
      };
      return { directories: strings(raw.directories), files: strings(raw.files) };
    } catch {
      return {};
    }
  }

  /**
   * Concept files per wing id: the files under the wing's directories, with
   * files the wing map assigns elsewhere moved to their declared wing.
   */
  private wingFiles(deptPath: string, wingIds: string[]): Map<string, string[]> {
    const root = join(deptPath, 'concepts');
    const out = new Map<string, string[]>(wingIds.map((id) => [id, []]));
    const declared = new Map<string, string>();
    for (const [rel, wing] of Object.entries(this.readWingMap(deptPath).files ?? {})) {
      if (out.has(wing)) declared.set(join(root, `${rel}.ts`), wing);
    }
    for (const [wing, dirs] of this.resolveWings(deptPath, wingIds)) {
      for (const d of dirs) {
        for (const f of walkConceptDir(join(root, d))) {
          if (!declared.has(f)) out.get(wing)!.push(f);
        }
      }
    }
    for (const [f, wing] of declared) {
      if (existsSync(f)) out.get(wing)!.push(f);
    }
    for (const [wing, files] of out) out.set(wing, sortConceptPaths(files, root));
    return out;
  }

  /**
   * Parse a concept from a TypeScript file without executing it. Scalar
   * fields, panels and relationships are read from the exported concept
   * object literal by source-reader.ts; the Complex Plane position is
   * evaluated by extractComplexPlanePosition within its arithmetic grammar.
   */
  private parseConceptFile(content: string, filename: string): RosettaConcept | null {
    const fields = readConceptSource(content);
    if (!fields) return null;
    return {
      id: fields.id,
      name: fields.name ?? basename(filename, '.ts'),
      domain: fields.domain ?? 'unknown',
      description: fields.description ?? '',
      panels: fields.panels,
      relationships: fields.relationships,
      complexPlanePosition: extractComplexPlanePosition(content),
    };
  }

  /**
   * Populate a ConceptRegistry with every concept discovered across all
   * departments. Recursively walks each department's `concepts/` tree,
   * parses each concept file (panels + Complex Plane position included), and
   * registers it. Duplicate IDs and unparseable files are skipped so the
   * populate step is total. Returns the number of concepts registered.
   */
  populateRegistry(registry: ConceptRegistry): number {
    let count = 0;
    for (const departmentId of this.listDepartments()) {
      const deptPath = join(this.basePath, departmentId);
      for (const file of this.walkConceptFiles(deptPath)) {
        let concept: RosettaConcept | null;
        try {
          concept = this.parseConceptFile(readFileSync(file, 'utf-8'), basename(file));
        } catch {
          continue;
        }
        if (!concept || registry.get(concept.id)) continue;
        try {
          registry.register(concept);
          count++;
        } catch {
          // Concurrent/duplicate registration -- skip.
        }
      }
    }
    return count;
  }

  /**
   * Recursively collect concept source files under a department's `concepts/`
   * directory, skipping tests, aggregators, and index barrels.
   */
  private walkConceptFiles(deptPath: string): string[] {
    return walkConceptDir(join(deptPath, 'concepts'));
  }
}
