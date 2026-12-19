---
name: cli-reference
description: Use when you need to see, inspect, audit, measure or operate a user interface: a web page, an app already open on screen, a macOS app or an iOS simulator. Start with `ibr guide` to pick the command. Covers scans, screenshots, clicking and typing, sessions, window control, baselines, image comparison and native apps. Use instead of writing a Playwright or browser-automation script.
user_invocable: true
user-invocable: false
---

# IBR CLI Reference

Use these commands via Bash. IBR runs in the project directory — all state is stored in `.ibr/`.

## Invocation rule

Drive IBR through Bash and the `ibr` command. The Claude Code plugin puts it on
your path. If it is missing, use `node "${CLAUDE_PLUGIN_ROOT}/dist/bin/ibr.js"`, or
`npx --package @tyroneross/interface-built-right ibr`. **Never run `npx ibr`
without the full package name:** that npm name belongs to an unrelated package.

The MCP server is off by default, so IBR's MCP tools may be absent. Everything in
this file works without them. Do not fall back to Playwright or Puppeteer.

## Choose a command first

```bash
ibr guide                  # each UI job: commands, effect on the screen, needs, how to read the result
ibr guide operate-mac-app  # one job
ibr guide --json           # jobs plus every command and flag
```

## Quick Reference

| Command | Purpose |
|---------|---------|
| `ibr scan <url>` | Scan page: elements, handlers, a11y, console errors |
| `ibr scan <url> --json` | Same but structured JSON (for programmatic use) |
| `ibr audit <url>` | Full audit: functional + visual + semantic |
| `ibr start <url>` | Capture baseline screenshot |
| `ibr check` | Compare current state vs baseline |
| `ibr ask <url> "<question>"` | One question, one short verdict |
| `ibr screenshot <url> page.png` | Save an image of a page or element |
| `ibr interact <url> --action click --target "Submit"` | Do one thing by accessible name |
| `ibr --cdp-url <url> live:measure --selector "<css>"` | Measure an app the user already has open, read-only |
| `ibr scan:macos --app "<name>"` | Audit a running macOS app |
| `ibr native:session:start --app "<name>"` | Operate a macOS app |
| `ibr compare:images <a.png> <b.png>` | Compare two local images |
| `ibr auto` | Zero-config: detect server, scan all pages |

---

## Page Scanning

```bash
# Full scan — elements, interactivity, semantics, console errors
ibr scan http://localhost:3000

# JSON output for parsing
ibr scan http://localhost:3000 --json

# Full audit — functional checks + visual + semantic
ibr audit http://localhost:3000

# Discover all pages from a starting URL
ibr discover http://localhost:3000

# Check UI consistency across pages
ibr consistency http://localhost:3000

# Diagnose page load issues
ibr diagnose http://localhost:3000
```

### Scan output includes:
- Page intent (auth, form, listing, detail, dashboard, error, landing)
- All interactive elements with handler wiring
- Accessibility audit (roles, labels, touch targets)
- Console errors and warnings
- Layout overflow: content escaping or clipped by its box (self-overflow, container-escape, sibling text-over-text, clipped/truncated text with no ellipsis). On by default; skip with `--no-layout-overflow`.
- Verdict: PASS / ISSUES / FAIL

---

## Delivery check for one HTML view

```bash
python3 scripts/view_check.py check <file.html>          # PASS or FAIL, exit 0 or 1
python3 scripts/view_check.py check <file.html> --json
```

Runs `dashboard_lint.py` and `ibr scan` at desktop and
phone width, then prints one verdict. Contrast notes above the AA floor are
ignored unless `--floor AAA`. A check that could not run fails the verdict
unless `--allow-skips`, because a view that was not rendered was not verified.

---

## Baseline & Comparison

```bash
# Capture baseline (auto-detects dev server if no URL)
ibr start http://localhost:3000
ibr start http://localhost:3000 --name "feature-x"

# Compare current vs baseline
ibr check
ibr check sess_abc123

# List all sessions
ibr list
ibr list --format json

# Show sessions awaiting comparison
ibr status

# Update baseline with current state (accept changes)
ibr update sess_abc123
# or: ibr approve sess_abc123

# Delete a session
ibr delete sess_abc123

# Clean old sessions
ibr clean
ibr clean --older-than 7d
```

### Comparison verdicts:
- `MATCH` — no visual changes detected
- `EXPECTED_CHANGE` — changes within threshold
- `UNEXPECTED_CHANGE` — visual differences found
- `LAYOUT_BROKEN` — significant structural changes

---

## Interactive Sessions

For multi-step flows (forms, login, navigation). Browser persists across commands.

**The first `session:start` BLOCKS.** It becomes the process that owns the
browser and reaps it on exit, so it runs in the foreground until you interrupt
it. That is intended, but from a script or an agent — no TTY, output rendered
only at exit — it is indistinguishable from a hang. Use `--detach` for any
non-interactive caller: it runs the server in the background and returns once
the session exists, printing the session id and a log path. Later
`session:start` calls return immediately either way, because the server is
already up.

