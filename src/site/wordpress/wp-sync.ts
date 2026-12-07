import { htmlToMarkdown } from './html-to-md.js';
import yaml from 'js-yaml';
import { parseFrontmatter } from '../utils/frontmatter.js';
import { validateSafeName } from '../../validation/path-safety.js';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export interface WpPost {
  id: number;
  title: string;
  content: string;
  date: string;
  modified: string;
  slug: string;
  categories: string[];
  tags: string[];
  link: string;
}

export interface WpApiAdapter {
  fetchPosts(params: { since?: string; postId?: number }): Promise<WpPost[]>;
}

export interface WpApiPushAdapter {
  createPost(data: WpPostData): Promise<{ id: number }>;
  updatePost(id: number, data: WpPostData): Promise<void>;
}

export interface WpPostData {
  title: string;
  content: string;
  status?: string;
}

export type WriteFn = (path: string, content: string) => Promise<void>;
export type ReadFileFn = (path: string) => Promise<string>;

export interface PullOptions {
  since?: string;
  writeFn?: WriteFn;
}

export interface PullResult {
  pulled: number;
  files: string[];
}

export interface PushResult {
  action: 'created' | 'updated';
  postId: number;
}

/* ------------------------------------------------------------------ */
/*  Pull: WordPress -> local markdown                                   */
/* ------------------------------------------------------------------ */

/**
 * Pull posts from WordPress via the adapter and write them as
 * markdown files with YAML frontmatter to `outputDir`.
 */
export async function pullContent(
  api: WpApiAdapter,
  outputDir: string,
  options: PullOptions = {},
): Promise<PullResult> {
  const posts = await api.fetchPosts({ since: options.since });
  const writeFn = options.writeFn ?? defaultWrite;
  const files: string[] = [];

  // Validate every slug before the first write, so an unsafe slug later in
  // the list cannot leave a half-pulled output directory behind.
  for (const post of posts) {
    const slugCheck = validateSafeName(post.slug);
    if (!slugCheck.valid) {
      throw new Error(`Refusing to write post ${post.id}: unsafe slug (${slugCheck.error})`);
    }
  }

  for (const post of posts) {
    const md = htmlToMarkdown(post.content);
    const frontmatter = buildFrontmatter(post);
    const filePath = `${outputDir}/${post.slug}.md`;
    const fileContent = `---\n${frontmatter}---\n${md}\n`;

    await writeFn(filePath, fileContent);
    files.push(filePath);
  }

  return { pulled: posts.length, files };
}

function buildFrontmatter(post: WpPost): string {
  // Categories and tags are merged into one `tags` list.
  const tags = [...post.categories, ...post.tags];
  const data: Record<string, unknown> = {
    title: post.title,
    date: post.date,
    modified: post.modified,
    wp_post_id: post.id,
    wp_sync: true,
    slug: post.slug,
    ...(tags.length > 0 && { tags }),
    original_url: post.link,
  };
  // yaml.dump escapes every scalar so parseFrontmatter can read it back.
  return yaml.dump(data, { forceQuotes: true, quotingType: '"', lineWidth: -1 });
}

/* ------------------------------------------------------------------ */
/*  Push: local markdown -> WordPress                                   */
/* ------------------------------------------------------------------ */

/**
 * Push a local markdown file to WordPress.
 * Creates a new post or updates an existing one based on `wp_post_id`
 * in the frontmatter.
 */
export async function pushContent(
  api: WpApiPushAdapter,
  filePath: string,
  readFn: ReadFileFn = defaultRead,
): Promise<PushResult> {
  const raw = await readFn(filePath);
  const { frontmatter, content } = parseFrontmatter(raw, filePath);

  const postData: WpPostData = {
    title: frontmatter.title,
    content: content,
    status: frontmatter.draft ? 'draft' : 'publish',
  };

  if (frontmatter.wp_post_id != null) {
    await api.updatePost(frontmatter.wp_post_id, postData);
    return { action: 'updated', postId: frontmatter.wp_post_id };
  }

  const result = await api.createPost(postData);
  return { action: 'created', postId: result.id };
}

/* ------------------------------------------------------------------ */
/*  Default I/O (overridden in tests)                                   */
/* ------------------------------------------------------------------ */

async function defaultWrite(path: string, content: string): Promise<void> {
  const { writeFile, mkdir } = await import('node:fs/promises');
  const { dirname } = await import('node:path');
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, content, 'utf-8');
}

async function defaultRead(path: string): Promise<string> {
  const { readFile } = await import('node:fs/promises');
  return readFile(path, 'utf-8');
}
