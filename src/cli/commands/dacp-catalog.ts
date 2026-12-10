/**
 * CLI command: `skill-creator dacp catalog`.
 *
 * Read-only inventory of skill scripts and schemas, built by the unified
 * catalog indexer (src/catalog). By default nothing is written: the
 * ScriptCatalog and SchemaLibrary live in memory and are printed. With
 * `--save` the two arrays are persisted to a project-local directory
 * (default `.planning/dacp/catalog/`), never to the module's home-directory
 * default, because both constructors always receive an explicit path here.
 *
 * Subcommands:
 *   list                 Index and print every script and schema
 *   search [<function>]  Filter with CatalogSearchQuery / SchemaSearchQuery
 *
 * Exit codes: 0 success, 1 usage error or indexing errors.
 *
 * @module cli/commands/dacp-catalog
 */

import * as path from 'node:path';
import { ScriptCatalog, SchemaLibrary, indexSkills } from '../../catalog/index.js';
import type {
  CatalogSearchQuery,
  SchemaSearchQuery,
  IndexResult,
  ScriptCatalogEntry,
  SchemaLibraryEntry,
} from '../../catalog/index.js';

/** Default skills root scanned when --skills-dir is not given. */
export const DEFAULT_SKILLS_DIR = path.join('.claude', 'skills');

/** Default project-local directory used by --save when --index is not given. */
export const DEFAULT_CATALOG_INDEX_DIR = path.join('.planning', 'dacp', 'catalog');

const FUNCTION_TYPES: ReadonlyArray<NonNullable<CatalogSearchQuery['function_type']>> = [
  'parser',
  'validator',
  'transformer',
  'formatter',
  'analyzer',
  'generator',
];

function showDacpCatalogHelp(): void {
  console.log(`
skill-creator dacp catalog - Inventory of skill scripts and schemas

Usage:
  skill-creator dacp catalog list [options]
  skill-creator dacp catalog search [<function-type>] [filters] [options]

Scans <skills-dir>/<skill>/scripts/* and
<skills-dir>/<skill>/{references,resources}/*.schema.json.
Read-only unless --save is given.

Options:
  --skills-dir <dir>       Skills root to scan (default: .claude/skills)
  --save                   Persist scripts.json and schemas.json
  --index <dir>            Directory for --save (default: .planning/dacp/catalog)
  --json                   Machine-readable output
  --help, -h               Show this help

Search filters (AND logic):
  Script-only filters (results contain no schemas):
  <function-type>          parser|validator|transformer|formatter|analyzer|generator
  --function-type <t>      Same as the positional form
  --deterministic          Only deterministic scripts (*)
  --min-success-rate <n>   Minimum script success rate (0.0-1.0) (*)
  Schema-only filters (results contain no scripts):
  --field <name>           Schema must contain field (repeatable)
  --name-pattern <regex>   Schema name regex
  Both lists:
  --data-type <t>          Script data type / schema data type; repeat to
                           match any of several values (*) for scripts

  (*) A fresh index does not record these script fields yet: every script
      gets data_types [], deterministic false and success_rate 1.0, so
      --data-type and --deterministic match no script and
      --min-success-rate keeps every script. The output carries a note.

Examples:
  skill-creator dacp catalog list --skills-dir project-claude/skills
  skill-creator dacp catalog search validator --json
  skill-creator dacp catalog list --save --index ./tmp-catalog
`);
}

interface ParsedArgs {
  positionals: string[];
  skillsDir: string;
  save: boolean;
  indexDir: string;
  json: boolean;
  functionType?: string;
  dataTypes: string[];
  deterministic: boolean;
  minSuccessRate?: number;
  fields: string[];
  namePattern?: string;
}

const VALUE_FLAGS = new Set([
  '--skills-dir',
  '--index',
  '--function-type',
  '--data-type',
  '--min-success-rate',
  '--field',
  '--name-pattern',
]);

