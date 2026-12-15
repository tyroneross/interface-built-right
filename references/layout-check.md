# Check a rendered layout preference

Start with the user's task and the approved or proposed relationship. Identify the owning component. Use the same content for both renders. Keep the contract local. The probe never looks up a profile, sets a global preference or changes a standard scan verdict.

From the IBR bundle root, use a live web session in the project directory. Keep the same working directory throughout. Set IBR_ROOT to the absolute bundle root. Use the ID printed by session:start.

```sh
node "$IBR_ROOT/dist/bin/ibr.js" session:start "$URL" --device desktop-1440 --detach
node "$IBR_ROOT/scripts/layout-check.mjs" "$ID" checks.json > measured.json
node "$IBR_ROOT/dist/bin/ibr.js" session:screenshot "$ID" --json
node "$IBR_ROOT/dist/bin/ibr.js" session:close "$ID"
```

Repeat with iphone-14 and the limiting parent width and text scale. Close only the session you started, even when a check exits nonzero. For native views use AX bounds and pixels separately.

## Example contract

Pick only the checks that apply. Replace the example selectors, counts and thresholds with the local design intent before inspecting the result. All distances are CSS pixels, all sizes are computed. A passing example threshold never establishes a universal target.

```json
[
  {"id":"next","scope":".summary-actions","kind":"edge","action":"button","side":"start","tolerance":2},
  {"id":"choices","scope":".picker","each":".option","count":3,"kind":"support","summary":".hint"},
  {"id":"current","scope":".progress","each":".row","count":3,"kind":"pair","first":".label","second":".value","layout":"inline","maxGap":16},
  {"id":"assessment","scope":".feedback","kind":"pair","first":".score","second":".advice","layout":"either","maxGap":20},
  {"id":"sections","scope":"article","each":"section","count":3,"kind":"hierarchy","title":"h1","heading":"h2","body":"p","maxRatio":1.05}
]
```

- Each scope must resolve once. For repeated rows set both each and count. Selectors within a row must resolve once. The title is relative to the scope. Use visible, stable, horizontal DOM layouts after fonts load.
- Edge compares the action's logical start or end against its wrapper border box. Select the content column without extra padding. A standalone next step, a row action and a valid inline Save can have different owners. For Save test blank, focus, hover, submission and failure separately.
- Support checks for nonempty secondary text and local overflow only where context is expected. Record row height and inspect wrapping. Decide whether the text distinguishes the options.
- Pair compares box gaps. Use inline, stack or either. Check the order, optical distance, score interpretation, value columns and access to exact changes separately.
- Hierarchy checks for a larger title and a heavier section heading between body size and maxRatio times body size. Adjust for a long document or omit if weight does not convey hierarchy. Verify semantics and perceived emphasis separately.

Exit 0 means measured relationships match. Exit 1 requests review. Exit 2 means missing evidence or invalid input. Inspect individual rows even with mixed results. A missing expected summary requests review. Ambiguous selectors, hidden boxes and incomplete row counts are unmeasured. Confirm selectors against the screenshot. Geometry cannot prove meaningful copy, appropriate metrics, gradient quality, contrast, unobscured pixels or user approval. Keep accessibility, product fit and preference findings separate.
