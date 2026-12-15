import { defineConfig } from 'tsup';

// Every third-party module IBR uses. All four builds bundle the same list, so the
// published package has no runtime dependencies: these are devDependencies.
const RUNTIME_DEPS = ['commander', 'nanoid', 'pixelmatch', 'pngjs', 'ws', 'zod'];

// ws requires these optionally inside try/catch (native speedups). Leave them
// external so esbuild does not try to resolve them; ws falls back to pure JS.
const WS_OPTIONAL_NATIVE = ['bufferutil', 'utf-8-validate'];

// pngjs and ws are CommonJS and call require() for Node built-ins. ES modules
// have no require, so the ESM output defines one.
function esmRequire({ format }: { format: string }): { js?: string } {
  return format === 'esm'
    ? { js: "import { createRequire as __ibrCreateRequire } from 'node:module'; const require = __ibrCreateRequire(import.meta.url);" }
    : {};
}

function suppressExpectedImportMetaWarning(options: { logOverride?: Record<string, 'silent'> }): void {
  // runtime-path.mts guards import.meta behind a CJS __dirname branch. esbuild
  // emits a warning while still producing the correct CJS fallback; the package
  // export smoke test verifies both generated formats after every build.
  options.logOverride = {
    ...options.logOverride,
    'empty-import-meta': 'silent',
  };
}

export default defineConfig([
  // Library build
  {
    entry: ['src/index.ts'],
    format: ['cjs', 'esm'],
    dts: { resolve: ['zod'] },
    banner: esmRequire,
    clean: false,
    sourcemap: true,
    splitting: false,
    treeshake: true,
    external: ['playwright', ...WS_OPTIONAL_NATIVE],
    noExternal: RUNTIME_DEPS,
    esbuildOptions: suppressExpectedImportMetaWarning,
  },
  // Engine subpath build — direct CDP engine access for consumers who want
  // EngineDriver/CompatPage without the higher-level scan/session API.
  // Kept as its own entry/outDir so it doesn't collide with the library
  // build's dist/index.* output. Mirrors README's
  // `@tyroneross/interface-built-right/engine` import.
  {
    entry: ['src/engine/index.ts'],
    format: ['cjs', 'esm'],
    dts: { resolve: ['zod'] },
    banner: esmRequire,
    outDir: 'dist/engine',
    clean: false,
    sourcemap: true,
    splitting: false,
    treeshake: true,
    external: ['playwright', ...WS_OPTIONAL_NATIVE],
    noExternal: RUNTIME_DEPS,
    esbuildOptions: suppressExpectedImportMetaWarning,
  },
  // CLI build (CJS for shebang compatibility).
  //
  // RUNTIME_DEPS are bundled in rather than left external. Plugin installs
  // clone this repo and execute dist/bin/ibr.js directly — no npm lifecycle
  // runs on the installing machine, so nothing ever materializes
  // node_modules there. With these left external the shipped CLI throws
  // `Cannot find module 'commander'` on first run for anyone who is not
  // already a developer of this repo. The library builds bundle them too, so a
  // plugin checkout can import the API without an install.
  {
    entry: ['src/bin/ibr.ts'],
    format: ['cjs'],
    outDir: 'dist/bin',
    clean: false,
    sourcemap: true,
    banner: {
      js: '#!/usr/bin/env node',
    },
    external: ['playwright', ...WS_OPTIONAL_NATIVE],
    noExternal: RUNTIME_DEPS,
    esbuildOptions: suppressExpectedImportMetaWarning,
  },
  // MCP server build (CJS for node invocation via MCP client).
  // Self-contained for the same reason as the CLI: optional-mcp/mcp.json
  // launches this file by absolute path inside the plugin directory.
  {
    entry: ['src/mcp/server.ts'],
    format: ['cjs'],
    outDir: 'dist/mcp',
    clean: false,
    sourcemap: true,
    external: ['playwright', ...WS_OPTIONAL_NATIVE],
    noExternal: RUNTIME_DEPS,
    esbuildOptions: suppressExpectedImportMetaWarning,
  },
]);
