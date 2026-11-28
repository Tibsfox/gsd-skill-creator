/**
 * A key whose schema is z.any() or z.unknown() may be missing from the object.
 *
 * Characterization test. Under zod 4.3 an object schema accepted a missing key
 * whenever the key's schema accepted undefined. From zod 4.6 the key has to be
 * present unless the schema is optional. A value of undefined is dropped by
 * JSON.stringify, so a record written with payload: undefined comes back from
 * disk without the key; these schemas must keep reading such records. Each key
 * below is declared .optional() for that reason, and each case fails if the
 * .optional() is removed.
 */
import { describe, it, expect } from 'vitest';
import type { z } from 'zod';
import { KernelMessageSchema } from '../../src/chipset/exec/messages.js';
import { PortMessageSchema } from '../../src/chipset/teams/message-port.js';
import { ChroniclerConfigSchema } from '../../src/den/chronicler.js';
import { CommsLogConfigSchema } from '../../src/den/comms-log.js';
import { ConfiguratorConfigSchema } from '../../src/den/configurator.js';
import { CoordinatorConfigSchema } from '../../src/den/coordinator.js';
import { ExecutorConfigSchema } from '../../src/den/executor.js';
import { IntakeConfigSchema } from '../../src/den/intake.js';
import { MonitorConfigSchema } from '../../src/den/monitor.js';
import { PlannerConfigSchema } from '../../src/den/planner.js';
import { SentinelConfigSchema } from '../../src/den/sentinel.js';
import { VerifierConfigSchema } from '../../src/den/verifier.js';
import { ToolResultBlockSchema } from '../../src/discovery/types.js';
import { ClassificationResultSchema } from '../../src/orchestrator/intent/types.js';
import { DebugIpcRawEventSchema } from '../../src/types/ipc-events.js';

const extractedArguments = {
  phaseNumber: null,
  flags: [],
  description: null,
  version: null,
  profile: null,
  raw: '',
};

/** [label, schema, the key under test, a valid object that carries the key] */
const cases: Array<[string, z.ZodType, string, Record<string, unknown>]> = [
  ['KernelMessageSchema.payload', KernelMessageSchema, 'payload', {
    id: 'm1', type: 'budget-query', priority: 0, sender: 'a', receiver: 'b',
    payload: { n: 1 }, timestamp: '2026-01-01T00:00:00.000Z',
  }],
  ['PortMessageSchema.payload', PortMessageSchema, 'payload', {
    id: 'm1', sender: 'a', receiver: 'b', type: 't', priority: 'normal',
    payload: { n: 1 }, timestamp: '2026-01-01T00:00:00.000Z',
  }],
  ['ChroniclerConfigSchema.busConfig', ChroniclerConfigSchema, 'busConfig', { busConfig: {} }],
  ['CommsLogConfigSchema.busConfig', CommsLogConfigSchema, 'busConfig', { busConfig: {} }],
  ['ConfiguratorConfigSchema.busConfig', ConfiguratorConfigSchema, 'busConfig', { busConfig: {} }],
  ['CoordinatorConfigSchema.busConfig', CoordinatorConfigSchema, 'busConfig', { busConfig: {} }],
  ['ExecutorConfigSchema.busConfig', ExecutorConfigSchema, 'busConfig', { busConfig: {} }],
  ['IntakeConfigSchema.busConfig', IntakeConfigSchema, 'busConfig', { busConfig: {} }],
  ['MonitorConfigSchema.busConfig', MonitorConfigSchema, 'busConfig', {
    busConfig: {}, totalBudget: 1000, agentBudgets: {},
  }],
  ['PlannerConfigSchema.busConfig', PlannerConfigSchema, 'busConfig', { busConfig: {} }],
  ['SentinelConfigSchema.busConfig', SentinelConfigSchema, 'busConfig', { busConfig: {} }],
  ['VerifierConfigSchema.busConfig', VerifierConfigSchema, 'busConfig', { busConfig: {} }],
  ['ToolResultBlockSchema.content', ToolResultBlockSchema, 'content', {
    type: 'tool_result', tool_use_id: 'u1', content: 'ok',
  }],
  ['ClassificationResultSchema.command', ClassificationResultSchema, 'command', {
    type: 'no-match', command: null, confidence: 0, arguments: extractedArguments,
    alternatives: [], lifecycleStage: null,
  }],
  ['DebugIpcRawEventSchema.payload', DebugIpcRawEventSchema, 'payload', {
    direction: 'send', command: 'ping', payload: { n: 1 },
  }],
];

describe('any/unknown keys may be missing (behaviour kept across the zod 4.6 upgrade)', () => {
  it('covers the 15 schemas that declare such a key', () => {
    expect(cases).toHaveLength(15);
  });

  it.each(cases)('%s: the fixture with the key is valid', (_label, schema, _key, withKey) => {
    expect(schema.safeParse(withKey).success).toBe(true);
  });

  it.each(cases)('%s: the same object without the key is valid', (_label, schema, key, withKey) => {
    const without = { ...withKey };
    delete without[key];
    expect(key in without).toBe(false);
    expect(schema.safeParse(without).success).toBe(true);
  });

  it('ClassificationResultSchema: an alternative may omit its command', () => {
    const result = ClassificationResultSchema.safeParse({
      type: 'ambiguous', command: null, confidence: 0.4, arguments: extractedArguments,
      alternatives: [{ confidence: 0.4 }], lifecycleStage: null,
    });
    expect(result.success).toBe(true);
  });
});
