#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""view_check: one command, one verdict, for a view that is about to be delivered.

Delivering an HTML view used to take four commands (two linters, two rendered
scans) and a by-hand filter for contrast notes above the AA floor. Agents skipped
steps or reported one check as "verified". This runs all four and prints one
PASS or FAIL.

    python3 scripts/view_check.py check <file.html> [--json]

Checks, in order:
  1. dashboard_lint.py check        (this repo; the primary grader)
  2. universal_view.py check        (standalone-document contract, if installed)
  3. ibr scan at desktop width
  4. ibr scan at phone width (390px)

A check that cannot run is reported as SKIPPED with the reason and fails the
verdict unless --allow-skips is passed: a view that was not rendered was not
verified.

Exit codes: 0 pass, 1 fail, 2 usage or tool error.
"""

from __future__ import annotations

import argparse
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path
from typing import Any

HERE = Path(__file__).resolve().parent
REPO = HERE.parent
DEFAULT_UNIVERSAL_VIEW = Path.home() / "personal-llm-wiki/Wiki/tools/scripts/universal_view.py"
SEVERITY_RANK = {"info": 0, "warn": 1, "warning": 1, "error": 2}
SCAN_TIMEOUT_SECONDS = 120


def ibr_command() -> list[str] | None:
    """The IBR CLI, preferring this checkout's build over PATH over npx."""
    override = os.environ.get("IBR_BIN")
    if override:
        return override.split()
    built = REPO / "dist/bin/ibr.js"
    if built.is_file() and shutil.which("node"):
        return ["node", str(built)]
    if shutil.which("ibr"):
        return ["ibr"]
    if shutil.which("npx"):
        return ["npx", "--no-install", "ibr"]
    return None


def above_floor(issue: dict, floor: str) -> bool:
    """False for a contrast note that only applies above the chosen floor."""
    if floor == "AAA":
        return True
    text = f"{issue.get('rule', '')} {issue.get('description', '')}"
    return "AAA" not in text


def failing(issues: list[dict], fail_on: str, floor: str) -> list[dict]:
    threshold = SEVERITY_RANK[fail_on]
    return [
        issue
        for issue in issues
        if above_floor(issue, floor)
        and SEVERITY_RANK.get(str(issue.get("severity", "error")).lower(), 2) >= threshold
    ]


def run_linter(name: str, script: Path, target: Path) -> dict[str, Any]:
    if not script.is_file():
        return {"check": name, "status": "skipped", "reason": f"{script} not found"}
    proc = subprocess.run(
        [sys.executable, str(script), "check", str(target)],
        capture_output=True,
        text=True,
    )
    lines = [line for line in (proc.stdout + proc.stderr).splitlines() if line.strip()]
    return {
        "check": name,
        "status": "pass" if proc.returncode == 0 else "fail",
        "exit_code": proc.returncode,
        "detail": lines[-12:] if proc.returncode else lines[-1:],
    }


def run_scan(name: str, target: Path, viewport: str | None, fail_on: str, floor: str) -> dict[str, Any]:
    command = ibr_command()
    if command is None:
        return {"check": name, "status": "skipped", "reason": "no ibr CLI (build dist/, or install ibr)"}
    argv = [*command, "scan", target.as_uri(), "--json"]
    if viewport:
        argv += ["--viewport", viewport]
    try:
        proc = subprocess.run(argv, capture_output=True, text=True, timeout=SCAN_TIMEOUT_SECONDS)
    except subprocess.TimeoutExpired:
        return {"check": name, "status": "skipped", "reason": f"scan exceeded {SCAN_TIMEOUT_SECONDS}s"}
    try:
        scan = json.loads(proc.stdout)
    except json.JSONDecodeError:
        tail = (proc.stderr or proc.stdout).strip().splitlines()[-3:]
        return {"check": name, "status": "skipped", "reason": "scan printed no JSON: " + " | ".join(tail)}
    issues = scan.get("issues") or []
    bad = failing(issues, fail_on, floor)
    console_errors = (scan.get("console") or {}).get("errors") or []
    result: dict[str, Any] = {
        "check": name,
        "status": "fail" if bad or console_errors else "pass",
        "viewport": (scan.get("viewport") or {}).get("width"),
        "ibr_verdict": scan.get("verdict"),
        "issues_total": len(issues),
        "issues_below_floor": len(issues) - len([i for i in issues if above_floor(i, floor)]),
        "failing": [
            {
                "severity": issue.get("severity"),
                "element": issue.get("element"),
                "description": str(issue.get("description", ""))[:240],
            }
            for issue in bad
        ],
    }
    if console_errors:
        result["console_errors"] = [str(error)[:240] for error in console_errors[:5]]
    return result


