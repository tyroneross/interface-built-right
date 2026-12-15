#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Tests for view_check: every way the verdict can be wrong gets a planted case.

The scanner and the second linter are replaced by small fakes through the
`IBR_BIN` and `UNIVERSAL_VIEW_PY` overrides, so each test controls exactly one
input and asserts the verdict that input must produce.
"""

from __future__ import annotations

import contextlib
import io
import json
import os
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent))

import view_check as V  # noqa: E402
from test_dashboard_lint import clean_dashboard  # noqa: E402

FAKE_SCAN = """#!/usr/bin/env python3
import json, os, sys
phone = "--viewport" in sys.argv
issues = json.loads(os.environ.get("FAKE_PHONE_ISSUES" if phone else "FAKE_DESKTOP_ISSUES", "[]"))
if os.environ.get("FAKE_SCAN_BROKEN"):
    print("Error: no browser", file=sys.stderr)
    sys.exit(1)
print(json.dumps({
    "viewport": {"width": 390 if phone else 1920},
    "verdict": "ISSUES" if issues else "PASS",
    "issues": issues,
    "console": {"errors": json.loads(os.environ.get("FAKE_CONSOLE", "[]"))},
}))
"""

ERROR = {"severity": "error", "element": "p.tag", "description": "layout-overflow: text on text"}
WARN = {"severity": "warning", "element": "a", "description": "touch target 40px"}
AAA = {"severity": "error", "element": "span", "description": "contrast 5.1:1 below AAA 7:1"}


class ViewCheckTests(unittest.TestCase):
    def setUp(self) -> None:
        self.dir = tempfile.TemporaryDirectory()
        root = Path(self.dir.name)
        self.view = root / "view.html"
        self.view.write_text(clean_dashboard())
        self.scan = root / "fake_scan.py"
        self.scan.write_text(FAKE_SCAN)
        self.universal = root / "universal_view.py"
        self.universal.write_text("import sys\nsys.exit(0)\n")
        self.env = {
            "IBR_BIN": f"{sys.executable} {self.scan}",
            "UNIVERSAL_VIEW_PY": str(self.universal),
        }

    def tearDown(self) -> None:
        self.dir.cleanup()

    def run_check(self, *flags: str, **env: str) -> tuple[int, dict]:
        buf = io.StringIO()
        with mock.patch.dict(os.environ, {**self.env, **env}), contextlib.redirect_stdout(buf):
            code = V.main(["check", str(self.view), "--json", *flags])
        return code, json.loads(buf.getvalue())

    def test_clean_view_passes_with_all_four_checks(self) -> None:
        code, out = self.run_check()
        self.assertEqual(code, 0, out)
        self.assertEqual(out["verdict"], "PASS")
        self.assertEqual(
            [c["check"] for c in out["checks"]],
            ["dashboard_lint", "universal_view", "ibr_desktop", "ibr_phone"],
        )

    def test_needs_nothing_outside_ibr(self) -> None:
        with mock.patch.dict(os.environ):
            os.environ.pop("UNIVERSAL_VIEW_PY", None)
            self.env.pop("UNIVERSAL_VIEW_PY")
            code, out = self.run_check()
        self.assertEqual(code, 0, out)
        self.assertEqual([c["check"] for c in out["checks"]], ["dashboard_lint", "ibr_desktop", "ibr_phone"])

    def test_phone_only_error_fails_and_names_the_element(self) -> None:
        code, out = self.run_check(FAKE_PHONE_ISSUES=json.dumps([ERROR]))
        self.assertEqual(code, 1)
        by_name = {c["check"]: c for c in out["checks"]}
        self.assertEqual(by_name["ibr_desktop"]["status"], "pass")
        self.assertEqual(by_name["ibr_phone"]["status"], "fail")
        self.assertEqual(by_name["ibr_phone"]["failing"][0]["element"], "p.tag")

    def test_aaa_note_is_ignored_at_the_aa_floor_and_counted_at_aaa(self) -> None:
        _, out = self.run_check(FAKE_DESKTOP_ISSUES=json.dumps([AAA]))
        desktop = {c["check"]: c for c in out["checks"]}["ibr_desktop"]
        self.assertEqual(desktop["status"], "pass")
        self.assertEqual(desktop["issues_below_floor"], 1)
        code, _ = self.run_check("--floor", "AAA", FAKE_DESKTOP_ISSUES=json.dumps([AAA]))
        self.assertEqual(code, 1)

    def test_warning_fails_only_when_asked(self) -> None:
        _, out = self.run_check(FAKE_DESKTOP_ISSUES=json.dumps([WARN]))
        self.assertEqual({c["check"]: c for c in out["checks"]}["ibr_desktop"]["status"], "pass")
        code, _ = self.run_check("--fail-on", "warn", FAKE_DESKTOP_ISSUES=json.dumps([WARN]))
        self.assertEqual(code, 1)

    def test_console_error_fails(self) -> None:
        code, out = self.run_check(FAKE_CONSOLE=json.dumps(["ReferenceError: x"]))
        self.assertEqual(code, 1)
        self.assertIn("console_errors", out["checks"][2])

    def test_scan_that_cannot_run_is_a_failed_verdict_not_a_pass(self) -> None:
        code, out = self.run_check(FAKE_SCAN_BROKEN="1")
        self.assertEqual(code, 1)
        self.assertEqual(out["verdict"], "FAIL")
        self.assertEqual(out["checks"][2]["status"], "skipped")
        self.assertIn("no browser", out["checks"][2]["reason"])

    def test_failing_second_linter_fails(self) -> None:
        self.universal.write_text("import sys\nprint('UV001 not standalone')\nsys.exit(1)\n")
        code, out = self.run_check()
        self.assertEqual(code, 1)
        self.assertEqual(out["checks"][1]["status"], "fail")
        self.assertIn("UV001", " ".join(out["checks"][1]["detail"]))

    def test_broken_document_fails_the_primary_linter(self) -> None:
        self.view.write_text("<div>fragment, not a document</div>")
        code, out = self.run_check()
        self.assertEqual(code, 1)
        self.assertEqual(out["checks"][0]["status"], "fail")

    def test_missing_file_is_a_usage_error(self) -> None:
        with contextlib.redirect_stderr(io.StringIO()):
            self.assertEqual(V.main(["check", str(self.view) + ".missing"]), 2)


if __name__ == "__main__":
    unittest.main()
