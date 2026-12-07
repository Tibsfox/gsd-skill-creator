/**
 * ea2612 finding j01-college-2: CollegeLoader.populateRegistry must register
 * each concept under the id its module exports.
 *
 * Spec: a concept file's identity is the `id` of its exported RosettaConcept
 * literal. Ids of other objects in the file (for example the tradition record
 * passed to creditTradition({ id: 'vedic-yoga', ... }) before the export) are
 * not concept ids and must never be registered as concepts.
 *
 * Live-tree test: expected ids come from importing the concept modules.
 */

import { describe, it, expect } from 'vitest';
import { existsSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { CollegeLoader } from './college-loader.js';
import { ConceptRegistry } from '../rosetta-core/concept-registry.js';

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

describe('CollegeLoader.populateRegistry registers exported concept ids (ea2612)', () => {
  it('registers the mind-body breath and meditation concepts under their exported ids', () => {
    const registry = new ConceptRegistry();
    new CollegeLoader(DEPARTMENTS).populateRegistry(registry);

    for (const id of ['mb-breath-box', 'mb-breath-diaphragmatic', 'mb-med-zazen', 'mb-med-metta']) {
      expect(registry.get(id), `concept '${id}' missing from registry`).toBeDefined();
    }
    for (const traditionId of ['vedic-yoga', 'chan-zen', 'bushido', 'modern-mindfulness']) {
      expect(registry.get(traditionId), `tradition id '${traditionId}' registered as a concept`).toBeUndefined();
    }
  });

  it('registered ids equal the ids exported by the concept modules, across every department', async () => {
    const loader = new CollegeLoader(DEPARTMENTS);
    const registry = new ConceptRegistry();
    loader.populateRegistry(registry);
    const registered = new Set(registry.getAll().map((c) => c.id));

    const exported = new Set<string>();
    for (const departmentId of loader.listDepartments()) {
      for (const id of await exportedConceptIds(departmentId)) exported.add(id);
    }

    const registeredButNotExported = [...registered].filter((id) => !exported.has(id)).sort();
    const exportedButNotRegistered = [...exported].filter((id) => !registered.has(id)).sort();
    expect(registeredButNotExported).toEqual([]);
    expect(exportedButNotRegistered).toEqual([]);
  }, 180_000);
});
