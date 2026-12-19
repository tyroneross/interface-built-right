# IBR reference

Detail behind the [README](../README.md). To choose a command, run `ibr guide`.
For the exact shape of a scan, read [AGENTS-QUICKSTART.md](AGENTS-QUICKSTART.md).

## Rules that run on every scan

Runs pure algorithms against the runtime data. Zero tokens. Returns structured verdicts with evidence.

| Rule Preset | What It Checks | Algorithm |
|-------------|---------------|-----------|
| `wcag-contrast` | Text contrast ratios, AA and AAA | WCAG 2.1 relative luminance. Parses `oklch`, `oklab`, `lch`, `lab`, `hsl`, `color()`, hex 3/4/6/8, named, and `rgb`/`rgba` — a color it cannot decode is reported as `wcag-aa-contrast-unmeasurable`, never skipped silently. Large-text thresholds are 24px, or 18.66px bold |
| `touch-targets` | Interactive element sizing | 44px mobile (WCAG 2.5.5), 24px desktop (WCAG 2.5.8). Measures the real activation rect and honours WCAG's inline exception — see below |
| `calm-precision` | Gestalt, Signal-to-Noise, Fitts, Hick, Content-Chrome, Cognitive Load | Principle-based checks |

#### What the touch-target rules measure

The size rules grade the rect a pointer can actually land on, not always the element's own layout box, and they skip the one target class WCAG exempts. Both landed after the rule reached **0% precision** on a real page: every surviving finding was unactionable by construction.

| Target | Graded as | Why |
|---|---|---|
| `<a>` inline in a sentence | **not graded** | WCAG 2.5.8 exempts a target "in a sentence or whose size is otherwise constrained by the line-height of non-target text". Growing it to 44px would reflow the paragraph |
| Hidden `<input>` with a visible `<label>` | **the label's rect** | Clicking an associated label activates the control, so the label is the target. An `sr-only` checkbox measures 1x1; its label measures 44x44 |
| Hidden `<input>` whose label is hidden at this viewport | **not graded** | A `sm:hidden` nav toggle above its breakpoint has no pointer affordance at that width, so there is nothing to size |

