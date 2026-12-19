import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { PNG } from 'pngjs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const CLI = join(__dirname, '..', '..', 'dist', 'bin', 'ibr.js');
let dir: string;
let url: string;
const run = (...args: string[]) => spawnSync(process.execPath, [CLI, ...args], { cwd: dir, encoding: 'utf8', timeout: 90_000 });
const size = (file: string) => {
  const { width, height } = PNG.sync.read(readFileSync(file));
  return { width, height };
};

beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), 'ibr-screenshot-'));
  writeFileSync(join(dir, 'page.html'), '<!doctype html><title>t</title><body style="margin:0"><div id="card" style="width:200px;height:80px;background:#08f"></div><div style="height:3000px"></div>');
  url = pathToFileURL(join(dir, 'page.html')).href;
});
afterAll(() => rmSync(dir, { recursive: true, force: true }));

describe('ibr screenshot', () => {
  it('saves the viewport and will not replace an existing file', () => {
    const first = run('screenshot', url, 'page.png', '--json');
    expect(first.status, first.stderr).toBe(0);
    expect(size(JSON.parse(first.stdout).path)).toEqual({ width: 1920, height: 1080 });
    const second = run('screenshot', url, 'page.png');
    expect(second.status).toBe(2);
    expect(second.stderr).toContain('--force');
  }, 180_000);

  it('captures one element', () => {
    const result = run('screenshot', url, 'card.png', '--selector', '#card');
    expect(result.status, result.stderr).toBe(0);
    expect(size(join(dir, 'card.png'))).toEqual({ width: 200, height: 80 });
  }, 120_000);

  it('leaves no file behind when the capture fails', () => {
    const result = run('screenshot', url, 'missing.png', '--selector', '#nope');
    expect(result.status).toBe(2);
    expect(existsSync(join(dir, 'missing.png'))).toBe(false);
  }, 120_000);

  it('rejects --selector with --full-page', () => {
    expect(run('screenshot', url, 'both.png', '--selector', '#card', '--full-page').status).toBe(2);
  });

  it('rejects an unknown viewport with exit 2', () => {
    expect(run('-v', 'watch', 'screenshot', url).status).toBe(2);
  });
});
