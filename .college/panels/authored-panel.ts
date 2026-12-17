/**
 * Authored panel -- renders the expression a concept's author wrote for a
 * panel id that has no dedicated panel class.
 *
 * The nine dedicated panels (Python, C++, Java, Lisp, Pascal, Fortran, Perl,
 * ALGOL, Unison) each bring a formatting convention and can generate code from
 * a bare concept. Concepts also carry hand-written expressions for languages
 * with no such class (TypeScript, Rust, Lean 4). Without a panel instance the
 * ExpressionRenderer falls back to the concept description and the authored
 * text is never shown, so this panel prints the stored expression as written.
 *
 * @module panels/authored-panel
 */

import { PanelInterface } from './panel-interface.js';
import type { PanelCapabilities } from './panel-interface.js';
import type { RosettaConcept, PanelExpression, PanelId } from '../rosetta-core/types.js';

/** Display names for the panel ids that have no dedicated panel class. */
export const AUTHORED_PANEL_NAMES: Readonly<Partial<Record<PanelId, string>>> = {
  typescript: 'TypeScript',
  rust: 'Rust',
  lean4: 'Lean 4',
  vhdl: 'VHDL',
};

/** Panel ids rendered by AuthoredPanel rather than a dedicated class. */
export const AUTHORED_PANEL_IDS: readonly PanelId[] = Object.keys(AUTHORED_PANEL_NAMES) as PanelId[];

export class AuthoredPanel extends PanelInterface {
  readonly panelId: PanelId;
  readonly name: string;
  readonly description: string;
  private readonly label: string;

  constructor(panelId: PanelId) {
    super();
    this.panelId = panelId;
    this.label = AUTHORED_PANEL_NAMES[panelId] ?? panelId;
    this.name = `${this.label} Panel`;
    this.description = `Hand-written ${this.label} expressions from concept authors, shown as written.`;
  }

  /**
   * Return the concept's own expression for this panel. A concept with none
   * gets an explanation-only expression built from its description; this
   * panel does not generate code.
   */
  translate(concept: RosettaConcept): PanelExpression {
    const stored = concept.panels.get(this.panelId);
    if (stored) return { ...stored, panelId: this.panelId };
    return { panelId: this.panelId, explanation: `${concept.name}: ${concept.description}` };
  }

  getCapabilities(): PanelCapabilities {
    return {
      supportedDomains: [],
      mathLibraries: [],
      hasCodeGeneration: false,
      hasPedagogicalNotes: true,
      expressionFormats: ['code', 'explanation', 'example'],
    };
  }

  formatExpression(expression: PanelExpression): string {
    const parts: string[] = [`-- ${this.label} --`, ''];
    if (expression.code) {
      parts.push(expression.code, '');
    }
    if (expression.explanation) {
      parts.push(expression.explanation, '');
    }
    if (expression.examples && expression.examples.length > 0) {
      parts.push('Examples:');
      for (const ex of expression.examples) parts.push(`  - ${ex}`);
      parts.push('');
    }
    if (expression.pedagogicalNotes) {
      parts.push(`Notes: ${expression.pedagogicalNotes}`);
    }
    return parts.join('\n').trimEnd();
  }
}
