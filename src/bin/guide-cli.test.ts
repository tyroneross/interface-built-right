import { execFileSync, spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { GUIDE_JOBS } from './guide-cli.js';

const CLI = join(__dirname, '..', '..', 'dist', 'bin', 'ibr.js');
const run = (...args: string[]) => execFileSync(process.execPath, [CLI, ...args], { encoding: 'utf8' });

interface Listed { name: string; options: string[] }

describe('ibr guide', () => {
  const guide = JSON.parse(run('guide', '--json')) as { version: string; jobs: { id: string }[]; commands: Listed[] };
  const globalFlags = [...run('--help').split('Commands:')[0].matchAll(/--[a-z-]+/g)].map(match => match[0]);

  it('lists every job and every registered command', () => {
    expect(guide.jobs.map(job => job.id)).toEqual(GUIDE_JOBS.map(job => job.id));
    expect(guide.commands.map(command => command.name)).toEqual(expect.arrayContaining(['scan', 'guide', 'native:session:action', 'spec:check']));
  });

  it.each(GUIDE_JOBS.flatMap(job => job.commands.map(command => [job.id, command] as const)))(
    '%s recommends a command and flags the CLI accepts: %s',
    (_id, example) => {
      const words = example.replace(/"[^"]*"/g, 'VALUE').split(/\s+/).slice(1);
      const at = words.findIndex(word => guide.commands.some(command => command.name === word));
      expect(at, `no known command in: ${example}`).toBeGreaterThanOrEqual(0);
      const command = guide.commands.find(entry => entry.name === words[at])!;
      const flags = command.options.flatMap(option => option.match(/--[a-z-]+/g) ?? []);
      for (const word of words.slice(0, at).filter(word => word.startsWith('--'))) expect(globalFlags).toContain(word);
      for (const word of words.slice(at + 1).filter(word => word.startsWith('--'))) expect(flags).toContain(word);
    },
  );

  it('narrows to one job and rejects an unknown one with exit 2', () => {
    expect(JSON.parse(run('guide', 'audit-page', '--json')).jobs).toHaveLength(1);
    const bad = spawnSync(process.execPath, [CLI, 'guide', 'nope'], { encoding: 'utf8' });
    expect(bad.status).toBe(2);
    expect(bad.stderr).toContain('audit-page');
  });

  it('never prints a job name as if it were a command', () => {
    const text = run('guide');
    for (const job of GUIDE_JOBS) expect(text).not.toMatch(new RegExp(`^${job.id}`, 'm'));
  });

  it('is named at the top level of --help', () => {
    expect(run('--help')).toContain('ibr guide');
  });
});
