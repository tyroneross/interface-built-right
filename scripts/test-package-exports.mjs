import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { isBuiltin } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const repositoryRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const cjsEntrypoint = join(repositoryRoot, 'dist', 'index.js');
const esmEntrypoint = join(repositoryRoot, 'dist', 'index.mjs');
const engineCjsEntrypoint = join(repositoryRoot, 'dist', 'engine', 'index.js');
const engineEsmEntrypoint = join(repositoryRoot, 'dist', 'engine', 'index.mjs');
const swiftPackage = join(repositoryRoot, 'src', 'native', 'swift', 'ibr-ax-extract', 'Package.swift');

for (const entrypoint of [cjsEntrypoint, esmEntrypoint, engineCjsEntrypoint, engineEsmEntrypoint]) {
  if (!existsSync(entrypoint)) {
    throw new Error(`Missing built package entrypoint: ${entrypoint}. Run npm run build first.`);
  }
}
if (!existsSync(swiftPackage)) {
  throw new Error(`Missing bundled native extractor source: ${swiftPackage}`);
}

const checks = [
  {
    label: 'CommonJS export',
    args: ['--input-type=commonjs', '--eval', `const api=require(${JSON.stringify(cjsEntrypoint)}); if(typeof api.recordExternalActionEvidence!=="function"||typeof api.createExternalActionReceipt!=="function") process.exit(1);`],
  },
  {
    label: 'ES module export',
    args: ['--input-type=module', '--eval', `const api=await import(${JSON.stringify(pathToFileURL(esmEntrypoint).href)}); if(typeof api.recordExternalActionEvidence!=="function"||typeof api.createExternalActionReceipt!=="function") process.exit(1);`],
  },
  {
    label: 'Engine subpath — CommonJS export',
    args: ['--input-type=commonjs', '--eval', `const api=require(${JSON.stringify(engineCjsEntrypoint)}); if(typeof api.EngineDriver!=="function"||typeof api.CompatPage!=="function") process.exit(1);`],
  },
  {
    label: 'Engine subpath — ES module export',
    args: ['--input-type=module', '--eval', `const api=await import(${JSON.stringify(pathToFileURL(engineEsmEntrypoint).href)}); if(typeof api.EngineDriver!=="function"||typeof api.CompatPage!=="function") process.exit(1);`],
  },
];

for (const check of checks) {
  const result = spawnSync(process.execPath, check.args, {
    cwd: repositoryRoot,
    encoding: 'utf8',
  });

  if (result.status !== 0) {
    const detail = [result.stdout, result.stderr, result.error?.message].filter(Boolean).join('\n');
    throw new Error(`${check.label} failed:\n${detail}`);
  }
}

// A plugin install is a plain checkout: nothing runs npm install. Copy the build
// to a folder with no node_modules above it and use every entry point there.
const manifest = JSON.parse(readFileSync(join(repositoryRoot, 'package.json'), 'utf8'));
for (const field of ['dependencies', 'peerDependencies', 'optionalDependencies']) {
  if (Object.keys(manifest[field] ?? {}).length > 0) {
    throw new Error(`package.json ${field} must stay empty: bundle the module (tsup.config.ts RUNTIME_DEPS) and list it in devDependencies.`);
  }
}
const isolated = mkdtempSync(join(tmpdir(), 'ibr-isolated-'));
try {
  cpSync(join(repositoryRoot, 'dist'), join(isolated, 'dist'), { recursive: true });
  cpSync(join(repositoryRoot, 'package.json'), join(isolated, 'package.json'));
  const at = (...parts) => join(isolated, 'dist', ...parts);
  const load = path => ['--input-type=module', '--eval', `await import(${JSON.stringify(pathToFileURL(path).href)})`];
  const isolatedChecks = [
    ['library (CommonJS)', load(at('index.js'))],
    ['library (ES module)', load(at('index.mjs'))],
    ['engine (CommonJS)', load(at('engine', 'index.js'))],
    ['engine (ES module)', load(at('engine', 'index.mjs'))],
    ['CLI', [at('bin', 'ibr.js'), 'guide', '--json']],
    ['MCP server', [at('mcp', 'server.js')]],
  ];
  for (const [label, args] of isolatedChecks) {
    const result = spawnSync(process.execPath, args, { cwd: isolated, encoding: 'utf8', input: '', timeout: 30_000, env: { ...process.env, NODE_PATH: '' } });
    if (result.status !== 0) {
      throw new Error(`${label} does not run without node_modules:\n${result.stderr || result.error?.message}`);
    }
  }
  // Compile a consumer the way a TypeScript project would.
  writeFileSync(join(isolated, 'consumer.ts'), [
    `import { scan, type ScanResult } from './dist/index.js';`,
    `import { EngineDriver } from './dist/engine/index.js';`,
    `const result: Promise<ScanResult> = scan('http://localhost');`,
    `const verdict: 'PASS' | 'ISSUES' | 'PARTIAL' | 'FAIL' = (await result).verdict;`,
    `export { verdict, EngineDriver };`,
  ].join('\n'));
  writeFileSync(join(isolated, 'tsconfig.json'), JSON.stringify({
    compilerOptions: {
      strict: true, noEmit: true, target: 'es2022', module: 'esnext', moduleResolution: 'bundler',
      typeRoots: [join(repositoryRoot, 'node_modules', '@types')], types: ['node'],
    },
    files: ['consumer.ts', 'dist/index.d.mts', 'dist/engine/index.d.mts'],
  }));
  const compiled = spawnSync(process.execPath, [join(repositoryRoot, 'node_modules', 'typescript', 'bin', 'tsc'), '-p', isolated], { encoding: 'utf8' });
  if (compiled.status !== 0) throw new Error(`The published types do not compile:\n${compiled.stdout}`);
  for (const types of [at('index.d.ts'), at('engine', 'index.d.ts')]) {
    const external = [...readFileSync(types, 'utf8').matchAll(/^(?:import|export)\b[^'"\n]*\bfrom ['"]([^'".][^'"]*)['"]/gm)]
      .map(match => match[1])
      .filter(name => !name.startsWith('node:') && !isBuiltin(name));
    if (external.length > 0) throw new Error(`${types} imports types from ${[...new Set(external)].join(', ')}`);
  }
} finally {
  rmSync(isolated, { recursive: true, force: true });
}

console.log('Package export smoke tests passed (CommonJS, ES module, engine subpath, evidence API, native source, no node_modules).');