Deliberately still graded, because suppressing a real finding is worse than the defect being fixed: an `inline-block` / `inline-flex` control in prose (a box, resizable without reflowing text), a `|`-separated inline nav (separators are not prose), a paragraph whose only content is a link, a control whose `<label>` is itself undersized (the finding reports the **label's** bounds so the fix targets the right element), and any control large enough to point at whatever its label is doing.

Nothing is dropped silently: `ibr ask ... 'is the touch-target compliant'` reports what it skipped under `meta.exempted`, keyed by reason.

```json
{ "verdict": "PASS", "findings": [], "meta": { "exempted": { "wcag-inline": 3, "label-hit-area": 1 } } }
```

Enable via `.ibr/rules.json`:

```json
{
  "extends": ["wcag-contrast", "touch-targets", "calm-precision"]
}
```

`ibr scan` runs `touch-targets`, `wcag-contrast`, and `calm-precision` **by default** — no flag needed. Contrast is graded on body copy and headings, not just on controls, and text on a transparent background is measured by compositing through its ancestors rather than skipped.

```bash
ibr scan http://localhost:3000                            # default rules
ibr scan http://localhost:3000 --rules wcag-contrast      # only these
ibr scan http://localhost:3000 --rules none               # no preset rules (also: --no-rules)
```

Precedence: `--rules` beats `.ibr/rules.json`, which beats the built-in defaults.

Output in `scanResult.issues` with `ruleId`, `severity`, `message`, `element`, and `fix` fields. `scanResult.rulesApplied` names the presets that ran and where they came from; `scanResult.contrastCoverage` reports how much text was actually measured, so "no findings" can be read against a real measurement count rather than mistaken for a clean page when nothing ran.

## Focused questions: `ibr ask`

Where `scan` returns the whole tree, `ask` returns one verdict + minimal evidence. ~600 bytes vs ~19KB for the same page.

```bash
ibr ask http://localhost:3000 'is the touch-target compliant'
ibr -v mobile ask http://localhost:3000 'do status indicators follow signal-to-noise'
ibr ask http://localhost:3000 'is design-system token compliance okay'
```

Closed question vocabulary today (3 questions); unknown questions return `verdict: UNCERTAIN` with the supported list. Returns `{verdict, findings[], meta}` with bounds and a fix per finding. Designed for LLM agents — the agent reads a verdict, optionally drills into one finding's evidence, instead of parsing the full DOM.

## Scan summaries

Pre-computed summaries that let the model focus on judgment instead of re-discovering patterns:

| Sensor | What It Produces | Token Saving |
|--------|------------------|--------------|
| `visualPatterns` | Groups elements by style fingerprint per category (button, link, input, heading) | Replaces N element dumps with M pattern groups |
| `componentCensus` | Tag/role counts + orphan cursor:pointer elements with no handler | Replaces grep across pages |
| `interactionMap` | Handler coverage — which interactive-looking elements actually have handlers | Pre-computed from handler detection |
| `contrast` | WCAG pass/fail grouped, only failures listed | Model skips passing elements |
| `navigation` | Link structure with depth and counts | Replaces reading Sidebar.tsx |
| `semanticState` | Wraps existing semantic classifier: page intent, states, available actions | Summary form |
| `oneLiners` | 5-second scannable summary lines | Read first, then drill down |

Access in `scanResult.sensors`. Get summaries-only (cuts ~60% tokens):

```bash
ibr scan http://localhost:3000 --output summary
```

## What a scan returns

### Element Data (per interactive element)
```
selector:        Unique CSS path
tagName:         button, a, input, etc.
text:            Visible text content
bounds:          { x, y, width, height } — exact position and size
computedStyles:  backgroundColor, color, fontSize, fontFamily, fontWeight,
                 padding, margin, borderRadius, display, gap, flexDirection,
                 alignItems, justifyContent, gridTemplateColumns, etc.
interactive:     { hasOnClick, hasHref, hasReactHandler, isDisabled, cursor }
a11y:            { role, ariaLabel, ariaDescribedBy, ariaHidden }
```

### Page-Level Data
```
pageIntent:      auth | form | listing | detail | dashboard | error | landing
state.auth:      { authenticated, username, confidence }
state.loading:   { loading, type: spinner|skeleton|progress }
state.errors:    { hasErrors, errors[], severity }
console:         { errors[], warnings[] }
verdict:         PASS | ISSUES | FAIL
```

## Scan data and screenshots

Each approach catches things the other misses. The best validation uses both.

### Where IBR scan wins

| Question | Screenshot | IBR Scan |
|----------|-----------|----------|
| Is this exactly #3b82f6? | Guess from pixels | `backgroundColor: "rgb(59, 130, 246)"` |
| Is the font 16px Inter? | "Looks about right" | `fontSize: "16px"`, `fontFamily: "Inter"` |
| Is the button wired up? | Can't tell | `hasOnClick: true`, `hasReactHandler: true` |
| Are ARIA labels present? | Can't see | `ariaLabel: "Submit form"`, `role: "button"` |
| Any console errors? | Can't see | `console.errors: []` |

### Where screenshots win

| Question | IBR Scan | Screenshot |
|----------|---------|-----------|
| Does the page *look* right? | Can't judge | Visual coherence at a glance |
| Any rendering glitches? | Computed styles can be correct but render wrong | Sees clipping, overlap, z-index issues |
| Canvas/SVG/WebGL content? | Not in the DOM | Sees everything rendered |
| Font rendering quality? | Reports font-family, not rendering | Sees anti-aliasing, kerning |
| Unexpected visual artifacts? | Only checks what you ask | Catches things you didn't think to check |

### Best practice: combine both

```bash
ibr scan http://localhost:3000 --json    # precise property verification
# + screenshot for visual confirmation when needed
```

For AI agents, scan data is best for precise verification (exact values, handler detection, a11y). Screenshots are best for holistic visual checks. Together they give more confidence than either alone.

## Obsidian plugin views

Obsidian plugin views only exist inside Obsidian, so they normally cannot be audited: there is no URL to scan. `scan_obsidian` mounts a view in a **real browser** and runs the standard scan against it — computed styles, real cascade and layout, box geometry, pseudo-elements, touch targets, contrast, and accessibility.

```bash
ibr scan-obsidian ~/Vault/.obsidian/plugins/my-plugin \
  --view-class MyPluginView \
  --viewport iphone-14 \
  --view-state fixture.json \
  --post-mount "view.openEstimatePicker(30, function(){}, document.body)"
```

**Use this, not `scan_static`, for any Obsidian view.** `scan_static` is a regex parser: it cannot resolve `var()` or `calc()`, cannot compute layout or box geometry, and cannot see `::before`/`::after` or descendant selectors. A view styled with CSS variables, grid, and a pseudo-element checkbox reports as essentially empty under it.

How it works:

1. **Obsidian stub** — patches Obsidian's DOM extensions (`createEl`, `createDiv`, `createSpan`, `setText`, `empty`, `addClass`, `setAttr`, `detach`, …) onto real `HTMLElement.prototype`, and supplies the `obsidian` module (`ItemView`, `Platform`, `Notice`, `setIcon`, `Setting`, `Menu`, …). Everything is IIFE-scoped: a shim declaring a top-level `class ItemView` collides with the bundle's own `const { ItemView } = require("obsidian")` and kills it silently.
2. **Harness generator** — emits a self-contained HTML page (bundle + CSS inlined), mounts the named view class into Obsidian's `containerEl.children[1]` content-area shape, applies `view_state` as the fixture, then runs `post_mount`.
3. **Scan** — served on an ephemeral loopback port and handed to the normal `scan()`.

| Option | Purpose |
|--------|---------|
| `--view-class` | Name of the view exported from the bundle (required) |
| `--viewport` | Preset; default `iphone-14` (390px) |
| `--mobile` / `--desktop` | Force `Platform.isMobile`; default inferred from viewport width |
| `--view-state <path>` | JSON assigned onto the view before render — the fixture |
| `--post-mount <js>` | JS run after mount (`view`, `root` in scope) to open sheets/modals |
| `--harness-out <path>` | Write the harness HTML for inspection; default a temp dir |

**Fail-loud contract.** A failed mount leaves a blank page, and a blank page has no collisions, no contrast failures, and no undersized targets — it would grade as a serene PASS. So mount failure is fatal by category, not by error count. Any unmodeled `obsidian` export throws when used (naming itself), and a mount script that never runs at all is caught by an absent mount marker. Known limit: `instanceof` against an unmodeled class returns false rather than throwing.

## Waiting for single-page apps

SPAs (Next.js, React, Vue) often render after `networkidle` fires. IBR's `waitForHydration()` runs after network idle:

1. Fast-path marker detection: `window.__NEXT_DATA__`, React DevTools hook, `#__next` / `#root` population
2. AX tree fingerprint polling until stable for 500ms with at least one interactive element
3. Settle time (200ms default) to absorb async effects

This eliminates the common "0 elements" result on modern SPAs.

## Devices and viewports

IBR emulates mobile and tablet devices end-to-end via CDP (no Playwright dependency). Three things happen on `driver.launch()`, in order, BEFORE the first navigate:

1. `Emulation.setUserAgentOverride` — so the initial HTML response sees a mobile UA
2. `Emulation.setDeviceMetricsOverride` — width, height, DPR, `mobile: true`
3. `Emulation.setTouchEmulationEnabled` — so `navigator.maxTouchPoints > 0` and CSS `@media (pointer: coarse)` matches

### `--viewport` presets

```bash
ibr scan https://example.com --viewport mobile --json
# viewport in JSON: { name: "mobile", width: 390, height: 844, deviceScaleFactor: 3, mobile: true }
```

| Preset | Size | DPR | Mobile |
|--------|------|-----|--------|
| `desktop` | 1920 x 1080 | 1 | false |
| `desktop-lg` | 2560 x 1440 | 1 | false |
| `desktop-sm` | 1440 x 900 | 1 | false |
| `laptop` | 1366 x 768 | 1 | false |
| `tablet` | 820 x 1180 (iPad Air baseline) | 2 | true |
| `tablet-landscape` | 1180 x 820 | 2 | true |
| `mobile` | 390 x 844 (iPhone 14 baseline) | 3 | true |
| `mobile-lg` | 430 x 932 | 3 | true |

Pre-1.1.0 `--viewport mobile` parsed cleanly but rendered desktop (375 x 667 with no mobile flag and no UA override). If you previously worked around this by passing custom widths, you can switch to the preset.

### `--device <name>` — canonical profiles

`--device` carries a full CDP profile (viewport + DPR + mobile + UA + touch). It wins over `--viewport` when both are given.

```bash
ibr scan http://localhost:3000 --device iphone-14 --json
ibr session:start http://localhost:3000 --device pixel-7
```

| Device | Size | DPR | UA |
|--------|------|-----|----|
| `iphone-14` | 390 x 844 | 3 | iOS 17 Safari |
| `iphone-14-pro-max` | 430 x 932 | 3 | iOS 17 Safari |
| `pixel-7` | 412 x 915 | 2.625 | Android 14 Chrome |
| `ipad-air` | 820 x 1180 | 2 | iPad iOS 17 Safari |
| `ipad-pro-11` | 834 x 1194 | 2 | iPad iOS 17 Safari |
| `desktop-1440` | 1440 x 900 | 1 | (default Chrome) |

Unknown `--device` names fail loudly: `Error: Unknown --device "iphone-99". Known devices: iphone-14, ...`. Add more profiles in `src/devices.ts`.

### Library use

```ts
import { EngineDriver, resolveDevice, deviceToViewport } from '@tyroneross/interface-built-right'

const profile = resolveDevice('iphone-14')
const driver = new EngineDriver()
await driver.launch({ headless: true, viewport: deviceToViewport(profile) })
await driver.navigate('https://example.com')
```

## Attach to a browser you did not start

Use `connect` mode when the agent can reach a Chrome DevTools endpoint but should not spawn Chrome itself.

```bash
ibr scan http://localhost:3000 \
  --browser-mode connect \
  --cdp-url http://127.0.0.1:9222
```

You can also provide a browser WebSocket directly:

```bash
ibr scan http://localhost:3000 \
  --browser-mode connect \
  --ws-endpoint ws://127.0.0.1:9222/devtools/browser/<id>
```

Environment variables are supported for sandboxed agents and wrappers:

```bash
IBR_BROWSER_MODE=connect
IBR_CDP_URL=http://127.0.0.1:9222
IBR_WS_ENDPOINT=ws://127.0.0.1:9222/devtools/browser/<id>
IBR_CHROME_PATH=/path/to/chrome
IBR_SESSION_IDLE_MS=3600000  # persistent-session idle reaper; default 1 hour, 0 disables
```

IBR closes one-shot browsers when their command finishes, closes persistent
sessions after one hour without an IBR session command, and reaps orphaned
IBR-owned Chrome processes before the next local launch. The reaper requires an
IBR profile plus a CDP port and never targets the user's normal Chrome profile.

## One shared Chrome

Headless commands share one Chrome per user instead of launching their own.
Each command gets a private browser context (its own cookies, storage and
cache), so commands cannot see each other's state. A watchdog stops the shared
Chrome after 10 idle minutes. Commands that need their own process keep it: a
visible window (`--headed`), a fixed profile or port, mockup normalization, or
an explicit `connect` endpoint. If the shared Chrome cannot start, the command
launches its own and says so.

```bash
IBR_BROWSER_MODE=local              # turn sharing off
IBR_SHARED_CHROME_MAX_PAGES=6       # commands using it at once; later ones wait up to 2 minutes
IBR_SHARED_CHROME_IDLE_MS=600000    # idle time before the watchdog stops it
IBR_SHARED_CHROME_DIR=~/.ibr/shared-chrome   # state, leases and profile
```

`--headed` is now the preferred flag for a visible browser window. `--sandbox` remains as a deprecated alias for backwards compatibility.

## Design preferences

Store design preferences that IBR enforces during every scan:

```bash
# Remember that buttons should be blue
ibr memory add "Primary buttons are blue" --category color --property background-color --value "#3b82f6"

# Store font preference
ibr memory add "Body font is Inter 16px" --property font-family --value "Inter"

# List stored specs
ibr memory list

# IBR checks these during every scan automatically
```

## Measured design specifications

IBR can create an authored design spec without Figma, capture a local HTML prototype as a measured draft, and check a rendered page against `exact`, `bounded`, and `free` rules. Review generated drafts before treating them as a build contract.

```bash
ibr spec:new --title 'Report' --view report-desktop --route /report --width 1200 --height 800 --out design-spec.json
ibr spec:capture --url http://localhost:3000/report --title 'Report' --view report-desktop --route /report --width 1200 --height 800 --out captured-spec.json
ibr spec:check design-spec.json report-desktop --url http://localhost:3000/report --json
```

Figma import remains optional. Its draft keeps text, geometry, image references, and prototype destinations; bind source nodes to semantic page elements before verification.

```bash
ibr spec:from-figma figma-file.json --frame '12:34' --route /report --out design-spec.json
```

See [design specifications](docs/design-spec.md) for the schema, build workflow, and measurement limits.

<details>
<summary>See terminal output</summary>
<br>
<img src="https://raw.githubusercontent.com/tyroneross/interface-built-right/main/docs/images/demo-terminal.png" alt="IBR terminal output" width="700">
</details>

## Configuration

Optional — create `.ibrrc.json` in your project root:

```json
{
  "baseUrl": "http://localhost:3000",
  "outputDir": "./.ibr",
  "viewport": "desktop",
  "threshold": 1.0,
  "fullPage": true
}
```

Available viewports: `desktop`, `laptop`, `tablet`, `mobile`, `iphone-14`, `iphone-14-pro-max`

### `artifactLint` — check self-contained HTML on save

**Off by default.** When enabled, writing or editing an `.html` file runs
`scripts/artifact_lint.py` against it and prints findings. Advisory only — it never
blocks a write, and a clean page prints nothing.

```json
{ "artifactLint": true }
```

```json
{
  "artifactLint": {
    "enabled": true,
    "minSeverity": "warn",     // error | warn | info  (default: warn)
    "profile": "auto",         // auto | claude-artifact | standalone | markdown
    "disable": "AD204,AD304"   // comma-separated rule ids
  }
}
```

Leave it off for projects whose `.html` files are templates or SSR output rather
than self-contained pages — rules such as `AX004` and `AD105` are correct about an
artifact and meaningless about a Jinja template. See `/ibr:artifact` for the manual
path, which needs no configuration.

## How the engine works

IBR runs on a custom **CDP browser engine** — direct Chrome DevTools Protocol over WebSocket. No Playwright, no Puppeteer, no heavyweight browser automation dependencies.

**LLM-native features** built into the engine:

| Feature | What it does |
|---------|-------------|
| **queryAXTree-first resolution** | Find elements by semantic name+role (not fragile CSS selectors). 4-tier: CDP-native search → Jaro-Winkler fuzzy → vision fallback |
| **DOM chunking** | Filter to interactive/leaf elements, chunk for LLM context windows. 60-70% fewer tokens |
| **Adaptive modality** | Scores AX tree quality. High → use text data. Low → include screenshot. Vision only when needed |
| **Resolution cache** | Caches intent→element mappings. Same query twice = instant. Clears on navigation |
| **observe()** | Preview available actions without executing. Returns serializable descriptors |
| **extract()** | Pull structured data from AX tree using schemas |

## Programmatic API

```typescript
import { compare } from '@tyroneross/interface-built-right';

const result = await compare({
  url: 'http://localhost:3000/dashboard',
  baselinePath: './baselines/dashboard.png',
});

console.log(result.verdict);     // "MATCH" | "EXPECTED_CHANGE" | ...
console.log(result.diffPercent); // 2.5
console.log(result.summary);    // "Header background changed. Layout intact."
```

<details>
<summary>Engine API (advanced)</summary>

```typescript
import { EngineDriver, CompatPage } from '@tyroneross/interface-built-right/engine';

// Direct CDP engine access
const driver = new EngineDriver();
await driver.launch({ headless: true, viewport: { width: 1920, height: 1080 } });

// Navigate with stability detection
await driver.navigate('http://localhost:3000', { waitFor: 'stable' });

// Discover interactive elements (LLM-optimized)
const elements = await driver.discover({
  filter: 'interactive',
  serialize: true,        // compact format for context windows
  maxTokens: 4000,
});

// Find elements by intent (not CSS selectors)
const button = await driver.find('Submit', { role: 'button' });

// Assess page understanding quality
const understanding = await driver.assessUnderstanding();
if (understanding.needsScreenshot) {
  const screenshot = await driver.screenshot({ fullPage: true });
}

// Extract structured data
const data = await driver.extract({
  title: { role: 'heading', extract: 'text' },
  isLoggedIn: { role: 'button', label: 'logout', extract: 'exists' },
});

await driver.close();
```

</details>

<details>
<summary>Session-based workflow</summary>

```typescript
import { InterfaceBuiltRight } from '@tyroneross/interface-built-right';

const ibr = new InterfaceBuiltRight({
  baseUrl: 'http://localhost:3000',
  outputDir: './.ibr',
  threshold: 1.0,
});

const { sessionId } = await ibr.startSession('/dashboard', {
  name: 'dashboard-update',
});

// After changes
const report = await ibr.check(sessionId);
console.log(report.analysis.verdict);

await ibr.close();
```

</details>
