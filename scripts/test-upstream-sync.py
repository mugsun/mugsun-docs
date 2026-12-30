#!/usr/bin/env python3
"""Regression tests for the docs-only sync gate. Run from the repository root."""

import contextlib
import importlib.util
import io
import json
import shutil
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch


spec = importlib.util.spec_from_file_location("sync", Path(__file__).with_name("check-upstream-sync.py"))
sync = importlib.util.module_from_spec(spec)
spec.loader.exec_module(sync)
SOURCE = sync.ROOT


class SyncGate(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory(dir=SOURCE)
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name) / "docs"
        self.config = sync.load_json(sync.BASELINE_PATH)
        for prefix in ("", "en/"):
            for name in ("index.md", "start/index.md", "app/index.md", "app/ai-factory.md", "app/getting-started.md"):
                dest = self.root / prefix / name
                dest.parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(SOURCE / prefix / name, dest)
        # Only copy the guides under test. The full CLI run checks the real image manifest.
        paths = patch.multiple(sync, ROOT=self.root, BASELINE_PATH=self.root / "baseline.json",
                               check_image_integrity=lambda: {
                                   "totalAssets": 0, "orphans": [], "missingRefs": [],
                                   "untrackedInManifest": [], "manifestMissingFiles": [],
                               })
        paths.start()
        self.addCleanup(paths.stop)

    def check(self, expected, *options):
        sync.save_json(sync.BASELINE_PATH, self.config)
        output = io.StringIO()
        with patch.object(sys, "argv", ["sync", "--json", *options]), contextlib.redirect_stdout(output):
            status = sync.main()
        report = json.loads(output.getvalue())
        self.assertEqual(status, expected, report)
        return report

    def test_optional_checkouts(self):
        report = self.check(0, "--strict")
        self.assertFalse(report["hasFailure"])
        self.assertEqual(set(report["git"]["missingRepos"]), set(self.config["repos"]))
        self.check(1, "--strict", "--require-all")

    def test_starter_table(self):
        for doc in ("start/index.md", "en/start/index.md"):
            path = self.root / doc
            original = path.read_text(encoding="utf-8")
            start = original.index("| ID | Maven artifactId")
            table = original[start:original.index("\n\n", start)]
            row = next(line for line in table.splitlines() if "mugsun-starter-datasource" in line)
            cases = {
                "missing": table.replace(row + "\n", ""),
                "duplicate": table + "\n" + row,
                "plain duplicate": table + "\n" + row.replace("`", ""),
                "no outer pipes": table + "\ndatasource|mugsun-starter-datasource|duplicate",
                "malformed": table + "\n| other | incomplete |",
                "duplicate at same count": table.replace("`datasource`", "`web`"),
                "wrong pairing": table.replace("mugsun-starter-datasource", "mugsun-starter-other"),
                "comment": "<!--\n" + table + "\n-->",
                "hidden row": table.replace(row, "<!--" + row + "-->"),
                "backticks": "```md\n" + table + "\n```",
                "tildes": "~~~~\n~~~\n" + table + "\n~~~~",
                "indented closing fence": "```md\n    ```\n" + table + "\n```",
                "indented": "\n".join("    " + line for line in table.splitlines()),
                "second table": table + "\n\n" + table,
            }
            for name, replacement in cases.items():
                with self.subTest(doc=doc, case=name):
                    path.write_text(original.replace(table, replacement), encoding="utf-8")
                    issues = self.check(1, "--strict")["versionIssues"]
                    self.assertTrue(any(i["file"] == doc and "starter" in i["error"] for i in issues))
            catalog = next(v for v in self.config["versionAssertions"] if v["id"] == "start-catalog")
            version = catalog["snapshot"]["platform"]["mugsunCoreVersion"]
            path.write_text(original.replace(f"mugsun-bom:{version}", "mugsun-bom:0.0.0"), encoding="utf-8")
            self.assertIn("BOM", self.check(1, "--strict")["versionIssues"][0]["error"])
            compact = table.replace(" | ", "|").replace("`", "")
            examples = "\n\n<!--\n" + table + "\n-->\n\n```md\n" + table + "\n```"
            path.write_text(original.replace(table, compact + examples), encoding="utf-8")
            self.check(0, "--strict")
            path.write_text(original, encoding="utf-8")

    def test_app_drift_in_one_language(self):
        for prefix, pages, tools, tests in (("app/", "12 个业务页", "20 个工具", "21 个测试文件"),
                                            ("en/app/", "12 pages", "20 tools", "21 test files")):
            for page, before, after in (
                ("index.md", pages, pages.replace("12", "11")),
                ("ai-factory.md", tools, tools.replace("20", "10")),
                ("ai-factory.md", tests, tests.replace("21", "20")),
                ("getting-started.md", tests, tests.replace("21", "20")),
                ("ai-factory.md", "`get_routes`", "`get_components`"),
                ("ai-factory.md", "`mugsun-app-build`", "`mugsun-app-other`"),
            ):
                with self.subTest(doc=prefix + page, case=before):
                    path = self.root / prefix / page
                    original = path.read_text(encoding="utf-8")
                    self.assertIn(before, original)
                    path.write_text(original.replace(before, after, 1), encoding="utf-8")
                    issues = self.check(1, "--strict")["counts"]["issues"]
                    self.assertEqual([i["file"] for i in issues], [prefix + page])
                    path.write_text(original, encoding="utf-8")

    @unittest.skipUnless((SOURCE / ".git").exists(), "real revision test requires Git history")
    def test_invalid_baseline_in_real_checkout(self):
        self.config = {"repos": {"fixture": {"path": str(SOURCE), "lastSyncedSha": "f" * 40}},
                       "countAssertions": {"skillsRepo": "."}}
        head = sync.run_git(SOURCE, ["rev-parse", "HEAD"])[1]
        with patch.dict(self.config["repos"]["fixture"], lastSyncedSha=head):
            self.check(0, "--strict", "--require-all")
        for flag in ((), ("--require-all",)):
            report = self.check(1, "--strict", *flag)
            self.assertTrue(report["git"]["errors"])
            self.assertFalse(report["git"]["hasDrift"])
        self.assertTrue(self.check(0)["hasFailure"])

    def test_existing_checkout_errors(self):
        # A marker is enough for the mocked reader, including when testing a source archive.
        (self.root / ".git").mkdir()
        self.config = {"repos": {"fixture": {"path": ".", "lastSyncedSha": "f" * 40}},
                       "countAssertions": {"skillsRepo": "."}}
        with patch.object(sync.subprocess, "run", side_effect=OSError("cannot launch git")):
            report = self.check(1, "--strict")
            self.assertIn("cannot launch git", report["git"]["errors"][0])
        for command in ("rev-parse", "rev-list", "log"):
            def git_result(repo, args):
                if args[0] == command:
                    return 1, "", "injected failure"
                return 0, "a" * 40 if args[0] == "rev-parse" else "0", ""

            with self.subTest(command=command), patch.object(sync, "run_git", git_result):
                report = self.check(1, "--strict", "--require-all")
                self.assertEqual(len(report["git"]["errors"]), 1)
                self.assertIn("injected failure", report["git"]["errors"][0])
                self.check(1, "--strict", "--update-baseline")
                self.assertEqual(sync.load_json(sync.BASELINE_PATH), self.config)


if __name__ == "__main__":
    unittest.main()
