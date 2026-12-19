#!/usr/bin/env node
// SPDX-License-Identifier: Apache-2.0
// Empties dist/ before a build. tsup's own `clean` is off because the four
// builds run at once and it deleted type files another build had just written.
// The compiled simulator driver stays: only build:sim-driver can recreate it.
import { readdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const keep = new Set([join(dist, 'bin', 'ibr-sim-driver')]);

function empty(directory) {
  let entries;
  try {
    entries = readdirSync(directory, { withFileTypes: true });
  } catch (error) {
    if (error.code === 'ENOENT') return;
    throw error;
  }
  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) empty(path);
    else if (!keep.has(path)) rmSync(path);
  }
}

empty(dist);
