/**
 * pic2html — Convert images to HTML table art
 *
 * Modern TypeScript recreation of foxglove's 2007 Pic2Html.exe (VB.NET).
 * Takes an input image and obfuscates it into an HTML table where each
 * pixel (or block of pixels) becomes a colored <td> with bgcolor.
 *
 * Originally built at home on the D: drive, tested with foxglove@philips.com
 * rendered as a 16-level grayscale HTML table — anti-scraping before anyone
 * called it that. June 3, 2007.
 *
 * @example
 *   npx gsd-skill-creator pic2html image.png
 *   npx gsd-skill-creator pic2html image.png --size 24
 *   npx gsd-skill-creator pic2html image.png --grayscale --levels 16
 *   npx gsd-skill-creator pic2html image.png --max-width 80 --quantize 8
 */

import * as p from '@clack/prompts';
import pc from 'picocolors';
import { readFile, writeFile } from 'fs/promises';
import { existsSync, mkdtempSync, rmSync } from 'fs';
import { tmpdir } from 'os';
import { basename, extname, join } from 'path';
import {
  ensureProcessAllowed,
  type ProcessContext,
} from '../../security/process-context.js';

// ── Types ──

interface Pic2HtmlOptions {
  size: number;
  output?: string;
  grayscale: boolean;
  levels: number;
  maxWidth?: number;
  quantize?: number;
  bg: string;
}

interface RGB {
  r: number;
  g: number;
  b: number;
}

// ── Color math ──

function quantizeColor(r: number, g: number, b: number, levels: number): RGB {
  const step = Math.floor(256 / levels);
  return {
    r: Math.min(Math.floor(r / step) * step + Math.floor(step / 2), 255),
    g: Math.min(Math.floor(g / step) * step + Math.floor(step / 2), 255),
    b: Math.min(Math.floor(b / step) * step + Math.floor(step / 2), 255),
  };
}

function toGrayscaleHex(r: number, g: number, b: number, levels: number): string {
  const gray = Math.floor(0.299 * r + 0.587 * g + 0.114 * b);
  const step = Math.floor(256 / levels);
  let val: number;

  if (levels <= 16) {
    // Match original Pic2Html pattern: 00, 11, 22, ... ff
    const nibble = Math.min(Math.floor(gray / step), 15);
    val = nibble * 17;
  } else {
    val = Math.min(Math.floor(gray / step) * step, 255);
  }

  const hex = val.toString(16).padStart(2, '0');
  return `${hex}${hex}${hex}`;
}

function toHex(n: number): string {
  return n.toString(16).padStart(2, '0');
}

// ── PNG decoder (minimal, no external deps) ──

/**
 * Python+Pillow decoder. The image path and the output path arrive as
 * sys.argv[1] and sys.argv[2], so neither is ever parsed as code or by a shell.
 */
const DECODE_SCRIPT = `
from PIL import Image
import struct, sys
img = Image.open(sys.argv[1]).convert('RGB')
w, h = img.size
pixels = img.load()
with open(sys.argv[2], 'wb') as f:
    f.write(struct.pack('<II', w, h))
    for y in range(h):
        for x in range(w):
            r, g, b = pixels[x, y]
            f.write(bytes([r, g, b]))
`;

interface ImageData {
  width: number;
  height: number;
  getPixel: (x: number, y: number) => RGB;
}

async function loadImage(path: string, ctx?: ProcessContext): Promise<ImageData> {
  // Use the canvas-less approach: decode PNG/BMP/PPM via raw parsing
  // For broad format support, shell out to ImageMagick or Python
  const ext = extname(path).toLowerCase();

  if (ext === '.ppm' || ext === '.pgm') {
    return loadPPM(path);
  }

  // For PNG/JPG/BMP/GIF — use Python+Pillow as the image decoder
  // This avoids pulling in sharp/canvas native deps
  const { execFileSync } = await import('child_process');
  // Private temp dir (mkdtemp), not a predictable shared path.
  const tmpDir = mkdtempSync(join(tmpdir(), 'pic2html-'));
  const tmpPath = join(tmpDir, 'pixels.bin');
  const argv = ['-c', DECODE_SCRIPT, path, tmpPath];

  try {
    // Security: single spawn site, argv form with no shell. The audit record
    // carries the exact program and argv that are spawned. ProcessContextDenied
    // propagates through the try/finally (finally only removes the temp dir).
    ensureProcessAllowed(ctx, 'cli/commands/pic2html', 'exec-file-sync', 'python3', argv);
    execFileSync('python3', argv, { stdio: 'pipe' });

    const buf = await readFile(tmpPath);
    const width = buf.readUInt32LE(0);
    const height = buf.readUInt32LE(4);
    const pixelData = buf.subarray(8);

    return {
      width,
      height,
      getPixel: (x: number, y: number): RGB => {
        const offset = (y * width + x) * 3;
        return {
          r: pixelData[offset],
          g: pixelData[offset + 1],
          b: pixelData[offset + 2],
        };
      },
    };
  } finally {
    try {
      rmSync(tmpDir, { recursive: true, force: true });
    } catch {
      // ignore cleanup errors
    }
  }
}

