/**
 * College CLI command.
 *
 * Front door to the `.college/` department cluster, which until now was only
 * reachable programmatically. Exposes the College tree to operators via:
 *
 * - list                        all discovered departments + coverage counts
 * - explore <dept[/wing[/id]]>  resolve a path through the department hierarchy
 * - translate <conceptId>       render a concept through a Rosetta language panel
 * - try <dept> [session]        run / list a department's try-sessions
 *
 * The `.college/` tree lives outside the `src/` rootDir, so its classes cannot
 * be statically imported. They are pulled in at runtime through computed
 * dynamic `import()` specifiers, preferring the `.ts` sources (dev / vitest /
 * tsx, or Node's type stripping with collegeTsFallback) and falling back to
 * `.js`. Every later college verb
 * (doctor, scaffold, calibrate, xref, gen-trysession) attaches to this
 * dispatcher.
 */

import { existsSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import * as nodeModule from 'node:module';
import { join, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import * as p from '@clack/prompts';
import pc from 'picocolors';
import {
  recordCollegeEvent,
  pumpCollegeObservations,
  DEFAULT_COLLEGE_OBS_PATH,
} from '../../observation/college-observation-buffer.js';
import { PatternStore } from '../../storage/pattern-store.js';
import type { PatternCategory } from '../../types/pattern.js';

// ─── Structural handles on the .college/ surface ────────────────────────────
// Declared locally because the concrete types live outside src/ rootDir.

interface DepartmentSummaryLike {
  id: string;
  name: string;
  description: string;
  wings: Array<{ id: string; name: string; description: string; conceptCount: number }>;
  entryPoint: string;
  trySessions: Array<{ id: string; name: string; estimatedDuration: string }>;
  trySessionCount?: number;
  conceptCount?: number;
  tokenCost: number;
}

interface TrySessionListingLike {
  id: string;
  name: string;
  estimatedDuration: string;
  file: string;
}

interface ConceptLike {
  id: string;
  name?: string;
  description?: string;
  relationships?: ReadonlyArray<{ type: string; targetId: string; description?: string }>;
}

interface WingContentLike {
  concepts: ConceptLike[];
}

interface CollegeLoaderLike {
  listDepartments(): string[];
  isFixture?(id: string): boolean;
  loadSummary(id: string): Promise<DepartmentSummaryLike>;
  loadWing(dept: string, wing: string): Promise<WingContentLike>;
  getDepartmentPath(id: string): string;
  populateRegistry(registry: ConceptRegistryLike): number;
  loadDepartmentConcepts?(dept: string): ConceptLike[];
  listTrySessions?(dept: string): TrySessionListingLike[];
}

interface DoctorReportLike {
  flaggedCount: number;
  departments: unknown[];
  proposals: unknown[];
}

interface DoctorThresholdsLike {
  minConceptsPerWing: number;
  minTrySessions: number;
  requirePopulatedReferences: boolean;
}

interface ConceptEvidenceLike {
  id: string;
  domain: string;
  name?: string;
  description?: string;
  relationships: ReadonlyArray<{ type: string; targetId: string; description?: string }>;
  complexPlanePosition?: { real: number; imaginary: number };
}

interface ConceptRegistryLike {
  register(concept: ConceptLike): void;
  getAll(): ConceptEvidenceLike[];
}

interface ExplorationResultLike {
  path: string;
  concept: ConceptLike;
  wing: { id: string; name: string };
  departmentId: string;
  pedagogicalContext: string;
  relatedPaths: string[];
}

interface DepartmentExplorerLike {
  explore(path: string): Promise<ExplorationResultLike>;
}

interface TryStepLike {
  instruction: string;
  expectedOutcome: string;
  hint?: string;
}

interface TrySessionRunnerLike {
  getState(): { title: string; totalSteps: number };
  getProgress(): { currentStep: number; totalSteps: number; percentComplete: number };
  getCurrentStep(): TryStepLike;
  getPrerequisites(): string[];
}

interface CollegeBarrel {
  CollegeLoader: new (basePath?: string) => CollegeLoaderLike;
  DepartmentExplorer: new (
    loader: CollegeLoaderLike,
    registry: ConceptRegistryLike,
  ) => DepartmentExplorerLike;
  TrySessionRunner: {
    loadSession(
      loader: CollegeLoaderLike,
      departmentId: string,
      sessionId: string,
    ): Promise<TrySessionRunnerLike>;
  };
  runDepartmentDoctor(
    loader: CollegeLoaderLike,
    thresholds?: DoctorThresholdsLike,
  ): Promise<DoctorReportLike>;
  formatDoctorReport(report: DoctorReportLike): string;
  DEFAULT_THRESHOLDS: DoctorThresholdsLike;
}

interface RosettaCoreBarrel {
  ConceptRegistry: new () => ConceptRegistryLike;
}

interface XRefEdgesBarrel {
  ALL_XREF_EDGES: ReadonlyArray<{ from: string; to: string }>;
}

type TranslatePanelId =
  | 'python'
  | 'cpp'
  | 'java'
  | 'lisp'
  | 'pascal'
  | 'fortran'
  | 'perl'
  | 'algol'
  | 'unison'
  | 'typescript'
  | 'rust'
  | 'lean4'
  | 'vhdl'
  | 'natural';

interface PanelInstanceLike {
  readonly panelId: TranslatePanelId;
}

interface RenderedExpressionLike {
  content: string;
  panelId: string;
  tokenCost: number;
  crossReferences?: string[];
}

interface TranslationLike {
  id: string;
  primary: RenderedExpressionLike;
  secondary?: RenderedExpressionLike[];
  concept: { id: string; name?: string };
  panels: { primary: string; secondary?: string[]; rationale: string };
  dependenciesLoaded: Array<{ id: string; name?: string }>;
}

interface TranslationContextLike {
  userExpertise: string;
  requestedFormat?: string;
  currentDomain: string;
  recentPanels: string[];
  taskType: string;
}

interface RosettaCoreLike {
  translate(conceptId: string, context: TranslationContextLike): Promise<TranslationLike>;
}

interface PanelRouterLike {
  registerPanel(panel: PanelInstanceLike): void;
}

interface TranslateStackBarrel {
  ConceptRegistry: new () => ConceptRegistryLike;
  ConceptNotFoundError: new (...args: unknown[]) => Error;
  RosettaCore: new (opts: {
    registry: ConceptRegistryLike;
    router: PanelRouterLike;
    renderer: unknown;
    panelInstances: Map<string, PanelInstanceLike>;
  }) => RosettaCoreLike;
  PanelRouter: new () => PanelRouterLike;
  ExpressionRenderer: new () => unknown;
  panels: PanelInstanceLike[];
}

// ─── Argument parsing (pure, tested) ────────────────────────────────────────

export interface ParsedCollegeArgs {
  subcommand: string | undefined;
  positional: string[];
  to?: string;
  topic?: string;
  wings?: string;
  wing?: string;
  dept?: string;
  out?: string;
  task?: string;
  level?: string;
  minConcepts?: number;
  minSessions?: number;
  /** gen-trysession author mode: 'llm' opts into LLM-authored pedagogy. */
  author?: string;
  semantic: boolean;
  json: boolean;
  help: boolean;
}

/** Parse a numeric flag value; returns undefined for missing or non-finite input. */
function parseNumeric(value: string | undefined): number | undefined {
  if (value === undefined) return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
}

/**
 * Parse the argument slice after `college`. Recognises `--to <panel>`,
 * `--topic <t>`, `--wings <a,b,c>`, `--min-concepts <n>`, `--min-sessions <n>`
 * (and their `--flag=value` forms) plus `--help`/`-h`; all other dashed tokens
 * are ignored.
 */
export function parseCollegeArgs(args: string[]): ParsedCollegeArgs {
  const positional: string[] = [];
  let to: string | undefined;
  let topic: string | undefined;
  let wings: string | undefined;
  let wing: string | undefined;
  let dept: string | undefined;
  let out: string | undefined;
  let task: string | undefined;
  let level: string | undefined;
  let minConcepts: number | undefined;
  let minSessions: number | undefined;
  let author: string | undefined;
  let semantic = false;
  let json = false;
  let help = false;
  for (let i = 0; i < args.length; i++) {
    const a = args[i]!;
    if (a === '--help' || a === '-h') {
      help = true;
    } else if (a === '--json') {
      json = true;
    } else if (a === '--semantic') {
      semantic = true;
    } else if (a === '--to') {
      to = args[++i];
    } else if (a.startsWith('--to=')) {
      to = a.slice('--to='.length);
    } else if (a === '--topic') {
      topic = args[++i];
    } else if (a.startsWith('--topic=')) {
      topic = a.slice('--topic='.length);
    } else if (a === '--wings') {
      wings = args[++i];
    } else if (a.startsWith('--wings=')) {
      wings = a.slice('--wings='.length);
    } else if (a === '--wing') {
      wing = args[++i];
    } else if (a.startsWith('--wing=')) {
      wing = a.slice('--wing='.length);
    } else if (a === '--out') {
      out = args[++i];
    } else if (a.startsWith('--out=')) {
      out = a.slice('--out='.length);
    } else if (a === '--dept') {
      dept = args[++i];
    } else if (a.startsWith('--dept=')) {
      dept = a.slice('--dept='.length);
    } else if (a === '--task') {
      task = args[++i];
    } else if (a.startsWith('--task=')) {
      task = a.slice('--task='.length);
    } else if (a === '--level') {
      level = args[++i];
    } else if (a.startsWith('--level=')) {
      level = a.slice('--level='.length);
    } else if (a === '--min-concepts') {
      minConcepts = parseNumeric(args[++i]);
    } else if (a.startsWith('--min-concepts=')) {
      minConcepts = parseNumeric(a.slice('--min-concepts='.length));
    } else if (a === '--min-sessions') {
      minSessions = parseNumeric(args[++i]);
    } else if (a.startsWith('--min-sessions=')) {
      minSessions = parseNumeric(a.slice('--min-sessions='.length));
    } else if (a === '--author') {
      author = args[++i];
    } else if (a.startsWith('--author=')) {
      author = a.slice('--author='.length);
    } else if (!a.startsWith('-')) {
      positional.push(a);
    }
  }
  return {
    subcommand: positional[0],
    positional: positional.slice(1),
    to,
    topic,
    wings,
    wing,
    dept,
    out,
    task,
    level,
    minConcepts,
    minSessions,
    author,
    semantic,
    json,
    help,
  };
}

// ─── Formatting (pure, tested) ──────────────────────────────────────────────

export interface DepartmentRow {
  id: string;
  name: string;
  wingCount: number;
  conceptCount: number;
  sessionCount: number;
}

export function formatDepartmentList(rows: DepartmentRow[]): string {
  if (rows.length === 0) return 'No departments found under .college/departments.';
  const lines = rows.map(
    (r) =>
      `  ${r.id} — ${r.name} (${r.wingCount} wings, ${r.conceptCount} concepts, ${r.sessionCount} sessions)`,
  );
  return `Departments (${rows.length}):\n${lines.join('\n')}`;
}

// ─── .college/ runtime resolution ───────────────────────────────────────────

function collegeRoot(): string {
  const envRoot = process.env.GSD_SKILL_CREATOR_CONFIG_ROOT;
  return envRoot && envRoot.length > 0 ? envRoot : process.cwd();
}

function departmentsPath(): string {
  return join(collegeRoot(), '.college', 'departments');
}

/**
 * `.college/` modules import one another with `.js` specifiers (the
 * TypeScript convention) while only `.ts` files exist. tsx and vitest map
 * those specifiers; Node's own type stripping does not, so the built CLI
 * (`node dist/cli.js college …`) could not load the College at all. Given a
 * specifier that failed to resolve, return the `.ts` specifier to retry
 * with: only for a relative `.js` import made by a `.ts` file under
 * `.college/`.
 */
export function collegeTsFallback(specifier: string, parentURL: string | undefined): string | undefined {
  if (!parentURL || !parentURL.endsWith('.ts') || !parentURL.includes('/.college/')) return undefined;
  if (!/^\.{1,2}\//.test(specifier) || !specifier.endsWith('.js')) return undefined;
  return `${specifier.slice(0, -3)}.ts`;
}

type ResolveContext = { parentURL?: string };
type ResolveHook = (
  specifier: string,
  context: ResolveContext,
  nextResolve: (specifier: string, context: ResolveContext) => unknown,
) => unknown;

/**
 * The first Node.js release the built CLI can load the College on: 22.15 added
 * module.registerHooks (which installs collegeTsFallback) and 22.18 turned on
 * built-in TypeScript loading by default.
 */
export const COLLEGE_MIN_NODE_VERSION = '22.18.0';

/** Whether the fallback is installed; undefined until the first College import. */
let collegeResolutionHooked: boolean | undefined;

/**
 * Install the `.js` → `.ts` fallback once per process and say whether it is
 * installed. Without module.registerHooks it is not, and the built CLI cannot
 * resolve the College; tsx and vitest resolve it themselves, so the missing
 * hook is reported only when a College import then fails (collegeLoadError).
 */
function ensureCollegeTsResolution(): boolean {
  if (collegeResolutionHooked !== undefined) return collegeResolutionHooked;
  const registerHooks = (
    nodeModule as unknown as { registerHooks?: (hooks: { resolve: ResolveHook }) => unknown }
  ).registerHooks;
  if (typeof registerHooks !== 'function') {
    collegeResolutionHooked = false;
    return false;
  }
  registerHooks({
    resolve(specifier, context, nextResolve) {
      try {
        return nextResolve(specifier, context);
      } catch (err) {
        const code = (err as { code?: string }).code;
        const retry = code === 'ERR_MODULE_NOT_FOUND' ? collegeTsFallback(specifier, context.parentURL) : undefined;
        if (retry === undefined) throw err;
        return nextResolve(retry, context);
      }
    },
  });
  collegeResolutionHooked = true;
  return true;
}

/** Error codes of an import that failed to resolve or to load a .ts file. */
const COLLEGE_LOAD_CODES: ReadonlySet<string> = new Set([
  'ERR_MODULE_NOT_FOUND',
  'ERR_UNKNOWN_FILE_EXTENSION',
  'ERR_UNSUPPORTED_NODE_MODULES_TYPE_STRIPPING',
]);

/** Whether a Node.js version string (v22.14.0 or 22.14.0) is below COLLEGE_MIN_NODE_VERSION. */
function belowCollegeMinNode(nodeVersion: string): boolean {
  const have = nodeVersion.replace(/^v/, '').split('.').map((n) => Number.parseInt(n, 10) || 0);
  const need = COLLEGE_MIN_NODE_VERSION.split('.').map((n) => Number.parseInt(n, 10));
  for (let i = 0; i < need.length; i++) {
    const h = have[i] ?? 0;
    if (h !== need[i]) return h < need[i]!;
  }
  return false;
}

/**
 * The error to report when a College module fails to load. When the import
 * failed to resolve or to load a .ts file, and either the resolve hook is
 * missing (`hooked` false) or this Node.js predates built-in TypeScript
 * loading, Node's own error names a file, not the cause: name the Node.js
 * version the College needs and keep Node's error as the cause and at the end
 * of the message. Any other error (a syntax error or a missing export in a
 * College module) passes through unchanged.
 */
export function collegeLoadError(err: unknown, hooked: boolean, nodeVersion: string = process.version): unknown {
  const code = (err as { code?: unknown } | null)?.code;
  if (typeof code !== 'string' || !COLLEGE_LOAD_CODES.has(code)) return err;
  if (hooked && !belowCollegeMinNode(nodeVersion)) return err;
  const detail = err instanceof Error ? err.message : String(err);
  return new Error(
    `the College needs Node.js ${COLLEGE_MIN_NODE_VERSION} or later (module.registerHooks and built-in TypeScript loading), and this is Node.js ` +
      `${nodeVersion}; upgrade Node.js and run the command again (${detail})`,
    { cause: err },
  );
}

function moduleUrl(...relSegments: string[]): string {
  const base = join(collegeRoot(), ...relSegments);
  const tsPath = `${base}.ts`;
  const jsPath = `${base}.js`;
  return pathToFileURL(existsSync(tsPath) ? tsPath : jsPath).href;
}

/** Import a College module, installing the fallback first (see collegeLoadError). */
async function importCollege<T = Record<string, unknown>>(...relSegments: string[]): Promise<T> {
  const hooked = ensureCollegeTsResolution();
  const url = moduleUrl(...relSegments);
  try {
    return (await import(url)) as T;
  } catch (err) {
    throw collegeLoadError(err, hooked);
  }
}

async function loadCollegeBarrel(): Promise<CollegeBarrel> {
  return importCollege<CollegeBarrel>('.college', 'college', 'index');
}

async function loadRosettaCore(): Promise<RosettaCoreBarrel> {
  return importCollege<RosettaCoreBarrel>('.college', 'rosetta-core', 'concept-registry');
}

async function loadXRefEdges(): Promise<XRefEdgesBarrel> {
  return importCollege<XRefEdgesBarrel>('.college', 'cross-references', 'dependency-graph-xrefs');
}

/** The nine language panels with a dedicated class. */
const PANEL_MODULES: ReadonlyArray<readonly [string, string]> = [
  ['python-panel', 'PythonPanel'],
  ['cpp-panel', 'CppPanel'],
  ['java-panel', 'JavaPanel'],
  ['lisp-panel', 'LispPanel'],
  ['pascal-panel', 'PascalPanel'],
  ['fortran-panel', 'FortranPanel'],
  ['perl-panel', 'PerlPanel'],
  ['algol-panel', 'AlgolPanel'],
  ['unison-panel', 'UnisonPanel'],
];

/**
 * Assemble the full Rosetta translation stack (registry + engine + router +
 * renderer + panel instances) via computed dynamic imports, since the
 * concrete classes live outside src/ rootDir. The nine dedicated panels are
 * joined by an AuthoredPanel for each id with no class of its own
 * (typescript, rust, lean4, vhdl), which prints the expression the concept's
 * author wrote instead of falling back to the description.
 */
async function loadTranslateStack(): Promise<TranslateStackBarrel> {
  const [reg, eng, rtr, rnd] = await Promise.all([
    importCollege('.college', 'rosetta-core', 'concept-registry'),
    importCollege('.college', 'rosetta-core', 'engine'),
    importCollege('.college', 'rosetta-core', 'panel-router'),
    importCollege('.college', 'rosetta-core', 'expression-renderer'),
  ]);
  const panels: PanelInstanceLike[] = [];
  for (const [mod, cls] of PANEL_MODULES) {
    const m = await importCollege<Record<string, new () => PanelInstanceLike>>('.college', 'panels', mod);
    panels.push(new m[cls]!());
  }
  const authored = await importCollege<{
    AuthoredPanel: new (id: string) => PanelInstanceLike;
    AUTHORED_PANEL_IDS: readonly string[];
  }>('.college', 'panels', 'authored-panel');
  for (const id of authored.AUTHORED_PANEL_IDS) panels.push(new authored.AuthoredPanel(id));
  return {
    ConceptRegistry: reg.ConceptRegistry,
    ConceptNotFoundError: reg.ConceptNotFoundError,
    RosettaCore: eng.RosettaCore,
    PanelRouter: rtr.PanelRouter,
    ExpressionRenderer: rnd.ExpressionRenderer,
    panels,
  } as TranslateStackBarrel;
}

// ─── Subcommand handlers ────────────────────────────────────────────────────

async function handleList(): Promise<number> {
  try {
    const { CollegeLoader } = await loadCollegeBarrel();
    const loader = new CollegeLoader(departmentsPath());
    // Test-fixture departments stay loadable but are not listed.
    const ids = loader.listDepartments().filter((id) => !loader.isFixture?.(id));
    const rows: DepartmentRow[] = [];
    for (const id of ids) {
      const s = await loader.loadSummary(id);
      rows.push({
        id: s.id,
        name: s.name,
        wingCount: s.wings.length,
        conceptCount: s.conceptCount ?? s.wings.reduce((acc, w) => acc + w.conceptCount, 0),
        sessionCount: s.trySessionCount ?? s.trySessions.length,
      });
    }
    console.log(formatDepartmentList(rows));
    return 0;
  } catch (err) {
    p.log.error(`Failed to list departments: ${(err as Error).message}`);
    return 1;
  }
}

async function handleExplore(pathArg: string | undefined): Promise<number> {
  if (!pathArg) {
    p.log.error('Usage: skill-creator college explore <dept[/wing[/conceptId]]>');
    return 1;
  }
  try {
    const { CollegeLoader, DepartmentExplorer } = await loadCollegeBarrel();
    const { ConceptRegistry } = await loadRosettaCore();
    const loader = new CollegeLoader(departmentsPath());
    const registry = new ConceptRegistry();

    // Populate the registry with every College concept. The loader reads
    // concept files as text (only the Complex Plane position is evaluated,
    // restricted to arithmetic over Math members and local consts). Loading
    // all departments, not only the target's wings, finds concepts kept
    // outside wing directories and lets related paths name their department.
    loader.populateRegistry(registry);

    const explorer = new DepartmentExplorer(loader, registry);
    const result = await explorer.explore(pathArg);

    p.log.message(pc.bold(`${result.path}`));
    p.log.message(`  concept: ${result.concept.name ?? result.concept.id} (${result.concept.id})`);
    p.log.message(`  wing:    ${result.wing.name} (${result.wing.id})`);
    if (result.concept.description) {
      p.log.message(`  ${pc.dim(result.concept.description)}`);
    }
    if (result.relatedPaths.length > 0) {
      p.log.message(`  related: ${result.relatedPaths.join(', ')}`);
    }

    // Opt-in College observation (SC_COLLEGE_OBS=1): persist this exploration to
    // the buffer so the session-end pump (pumpCollegeObservations) can forward it
    // into the pattern pipeline. Best-effort — never affects the command.
    if (/^(1|true|on)$/i.test((process.env.SC_COLLEGE_OBS ?? '').trim())) {
      await recordCollegeEvent(DEFAULT_COLLEGE_OBS_PATH, {
        id: `explore-${result.concept.id}-${Date.now()}`,
        type: 'exploration',
        conceptId: result.concept.id,
        departmentId: result.departmentId,
        path: result.path,
        timestamp: Date.now(),
      });
    }
    return 0;
  } catch (err) {
    p.log.error(`Exploration failed: ${(err as Error).message}`);
    return 1;
  }
}

const VALID_TRANSLATE_PANELS: readonly string[] = [
  'python',
  'cpp',
  'java',
  'lisp',
  'pascal',
  'fortran',
  'perl',
  'algol',
  'unison',
  'typescript',
  'rust',
  'lean4',
  'vhdl',
  'natural',
];

async function handleTranslate(
  conceptId: string | undefined,
  to: string | undefined,
  taskType: string | undefined,
  expertise: string | undefined,
  json: boolean,
): Promise<number> {
  if (!conceptId) {
    p.log.error(
      'Usage: skill-creator college translate <conceptId> [--to <panel>] [--task <type>] [--level <expertise>] [--json]',
    );
    return 1;
  }
  if (to && !VALID_TRANSLATE_PANELS.includes(to)) {
    p.log.error(`Unknown panel '${to}'. Valid panels: ${VALID_TRANSLATE_PANELS.join(', ')}.`);
    return 1;
  }
  try {
    const { CollegeLoader } = await loadCollegeBarrel();
    const stack = await loadTranslateStack();
    const loader = new CollegeLoader(departmentsPath());
    const registry = new stack.ConceptRegistry();
    loader.populateRegistry(registry);

    const router = new stack.PanelRouter();
    const panelInstances = new Map<string, PanelInstanceLike>();
    for (const panel of stack.panels) {
      router.registerPanel(panel);
      panelInstances.set(panel.panelId, panel);
    }
    const renderer = new stack.ExpressionRenderer();
    const core = new stack.RosettaCore({ registry, router, renderer, panelInstances });

    const context: TranslationContextLike = {
      userExpertise: expertise ?? 'intermediate',
      requestedFormat: to,
      currentDomain: 'general',
      recentPanels: [],
      taskType: taskType ?? 'explain',
    };

    let translation: TranslationLike;
    try {
      translation = await core.translate(conceptId, context);
    } catch (err) {
      if (err instanceof stack.ConceptNotFoundError || /not found/i.test((err as Error).message)) {
        p.log.error(
          `No concept '${conceptId}' in the College registry. ` +
            'Run `skill-creator college list` or `college explore <dept>` to find concept ids.',
        );
        return 1;
      }
      throw err;
    }

    if (json) {
      console.log(JSON.stringify(translation, null, 2));
      return 0;
    }

    p.log.message('');
    p.log.message(
      pc.bold(`${translation.concept.name ?? translation.concept.id} (${translation.concept.id})`),
    );
    p.log.message(pc.dim(`  panel: ${translation.panels.primary} — ${translation.panels.rationale}`));
    p.log.message('');
    console.log(translation.primary.content);
    p.log.message('');
    p.log.message(pc.dim(`  ~${translation.primary.tokenCost} tokens`));
    if (translation.panels.secondary && translation.panels.secondary.length > 0) {
      p.log.message(pc.dim(`  also available: ${translation.panels.secondary.join(', ')}`));
    }
    if (translation.dependenciesLoaded.length > 0) {
      p.log.message(
        pc.dim(`  depends on: ${translation.dependenciesLoaded.map((d) => d.id).join(', ')}`),
      );
    }
    return 0;
  } catch (err) {
    p.log.error(`Translation failed: ${(err as Error).message}`);
    return 1;
  }
}

async function handleTry(
  dept: string | undefined,
  session: string | undefined,
): Promise<number> {
  if (!dept) {
    p.log.error('Usage: skill-creator college try <dept> [session]');
    return 1;
  }
  try {
    const { CollegeLoader, TrySessionRunner } = await loadCollegeBarrel();
    const loader = new CollegeLoader(departmentsPath());

    if (!session) {
      const sessions: TrySessionListingLike[] = loader.listTrySessions
        ? loader.listTrySessions(dept)
        : (await loader.loadSummary(dept)).trySessions.map((s) => ({ ...s, file: s.id }));
      if (sessions.length === 0) {
        p.log.info(`No try-sessions found in department '${dept}'.`);
        return 0;
      }
      p.log.message(pc.bold(`Try-sessions in ${dept} (${sessions.length}):`));
      for (const s of sessions) {
        p.log.message(`  ${s.file} — ${s.name} (${s.estimatedDuration})`);
      }
      return 0;
    }

    const runner = await TrySessionRunner.loadSession(loader, dept, session);
    const state = runner.getState();
    const progress = runner.getProgress();
    const step = runner.getCurrentStep();
    const prereqs = runner.getPrerequisites();

    p.log.message(
      pc.bold(
        `${state.title} — step ${progress.currentStep + 1}/${progress.totalSteps} (${progress.percentComplete}% complete)`,
      ),
    );
    if (prereqs.length > 0) {
      p.log.message(`  prerequisites: ${prereqs.join(', ')}`);
    }
    p.log.message(`  instruction: ${step.instruction}`);
    if (step.hint) p.log.message(`  hint: ${step.hint}`);
    if (step.expectedOutcome) p.log.message(`  expected: ${step.expectedOutcome}`);
    return 0;
  } catch (err) {
    p.log.error(`Try-session failed: ${(err as Error).message}`);
    return 1;
  }
}

async function handleScaffoldDepartment(
  slug: string | undefined,
  topic: string | undefined,
  wingsCsv: string | undefined,
): Promise<number> {
  if (!slug || !topic || !wingsCsv) {
    p.log.error(
      'Usage: skill-creator college scaffold-department <slug> --topic <t> --wings a,b,c',
    );
    return 1;
  }
  const wings = wingsCsv
    .split(',')
    .map((w) => w.trim())
    .filter(Boolean);
  if (wings.length === 0) {
    p.log.error('At least one wing is required (--wings a,b,c).');
    return 1;
  }
  try {
    const { scaffoldDepartment } = await import('../../college/scaffold-department.js');
    const result = scaffoldDepartment({
      slug,
      topic,
      wings,
      targetRoot: departmentsPath(),
    });
    p.log.success(`Scaffolded department '${result.slug}' at ${result.departmentDir}`);
    p.log.message(pc.bold(`  ${result.wings.length} wing(s):`));
    for (const w of result.wings) {
      p.log.message(`    ${w.id} — ${w.name} (${w.conceptId})`);
    }
    p.log.message(pc.dim(`  ${result.filesWritten.length} files written.`));
    p.log.message('  Run: skill-creator college list');
    return 0;
  } catch (err) {
    p.log.error(`Scaffold failed: ${(err as Error).message}`);
    return 1;
  }
}

async function handleDoctor(
  json: boolean,
  minConcepts: number | undefined,
  minSessions: number | undefined,
): Promise<number> {
  try {
    const { CollegeLoader, runDepartmentDoctor, formatDoctorReport, DEFAULT_THRESHOLDS } =
      await loadCollegeBarrel();
    const loader = new CollegeLoader(departmentsPath());
    const thresholds = {
      ...DEFAULT_THRESHOLDS,
      ...(minConcepts !== undefined ? { minConceptsPerWing: minConcepts } : {}),
      ...(minSessions !== undefined ? { minTrySessions: minSessions } : {}),
    };
    const report = await runDepartmentDoctor(loader, thresholds);
    if (json) {
      console.log(JSON.stringify(report, null, 2));
    } else {
      console.log(formatDoctorReport(report));
    }
    return 0;
  } catch (err) {
    p.log.error(`Department doctor failed: ${(err as Error).message}`);
    return 1;
  }
}

async function handleXrefSuggest(
  dept: string | undefined,
  json: boolean,
  semantic: boolean,
): Promise<number> {
  try {
    const { CollegeLoader } = await loadCollegeBarrel();
    const { ConceptRegistry } = await loadRosettaCore();
    const { ALL_XREF_EDGES } = await loadXRefEdges();
    const { suggestXrefEdges, suggestXrefEdgesSemantic, formatXrefCandidates } = await import(
      '../../college/xref-suggester.js'
    );

    const loader = new CollegeLoader(departmentsPath());
    const registry = new ConceptRegistry();
    loader.populateRegistry(registry);

    const concepts = registry.getAll().map((c) => ({
      id: c.id,
      domain: c.domain,
      name: c.name,
      description: c.description,
      relationships: c.relationships ?? [],
      complexPlanePosition: c.complexPlanePosition,
    }));

    const existing = ALL_XREF_EDGES.map((e) => ({ from: e.from, to: e.to }));

    let candidates;
    if (semantic) {
      const { EmbeddingService } = await import('../../embeddings/embedding-service.js');
      const embedder = EmbeddingService.createFresh();
      candidates = await suggestXrefEdgesSemantic(concepts, existing, embedder, { dept });
    } else {
      candidates = suggestXrefEdges(concepts, existing, { dept });
    }

    if (json) {
      console.log(JSON.stringify(candidates, null, 2));
    } else {
      console.log(formatXrefCandidates(candidates));
    }
    return 0;
  } catch (err) {
    p.log.error(`Xref suggest failed: ${(err as Error).message}`);
    return 1;
  }
}

/**
 * Suggest semantic concept→skill links for HUMAN REVIEW. Opt-in by being its own
 * subcommand — nothing constructs the embedder unless a user runs it. Enumerates
 * .college concepts and the on-disk skills, dedups against the checked-in
 * concept-skills.json mapping, and prints a ranked candidate list. Writes NOTHING.
 */
async function handleConceptSkillSuggest(json: boolean): Promise<number> {
  try {
    const { CollegeLoader } = await loadCollegeBarrel();
    const { ConceptRegistry } = await loadRosettaCore();
    const { suggestConceptSkillLinksSemantic, conceptSkillPairKey, formatConceptSkillCandidates } =
      await import('../../college/concept-skill-suggester.js');
    const { buildConceptSkillMap } = await import('./flywheel.js');
    const { SkillStore } = await import('../../storage/skill-store.js');

    const loader = new CollegeLoader(departmentsPath());
    const registry = new ConceptRegistry();
    loader.populateRegistry(registry);
    const concepts = registry.getAll().map((c) => ({
      id: c.id,
      name: c.name,
      description: c.description,
      domain: c.domain,
    }));

    // Enumerate on-disk skills → { name, description } through the guarded store.
    const store = new SkillStore(join(collegeRoot(), '.claude', 'skills'));
    const skillNames = await store.list();
    const skills: { name: string; description?: string }[] = [];
    for (const name of skillNames) {
      try {
        const s = await store.read(name);
        skills.push({ name: s.metadata.name, description: s.metadata.description });
      } catch {
        // Skip an unreadable/invalid skill — best-effort enumeration.
      }
    }

    // Dedup against the checked-in explicit mapping (tolerant of absence/corruption).
    const existingPairs = new Set<string>();
    const mapPath = join(collegeRoot(), '.college', 'mappings', 'concept-skills.json');
    if (existsSync(mapPath)) {
      try {
        const csMap = buildConceptSkillMap(JSON.parse(readFileSync(mapPath, 'utf8')));
        for (const [conceptId, mapped] of csMap) {
          for (const sk of mapped) existingPairs.add(conceptSkillPairKey(conceptId, sk));
        }
      } catch {
        // Corrupt mapping → no dedup, still safe (review-only output).
      }
    }

    // Semantic-only tier: constructing the embedder here IS the opt-in gate.
    const { EmbeddingService } = await import('../../embeddings/embedding-service.js');
    const embedder = EmbeddingService.createFresh();

    const candidates = await suggestConceptSkillLinksSemantic(
      concepts,
      skills,
      existingPairs,
      embedder,
      { similarityThreshold: 0.8, maxPerConcept: 3 },
    );

    if (json) {
      console.log(JSON.stringify(candidates, null, 2));
    } else {
      console.log(formatConceptSkillCandidates(candidates));
    }
    return 0;
  } catch (err) {
    p.log.error(`Concept-skill suggest failed: ${(err as Error).message}`);
    return 1;
  }
}

async function handleGenTrysession(
  dept: string | undefined,
  wing: string | undefined,
  out: string | undefined,
  json: boolean,
  author?: string,
): Promise<number> {
  if (!dept) {
    p.log.error('Usage: skill-creator college gen-trysession <dept> [--wing <id>] [--out <path>] [--author llm]');
    return 1;
  }
  try {
    const { CollegeLoader } = await loadCollegeBarrel();
    const { generateTrySession, generateTrySessionAuthored, serializeTrySession, validateGeneratedSession } =
      await import('../../college/try-session-generator.js');
    const loader = new CollegeLoader(departmentsPath());
    const summary = await loader.loadSummary(dept);

    const targetWings = wing ? summary.wings.filter((w) => w.id === wing) : summary.wings;
    if (wing && targetWings.length === 0) {
      p.log.error(
        `Wing '${wing}' not found in department '${dept}'. ` +
          `Available: ${summary.wings.map((w) => w.id).join(', ') || '(none)'}.`,
      );
      return 1;
    }

    const concepts: Array<{
      id: string;
      name?: string;
      description?: string;
      relationships?: ReadonlyArray<{ type: string; targetId: string; description?: string }>;
    }> = [];
    // Without --wing, draw on every concept in the department, including
    // concepts kept outside wing directories.
    const deptConcepts = !wing ? loader.loadDepartmentConcepts?.(dept) : undefined;
    for (const c of deptConcepts ?? []) {
      concepts.push({ id: c.id, name: c.name, description: c.description, relationships: c.relationships });
    }
    for (const w of deptConcepts ? [] : targetWings) {
      try {
        const wc = await loader.loadWing(dept, w.id);
        for (const c of wc.concepts) {
          concepts.push({
            id: c.id,
            name: c.name,
            description: c.description,
            relationships: c.relationships,
          });
        }
      } catch {
        // Skip wings whose concepts fail to parse.
      }
    }

    if (concepts.length === 0) {
      p.log.info(
        `No parseable concepts found in department '${dept}'${wing ? ` wing '${wing}'` : ''}.`,
      );
      return 0;
    }

    // Opt-in LLM authoring. --author llm requests it; the gated factory returns
    // an author only when SC_TRYSESSION_LLM=1 is set (Messages API with
    // ANTHROPIC_API_KEY, else claude -p on the Claude Code login). Without the
    // flag, fall back to the template scaffold (default behavior).
    let session;
    if (author === 'llm') {
      const { createClaudeTrySessionAuthor } = await import(
        '../../college/llm-try-session-author.js'
      );
      const llmAuthor = createClaudeTrySessionAuthor();
      if (!llmAuthor) {
        console.error(
          'LLM authoring is opt-in: set SC_TRYSESSION_LLM=1 (uses ANTHROPIC_API_KEY if set, else claude -p; SC_LLM_BACKEND=sdk needs the key). Using the template scaffold.',
        );
      }
      session = await generateTrySessionAuthored(
        concepts,
        { departmentId: dept, wingId: wing },
        llmAuthor,
      );
    } else {
      session = generateTrySession(concepts, { departmentId: dept, wingId: wing });
    }
    const check = validateGeneratedSession(session);
    if (!check.valid) {
      p.log.error(`Generated session failed the structural quality bar: ${check.errors.join('; ')}`);
      return 1;
    }

    if (json) {
      console.log(JSON.stringify(session, null, 2));
      return 0;
    }

    if (out) {
      const source = serializeTrySession(session);
      mkdirSync(dirname(out), { recursive: true });
      writeFileSync(out, source, 'utf8');
      p.log.success(`Wrote draft try-session '${session.id}' to ${out}`);
      p.log.message(pc.dim(`  ${session.steps.length} step(s). Review the DRAFT prompts before publishing.`));
      return 0;
    }

    p.log.message(pc.bold(`${session.title}`));
    p.log.message(`  id: ${session.id}`);
    p.log.message(`  steps: ${session.steps.length} (~${session.estimatedMinutes} min)`);
    if (session.prerequisites.length > 0) {
      p.log.message(`  prerequisites: ${session.prerequisites.join(', ')}`);
    }
    p.log.message(pc.bold('  ordered concepts:'));
    session.steps.forEach((s, i) => {
      p.log.message(`    ${i + 1}. ${s.conceptsExplored[0]}`);
    });
    p.log.message(pc.dim('  DRAFT scaffold — pass --out <path> to write, --json for the full definition.'));
    return 0;
  } catch (err) {
    p.log.error(`Try-session generation failed: ${(err as Error).message}`);
    return 1;
  }
}

/**
 * `college obs-pump` — the session-boundary caller of the College observation
 * pump. Drains the persistent buffer that `college explore` (with SC_COLLEGE_OBS)
 * fills and forwards each batch into the `PatternStore` `sessions` collection
 * through the existing `wireCollegeObservations` connector.
 *
 * Forwarding is gated on the SAME switch as the emitter (SC_COLLEGE_OBS): with it
 * off the pump is a no-op that PRESERVES the buffer for a later enabled run.
 * `SC_COLLEGE_SESSION_ID` optionally tags the forwarded observation. Best-effort
 * everywhere — a failure prints and returns 1 but never corrupts the buffer.
 */
async function handleObsPump(json: boolean): Promise<number> {
  const enabled = /^(1|true|on)$/i.test((process.env.SC_COLLEGE_OBS ?? '').trim());
  try {
    const store = new PatternStore();
    // The pump appends under `sessions`; PatternStore.append narrows to a
    // PatternCategory, so the sink casts the connector's `collection` string.
    const sink = {
      append: (category: string, data: Record<string, unknown>): Promise<void> =>
        store.append(category as PatternCategory, data),
    };
    const sessionId = process.env.SC_COLLEGE_SESSION_ID?.trim();
    const forwarded = await pumpCollegeObservations(DEFAULT_COLLEGE_OBS_PATH, sink, {
      enabled,
      ...(sessionId ? { sessionId } : {}),
    });

    if (json) {
      console.log(
        JSON.stringify({ enabled, forwarded, buffer: DEFAULT_COLLEGE_OBS_PATH }, null, 2),
      );
    } else if (!enabled) {
      p.log.info(
        'College observation forwarding is opt-in: set SC_COLLEGE_OBS=1. Buffer preserved.',
      );
    } else {
      p.log.success(
        `Forwarded ${forwarded} college observation(s) into the pattern pipeline.`,
      );
    }
    return 0;
  } catch (err) {
    const message = (err as Error).message;
    if (json) {
      console.log(JSON.stringify({ enabled, forwarded: 0, error: message }, null, 2));
    } else {
      p.log.error(`obs-pump failed: ${message}`);
    }
    return 1;
  }
}

// ─── Help ───────────────────────────────────────────────────────────────────

function printCollegeHelp(): void {
  p.log.message('');
  p.log.message(pc.bold('College — front door to the .college/ department cluster'));
  p.log.message('');
  p.log.message('  Subcommands:');
  p.log.message(`    ${pc.cyan('college list')}                        List all departments and coverage`);
  p.log.message(`    ${pc.cyan('college explore <dept[/wing[/id]]>')}  Resolve a path in the hierarchy`);
  p.log.message(
    `    ${pc.cyan('college translate <conceptId>')}       Render a concept through a Rosetta panel (--to, --task, --level, --json)`,
  );
  p.log.message(`    ${pc.cyan('college try <dept> [session]')}        Run or list try-sessions`);
  p.log.message(
    `    ${pc.cyan('college scaffold-department <slug>')}   Mint a discoverable .college tree (--topic, --wings)`,
  );
  p.log.message(
    `    ${pc.cyan('college doctor [--json]')}             Audit coverage (--min-concepts, --min-sessions)`,
  );
  p.log.message(
    `    ${pc.cyan('college xref suggest [--dept] [--semantic] [--json]')} Propose new cross-dept prerequisite edges`,
  );
  p.log.message(
    `    ${pc.cyan('college concept-skill-suggest [--json]')} Propose concept→skill links (semantic, review-only)`,
  );
  p.log.message(
    `    ${pc.cyan('college gen-trysession <dept>')}          Generate a DRAFT try-session (--wing, --out, --json, --author llm)`,
  );
  p.log.message(
    `    ${pc.cyan('college obs-pump [--json]')}           Forward buffered observations to patterns (SC_COLLEGE_OBS=1)`,
  );
  p.log.message('');
  p.log.message('  Examples:');
  p.log.message('    skill-creator college list');
  p.log.message('    skill-creator college explore mathematics/algebra');
  p.log.message('    skill-creator college translate math-complex-numbers --to python');
  p.log.message('    skill-creator college try chemistry first-reaction');
}

// ─── Entry point ────────────────────────────────────────────────────────────

/**
 * College CLI command entry point.
 *
 * @param args - argument slice after `college`
 * @returns exit code (0 success, non-zero failure)
 */
export async function collegeCommand(args: string[]): Promise<number> {
  const parsed = parseCollegeArgs(args);

  if (!parsed.subcommand || parsed.subcommand === 'help' || (parsed.help && !parsed.subcommand)) {
    printCollegeHelp();
    return 0;
  }

  switch (parsed.subcommand) {
    case 'list':
    case 'ls':
      return handleList();
    case 'explore':
    case 'ex':
      return handleExplore(parsed.positional[0]);
    case 'translate':
    case 'tr':
      return handleTranslate(parsed.positional[0], parsed.to, parsed.task, parsed.level, parsed.json);
    case 'try':
      return handleTry(parsed.positional[0], parsed.positional[1]);
    case 'scaffold-department':
    case 'scaffold-dept':
      return handleScaffoldDepartment(parsed.positional[0], parsed.topic, parsed.wings);
    case 'doctor':
    case 'dr':
      return handleDoctor(parsed.json, parsed.minConcepts, parsed.minSessions);
    case 'xref':
    case 'xr': {
      const verb = parsed.positional[0];
      if (verb && verb !== 'suggest') {
        p.log.error(`Unknown college xref verb: ${verb} (expected 'suggest').`);
        return 1;
      }
      return handleXrefSuggest(parsed.dept, parsed.json, parsed.semantic);
    }
    case 'concept-skill-suggest':
    case 'cs-suggest':
      return handleConceptSkillSuggest(parsed.json);
    case 'obs-pump':
      return handleObsPump(parsed.json);
    case 'gen-trysession':
    case 'gen-try':
      return handleGenTrysession(parsed.positional[0], parsed.wing, parsed.out, parsed.json, parsed.author);
    default:
      p.log.error(`Unknown college subcommand: ${parsed.subcommand}`);
      printCollegeHelp();
      return 1;
  }
}
