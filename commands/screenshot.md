---
description: Capture a screenshot of any URL or one element and view it. Optionally keep it as a design reference.
argument-hint: <url>
---

# /ibr:screenshot

Run `ibr screenshot`, then open the printed PNG path with the Read tool to see it.
Never substitute Playwright or Puppeteer.

```bash
ibr screenshot http://localhost:3000/dashboard dashboard.png
ibr -v mobile screenshot http://localhost:3000 phone.png
ibr screenshot http://localhost:3000 hero.png --selector ".hero-section"
ibr screenshot https://example.com .ibr/references/example.png   # keep as a reference
```

| Option | Default | Purpose |
|---|---|---|
| `-v <viewport>` (before `screenshot`) | desktop | desktop, laptop, tablet or mobile |
| `--selector <css>` | none | Capture one element |
| `--full-page` | off | Capture the whole scrollable page |
| `--wait-for <css>` | none | Wait for an element first |
| `--delay <ms>` | 500 local, 2000 other | Extra settling time |
| `--force` | off | Replace an existing file |
| `--json` | off | Print the path and size as JSON |

## Choose the right command

| Need | Command |
|---|---|
| See what a page looks like | `ibr screenshot <url>` |
| Exact CSS values, handlers, accessibility | `ibr scan <url> --format compact` |
| A baseline to compare with later | `ibr start <url>` |