function parseArgs(args: string[]): ParsedArgs | string {
  const out: ParsedArgs = {
    positionals: [],
    skillsDir: DEFAULT_SKILLS_DIR,
    save: false,
    indexDir: DEFAULT_CATALOG_INDEX_DIR,
    json: false,
    dataTypes: [],
    deterministic: false,
    fields: [],
  };
  for (let i = 0; i < args.length; i++) {
    let arg = args[i];
    let value: string | undefined;
    const eq = arg.indexOf('=');
    if (arg.startsWith('--') && eq > 0) {
      value = arg.slice(eq + 1);
      arg = arg.slice(0, eq);
    }
    if (VALUE_FLAGS.has(arg)) {
      if (value === undefined) {
        value = args[++i];
        if (value === undefined) return `Missing value for ${arg}`;
      }
      if (value === '') return `Missing value for ${arg}`;
      switch (arg) {
        case '--skills-dir': out.skillsDir = value; break;
        case '--index': out.indexDir = value; break;
        case '--function-type': out.functionType = value; break;
        case '--data-type': out.dataTypes.push(value); break;
        case '--field': out.fields.push(value); break;
        case '--name-pattern': out.namePattern = value; break;
        case '--min-success-rate': {
          const n = Number(value);
          if (!Number.isFinite(n) || n < 0 || n > 1) {
            return `--min-success-rate must be a number in [0, 1], got ${value}`;
          }
          out.minSuccessRate = n;
          break;
        }
      }
      continue;
    }
    if (arg === '--save') out.save = true;
    else if (arg === '--json') out.json = true;
    else if (arg === '--deterministic') out.deterministic = true;
    else if (arg.startsWith('-')) return `Unknown option: ${arg}`;
    else out.positionals.push(arg);
  }
  return out;
}

interface CatalogReport {
  skills_dir: string;
  index: Omit<IndexResult, 'duration_ms'>;
  scripts: ScriptCatalogEntry[];
  schemas: SchemaLibraryEntry[];
  saved?: { scripts: string; schemas: string };
  notes?: string[];
}

function printText(report: CatalogReport, heading: string): void {
  console.log(`${heading} (${report.skills_dir})`);
  console.log(
    `  skills scanned: ${report.index.skills_scanned}  scripts: ${report.scripts.length}  schemas: ${report.schemas.length}`,
  );
  if (report.scripts.length > 0) {
    console.log('Scripts:');
    for (const s of report.scripts) {
      console.log(`  [${s.function_type}] ${s.skill_source}/${s.script_path}  ${s.script_hash}`);
    }
  }
  if (report.schemas.length > 0) {
    console.log('Schemas:');
    for (const s of report.schemas) {
      const fields = s.fields.length > 0 ? ` (${s.fields.join(', ')})` : '';
      console.log(`  [${s.data_type}] ${s.source_skill}/${s.name}${fields}`);
    }
  }
  for (const n of report.notes ?? []) console.log(`  note: ${n}`);
  for (const e of report.index.errors) console.error(`  error: ${e}`);
  if (report.saved) {
    console.log(`Saved: ${report.saved.scripts}`);
    console.log(`Saved: ${report.saved.schemas}`);
  }
}

/**
 * Entry point for `dacp catalog`.
 *
 * @param args - Arguments after `dacp catalog` (first is the subcommand)
 * @returns Exit code
 */
