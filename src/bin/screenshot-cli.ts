// SPDX-License-Identifier: Apache-2.0
import type { Command } from 'commander';
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { captureScreenshot } from '../capture.js';
import { EXIT_TOOL_ERROR } from '../exit-codes.js';
import { VIEWPORTS } from '../schemas.js';

interface ScreenshotOptions {
  selector?: string;
  fullPage?: boolean;
  waitFor?: string;
  delay?: string;
  force?: boolean;
  json?: boolean;
}

/** `ibr screenshot`: one PNG of any URL, with no session or baseline. */
export function registerScreenshotCommand(program: Command, connection: () => object): void {
  program
    .command('screenshot <url> [file]')
    .description('Save a PNG of any URL, or of one element, and print its path. Set the size with the top-level -v/--viewport')
    .option('-s, --selector <css>', 'Capture only this element')
    .option('--full-page', 'Capture the whole scrollable page instead of the viewport')
    .option('-w, --wait-for <selector>', 'Wait for this element first')
    .option('--delay <ms>', 'Extra settling time (default: 500 for local pages, 2000 for others)')
    .option('--force', 'Replace the file if it exists')
    .option('--json', 'Output as JSON')
    .action(async (url: string, file: string | undefined, options: ScreenshotOptions) => {
      try {
        const viewportName = String(program.opts().viewport ?? 'desktop');
        const viewport = VIEWPORTS[viewportName as keyof typeof VIEWPORTS];
        if (!viewport) throw new Error(`Unknown viewport "${viewportName}". Use one of: ${Object.keys(VIEWPORTS).join(', ')}`);
        const delay = options.delay === undefined ? undefined : Number(options.delay);
        if (delay !== undefined && (!Number.isFinite(delay) || delay < 0)) throw new Error('--delay must be zero or more milliseconds.');
        const output = resolve(file ?? join(String(program.opts().output ?? '.ibr'), 'screenshots', `capture-${Date.now()}.png`));
        if (existsSync(output) && !options.force) throw new Error(`${output} already exists. Choose another name, or pass --force to replace it.`);
        const local = /^(file:|https?:\/\/(localhost|127\.0\.0\.1|\[::1\])([:/]|$))/.test(url);
        await captureScreenshot({
          url,
          outputPath: output,
          viewport,
          fullPage: Boolean(options.fullPage),
          selector: options.selector,
          waitFor: options.waitFor,
          waitForNetworkIdle: true,
          timeout: local ? 30000 : 60000,
          delay: delay ?? (local ? 500 : 2000),
          ...connection(),
        });
        console.log(options.json
          ? JSON.stringify({ url, path: output, viewport: { name: viewport.name, width: viewport.width, height: viewport.height }, selector: options.selector ?? null, fullPage: Boolean(options.fullPage) })
          : output);
      } catch (error) {
        console.error('Error:', error instanceof Error ? error.message : error);
        process.exit(EXIT_TOOL_ERROR);
      }
    });
}
