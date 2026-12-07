/**
 * ea2612 finding j01-college-3: every department's DEPARTMENT.md entry point
 * must name one concept that the department exports.
 *
 * Spec: DepartmentExplorer.explore('<dept>') returns the entry-point concept
 * (explorer.ts), so the "## Entry Point" section must yield a single concept
 * id, and that id must be exported by a concept module in that department's
 * concepts/ tree. Expected ids come from importing the modules, not from the
 * loader's parser.
 */

import { describe, it, expect } from 'vitest';
import { existsSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { CollegeLoader } from './college-loader.js';

const DEPARTMENTS = resolve(import.meta.dirname, '..', 'departments');

function walkConceptFiles(dir: string): string[] {
  const out: string[] = [];
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkConceptFiles(p));
    else if (
      entry.isFile() &&
      entry.name.endsWith('.ts') &&
      !entry.name.endsWith('.test.ts') &&
      entry.name !== 'index.ts' &&
      !entry.name.endsWith('-department.ts')
    ) {
      out.push(p);
    }
  }
  return out.sort();
}

/**
 * The concept ids each concept module actually exports, taken by importing the
 * modules (not from the loader's text parser). A concept export is an exported
 * object with a string `id` and a string `domain`.
 */
async function exportedConceptIds(departmentId: string): Promise<string[]> {
  const ids: string[] = [];
  for (const file of walkConceptFiles(join(DEPARTMENTS, departmentId, 'concepts'))) {
    const mod = (await import(pathToFileURL(file).href)) as Record<string, unknown>;
    for (const value of Object.values(mod)) {
      if (
        value !== null &&
        typeof value === 'object' &&
        typeof (value as { id?: unknown }).id === 'string' &&
        typeof (value as { domain?: unknown }).domain === 'string'
      ) {
        ids.push((value as { id: string }).id);
      }
    }
  }
  return ids;
}

describe('DEPARTMENT.md entry points resolve to exported concepts (ea2612)', () => {
  it('each department entry point is a single id exported by that department', async () => {
    const loader = new CollegeLoader(DEPARTMENTS);
    const problems: string[] = [];

    for (const departmentId of loader.listDepartments()) {
      const summary = await loader.loadSummary(departmentId);
      const entryPoint = summary.entryPoint;
      if (!/^[a-z0-9][a-z0-9.-]*$/.test(entryPoint)) {
        problems.push(`${departmentId}: entry point is not a single concept id: ${JSON.stringify(entryPoint.slice(0, 80))}`);
        continue;
      }
      const ids = new Set(await exportedConceptIds(departmentId));
      if (!ids.has(entryPoint)) {
        problems.push(`${departmentId}: entry point '${entryPoint}' is not exported by any concept in the department`);
      }
    }

    expect(problems).toEqual([]);
  }, 180_000);
});