export async function dacpCatalogCommand(args: string[]): Promise<number> {
  const sub = args[0];
  if (sub === undefined || sub === '--help' || sub === '-h' || args.includes('--help') || args.includes('-h')) {
    showDacpCatalogHelp();
    return 0;
  }
  if (sub !== 'list' && sub !== 'search') {
    console.error(`Unknown dacp catalog subcommand: ${sub}`);
    showDacpCatalogHelp();
    return 1;
  }

  const parsed = parseArgs(args.slice(1));
  if (typeof parsed === 'string') {
    console.error(parsed);
    return 1;
  }

  // Search query (validated before any filesystem work).
  let scriptQuery: CatalogSearchQuery = {};
  let schemaQuery: SchemaSearchQuery = {};
  let includeScripts = true;
  let includeSchemas = true;
  let schemaDataTypes: string[] | undefined;
  const notes: string[] = [];
  if (sub === 'search') {
    if (parsed.positionals.length > 1) {
      console.error('dacp catalog search takes at most one positional <function-type>');
      return 1;
    }
    const fnType = parsed.positionals[0] ?? parsed.functionType;
    if (parsed.positionals[0] !== undefined && parsed.functionType !== undefined && parsed.positionals[0] !== parsed.functionType) {
      console.error('Conflicting function types given positionally and with --function-type');
      return 1;
    }
    if (fnType !== undefined && !(FUNCTION_TYPES as readonly string[]).includes(fnType)) {
      console.error(`Unknown function type: ${fnType} (expected one of ${FUNCTION_TYPES.join(', ')})`);
      return 1;
    }
    if (parsed.namePattern !== undefined) {
      try {
        new RegExp(parsed.namePattern);
      } catch (err) {
        console.error(`Invalid --name-pattern: ${(err as Error).message}`);
        return 1;
      }
    }
    scriptQuery = {
      ...(fnType !== undefined ? { function_type: fnType as CatalogSearchQuery['function_type'] } : {}),
      ...(parsed.dataTypes.length > 0 ? { data_types: parsed.dataTypes } : {}),
      ...(parsed.deterministic ? { deterministic_only: true } : {}),
      ...(parsed.minSuccessRate !== undefined ? { min_success_rate: parsed.minSuccessRate } : {}),
    };
    schemaQuery = {
      ...(parsed.fields.length > 0 ? { fields: parsed.fields } : {}),
      ...(parsed.namePattern !== undefined ? { name_pattern: parsed.namePattern } : {}),
    };
    // Several --data-type values match a schema whose data_type is any of them
    // (the same any-of rule the script catalog applies to data_types).
    if (parsed.dataTypes.length > 0) schemaDataTypes = parsed.dataTypes;
    // AND logic across both lists: a filter that only one list can satisfy
    // excludes the other list entirely instead of leaving it unfiltered.
    const scriptOnly =
      fnType !== undefined || parsed.deterministic || parsed.minSuccessRate !== undefined;
    const schemaOnly = parsed.fields.length > 0 || parsed.namePattern !== undefined;
    if (scriptOnly) includeSchemas = false;
    if (schemaOnly) includeScripts = false;
    const defaulted: string[] = [];
    if (includeScripts && parsed.dataTypes.length > 0) defaulted.push('--data-type (data_types is [])');
    if (includeScripts && parsed.deterministic) defaulted.push('--deterministic (deterministic is false)');
    if (includeScripts && parsed.minSuccessRate !== undefined) {
      defaulted.push('--min-success-rate (success_rate is 1.0)');
    }
    if (defaulted.length > 0) {
      notes.push(
        `the indexer does not record these script fields yet and writes defaults: ${defaulted.join(', ')}`,
      );
    }
  } else if (parsed.positionals.length > 0) {
    console.error(`Unexpected argument for dacp catalog list: ${parsed.positionals[0]}`);
    return 1;
  }

  // Both constructors always get an explicit path, so the module's
  // home-directory default is never used. Nothing is written without --save.
  const indexDir = path.resolve(parsed.indexDir);
  const scriptsPath = path.join(indexDir, 'scripts.json');
  const schemasPath = path.join(indexDir, 'schemas.json');
  const catalog = new ScriptCatalog(scriptsPath);
  const library = new SchemaLibrary(schemasPath);

  const result = await indexSkills(parsed.skillsDir, catalog, library);

  const report: CatalogReport = {
    skills_dir: parsed.skillsDir,
    index: {
      scripts_indexed: result.scripts_indexed,
      schemas_indexed: result.schemas_indexed,
      skills_scanned: result.skills_scanned,
      errors: result.errors,
    },
    scripts: includeScripts ? catalog.search(scriptQuery) : [],
    schemas: includeSchemas
      ? library
          .search(schemaQuery)
          .filter((s) => schemaDataTypes === undefined || schemaDataTypes.includes(s.data_type))
      : [],
    ...(notes.length > 0 ? { notes } : {}),
  };

  if (parsed.save && result.errors.length === 0) {
    await catalog.save();
    await library.save();
    report.saved = { scripts: scriptsPath, schemas: schemasPath };
  }

  if (parsed.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    printText(report, sub === 'list' ? 'DACP catalog' : 'DACP catalog search');
    if (parsed.save && result.errors.length > 0) {
      console.error('Not saved: indexing reported errors.');
    }
  }

  return result.errors.length > 0 ? 1 : 0;
}