def check(args: argparse.Namespace) -> int:
    target = Path(args.file).expanduser().resolve()
    if not target.is_file():
        print(f"view_check: {target} is not a file", file=sys.stderr)
        return 2
    universal = Path(os.environ.get("UNIVERSAL_VIEW_PY", DEFAULT_UNIVERSAL_VIEW))
    results: list[dict[str, Any]] = [
        run_linter("dashboard_lint", HERE / "dashboard_lint.py", target),
        run_linter("universal_view", universal, target),
    ]
    if args.no_scan:
        results.append({"check": "ibr_scan", "status": "skipped", "reason": "--no-scan"})
    else:
        results.append(run_scan("ibr_desktop", target, None, args.fail_on, args.floor))
        results.append(run_scan("ibr_phone", target, "mobile", args.fail_on, args.floor))

    failed = [r for r in results if r["status"] == "fail"]
    skipped = [r for r in results if r["status"] == "skipped"]
    passed = not failed and (args.allow_skips or not skipped)
    verdict = "PASS" if passed else "FAIL"

    if args.json:
        print(json.dumps({
            "file": str(target),
            "verdict": verdict,
            "floor": args.floor,
            "fail_on": args.fail_on,
            "checks": results,
        }, indent=2))
        return 0 if passed else 1

    print(f"{verdict}  {target}")
    for result in results:
        line = f"  {result['status'].upper():7} {result['check']}"
        if result["status"] == "skipped":
            line += f": {result['reason']}"
        elif "viewport" in result:
            line += f" ({result['viewport']}px): {len(result['failing'])} failing of {result['issues_total']} issues"
            if result["issues_below_floor"]:
                line += f", {result['issues_below_floor']} above the {args.floor} floor ignored"
        print(line)
        for issue in result.get("failing", []):
            print(f"          [{issue['severity']}] {issue['element']}: {issue['description']}")
        for error in result.get("console_errors", []):
            print(f"          [console] {error}")
        if result["status"] == "fail":
            for detail in result.get("detail", []):
                print(f"          {detail}")
    if skipped and not args.allow_skips:
        print("  A skipped check fails the verdict. Fix the cause, or pass --allow-skips and report what was not checked.")
    return 0 if passed else 1


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="view_check", description=__doc__.split("\n\n")[0])
    sub = parser.add_subparsers(dest="command", required=True)
    p = sub.add_parser("check", help="run every delivery check on one HTML view")
    p.add_argument("file")
    p.add_argument("--json", action="store_true", help="machine-readable output")
    p.add_argument("--floor", choices=["AA", "AAA"], default="AA",
                   help="contrast floor; AA ignores AAA-only notes (default AA)")
    p.add_argument("--fail-on", choices=["error", "warn"], default="error",
                   help="lowest scan severity that fails the verdict (default error)")
    p.add_argument("--no-scan", action="store_true", help="linters only; counts as a skipped check")
    p.add_argument("--allow-skips", action="store_true", help="a check that could not run does not fail the verdict")
    p.set_defaults(func=check)
    args = parser.parse_args(argv)
    return args.func(args)


if __name__ == "__main__":
    sys.exit(main())
