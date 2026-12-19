import { EXIT_PASS, EXIT_ISSUES, EXIT_TOOL_ERROR } from '../exit-codes.js';
import type { Command } from 'commander';
import { createHash } from 'node:crypto';
import { readFile, writeFile, mkdir, mkdtemp, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { compareImages, regionalDiffCounts, NATIVE_REGIONS } from '../compare.js';

export interface ImageCompareOptions {
  baseline: string;
  current: string;
  outputDir?: string;
  pixelThreshold?: number;
}

/** Local pixels only. A measured difference is not an intent/quality verdict. */
export async function compareImageFiles(options: ImageCompareOptions) {
  const threshold = options.pixelThreshold ?? 0.1;
  if (!Number.isFinite(threshold) || threshold < 0 || threshold > 1) {
    throw new Error('Pixel threshold must be a finite number from 0 to 1.');
  }
  const root = options.outputDir ?? '.ibr/image-comparisons';
  const [baseline, current] = await Promise.all([readFile(options.baseline), readFile(options.current)]);
  await mkdir(root, { recursive: true, mode: 0o700 });
  const directory = await mkdtemp(join(root, 'comparison-'));
  try {
    return await measure(options, threshold, directory, baseline, current);
  } catch (error) {
    // Never leave unreported input copies behind after a failed comparison.
    await rm(directory, { recursive: true, force: true });
    throw error;
  }
}

async function measure(options: ImageCompareOptions, threshold: number, directory: string, baseline: Buffer, current: Buffer) {
  const baselinePath = join(directory, 'baseline.png');
  const currentPath = join(directory, 'current.png');
  const diffPath = join(directory, 'diff.png');
  // Freeze the exact input bytes used by the measurement and its receipt.
  await writeFile(baselinePath, baseline, { mode: 0o600 });
  await writeFile(currentPath, current, { mode: 0o600 });
  const result = await compareImages({ baselinePath, currentPath, diffPath, pixelColorThreshold: threshold });
  const { width, height, diffMask, diffData } = result;
  if (!width || !height || !diffMask || !diffData) throw new Error('Missing pixel evidence.');
  let minX = width, minY = height, maxX = -1, maxY = -1;
  for (let i = 0; i < diffMask.length; i++) {
    if (!diffMask[i]) continue;
    const x = i % width, y = Math.floor(i / width);
    minX = Math.min(minX, x); minY = Math.min(minY, y);
    maxX = Math.max(maxX, x); maxY = Math.max(maxY, y);
  }
  const measurement = {
    status: result.match ? 'within-threshold' : 'different',
    width, height, pixelThreshold: threshold, antiAliasing: 'ignored',
    diffPixels: result.diffPixels, totalPixels: result.totalPixels,
    diffPercent: Math.round(result.diffPixels / result.totalPixels * 100 * 1_000_000) / 1_000_000,
    changedBounds: maxX < 0 ? null : { x: minX, y: minY, width: maxX - minX + 1, height: maxY - minY + 1 },
    regions: regionalDiffCounts(diffData, width, height, NATIVE_REGIONS, diffMask)
      .filter(r => r.diffPixels > 0).map(r => ({ name: r.region.name, diffPixels: r.diffPixels })),
  };
  const fullReport = join(directory, 'comparison.json');
  await writeFile(fullReport, JSON.stringify({
    schema: 'ibr.image-comparison.v1', observedAt: new Date().toISOString(), measurement,
    inputs: {
      baseline: { source: resolve(options.baseline), snapshot: baselinePath, sha256: createHash('sha256').update(baseline).digest('hex') },
      current: { source: resolve(options.current), snapshot: currentPath, sha256: createHash('sha256').update(current).digest('hex') },
    },
    diffImage: diffPath,
    coverage: 'Pixel differences at the stated threshold; no OCR, semantic cause, intent or design-quality judgment.',
  }, null, 2), { mode: 0o600 });
  return { ...measurement, diffImage: diffPath, fullReport };
}

export function registerImageCompareCommands(program: Command): void {
  program.command('compare:images <baseline> <current>')
    .description('Compare two local PNGs without an LLM; save exact inputs and a diff image')
    .option('--output-dir <dir>', 'Evidence directory', '.ibr/image-comparisons')
    .option('--pixel-threshold <n>', 'Per-pixel color sensitivity, 0 strict to 1 lenient', '0.1')
    .option('--json', 'Return compact measurements and evidence paths')
    .action(async (baseline: string, current: string, opts: { outputDir: string; pixelThreshold: string; json?: boolean }) => {
      try {
        const result = await compareImageFiles({ baseline, current, outputDir: opts.outputDir, pixelThreshold: opts.pixelThreshold.trim() ? Number(opts.pixelThreshold) : NaN });
        console.log(opts.json ? JSON.stringify(result) : `${result.status}: ${result.diffPixels}/${result.totalPixels} pixels (${result.diffPercent}%)\nFull evidence: ${result.fullReport}\nDiff image: ${result.diffImage}`);
        process.exitCode = result.diffPixels > 0 ? EXIT_ISSUES : EXIT_PASS;
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        if (opts.json) console.log(JSON.stringify({ status: 'error', error: message }));
        else console.error(`Image comparison failed: ${message}`);
        process.exitCode = EXIT_TOOL_ERROR;
      }
    });
}
