/**
 * Brainstorm bridge: run the lucid stage's top open ideas through fitting
 * brainstorm techniques from src/brainstorm, without an LLM.
 *
 * src/brainstorm runs a live session through stateful TechniqueInstance
 * objects whose rounds stamp Date.now() and randomUUID() and whose idea
 * content is meant to be produced by agents. None of that is deterministic,
 * so this bridge uses only the deterministic parts of the module:
 *  - technique metadata (name, category) from TechniqueEngine.getConfig,
 *    whose constructors are pure;
 *  - the prompt catalogues SCAMPER_PROMPTS and HAT_DESCRIPTIONS;
 *  - the pathway table (recommended_for signal phrases and technique
 *    sequences) and PathwayRouter.recommendPathway's scoring rule. The table
 *    is mirrored here because PathwayRouter reads its JSON configs from disk
 *    beside its own source file, which the tsc build does not copy to dist;
 *    a test keeps the mirror equal to the router.
 * Prompts and expansions are filled templates: questions to think with,
 * never answers. Output is a pure function of (ideas, limit, seed).
 *
 * No clock, no IO, no memory writes. Withheld ideas are skipped and every
 * rendered string passes through scrubHomePaths.
 *
 * @module dream/brainstorm-bridge
 */

import { TechniqueEngine } from '../brainstorm/techniques/engine.js';
import { SCAMPER_PROMPTS, HAT_DESCRIPTIONS } from '../brainstorm/shared/constants.js';
import type { HatColor, PathwayId, ScamperLens, TechniqueCategory, TechniqueId } from '../brainstorm/shared/types.js';
import { isWithheldText } from './memory-docs.js';
import { scrubHomePaths } from './session.js';
import type { IdeaEntry, SeedKind } from './ideation.js';

// ─── Types ───────────────────────────────────────────────────────────────────

/** One idea run through one technique. */
export interface BrainstormSession {
  ideaId: string;
  ideaTitle: string;
  /** Pathway the idea's text recommends (PathwayRouter scoring rule). */
  pathway: PathwayId;
  technique: TechniqueId;
  techniqueName: string;
  category: TechniqueCategory;
  /** Why this technique fits this idea. */
  rationale: string;
  /** The technique's catalogue prompts used in this session. */
  prompts: string[];
  /** Prompts filled in with the idea's own data. */
  expansions: string[];
  /** Concrete questions to settle before scoping work. */
  nextQuestions: string[];
}

export interface BrainstormOptions {
  /** Number of ideas to take (top of the ranked list). */
  limit: number;
  /** Seed for tie-breaks and prompt variants; same seed, same output. */
  seed: string;
}

// ─── Pathways (mirror of src/brainstorm/pathways/configs) ────────────────────

/** Pathway signal phrases and technique sequences, in router tie-break order. */
export const PATHWAY_TABLE: ReadonlyArray<{ id: PathwayId; recommendedFor: readonly string[]; sequence: readonly TechniqueId[] }> = [
  {
    id: 'creative-exploration',
    recommendedFor: ['open-ended exploration', 'new product ideas', 'creative projects', 'starting from scratch', 'no clear direction', 'brainstorm', 'imagine', 'explore', 'possibilities', 'discover', 'create', 'new ideas', 'starting fresh'],
    sequence: ['freewriting', 'mind-mapping', 'rapid-ideation', 'rapid-ideation', 'rapid-ideation', 'affinity-mapping'],
  },
  {
    id: 'problem-solving',
    recommendedFor: ['how might we', 'why is this happening', 'root cause', 'problem', 'reduce', 'fix', 'solve', 'understand'],
    sequence: ['question-brainstorming', 'starbursting', 'five-whys', 'scamper'],
  },
  {
    id: 'product-innovation',
    recommendedFor: ['improve', 'existing product', 'feature', 'process', 'better', 'enhance', 'optimize', 'product', 'service'],
    sequence: ['scamper', 'rolestorming', 'lotus-blossom'],
  },
  {
    id: 'decision-making',
    recommendedFor: ['decide', 'decision', 'choose', 'options', 'compare', 'which', 'trade-off', 'complex choice', 'multiple perspectives'],
    sequence: ['six-thinking-hats', 'storyboarding'],
  },
  { id: 'free-form', recommendedFor: [], sequence: [] },
];

/**
 * PathwayRouter.recommendPathway's rule: count signal phrases contained in
 * the text, highest count wins, ties go to the earlier pathway, no match
 * gives free-form.
 */
