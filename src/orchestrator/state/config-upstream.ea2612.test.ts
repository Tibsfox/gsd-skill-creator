/**
 * a02-orchestration-4 (ea2612): upstream gsd-core config shapes.
 *
 * Spec (upstream gsd-core config-schema manifest and planning-config reference):
 * - `effort` is a section: `effort.default`, `effort.routing_tier_defaults.<light|standard|heavy>`
 *   and `effort.agent_overrides.<agent-id>` are valid keys, so an object value is valid.
 * - "A present non-object section is an inheritance barrier. `workflow: null` removes"
 *   the workflow defaults; it does not make the whole config unreadable.
 */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { validateConfig } from './config-validator.js';
import { parseConfig } from './config-reader.js';
import { configValidateCommand } from '../../cli/commands/config-validate.js';

describe('a02-orchestration-4: upstream effort section', () => {
  it('control: a string effort value is valid', () => {
    expect(validateConfig({ effort: 'high' }).valid).toBe(true);
  });

  it('accepts effort as an object section with default, routing_tier_defaults and agent_overrides', () => {
    const result = validateConfig({
      effort: {
        default: 'high',
        routing_tier_defaults: { light: 'low', standard: 'medium', heavy: 'high' },
        agent_overrides: { 'gsd-executor': 'high' },
      },
    });
    expect(result.errors).toEqual([]);
    expect(result.valid).toBe(true);
  });

  describe('config validate CLI', () => {
    let dir: string | undefined;
    afterEach(() => {
      vi.restoreAllMocks();
      if (dir) rmSync(dir, { recursive: true, force: true });
      dir = undefined;
    });

    it('exits 0 for a config whose effort is {"default":"high"}', async () => {
      dir = mkdtempSync(join(tmpdir(), 'ea2612-config-'));
      const configPath = join(dir, 'config.json');
      writeFileSync(configPath, JSON.stringify({ effort: { default: 'high' } }));
      vi.spyOn(console, 'log').mockImplementation(() => {});
      const code = await configValidateCommand([`--config=${configPath}`, '--json']);
      expect(code).toBe(0);
    });
  });
});

describe('a02-orchestration-4: workflow: null is a section barrier, not a parse failure', () => {
  it('control: a config without workflow keeps its mode', () => {
    expect(parseConfig('{"mode":"yolo"}')?.mode).toBe('yolo');
  });

  it('keeps the rest of the config when workflow is null', () => {
    const parsed = parseConfig('{"mode":"yolo","workflow":null}');
    expect(parsed).not.toBeNull();
    expect(parsed?.mode).toBe('yolo');
  });
});