```bash
# Start session in the background and RETURN (use this from scripts/agents)
ibr session:start http://localhost:3000 --detach
# Returns: live_abc123 ; log at .ibr/browser-server.log

# Foreground: holds the terminal until Ctrl+C
ibr session:start http://localhost:3000
ibr session:start http://localhost:3000 --name "login-test"
# Returns: live_abc123

# Interact
ibr session:click live_abc123 "button.submit"
ibr session:type live_abc123 "input[name=email]" "user@example.com"
ibr session:press live_abc123 Enter
ibr session:scroll live_abc123 down 500
ibr session:wait live_abc123 ".results"      # wait for selector
ibr session:wait live_abc123 2000             # wait 2 seconds
ibr session:navigate live_abc123 http://localhost:3000/dashboard

# Capture state
ibr session:screenshot live_abc123            # visual capture
ibr session:scan live_abc123                  # full IBR scan
ibr session:capture live_abc123               # screenshot + scan combined

# Inspect
ibr session:html live_abc123                  # full DOM
ibr session:text live_abc123 "h1"             # text of element
ibr session:eval live_abc123 "document.title" # run JS
ibr session:actions live_abc123               # action history
ibr session:modal live_abc123                 # detect modals
ibr session:modal live_abc123 --dismiss       # dismiss active modal

# Manage
ibr session:list                              # server liveness + session records
ibr session:pending                           # pending operations
ibr session:close live_abc123                 # close one session
ibr session:close all                         # close all + stop browser
```
Session ids are directories on disk and outlive the browser. Only the
`Browser server:` line reports liveness — when the server is gone, `session:list`
labels the ids as records and says why it decided that.

Persistent CLI and MCP sessions close after one hour without an IBR command.
Each session read or action refreshes that timer. Set `IBR_SESSION_IDLE_MS` to a
different number of milliseconds, or set it to `0` to disable idle cleanup.
Before each local browser launch, IBR also terminates orphaned Chrome main
processes that carry an IBR-owned profile and CDP port; ordinary Chrome is never
selected by that reaper.


### Session workflow example:
```bash
ibr session:start http://localhost:3000/login --name "login-flow"
# → live_xyz789

ibr session:type live_xyz789 "#email" "test@example.com"
ibr session:type live_xyz789 "#password" "password123"
ibr session:click live_xyz789 "button[type=submit]"
ibr session:wait live_xyz789 ".dashboard"
ibr session:screenshot live_xyz789
ibr session:scan live_xyz789
ibr session:close live_xyz789
```

---

## Native Apps (iOS/watchOS/macOS)

```bash
# List simulator devices
ibr native:devices
ibr native:devices --platform ios
ibr native:devices --platform watchos

# Scan running simulator
ibr native:scan                              # auto-detect booted device
ibr native:scan "iPhone 16 Pro"              # specific device

# Baseline + compare for native
ibr native:start                             # capture baseline
ibr native:start --name "home-screen"
ibr native:check                             # compare vs baseline

# Scan macOS native app
ibr scan:macos --app "Local Smartz"           # specific app

# Accessibility stress: read the whole AX tree N times per UI state, report survival
# (reproduces crashes triggered by outside AX readers; CAN crash the target — use a test build)
ibr native:ax-stress --pid <PID> --steps walk,<ax-id-to-press>,walk --walks 5
# exit 0 survived · 1 target died (report names step + walk) · 2 tool error
```

---

## Design Memory

Persistent UI/UX preferences the agent can reference across sessions.

```bash
# Add a memory
ibr memory add "Primary buttons are blue" --category color --property background-color --value "#3b82f6"

# List all memories
ibr memory list

# Show specific memory
ibr memory show mem_abc123

# Remove a memory
ibr memory remove mem_abc123

# Summary of all memories
ibr memory summary

# View auto-learned patterns
ibr memory learned

# Promote a learned pattern to permanent memory
ibr memory promote learn_abc123
```

---

## Scan-While-Building

Continuous validation during development. Captures baselines for all discovered pages, then checks for regressions.

```bash
# Step 1: Discover pages + capture baselines
ibr scan-start http://localhost:3000

# Step 2: Make code changes...

# Step 3: Check all pages for regressions
ibr scan-check
```

---

## Screenshots

```bash
ibr screenshots:list                          # all screenshots
ibr screenshots:list sess_abc123              # for specific session
ibr screenshots:cleanup                       # remove old screenshots
ibr screenshots:cleanup --max-age 30
ibr screenshots:view .ibr/screenshots/abc.png # view with metadata
```

---

## Search Testing

AI-powered search testing with validation context.

```bash
ibr search-test http://localhost:3000
ibr search-test http://localhost:3000 --query "login"
```

---

## Configuration & Setup

```bash
# Initialize IBR in current project
ibr init
ibr init --skip-plugin            # do not offer to register the Claude Code plugin

# Auth for protected pages
ibr login http://localhost:3000       # saves a sign-in; scans do not use it yet, so pass --cookie-jar
ibr logout                        # clear saved auth

# Web UI dashboard
ibr serve                        # opens at localhost:4200
ibr serve --port 4300
```

---

## Global Options

Put these before the command name, for example `ibr -v mobile ask <url> "..."`:
- `--viewport <name>`: `desktop` (default), `laptop`, `tablet`, `mobile`
- `--output <dir>`: where IBR keeps its data (default `.ibr/`). It is not an output file
- `--threshold <percent>`: visual difference allowed (default `1.0`)
- `--cdp-url <url>`: use a browser that is already running

JSON output differs by command: most take `--json`, `check` takes `--format json`,
and `scan` also takes `--format compact`.

---

## Common Workflows

### Validate after editing UI
```bash
ibr scan http://localhost:3000/page-i-edited
# Review issues → fix → re-scan
```

### Regression check before shipping
```bash
ibr start http://localhost:3000    # baseline
# Make changes...
ibr check                          # compare
# If UNEXPECTED_CHANGE → investigate
# If MATCH or EXPECTED_CHANGE → ship
```

### Test a form flow
```bash
ibr session:start http://localhost:3000/form --detach --name "form-test"
ibr session:type live_XYZ "input[name=email]" "test@test.com"
ibr session:click live_XYZ "button[type=submit]"
ibr session:wait live_XYZ ".success-message"
ibr session:screenshot live_XYZ
ibr session:close live_XYZ
```

### Full audit before release
```bash
ibr audit http://localhost:3000
# Fix any FAIL issues → re-audit until PASS
```