export function recommendPathwayFor(text: string): PathwayId {
  const lower = text.toLowerCase();
  let best: PathwayId = 'free-form';
  let bestScore = 0;
  for (const p of PATHWAY_TABLE) {
    const score = p.recommendedFor.filter((ph) => lower.includes(ph)).length;
    if (score > bestScore) { bestScore = score; best = p.id; }
  }
  return best;
}

// ─── Technique fit ───────────────────────────────────────────────────────────

/**
 * Techniques one reader can run alone from a template. Collaborative rounds
 * (brainwriting-635, round-robin, brain-netting), pool-based affinity mapping
 * and pure-generation techniques (freewriting, rapid-ideation,
 * figure-storming) need people or a model and are left out.
 */
export const BRIDGE_TECHNIQUES: readonly TechniqueId[] = [
  'scamper', 'six-thinking-hats', 'starbursting', 'five-whys', 'question-brainstorming',
  'lotus-blossom', 'rolestorming', 'mind-mapping', 'storyboarding',
];

/** CHOSEN: techniques that suit each seed kind, best first. */
export const KIND_TECHNIQUES: Record<SeedKind, readonly TechniqueId[]> = {
  'open-question': ['five-whys', 'starbursting', 'question-brainstorming'],
  paper: ['scamper', 'six-thinking-hats', 'lotus-blossom'],
  followup: ['storyboarding', 'five-whys', 'six-thinking-hats'],
  'memory-thread': ['five-whys', 'question-brainstorming', 'storyboarding'],
  'memory-gap': ['question-brainstorming', 'mind-mapping', 'five-whys'],
  'module-wiring': ['storyboarding', 'rolestorming', 'scamper'],
  'concept-gap': ['mind-mapping', 'starbursting', 'lotus-blossom'],
  'code-note': ['starbursting', 'scamper', 'five-whys'],
};

/** CHOSEN: built-overlap at which the idea may already exist in src. */
const BUILT_THRESHOLD = 0.6;

function fnv(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return h >>> 0;
}