async function loadPPM(path: string): Promise<ImageData> {
  const buf = await readFile(path);
  const text = buf.toString('ascii');

  // Parse PPM P6 header
  const lines = text.split('\n');
  let headerEnd = 0;
  let magic = '';
  let width = 0;
  let height = 0;
  let lineIdx = 0;

  // Skip comments, read magic, dimensions, maxval
  for (const line of lines) {
    lineIdx++;
    const trimmed = line.trim();
    if (trimmed.startsWith('#')) continue;
    if (!magic) { magic = trimmed; continue; }
    if (!width) {
      const parts = trimmed.split(/\s+/);
      width = parseInt(parts[0]);
      height = parseInt(parts[1]);
      continue;
    }
    // maxval line — skip it, then binary data follows
    headerEnd = buf.indexOf('\n', buf.indexOf(trimmed)) + 1;
    break;
  }

  const pixelData = buf.subarray(headerEnd);

  return {
    width,
    height,
    getPixel: (x: number, y: number): RGB => {
      const offset = (y * width + x) * 3;
      return {
        r: pixelData[offset],
        g: pixelData[offset + 1],
        b: pixelData[offset + 2],
      };
    },
  };
}

// ── Scaling ──

function scaleImage(img: ImageData, maxWidth: number): ImageData {
  if (img.width <= maxWidth) return img;

  const ratio = maxWidth / img.width;
  const newW = maxWidth;
  const newH = Math.floor(img.height * ratio);

  return {
    width: newW,
    height: newH,
    getPixel: (x: number, y: number): RGB => {
      const srcX = Math.floor(x / ratio);
      const srcY = Math.floor(y / ratio);
      return img.getPixel(
        Math.min(srcX, img.width - 1),
        Math.min(srcY, img.height - 1),
      );
    },
  };
}

// ── HTML generation ──

function generateHTML(img: ImageData, opts: Pic2HtmlOptions): string {
  const { size, grayscale, levels, quantize, bg } = opts;
  const lines: string[] = [];

  lines.push('<html>');
  lines.push(`<body bgcolor=${bg}>`);
  lines.push('<table border=0 cellpadding=0 cellspacing=0>');

  for (let y = 0; y < img.height; y++) {
    // Preserve the original typo at 1px — that's the fingerprint
    if (size === 1) {
      lines.push(`<tr hight=${size}>`);
    } else {
      lines.push(`<tr height=${size}>`);
    }

    for (let x = 0; x < img.width; x++) {
      const { r, g, b } = img.getPixel(x, y);
      let hex: string;

      if (grayscale) {
        hex = toGrayscaleHex(r, g, b, levels);
      } else if (quantize) {
        const q = quantizeColor(r, g, b, quantize);
        hex = `${toHex(q.r)}${toHex(q.g)}${toHex(q.b)}`;
      } else {
        hex = `${toHex(r)}${toHex(g)}${toHex(b)}`;
      }

      lines.push(`<td width=${size} bgcolor="${hex}"></td>`);
    }

    lines.push('</tr>');
  }

  lines.push('</table>');
  lines.push('</body>');
  lines.push('</html>');

  return lines.join('\n');
}

// ── Main command ──

const PIC2HTML_USAGE = `skill-creator pic2html <image> [options]

Convert an image into HTML table art — each pixel block becomes a colored <td>.

Options:
  --size <n>        Pixel block size (default 8)
  --output, -o <f>  Write the HTML to a file instead of stdout
  --grayscale       Render in grayscale
  --levels <n>      Grayscale levels (default 16)
  --max-width <n>   Cap output width in blocks
  --quantize <n>    Quantize colors to n levels per channel
  --bg <color>      Background color (default white)
  --help, -h        Show this help`;

