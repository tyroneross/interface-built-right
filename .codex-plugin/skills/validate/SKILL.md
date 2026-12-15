---
name: validate
description: Use when scanning, auditing, comparing, or testing UI with IBR.
---

# IBR Validate

Use IBR's bundle-local CLI as the default evidence surface. The MCP server is dormant/opt-in in Codex, so never assume `scan`, `compare`, or the other MCP tools are callable. If MCP tools are visibly available, they may replace the equivalent CLI command; otherwise run the CLI directly. Validate the rendered interface against user intent, design intent, accessibility, interaction behavior, and console health.

Resolve `IBR_BIN` from this installed `SKILL.md`: move up three directories to the IBR plugin root, then append `dist/bin/ibr.js`. Verify it once with `node "$IBR_BIN" --version`. Do not use `ibr`; that unscoped package name can resolve a different npm package.

## Tool Choice

- `node "$IBR_BIN" scan <url> --format compact`: first-pass findings and coverage; the complete report is saved at `fullReport`. Read only the needed fields from that file for styles, inventories or custom probes. Existing `--json` keeps full output.
- `node "$IBR_BIN" start <url>`: capture a before state before risky UI edits.
- `node "$IBR_BIN" check [sessionId]`: verify whether current UI changes are expected or regressions.
- `node "$IBR_BIN" observe <url>`: list actionable elements by accessible role and name.
- `node "$IBR_BIN" interact <url> --action <action> --target <accessible-name>`: click, type, fill, select, and verify state changes. Exit `0` means the expected change occurred; exit `1` reports a no-op or failure with human-readable `expected` and `observed` evidence.
- `node "$IBR_BIN" extract <url>`: read headings, links, controls, and page state after an interaction.
- `node "$IBR_BIN" flow search <url>`, `flow form <url>`, or `flow login <url>`: validate common task flows.
- `node "$IBR_BIN" steer <url> --script <file> --json`: replay anchor-relative pointer steps in fresh Chrome with a required UI response for each click or text insertion. Use the [steering script example](../../../docs/AGENTS-QUICKSTART.md#replay-pointer-steering-in-chrome).
- `node "$IBR_BIN" match <mockup.png> <url>`: compare an approved visual target against a live page.
- Pixel evidence: `node "$IBR_BIN" screenshot <url> page.png` saves an image of a page, or of one element with `--selector`. `node "$IBR_BIN" guide` lists the command for every other job.

Prefer one read-only scan for initial validation; inspect its saved evidence before scanning again. Use semantic observe/extract for targeted questions. Use computer interaction only when the requested behavior requires it, and never choose or submit a person's live Groundwork decisions to test the interface. Test writes in isolated fixtures.

For web preferences involving action alignment, supporting text, score or label proximity, or relative heading sizes, use the [layout check](../../../references/layout-check.md) with `scripts/layout-check.mjs` in a live IBR session. Choose the component and applicable relationship first. Report measured matches, concerns and missing evidence separately from accessibility. Confirm emphasis, content usefulness and gradient distraction in the actual pixels.

## Audit Order

1. Read the user request and any `.ibr/builds/<topic>/design-intent.json`.
2. Map the specified change to affected components, routes, states, and shared dependencies.
3. Select the smallest set of scans, flows, viewports, and regression checks that covers that impact surface. Do not run every route or every test by default.
4. Expand scope only when a shared dependency changed, the impact map is uncertain, or a targeted check exposes broader breakage.
5. Include the design-quality pass below, then prioritize findings by user impact. Fix console errors, broken handlers, inaccessible controls, and misleading states before cosmetic polish; do not dismiss consistency or purpose defects as cosmetic by default.
6. Fix high-severity issues before treating a design as complete.
7. Re-scan or re-run the selected interaction to prove the issue moved.

For text, typography, spacing, or navigation changes, read
`references/container-fit.md` from the bundle root. Include a constrained
render of the actual parent container with realistic long content, not only
the default viewport. Inspect the screenshot and AX/DOM bounds for wrapping,
clipping, overlap, and scroll reachability. Report the measured size and
artifact path, or say the case is unverified if capture fails.

## Design-Quality Pass

Read [design lessons](../../../references/design-lessons.md) from the bundle.
Inspect sibling-control dimensions, alignment, and typography against the
accepted pattern; compare same-role typography across affected screens; check
each element's purpose; and check filters, sorts, toggles, and navigation
against established controls. Equal widths apply when the pattern requires
them, not to every group. Report findings or deliberate exceptions separately
from functional results. A clean scan does not complete this judgment pass.
State any relevant physical-device gap alongside narrow browser or simulator
evidence; never substitute one for the other.

## Evidence Standard

Report the actual issue and the file or UI area it affects. Do not treat an `ISSUES` verdict as acceptable without reading the issue list. If the tool cannot run, state the exact blocker and the fallback evidence used.

Report why each route or flow was selected and identify any impact area that could not be verified. “All tests passed” is not useful evidence when most tests are unrelated to the change.

## Common Acceptance Gates

- No JavaScript errors during the tested route or flow.
- Primary actions have real handlers or real destinations.
- Interactive elements have accessible names and adequate target size.
- Breadcrumb trails use a labelled navigation landmark and list structure; a linked current page uses `aria-current="page"` on the final item.
- Loading, empty, error, disabled, and success states are visible when expected.
- Snapshot comparison has no unexpected layout break.