/** mulberry32 over an FNV-1a hash of the key. */
function rng(key: string): () => number {
  let a = fnv(key);
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(xs: readonly T[], key: string): T[] {
  const r = rng(key);
  const out = [...xs];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

interface Pick { technique: TechniqueId; score: number; reasons: string[] }

/** Rank the bridge techniques for one idea; ties break by a seeded hash. */
export function chooseTechniques(idea: IdeaEntry, pathway: PathwayId, seed: string): Pick[] {
  const seq = PATHWAY_TABLE.find((p) => p.id === pathway)?.sequence ?? [];
  const picks: Pick[] = BRIDGE_TECHNIQUES.map((t) => {
    let score = 0;
    const reasons: string[] = [];
    for (const k of idea.kinds) {
      const pos = KIND_TECHNIQUES[k]?.indexOf(t) ?? -1;
      if (pos >= 0) { score += 3 - pos; reasons.push('suits ' + k + ' ideas'); }
    }
    if (seq.includes(t)) { score += 2; reasons.push('in the ' + pathway + ' pathway'); }
    if (idea.bridge && t === 'scamper') { score += 2; reasons.push('the Combine lens can fold in the bridged paper'); }
    if (idea.builtOverlap >= BUILT_THRESHOLD && t === 'six-thinking-hats') { score += 2; reasons.push('White and Black hats can test whether it is already built'); }
    return { technique: t, score, reasons: [...new Set(reasons)] };
  });
  const tie = (t: TechniqueId) => fnv(seed + '\u0000' + idea.id + '\u0000' + t);
  return picks.sort((a, b) => b.score - a.score || tie(a.technique) - tie(b.technique) || (a.technique < b.technique ? -1 : 1));
}

/** CHOSEN: three techniques for ideas with more evidence or a bridge, else two. */
export function techniqueCount(idea: IdeaEntry): 2 | 3 {
  return idea.support >= 2 || idea.bridge !== undefined || idea.kinds.length > 1 ? 3 : 2;
}

// ─── Text hygiene ────────────────────────────────────────────────────────────

function clean(s: string): string {
  return scrubHomePaths(s).replace(/\s+/g, ' ').trim();
}

function withheldIdea(i: IdeaEntry): boolean {
  if (isWithheldText(i.title) || isWithheldText(i.id)) return true;
  if (i.note && isWithheldText(i.note)) return true;
  if (i.bridge && (isWithheldText(i.bridge.text) || isWithheldText(i.bridge.source))) return true;
  return i.seeds.some((s) => isWithheldText(s.text) || isWithheldText(s.source));
}

const STOP = new Set(['about', 'after', 'again', 'against', 'being', 'between', 'could', 'every', 'from', 'have', 'into', 'more', 'need', 'needs', 'only', 'other', 'should', 'some', 'than', 'that', 'their', 'there', 'these', 'they', 'this', 'those', 'through', 'under', 'until', 'what', 'when', 'where', 'which', 'while', 'with', 'without', 'would', 'still', 'does', 'also', 'each', 'make', 'used', 'using']);

/** Distinctive words of the idea, in first-seen order. */
function terms(idea: IdeaEntry): string[] {
  const out: string[] = [];
  const text = [idea.title, ...idea.seeds.map((s) => s.text)].join(' ').toLowerCase();
  for (const w of text.split(/[^a-z0-9-]+/)) {
    if (w.length < 5 || STOP.has(w) || /^[\d-]+$/.test(w) || out.includes(w)) continue;
    out.push(w);
  }
  return out;
}

function sourceList(idea: IdeaEntry): string[] {
  return [...new Set(idea.seeds.map((s) => clean(s.source) + ':' + s.line))].slice(0, 4);
}

// ─── Technique templates ─────────────────────────────────────────────────────

interface Filled { prompts: string[]; expansions: string[]; nextQuestions: string[] }

const SCAMPER_ORDER: readonly ScamperLens[] = ['substitute', 'combine', 'adapt', 'modify', 'put-to-another-use', 'eliminate', 'reverse'];
const HAT_ORDER: readonly HatColor[] = ['blue', 'white', 'red', 'black', 'yellow', 'green'];
const STAR: ReadonlyArray<[string, string]> = [
  ['Who', 'Who is affected? Who would use this? Who decides?'],
  ['What', 'What is the core problem? What assumptions are we making?'],
  ['Where', 'Where in the project does this live? Where are the dependencies?'],
  ['When', 'When does this matter? When would it be done?'],
  ['Why', 'Why does this problem exist? Why has it not been done yet?'],
  ['How', 'How would it work? How would we measure success?'],
];
const ROLES: readonly string[] = ['a new contributor', 'the operator running it daily', 'a downstream user of the CLI', 'a reviewer reading the diff', 'the maintainer a year from now', 'a skeptic of the feature'];

function fill(t: TechniqueId, idea: IdeaEntry, title: string, key: string): Filled {
  const q = '"' + title + '"';
  switch (t) {
    case 'scamper': {
      let lenses = shuffle(SCAMPER_ORDER, key).slice(0, 3);
      if (idea.bridge && !lenses.includes('combine')) lenses = ['combine', ...lenses.slice(0, 2)];
      lenses = SCAMPER_ORDER.filter((l) => lenses.includes(l));
      const ex = lenses.map((l) => '[' + l + '] ' + SCAMPER_PROMPTS[l][0] + ' Applied to: ' + title);
      if (idea.bridge) ex.push('[combine] Combine with arXiv ' + idea.bridge.arxiv + ': ' + clean(idea.bridge.text));
      return {
        prompts: lenses.map((l) => l + ': ' + SCAMPER_PROMPTS[l][0]),
        expansions: ex,
        nextQuestions: ['Which lens produced a variant small enough to try in one session?', 'What would the ' + lenses[0] + ' variant of ' + q + ' cost to prototype?'],
      };
    }
    case 'six-thinking-hats': {
      const support = idea.support + ' source' + (idea.support === 1 ? '' : 's');
      const ex: Record<HatColor, string> = {
        blue: 'Blue: frame the decision as accept, dismiss or done for ' + q + '.',
        white: 'White: evidence is ' + support + ' (' + sourceList(idea).join(', ') + '), newest seed ' + idea.ageDays + ' d old, freshness ' + idea.freshness + '.',
        red: 'Red: does ' + q + ' still feel worth doing after ' + idea.timesSeen + ' dream' + (idea.timesSeen === 1 ? '' : 's') + '?',
        black: idea.builtOverlap >= BUILT_THRESHOLD
          ? 'Black: ' + Math.round(idea.builtOverlap * 100) + '% of its terms already name src modules; it may be built already.'
          : 'Black: what breaks, or what does it cost, if ' + q + ' is done badly?',
        yellow: 'Yellow: what gets easier once ' + q + ' exists?',
        green: idea.bridge ? 'Green: borrow the approach of arXiv ' + idea.bridge.arxiv + '.' : 'Green: what is a smaller or stranger version of ' + q + '?',
      };
      return {
        prompts: HAT_ORDER.map((h) => h + ' hat (' + HAT_DESCRIPTIONS[h].mode + '): ' + HAT_DESCRIPTIONS[h].focus),
        expansions: HAT_ORDER.map((h) => ex[h]),
        nextQuestions: ['Which hat raised the strongest objection, and can it be answered with a read of the code?', 'Is the decision for ' + q + ' accept, dismiss or done?'],
      };
    }
    case 'starbursting': {
      const cats = STAR.filter((c) => shuffle(STAR, key).slice(0, 4).includes(c));
      return {
        prompts: cats.map(([c, p]) => c + ': ' + p),
        expansions: cats.map(([c, p]) => c + ': ' + p.split('?')[0] + ', for ' + q + '?'),
        nextQuestions: ['Which of these questions can the code or the docs answer today?', 'Which unanswered question blocks ' + q + ' most?'],
      };
    }
    case 'five-whys': {
      const chain = ['Why is ' + q + ' still open?'];
      for (let d = 2; d <= 5; d++) chain.push('Why ' + d + ': why is the answer to why ' + (d - 1) + ' true?');
      return {
        prompts: ['Ask why five times; each answer must be a cause of the one before it. Depth 1 is a symptom, depth 5 a root cause.'],
        expansions: chain,
        nextQuestions: ['Is the root cause in code, in process or in missing knowledge?', 'Would fixing the root cause close ' + q + ' or only make it easier?'],
      };
    }
    case 'question-brainstorming': {
      const w = shuffle(terms(idea), key).slice(0, 3);
      const ex = ['What would have to be true for ' + q + ' to be done?', 'What is the smallest test that tells us ' + q + ' is worth it?'];
      for (const x of w) ex.push('What does "' + x + '" mean here, and who depends on it?');
      return {
        prompts: ['Generate questions only, never answers. Quantity first; sort later.'],
        expansions: ex,
        nextQuestions: ['Which question, once answered, removes the most others?'],
      };
    }
    case 'lotus-blossom': {
      const petals = [...shuffle(terms(idea), key), 'cost', 'users', 'risks', 'tests', 'docs', 'timing', 'alternatives', 'scope'].slice(0, 8);
      return {
        prompts: ['Put the idea at the centre, write eight related themes around it, then make each theme the centre of its own eight.'],
        expansions: ['Centre: ' + title, ...petals.map((p, i) => 'Petal ' + (i + 1) + ': ' + p + '; what are eight ideas about ' + p + ' for this?')],
        nextQuestions: ['Which petal has the most concrete sub-ideas?', 'Which petals belong to a different idea and should be split off?'],
      };
    }
    case 'rolestorming': {
      const roles = shuffle(ROLES, key).slice(0, 3);
      return {
        prompts: ['Take on a role other than your own and propose ideas as that person would; keep the persona constructive.'],
        expansions: roles.map((r) => 'As ' + r + ': what would I want from ' + q + ', and what would I fear?'),
        nextQuestions: ['Which role is least served by the project today?', 'Did any role propose something the others would block?'],
      };
    }
    case 'mind-mapping': {
      const branches = [...new Set(idea.kinds.map((k) => 'seed kind ' + k))];
      for (const s of idea.seeds) branches.push('source ' + clean(s.source).split('/').slice(0, 2).join('/'));
      for (const x of shuffle(terms(idea), key).slice(0, 3)) branches.push('theme ' + x);
      return {
        prompts: ['Write the idea in the centre and branch out by association; organise without judging.'],
        expansions: ['Centre: ' + title, ...[...new Set(branches)].slice(0, 7).map((b) => 'Branch: ' + b)],
        nextQuestions: ['Which two branches connect in a way nobody has written down?', 'Which branch is a separate idea?'],
      };
    }
    case 'storyboarding': {
      return {
        prompts: ['Tell the change as a sequence of frames, from the situation today to the situation after.'],
        expansions: [
          'Frame 1, today: ' + title,
          'Frame 2, trigger: what event makes someone need this?',
          'Frame 3, first step: what is the first command, file or call they touch?',
          'Frame 4, middle: what has to exist for the next step to work?',
          'Frame 5, after: what can they do now that they could not before?',
        ],
        nextQuestions: ['Which frame has no code behind it yet?', 'Who is the person in frame 2?'],
      };
    }
    default:
      return { prompts: [], expansions: [], nextQuestions: [] };
  }
}

// ─── Public API ──────────────────────────────────────────────────────────────

let engine: TechniqueEngine | null = null;
function meta(t: TechniqueId): { name: string; category: TechniqueCategory } {
  engine ??= new TechniqueEngine();
  const c = engine.getConfig(t);
  return { name: c.name, category: c.category };
}

/**
 * Take the top open ideas (input order is the lucid ranking) and run each
 * through two or three fitting techniques. Pure and deterministic for a
 * given seed. Withheld ideas are skipped, not counted toward the limit.
 */
export function brainstormIdeas(ideas: readonly IdeaEntry[], opts: BrainstormOptions): BrainstormSession[] {
  const limit = Number.isFinite(opts.limit) ? Math.max(0, Math.floor(opts.limit)) : 0;
  const chosen = ideas.filter((i) => i.status === 'open' && !withheldIdea(i)).slice(0, limit);
  const out: BrainstormSession[] = [];
  for (const idea of chosen) {
    const title = clean(idea.title);
    const pathway = recommendPathwayFor([idea.title, ...idea.seeds.map((s) => s.text)].join(' '));
    const picks = chooseTechniques(idea, pathway, opts.seed).slice(0, techniqueCount(idea));
    for (const p of picks) {
      const f = fill(p.technique, idea, title, opts.seed + '\u0000' + idea.id + '\u0000' + p.technique);
      const m = meta(p.technique);
      out.push({
        ideaId: idea.id,
        ideaTitle: title,
        pathway,
        technique: p.technique,
        techniqueName: m.name,
        category: m.category,
        rationale: p.reasons.length ? clean(p.reasons.join('; ')) : 'seeded pick among equally fitting techniques',
        prompts: f.prompts.map(clean),
        expansions: f.expansions.map(clean),
        nextQuestions: f.nextQuestions.map(clean),
      });
    }
  }
  return out;
}

/** Neutralise markdown links so idea text cannot inject hrefs. */
function mdText(s: string): string {
  return clean(s).replace(/\[([^\]]*)\]\(([^)]*)\)/g, '$1 ($2)');
}