/**
 * CLI entry point for `skill-creator pic2html` — parses argv into
 * {@link Pic2HtmlOptions} and runs {@link pic2html}. Returns a process exit
 * code (0 ok, 1 runtime error, 2 usage error).
 */
export async function pic2htmlCli(
  args: string[],
  ctx?: ProcessContext,
): Promise<number> {
  const opts: Pic2HtmlOptions = { size: 8, grayscale: false, levels: 16, bg: 'white' };
  const positionals: string[] = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    switch (a) {
      case '--help':
      case '-h':
        console.log(PIC2HTML_USAGE);
        return 0;
      case '--grayscale':
        opts.grayscale = true;
        break;
      case '--size':
        opts.size = Number(args[++i]);
        break;
      case '--levels':
        opts.levels = Number(args[++i]);
        break;
      case '--max-width':
        opts.maxWidth = Number(args[++i]);
        break;
      case '--quantize':
        opts.quantize = Number(args[++i]);
        break;
      case '--bg':
        opts.bg = args[++i];
        break;
      case '--output':
      case '-o':
        opts.output = args[++i];
        break;
      default:
        if (a.startsWith('-')) {
          console.error(`pic2html: unknown flag: ${a}\n\n${PIC2HTML_USAGE}`);
          return 2;
        }
        positionals.push(a);
    }
  }
  const imagePath = positionals[0];
  if (!imagePath) {
    console.error(`pic2html: missing <image>\n\n${PIC2HTML_USAGE}`);
    return 2;
  }
  try {
    await pic2html(imagePath, opts, ctx);
    return 0;
  } catch (err) {
    console.error(`pic2html: ${err instanceof Error ? err.message : String(err)}`);
    return 1;
  }
}

export async function pic2html(
  imagePath: string,
  opts: Pic2HtmlOptions,
  ctx?: ProcessContext,
): Promise<void> {
  p.intro(pc.cyan('pic2html') + pc.dim(' — image to HTML table art'));

  if (!existsSync(imagePath)) {
    p.cancel(`File not found: ${imagePath}`);
    process.exit(1);
  }

  const spinner = p.spinner();
  spinner.start('Loading image...');

  let img = await loadImage(imagePath, ctx);

  if (opts.maxWidth) {
    img = scaleImage(img, opts.maxWidth);
  }

  spinner.message(`Generating ${img.width}x${img.height} HTML table...`);

  const html = generateHTML(img, opts);

  const outputPath = opts.output ||
    basename(imagePath, extname(imagePath)) + '.html';

  await writeFile(outputPath, html, 'utf-8');

  spinner.stop('Done');

  // Count unique colors
  const colors = new Set<string>();
  for (let y = 0; y < img.height; y++) {
    for (let x = 0; x < img.width; x++) {
      const { r, g, b } = img.getPixel(x, y);
      if (opts.grayscale) {
        colors.add(toGrayscaleHex(r, g, b, opts.levels));
      } else if (opts.quantize) {
        const q = quantizeColor(r, g, b, opts.quantize);
        colors.add(`${toHex(q.r)}${toHex(q.g)}${toHex(q.b)}`);
      } else {
        colors.add(`${toHex(r)}${toHex(g)}${toHex(b)}`);
      }
    }
  }

  const cells = img.width * img.height;
  const fileSize = Buffer.byteLength(html, 'utf-8');
  const mode = opts.grayscale ? 'grayscale' : opts.quantize ? 'quantized' : 'full color';

  p.note([
    `${pc.dim('Grid:')}       ${img.width} × ${img.height} (${cells.toLocaleString()} cells)`,
    `${pc.dim('Cell size:')}  ${opts.size}px`,
    `${pc.dim('Render:')}     ${img.width * opts.size} × ${img.height * opts.size}px`,
    `${pc.dim('Colors:')}     ${colors.size}`,
    `${pc.dim('Mode:')}       ${mode}`,
    `${pc.dim('Output:')}     ${outputPath} (${fileSize.toLocaleString()} bytes)`,
  ].join('\n'), 'pic2html');

  p.outro(pc.green(`✓ ${outputPath}`));
}
