<h1 align="center">Interface Built Right (IBR)</h1>

<p align="center">
  Lets AI coding agents design, inspect, operate and check real user interfaces:<br>
  web pages, macOS apps, iOS simulators and Electron apps.
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@tyroneross/interface-built-right"><img src="https://img.shields.io/npm/v/@tyroneross/interface-built-right" alt="npm"></a>
  <a href="https://github.com/tyroneross/interface-built-right/blob/main/LICENSE"><img src="https://img.shields.io/npm/l/@tyroneross/interface-built-right" alt="license"></a>
  <img src="https://img.shields.io/node/v/@tyroneross/interface-built-right" alt="node">
</p>

IBR measures what is on screen and returns it as data: exact styles, sizes,
contrast, overflow, accessible names, dead buttons and console errors. An agent
can act on that without guessing from a picture. It also carries the design
guidance to plan and build the interface in the first place.

The package has no runtime dependencies. It needs no Playwright, no Puppeteer,
no API key and no running server.

## For AI agents: start here

```bash
ibr guide                  # which command fits the task
ibr guide audit-page       # one job: commands, effect on the screen, needs, how to read the result
ibr guide --json           # the same jobs, plus every command and flag
```

| Task | Start with |
|---|---|
| Audit a web page | `ibr scan <url> --format compact` |
| Look at a page as an image | `ibr screenshot <url> page.png` |
| Ask one question about a page | `ibr ask <url> "is the touch-target compliant"` |
| Click, type and confirm the result | `ibr observe <url>`, then `ibr interact <url> --action click --target "Submit"` |
| Measure an app the user already has open | `ibr --cdp-url http://127.0.0.1:9222 live:targets --json` |
| Audit a macOS app | `ibr scan:macos --app "Notes" --format compact` |
| Operate a macOS app: select, scroll, type, resize, switch | `ibr native:session:start --app "Notes" --json` |
| Audit an iOS simulator | `ibr native:scan "iPhone 16 Pro" --json` |
| See what an edit changed | `ibr start <url>` before, `ibr check` after |
| Compare with a mockup or design spec | `ibr match mockup.png <url> --json` |

Three rules prevent most mistakes:

1. **Read the verdict, not only the exit code.** `scan` exits 0 for PASS and for
   ISSUES, 1 for FAIL, and 2 when the page was never scanned. `PARTIAL` means some
   checks could not run, so it is not a pass.
2. **An action that was delivered is not an action that worked.** Use
   `--wait-for`, or read the screen again.
3. **Know whose screen you are changing.** Page commands open a separate
   headless browser. `native:session:action` changes the user's real app.

## Install

Needs Node.js 22 or later, and Google Chrome or Chromium for web pages.

```bash
npm install -g @tyroneross/interface-built-right
ibr scan http://localhost:3000
```

To run it without installing:

```bash
npx --package @tyroneross/interface-built-right ibr guide
```

### Claude Code plugin

```
/plugin marketplace add tyroneross/interface-built-right
/plugin install ibr@interface-built-right
```

The plugin adds skills, slash commands and a reminder to check UI edits. Start a
guided build with `/ibr:build <topic>`.

### Codex plugin

```bash
npm run build
npm run plugin:install-codex
```

Restart Codex afterwards. See [Codex setup](docs/codex-plugin-setup.md).

### What each target needs

| Target | Also needs |
|---|---|
| Web pages | Chrome or Chromium. Set a custom path with `--chrome-path` |
| An app that is already open | The app started with a Chrome DevTools debugging port |
| macOS apps | Accessibility permission for your terminal. Contrast checks also need Screen Recording |
| iOS and watchOS simulators | Xcode. Taps and typing also need `idb` |
| Safari comparison | `sudo safaridriver --enable`, once |
| Single-file HTML checks and `run-script` | Python 3, standard library only |

The first macOS scan compiles a small Swift helper, which needs the Xcode
command line tools.

## Audit a page

```bash
ibr scan http://localhost:3000 --format compact
ibr scan http://localhost:3000 --format compact --device iphone-14
```

Each scan checks contrast, touch targets, layout overflow, clipped text, control
wiring, headings, landmarks and console errors. Compact output returns every
finding and the path of the full report. A button counts as wired only if it has
a real handler or a native action, so controls that do nothing are reported.

