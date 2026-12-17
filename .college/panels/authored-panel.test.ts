/**
 * AuthoredPanel tests -- stored expressions for panel ids with no dedicated
 * panel class are shown as written, and the renderer does not repeat them.
 */

import { describe, it, expect } from 'vitest';
import { AuthoredPanel, AUTHORED_PANEL_IDS } from './authored-panel.js';
import { PanelInterface } from './panel-interface.js';
import { ExpressionRenderer } from '../rosetta-core/expression-renderer.js';
import type { RosettaConcept, PanelExpression, PanelId } from '../rosetta-core/types.js';

function concept(panels: Array<[PanelId, PanelExpression]>): RosettaConcept {
  return {
    id: 'demo-concept',
    name: 'Demo Concept',
    domain: 'mathematics',
    description: 'A concept used to exercise the authored panel.',
    panels: new Map(panels),
    relationships: [],
  };
}

describe('AuthoredPanel', () => {
  it('covers the panel ids that have no dedicated class', () => {
    expect([...AUTHORED_PANEL_IDS].sort()).toEqual(['lean4', 'rust', 'typescript', 'vhdl']);
  });

  it('is a PanelInterface with a readable name', () => {
    const panel = new AuthoredPanel('lean4');
    expect(panel).toBeInstanceOf(PanelInterface);
    expect(panel.panelId).toBe('lean4');
    expect(panel.name).toBe('Lean 4 Panel');
    expect(panel.getCapabilities().hasCodeGeneration).toBe(false);
  });

  it('translate returns the stored expression for its id', () => {
    const expr: PanelExpression = { panelId: 'rust', explanation: 'Uses ndarray for the tensor.' };
    const out = new AuthoredPanel('rust').translate(concept([['rust', expr]]));
    expect(out).toEqual(expr);
  });

  it('translate falls back to the description when no expression exists', () => {
    const out = new AuthoredPanel('typescript').translate(concept([]));
    expect(out.panelId).toBe('typescript');
    expect(out.code).toBeUndefined();
    expect(out.explanation).toContain('A concept used to exercise the authored panel.');
  });

  it('formatExpression prints code, explanation, examples and notes', () => {
    const text = new AuthoredPanel('typescript').formatExpression({
      panelId: 'typescript',
      code: 'export const x = 1;',
      explanation: 'One constant.',
      examples: ['x + 1'],
      pedagogicalNotes: 'Keep it small.',
    });
    expect(text).toContain('-- TypeScript --');
    expect(text).toContain('export const x = 1;');
    expect(text).toContain('One constant.');
    expect(text).toContain('  - x + 1');
    expect(text).toContain('Notes: Keep it small.');
  });

  it('renders the stored text once through the ExpressionRenderer', () => {
    const explanation = 'The Phase 749 primitive exports a BilinearForm interface.';
    const c = concept([['typescript', { panelId: 'typescript', explanation }]]);
    const renderer = new ExpressionRenderer();
    for (const depth of ['active', 'deep'] as const) {
      const out = renderer.render(c, 'typescript', new AuthoredPanel('typescript'), depth);
      expect(out.content.split(explanation).length - 1).toBe(1);
    }
  });
});
