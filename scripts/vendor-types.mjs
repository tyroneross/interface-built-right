#!/usr/bin/env node
// SPDX-License-Identifier: Apache-2.0
// The public types expose zod schemas, and tsup inlines only part of zod's
// declarations, leaving imports of files that are not in dist/. Copy the zod
// declaration files those imports reach and point the imports at the copies.
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const source = join(root, 'node_modules', 'zod');
const target = join(root, 'dist', 'types', 'zod');
const IMPORT = /(from\s+|import\()(["'])(\.{1,2}\/[^"']+)\2/g;
const declaration = path => path.replace(/\.cjs$/, '.d.cts');

const copied = new Set();
function vendor(file) {
  if (copied.has(file)) return;
  copied.add(file);
  const destination = join(target, relative(source, file));
  mkdirSync(dirname(destination), { recursive: true });
  copyFileSync(file, destination);
  for (const [, , , specifier] of readFileSync(file, 'utf8').matchAll(IMPORT)) vendor(join(dirname(file), declaration(specifier)));
}

for (const name of ['index.d.ts', 'index.d.mts']) {
  const path = join(root, 'dist', name);
  const text = readFileSync(path, 'utf8').replace(IMPORT, (whole, lead, quote, specifier) => {
    const file = join(source, declaration(specifier));
    if (!existsSync(file)) return whole;
    vendor(file);
    return `${lead}${quote}./types/zod/${specifier.slice(2)}${quote}`;
  });
  writeFileSync(path, text);
}
copyFileSync(join(source, 'LICENSE'), join(target, 'LICENSE'));
console.log(`Vendored ${copied.size} zod declaration files.`);