## Operate an interface

One action on a web page:

```bash
ibr interact http://localhost:3000 --action type --target "Search" --value "pricing"
```

Several actions on the same page:

```bash
ibr session:start http://localhost:3000 --detach   # prints the session id
ibr session:type <id> "input[name=search]" "pricing"
ibr session:click <id> "button[type=submit]"
ibr session:screenshot <id>
ibr session:close <id>
```

A macOS app, without moving the pointer:

```bash
ibr native:session:start --app "Notes" --json
ibr native:session:read <id> --what refs
ibr native:session:action <id> --action click --ref e6 --wait-for "Saved"
ibr native:session:action <id> --action resizeWindow --width 1200 --height 800
ibr native:session:close <id>
```

Native actions print a short summary of what changed and save the complete
record. Pass `--diff full` with `--ref` to print every change.

## Check a change

```bash
ibr start http://localhost:3000 --name "new-header"
# edit the code
ibr check
```

| Verdict | Meaning |
|---|---|
| `MATCH` | Nothing changed |
| `EXPECTED_CHANGE` | The change looks intentional. Review it |
| `UNEXPECTED_CHANGE` | Something else moved. Investigate |
| `LAYOUT_BROKEN` | A major structural fault. Fix it first |

To compare two PNG files that you already have:

```bash
ibr compare:images before.png after.png --json
```

## Design and build

In Claude Code or Codex, ask for the interface you want:

```text
/ibr:build account settings with profile, security, and billing states
```

IBR turns the request into a design brief, applies web, iOS or macOS guidance
and Calm Precision rules, then checks the rendered result. Web and iOS routers
pick sensible defaults for each kind of product.

## Pages behind a sign-in

Pass the cookies for the page:

```bash
ibr ask https://staging.example.com/settings "is the touch-target compliant" --cookie-jar cookies.json
ibr observe https://staging.example.com/settings --cookie-jar cookies.json
```

`audit`, `ask` and `observe` accept cookies. `ibr login` saves a sign-in, but
scans and captures do not use it yet.

## Use it from code

```typescript
import { scan } from '@tyroneross/interface-built-right';

const result = await scan('http://localhost:3000');
console.log(result.verdict, result.issues.length);
```

Direct browser control is in `@tyroneross/interface-built-right/engine`. See the
[API reference](docs/reference.md#programmatic-api).

## Configuration

Optional: create `.ibrrc.json` in your project root.

```json
{
  "baseUrl": "http://localhost:3000",
  "outputDir": "./.ibr",
  "viewport": "desktop",
  "threshold": 1.0,
  "fullPage": true
}
```

[All settings](docs/reference.md#configuration)

## When something is missing

| Problem | Fix |
|---|---|
| `ibr: command not found` | `npx --package @tyroneross/interface-built-right ibr --help` |
| Chrome not found | Install Chrome, or pass `--chrome-path <path>` |
| A page will not load | `ibr diagnose <url>` |
| A macOS scan exits 77 or reports no access | `ibr native:request-permission`, then allow your terminal in System Settings |
| A session is not found | `ibr session:list` |
| Too many headless Chrome processes | `ibr session:close all` ends every IBR session |

## Documentation

| Read | For |
|---|---|
| [AGENTS-QUICKSTART.md](docs/AGENTS-QUICKSTART.md) | Exact commands and the fields that come back |
| [QUICK-START.md](docs/QUICK-START.md) | Testing, mockups and generated tests |
| [reference.md](docs/reference.md) | Rules, scan data, devices, configuration and the API |
| [Native sessions](docs/native-session-cli-reference.md) | macOS and simulator control |
| [Design specifications](docs/design-spec.md) | Writing and checking a measurable design |
| [When to use IBR](docs/WHEN-TO-USE.md) | IBR, screenshots or a test suite |
| [Optional MCP server](optional-mcp/README.md) | Turning the dormant MCP server on |
| [Release notes](https://github.com/tyroneross/interface-built-right/releases) | What changed |

IBR stores its data in `.ibr/`. Installing the npm package adds that folder to
your project's `.gitignore`.

## License

Apache-2.0. Bundled modules are listed in
[THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
