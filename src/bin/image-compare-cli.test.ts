import { describe, it, expect } from 'vitest';
import { mkdtemp, readdir, readFile, writeFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { PNG } from 'pngjs';
import { compareImageFiles } from './image-compare-cli.js';

function image(color: number[], x = 10, shade = false) {
  const png = new PNG({ width: 80, height: 60 });
  png.data.fill(255);
  for (let y = 10; y < 30; y++) for (let col = x; col < x + 24; col++) {
    const offset = (y * png.width + col) * 4;
    for (let channel = 0; channel < 3; channel++) png.data[offset + channel] = color[channel] - (shade ? y - 10 : 0);
  }
  return PNG.sync.write(png);
}

async function fixture(test: (directory: string, baseline: string, current: string) => Promise<void>) {
  const directory = await mkdtemp(join(tmpdir(), 'ibr-pixels-'));
  try { await test(directory, join(directory, 'a.png'), join(directory, 'b.png')); }
  finally { await rm(directory, { recursive: true, force: true }); }
}

describe('local deterministic image comparison', () => {
  it('matches identical pixels and preserves the exact compared inputs and hashes', async () => fixture(async (dir, a, b) => {
    const bytes = image([80, 100, 200]);
    await Promise.all([writeFile(a, bytes), writeFile(b, bytes)]);
    const result = await compareImageFiles({ baseline: a, current: b, outputDir: join(dir, 'evidence') });
    expect(result).toMatchObject({ status: 'within-threshold', diffPixels: 0, changedBounds: null, regions: [] });
    const full = JSON.parse(await readFile(result.fullReport, 'utf8'));
    await writeFile(a, image([255, 0, 0]));
    expect(await readFile(full.inputs.baseline.snapshot)).toEqual(bytes);
    expect(full.inputs.baseline.sha256).toBe(full.inputs.current.sha256);
    expect(JSON.stringify(result)).not.toMatch(/diffData|diffMask|base64/);
  }));

  it.each([
    ['equal-luminance hue', image([0, 128, 255]), image([128, 63, 255])],
    ['shading', image([140, 140, 140]), image([140, 140, 140], 10, true)],
    ['placement', image([50, 50, 50]), image([50, 50, 50], 18)],
  ])('detects %s changes without OCR or an LLM', async (_name, before, after) => fixture(async (dir, a, b) => {
    await Promise.all([writeFile(a, before), writeFile(b, after)]);
    const result = await compareImageFiles({ baseline: a, current: b, outputDir: join(dir, 'evidence'), pixelThreshold: 0.02 });
    expect(result.status).toBe('different');
    expect(result.diffPixels).toBeGreaterThan(0);
    expect(result.changedBounds).not.toBeNull();
    expect(result.regions.reduce((n, r) => n + r.diffPixels, 0)).toBe(result.diffPixels);
    expect((await readFile(result.diffImage)).length).toBeGreaterThan(0);
  }));

  it('rejects mismatched dimensions instead of resizing a layout regression away', async () => fixture(async (dir, a, b) => {
    await writeFile(a, image([0, 0, 0]));
    await writeFile(b, PNG.sync.write(new PNG({ width: 20, height: 20 })));
    await expect(compareImageFiles({ baseline: a, current: b, outputDir: join(dir, 'evidence') })).rejects.toThrow('dimensions mismatch');
    expect(await readdir(join(dir, 'evidence'))).toEqual([]);
  }));

  it('uses the requested threshold for both the count and bounds', async () => fixture(async (dir, a, b) => {
    await writeFile(a, image([140, 140, 140]));
    await writeFile(b, image([141, 141, 141]));
    const inputs = { baseline: a, current: b, outputDir: join(dir, 'evidence') };
    expect(await compareImageFiles(inputs)).toMatchObject({ diffPixels: 0, changedBounds: null });
    expect(await compareImageFiles({ ...inputs, pixelThreshold: 0 })).toMatchObject({
      diffPixels: 480, changedBounds: { x: 10, y: 10, width: 24, height: 20 },
    });
  }));

  it('preserves tiny changes below the engine percentage rounding floor', async () => fixture(async (dir, a, b) => {
    const before = new PNG({ width: 400, height: 400 });
    before.data.fill(255);
    const after = PNG.sync.read(PNG.sync.write(before));
    for (const y of [150, 151]) for (const x of [150, 151]) {
      for (let channel = 0; channel < 3; channel++) after.data[(y * 400 + x) * 4 + channel] = 0;
    }
    await Promise.all([writeFile(a, PNG.sync.write(before)), writeFile(b, PNG.sync.write(after))]);
    const result = await compareImageFiles({ baseline: a, current: b, outputDir: join(dir, 'evidence') });
    expect(result.status).toBe('different');
    expect(result.diffPercent).toBeGreaterThan(0);
    expect(result.diffPercent).toBeLessThan(0.01);
    expect(result.diffPixels).toBeGreaterThan(0);
  }));

  it.each([NaN, -0.1, 1.1])('rejects invalid sensitivity %s before attempting IO', async threshold => {
    await expect(compareImageFiles({ baseline: '/missing/a', current: '/missing/b', pixelThreshold: threshold })).rejects.toThrow('Pixel threshold');
  });
});