/**
 * A wiki note (markdown) for the sessions, grouped by idea in input order.
 * Sessions whose text matches the withheld pattern are dropped.
 */
export function renderBrainstormMarkdown(sessions: readonly BrainstormSession[], opts: { seed?: string } = {}): string {
  const visible = sessions.filter((s) => ![s.ideaTitle, s.rationale, ...s.prompts, ...s.expansions, ...s.nextQuestions].some((x) => isWithheldText(x)));
  const lines: string[] = ['# Brainstorm', ''];
  lines.push('Top open ideas from the lucid stage, each run through two or three brainstorm techniques. ' +
    'These are filled templates from the technique catalogues in src/brainstorm (prompt lists, pathway table); no model ran, so every expansion is a question to think with, not an answer.' +
    (opts.seed !== undefined ? ' Seed: ' + mdText(opts.seed) + '.' : ''));
  lines.push('');
  if (!visible.length) {
    lines.push('No open ideas to brainstorm.');
    return lines.join('\n') + '\n';
  }
  const order: string[] = [];
  const groups = new Map<string, BrainstormSession[]>();
  for (const s of visible) {
    if (!groups.has(s.ideaId)) { groups.set(s.ideaId, []); order.push(s.ideaId); }
    (groups.get(s.ideaId) as BrainstormSession[]).push(s);
  }
  for (const id of order) {
    const g = groups.get(id) as BrainstormSession[];
    lines.push('## ' + mdText(g[0].ideaTitle), '');
    lines.push('Idea ' + id + ', pathway ' + g[0].pathway + ', techniques: ' + g.map((s) => s.techniqueName).join(', ') + '.', '');
    for (const s of g) {
      lines.push('### ' + mdText(s.techniqueName) + ' (' + s.category + ')', '');
      lines.push('Why this technique: ' + mdText(s.rationale) + '.', '');
      lines.push('**Prompts**', '');
      for (const p of s.prompts) lines.push('- ' + mdText(p));
      lines.push('', '**Expansions**', '');
      for (const e of s.expansions) lines.push('- ' + mdText(e));
      lines.push('', '**Next questions**', '');
      s.nextQuestions.forEach((q, i) => lines.push(i + 1 + '. ' + mdText(q)));
      lines.push('');
    }
  }
  return lines.join('\n');
}
