# IBR Quick Start

## Install

```bash
npm install -g @tyroneross/interface-built-right
```

Or run it without installing. Use the full package name: the npm package called
`ibr` belongs to someone else.
```bash
npx --package @tyroneross/interface-built-right ibr scan http://localhost:3000
```

Not sure which command to use? Run `ibr guide`.

## Setup

Add `.ibr/` to your project's `.gitignore`.

## Primary Design and Build Workflow

From a supported agent runtime, start with the outcome you want:

```text
/ibr:build dashboard header with navigation and user menu
```

IBR turns the request into a design contract, applies platform and component
patterns during implementation, then validates and refines the rendered result.

## Supporting Audit Commands

### Scan a page
```bash
ibr scan <url> --json
```
Returns: elements, computed CSS, handlers, accessibility, page intent, console errors, AX tree coverage.

### Visual regression
```bash
ibr start <url> --name "before-changes"   # capture baseline
# ... make changes ...
ibr check                                  # compare against baseline
```

### Interaction testing
```bash
# Click a button, verify something appeared
ibr test-interact <url> --action 'click:button:Submit' --expect 'visible:Success'

# Type in a search, verify results
ibr test-interact <url> --action 'type:textbox:Search:debug' --expect 'count:1'

# Capture screenshot after action
ibr test-interact <url> --action 'click:button:Show Details' --expect-screenshot modal-open
```

### Test flows
```bash
ibr test-search <url> --query "debug" --expect-count 1
ibr test-form <url> --fill '{"name":"Test","email":"a@b.com"}'
ibr test-login <url> --email user@test.com --password secret
```

### Mockup matching
```bash
# Compare a design mockup PNG against the live page
ibr match mockup.png <url>

# Compare a specific section
ibr match hero-mockup.png <url> --selector '.hero-section'

# Auto-mask dynamic content (timestamps, ads)
ibr match mockup.png <url> --mask-dynamic

# Save the diff image
ibr match mockup.png <url> --save-diff diff.png
```

Scoring: >0.85 PASS, 0.70-0.85 REVIEW, <0.70 FAIL (SSIM).

### Design verification
```bash
# Record what you changed
ibr record-change <url> \
  --element "header" \
  --description "Blue header, 48px bold" \
  --checks '[{"property":"fontSize","operator":"eq","value":"48px","confidence":1.0}]'

# Verify all recorded changes
ibr verify-changes <url>
```

### Auto-generate tests
```bash
# Generate a smoke test from page observation
ibr generate-test <url>

# Generate a scenario-targeted test
ibr generate-test <url> --scenario "user searches for debug, sees one result"

# Run the generated tests
ibr test
```

### Python test scripts
```bash
# Run a Python script with sandboxed resource limits
ibr run-script tests/e2e.py --url http://localhost:3000 --timeout 30000
```

Scripts receive `IBR_URL` and `IBR_SESSION_DIR` as environment variables.

### Fix-and-iterate loop
```bash
# Run one iteration, track convergence
ibr iterate <url> --test .ibr-test.json --max-iterations 7
```

Detects: stagnation (no change), oscillation (A→B→A), regression (getting worse).

### Cross-browser (Chrome + Safari)
```bash
# Compare Chrome vs Safari rendering
ibr compare-browsers <url>

# Run any command in Safari
ibr --browser safari interact <url> --action click --target "Submit"
```

**Safari setup (one-time):**
1. Run `sudo safaridriver --enable`
2. Open Safari → Settings → Advanced → enable "Allow remote automation"

Safari runs hidden (off-screen window) — won't interfere with your browsing.

### Native (iOS/macOS)
```bash
ibr native:devices                          # list simulators
ibr native:scan "iPhone 16 Pro"              # scan simulator
ibr scan:macos --app "Terminal"              # scan macOS app
```

## Action Format

For `ibr test-interact --action`: `action[:role]:target[:value]`

| Example | Meaning |
|---------|---------|
| `click:button:Submit` | Click button named "Submit" |
| `type:textbox:Search:debug` | Type "debug" into Search textbox |
| `fill:textbox:Email:a@b.com` | Fill Email field with value |
| `press:Enter` | Press Enter key |
| `scroll:500` | Scroll down 500px |

## Expect Format

For `ibr test-interact --expect`:

| Example | Meaning |
|---------|---------|
| `visible:Success` | Element "Success" should appear |
| `hidden:Loading` | Element "Loading" should disappear |
| `text:Saved` | Page should contain text "Saved" |
| `count:3` | 3 interactive elements should exist |

## Viewports

`desktop` (1920x1080), `laptop` (1366x768), `tablet` (820x1180), `mobile` (390x844). Use `--device iphone-14` for a full phone profile

```bash
ibr scan <url> --viewport mobile --json
```

## Plugin (Claude Code)

IBR is also a Claude Code plugin. When installed, use slash commands:

| Command / Skill | Purpose |
|---------|---------|
| `/ibr:build <topic>` | Guided UI build — brainstorm, plan, implement, verify |
| `/ibr:capture <url>` | Capture a named baseline snapshot for any URL |
| `/ibr:snapshot` / `/ibr:compare` | Before/after regression check |
| `/ibr:match` | Mockup comparison (SSIM) |
| skill: `design-validation` | Scan, audit, validate accessibility, find regressions, compare browsers |
| skill: `interactive-testing` | Test a form, login, or search; assert an interaction; generate a test file |
| skill: `cli-reference` | Run the IBR CLI directly, baselines, record or verify a design change, run a test script |
| skill: `ui-guidance-library` | List, show, or promote UI Guidance templates |

Full list: see `CLAUDE.md`

### `/ibr:build` — Guided UI build

```
/ibr:build dashboard header with nav and user menu
```

Triggers a structured build flow: brainstorm options → plan implementation → build → scan to verify → iterate if needed. Uses the `ui-brainstorm-preamble` skill to explore directions before writing any code.

### `/ibr:capture` — Baseline snapshot

```
/ibr:capture http://localhost:3000/dashboard
/ibr:capture http://localhost:3000 --name "before-nav-redesign"
```

Captures a named IBR baseline. Equivalent to `ibr start <url>` but integrated into the plugin workflow with session tracking.
