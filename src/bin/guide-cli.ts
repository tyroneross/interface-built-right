// SPDX-License-Identifier: Apache-2.0
/**
 * `ibr guide` — the entry point for an agent that has IBR but not its docs.
 *
 * The job list is hand-written because choosing between commands is a judgment.
 * The command list is read from the live commander program, so it cannot drift.
 * guide-cli.test.ts checks every job's commands and flags against the real CLI.
 */

import type { Command } from 'commander';

export interface GuideJob {
  id: string;
  /** The task, in the words a user would use. */
  job: string;
  commands: string[];
  /** What the commands do to a page or app the user already has open. */
  effect: string;
  needs: string;
  /** How to read the result correctly. */
  check: string;
}

const CHROME = 'Chrome or Chromium installed';
const MAC = 'macOS, with Accessibility permission for the terminal running ibr';

export const GUIDE_JOBS: readonly GuideJob[] = [
  {
    id: 'audit-page',
    job: 'Audit a web page: accessibility, contrast, touch targets, overflow, dead controls, console errors',
    commands: [
      'ibr scan <url> --format compact',
      'ibr scan <url> --format compact --device iphone-14',
    ],
    effect: 'Opens its own headless page. The user\'s browser is untouched.',
    needs: CHROME,
    check: 'Read .verdict and the findings. ISSUES still exits 0; only FAIL exits 1. Exit 2 means the page was not scanned.',
  },
  {
    id: 'ask-page',
    job: 'Answer one question about a page: touch targets, signal-to-noise, or design-token compliance',
    commands: ['ibr ask <url> "is the touch-target compliant"'],
    effect: 'Opens its own headless page.',
    needs: CHROME,
    check: 'UNCERTAIN means the question is outside the supported set. Use audit-page instead.',
  },
  {
    id: 'operate-page',
    job: 'Click, type, scroll or fill in a web page and confirm what changed',
    commands: [
      'ibr observe <url>',
      'ibr interact <url> --action click --target "<accessible name>"',
      'ibr session:start <url> --detach',
      'ibr session:click <id> "<selector>"',
      'ibr session:scan <id>',
      'ibr session:close <id>',
    ],
    effect: 'Acts on the real site from a separate browser. Submitting a form there is a real submission.',
    needs: CHROME,
    check: 'One action: interact. Several steps on the same page: a session, then close the one you started.',
  },
  {
    id: 'measure-open-app',
    job: 'Measure a web page or Electron app the user already has open, without changing it',
    commands: [
      'ibr --cdp-url http://127.0.0.1:9222 live:targets --json',
      'ibr --cdp-url http://127.0.0.1:9222 live:measure --selector "<css>" --target-title "<title>" --json',
    ],
    effect: 'Read-only: no navigation, reload or injected style. --emulate-width briefly resizes the page, then restores it.',
    needs: 'The app was started with a Chrome DevTools debugging port',
    check: 'No targets means the debugging port is closed. Ask before restarting the user\'s app to open one.',
  },
  {
    id: 'audit-mac-app',
    job: 'Audit a running macOS app: labels, target sizes, empty space, contrast',
    commands: ['ibr scan:macos --app "<name>" --screenshot window.png --format compact'],
    effect: 'Read-only. Does not move the pointer.',
    needs: MAC,
    check: 'Contrast is measured only with --screenshot, which also needs Screen Recording permission.',
  },
  {
    id: 'operate-mac-app',
    job: 'Manage what is on screen in a macOS app: select, scroll, type, use menus, resize a window, switch apps',
    commands: [
      'ibr native:session:start --app "<name>" --json',
      'ibr native:session:read <id> --what refs',
      'ibr native:session:action <id> --action click --ref e6 --wait-for "<expected name>"',
      'ibr native:session:action <id> --action scroll --target "<name>"',
      'ibr native:session:action <id> --action resizeWindow --width 1200 --height 800',
      'ibr native:session:action <id> --action menuPath --menu-path "File,New Window"',
      'ibr native:session:action <id> --action app --op switch --app "<name>"',
      'ibr native:session:close <id>',
    ],
    effect: 'Changes the user\'s real app. Acts by accessible name without the pointer, except drag, which is off unless IBR_ALLOW_POINTER_INJECTION=1.',
    needs: MAC,
    check: 'A delivered action is not proof of its effect. Use --wait-for, or read again and compare.',
  },
  {
    id: 'audit-simulator',
    job: 'Audit or operate an iOS or watchOS simulator app',
    commands: [
      'ibr native:devices',
      'ibr native:scan "<device>" --json',
      'ibr native:session:start --simulator "<device>" --json',
    ],
    effect: 'Scanning is read-only. Session actions change the simulated app.',
    needs: 'macOS with Xcode and a booted simulator; taps and typing also need idb',
    check: 'After starting a session, use the same read, action and close commands as operate-mac-app.',
  },
  {
    id: 'find-regressions',
    job: 'See what changed after editing the UI',
    commands: ['ibr start <url> --name "<feature>"', 'ibr check --format json'],
    effect: 'Opens its own headless page and saves baselines under .ibr/.',
    needs: CHROME,
    check: 'Run start before editing. Without a baseline there is nothing to compare.',
  },
  {
    id: 'match-design',
    job: 'Compare the page with a mockup image or a written design specification',
    commands: [
      'ibr match <mockup.png> <url> --json',
      'ibr spec:check <spec.json> <view> --url <url> --json',
      'ibr compare:images <before.png> <after.png> --json',
    ],
    effect: 'match and spec:check open their own headless page. compare:images reads two local files.',
    needs: CHROME,
    check: 'match and compare:images compare pixels. spec:check compares the sizes, text and styles you wrote down.',
  },
  {
    id: 'recover',
    job: 'Recover when Chrome, a permission or a session is missing',
    commands: [
      'ibr --chrome-path <path> scan <url>',
      'ibr diagnose <url>',
      'ibr native:request-permission',
      'ibr session:list',
    ],
    effect: 'native:request-permission opens a system dialog on the user\'s screen. Tell them first.',
    needs: 'Nothing',
    check: 'Exit 2 is a tool error, not a UI finding. Only the user can grant macOS permissions.',
  },
];

