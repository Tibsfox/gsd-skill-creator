/**
 * a05-skill-artifact-code-2: generated agent files must carry frontmatter that parses
 * as YAML and round-trips the description exactly.
 *
 * Spec: Claude Code skips an agent file whose YAML frontmatter does not parse (sub-agents
 * reference), so the emitted text, not only the JavaScript object, must be valid YAML.
 * The default cluster description ("Combines expertise from: a, b. ...") contains
 * colon-space, which a plain YAML scalar may not hold.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import matter from 'gray-matter';
import { AgentGenerator, USER_AGENT_BUG_WARNING } from './agent-generator.js';
import { ClusterDetector, type SkillCluster } from './cluster-detector.js';
import { SkillStore } from '../storage/skill-store.js';
import { generateAgentContent } from '../teams/team-agent-generator.js';

const DAY = 24 * 60 * 60 * 1000;

function parse(content: string): Record<string, unknown> {
  // Fresh string copy each time so gray-matter's cache cannot mask a parse.
  return matter(String(content), {}).data as Record<string, unknown>;
}

describe('AgentGenerator emits parseable frontmatter (a05-skill-artifact-code-2)', () => {
  let tempDir: string;
  let skillStore: SkillStore;

  beforeEach(async () => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-gen-ea2612-'));
    const skillsDir = path.join(tempDir, 'skills');
    fs.mkdirSync(skillsDir, { recursive: true });
    skillStore = new SkillStore(skillsDir);
    for (const name of ['alpha-skill', 'beta-skill']) {
      await skillStore.create(
        name,
        {
          name,
          description: `Test skill ${name}`,
          triggers: { intents: [], files: [], contexts: [], threshold: 0.5 },
          enabled: true,
        },
        `${name} body`,
      );
    }
  });

  afterEach(() => {
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  function generator(): AgentGenerator {
    return new AgentGenerator(skillStore, { agentsDir: path.join(tempDir, 'agents') });
  }

  it('the default description of a detected two-skill cluster parses and round-trips', async () => {
    const now = Date.now();
    const clusters = new ClusterDetector().detect([
      {
        skillPair: ['alpha-skill', 'beta-skill'],
        coActivationCount: 8,
        sessions: ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8'],
        firstSeen: now - 14 * DAY,
        lastSeen: now,
      },
    ]);
    expect(clusters).toHaveLength(1);
    const cluster = clusters[0];

    const result = await generator().generateContent(cluster);

    let data: Record<string, unknown> = {};
    expect(() => {
      data = parse(result.content);
    }).not.toThrow();
    expect(data.description).toBe(cluster.suggestedDescription);
    expect(data.name).toBe(result.name);
  });

  const tricky = [
    'Reviews code: finds bugs and style issues',
    'Handles tickets #42 and #43 # with a hash comment marker',
    '*starred description that begins with an alias marker',
    'Says "hello" and it\'s quoted',
    '- looks like a list item',
  ];

  for (const description of tricky) {
    it(`round-trips description ${JSON.stringify(description)}`, async () => {
      const cluster: SkillCluster = {
        id: 'cluster-tricky',
        skills: ['alpha-skill', 'beta-skill'],
        coActivationScore: 0.8,
        stabilityDays: 14,
        suggestedName: 'tricky-agent',
        suggestedDescription: description,
      };

      const result = await generator().generateContent(cluster);

      let data: Record<string, unknown> = {};
      expect(() => {
        data = parse(result.content);
      }).not.toThrow();
      expect(data.description).toBe(description);
    });
  }

  it('the user-level warning does not advise the removed /agents wizard', () => {
    expect(USER_AGENT_BUG_WARNING).not.toMatch(/Use the \/agents UI/);
  });
});

describe('generateAgentContent emits parseable frontmatter (a05-skill-artifact-code-2)', () => {
  const teamName = 'ops: blue #1';
  const tools = ['Read', 'Write'];

  it('a worker whose name holds colon-space parses and keeps the full name and team', () => {
    const member = { agentId: 'worker-1', name: 'Lead: Alpha', agentType: 'worker', tools };
    const content = generateAgentContent(member, teamName, tools);

    let data: Record<string, unknown> = {};
    expect(() => {
      data = parse(content);
    }).not.toThrow();
    expect(data.name).toBe('worker-1');
    expect(String(data.description)).toContain('Lead: Alpha');
    expect(String(data.description)).toContain(teamName);
  });

  it('a router for a team whose name holds colon-space parses and keeps the team name', () => {
    const member = { agentId: 'router-1', name: 'Router', agentType: 'router', tools };
    const content = generateAgentContent(member, teamName, tools);

    let data: Record<string, unknown> = {};
    expect(() => {
      data = parse(content);
    }).not.toThrow();
    expect(data.name).toBe('router-1');
    expect(String(data.description)).toContain(teamName);
  });
});
