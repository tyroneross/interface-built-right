#!/usr/bin/env node
// SPDX-License-Identifier: Apache-2.0
// Fails when a shipped document tells an agent to run an ibr command or flag
// that the CLI does not accept. Reads fenced shell blocks and inline code.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const cli = args => execFileSync(process.execPath, [join(root, 'dist/bin/ibr.js'), ...args], { encoding: 'utf8' });

const commands = new Map();
for (const { name, aliases, options } of JSON.parse(cli(['guide', '--json'])).commands) {
  for (const known of [name, ...aliases]) commands.set(known, options);
}
const globalFlags = new Set(flagsIn(cli(['--help']).split('Commands:')[0]));
const groups = new Set([...commands.keys()].filter(name => name.includes(' ')).map(name => name.split(' ')[0]));

// Dated records describe the CLI as it was. They are history, not instructions.
const HISTORY = /^(archive|docs\/(strategy|research|maintenance|superpowers|releases|_)|CHANGELOG|VERSIONING|mockups|examples|test)/;

function flagsIn(text) {
  return [...text.matchAll(/(?<![\w-])--?[a-zA-Z][\w-]*/g)].map(match => match[0]);
}

function snippets(markdown) {
  const found = [];
  let fence = null;
  markdown.split('\n').forEach((line, index) => {
    const mark = line.match(/^\s*(`{3,}|~{3,})\s*(\w*)/);
    if (mark) { fence = fence === null ? mark[2].toLowerCase() : null; return; }
    if (fence !== null) {
      if (['', 'bash', 'sh', 'shell', 'zsh', 'console'].includes(fence)) found.push([index + 1, line]);
    } else {
      for (const code of line.matchAll(/`([^`]+)`/g)) found.push([index + 1, code[1]]);
    }
  });
  // Join backslash continuations so a flag on the next line is still checked.
  for (let i = found.length - 2; i >= 0; i--) {
    if (/\\\s*$/.test(found[i][1]) && found[i + 1][0] === found[i][0] + 1) {
      found[i][1] = found[i][1].replace(/\\\s*$/, ' ') + found.splice(i + 1, 1)[0][1];
    }
  }
  return found;
}

function problem(snippet) {
  const start = snippet.match(/(?:^|[\s;&|(]|npx )(?:node \S*dist\/bin\/ibr\.js|node \$BIN|(?:npx )?ibr)\s+(.+)/);
  if (!start || /^\s*(#|\/\/)/.test(snippet)) return null;
  const words = start[1].replace(/\s#.*$/, '').replace(/<[^<> ]*>/g, 'VALUE').replace(/'[^']*'|"[^"]*"/g, 'VALUE').split(/\s*(?:[;|&]|\d?>)/)[0].trim().split(/\s+/);
  let at = 0;
  while (at < words.length && words[at].startsWith('-')) {
    const flag = words[at].split('=')[0];
    if (!globalFlags.has(flag)) return `unknown global flag ${flag}`;
    at += ['--help', '-h', '--version', '-V'].includes(flag) ? 1 : 2;
  }
  let name = words[at];
  if (!name || !/^[a-z][a-z:_-]*[a-z]$/.test(name)) return null;
  if (name === 'help') return null;
  if (!commands.has(name)) return `no command "${name}"`;
  if (groups.has(name)) {
    const next = words[at + 1];
    if (!next || /^(VALUE|\.|\[|help$|--help$)/.test(next)) return null;
    name = `${name} ${next}`;
    at++;
    if (!commands.has(name)) return `no command "${name}"`;
  }
  const known = new Set(['-h', '--help', ...commands.get(name).flatMap(flagsIn), ...globalFlags]);
  for (const word of words.slice(at + 1)) {
    const flag = word.match(/^\[?(--[a-z][\w-]*|-[a-zA-Z](?![\w-]))/)?.[1];
    if (flag && !known.has(flag)) return `"${name}" has no flag ${flag}`;
  }
  return null;
}

const files = execFileSync('git', ['ls-files', '-co', '--exclude-standard', '*.md', 'templates/*', 'universal/tools.yaml'], { cwd: root, encoding: 'utf8' })
  .split('\n').filter(file => file && !HISTORY.test(file));
const problems = [];
const UNSCOPED = /npx (?:-y |--yes )?ibr\b/;
for (const file of files) {
  let text;
  try { text = readFileSync(join(root, file), 'utf8'); } catch { continue; }
  const found = file.endsWith('.yaml')
    ? text.split('\n').map((line, index) => [index + 1, line.replace(/^\s*cli:\s*"(.*)"$/, '$1')])
    : snippets(text);
  for (const [line, snippet] of found) {
    if (UNSCOPED.test(snippet) && !/Never run/.test(text.split('\n').slice(Math.max(0, line - 3), line).join(' '))) {
      problems.push(`${file}:${line}: "npx ibr" runs an unrelated npm package; write ibr, or npx --package @tyroneross/interface-built-right ibr`);
      continue;
    }
    const reason = problem(snippet);
    if (reason) problems.push(`${file}:${line}: ${reason}\n    ${snippet.trim()}`);
  }
}
if (problems.length) {
  console.error(`${problems.length} documented ibr command(s) would fail:\n${problems.join('\n')}`);
  process.exit(1);
}
console.log(`Documented ibr commands match the CLI (${files.length} files).`);