export function listCommands(program: Command): { name: string; usage: string; description: string; options: string[] }[] {
  return program.commands
    .map(command => ({
      name: command.name(),
      usage: `ibr ${command.name()} ${command.usage()}`.trim(),
      description: command.description(),
      options: command.options.map(option => option.flags),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function formatGuide(jobs: readonly GuideJob[]): string {
  return jobs.map(job => [
    `${job.id}: ${job.job}`,
    ...job.commands.map(command => `    ${command}`),
    `  Effect: ${job.effect}`,
    `  Needs:  ${job.needs}`,
    `  Check:  ${job.check}`,
  ].join('\n')).join('\n\n');
}

export function registerGuideCommand(program: Command): void {
  program
    .command('guide [job]')
    .description('Start here: pick the right command for a UI task. Lists each job with its commands, effect on the screen, and needs')
    .option('--json', 'Print the jobs and every command with its flags as JSON')
    .action((id: string | undefined, options: { json?: boolean }) => {
      const jobs = id ? GUIDE_JOBS.filter(job => job.id === id) : GUIDE_JOBS;
      if (jobs.length === 0) {
        console.error(`Unknown job "${id}". Jobs: ${GUIDE_JOBS.map(job => job.id).join(', ')}`);
        process.exit(2);
      }
      if (options.json) {
        console.log(JSON.stringify({
          version: program.version(),
          jobs,
          ...(id ? {} : { commands: listCommands(program) }),
        }, null, 2));
        return;
      }
      console.log(formatGuide(jobs));
      if (!id) console.log('\nEvery command and flag: ibr guide --json. One command: ibr <command> --help');
    });
}
