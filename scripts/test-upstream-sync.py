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
            for name in ("index.md", "start/index.md", "app/index.md", "app/ai-factory.md",
                         "app/getting-started.md", "cloud/index.md", "cloud/deploy.md",
                         "boot/index.md", "core/index.md", "guide/ai-workflow.md"):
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

    def ms_ui(self, name="ms-ui-version"):
        return next(i for i in self.config["versionAssertions"] if i["id"] == name)

    def test_app_ms_ui_is_pinned_independently(self):
        release = self.ms_ui()
        bundle = self.ms_ui("app-ms-ui-version")
        self.assertTrue(set(release["docs"]).isdisjoint(bundle["docs"]))
        self.assertEqual(set(bundle["docs"]), {
            prefix + name for prefix in ("app/", "en/app/") for name in ("index.md", "getting-started.md")
        })
        for item in (release, bundle):
            package = self.root / item["sourceFile"]
            package.parent.mkdir(parents=True, exist_ok=True)
            sync.save_json(package, {"version": item["snapshot"]["msUiVersion"]})
        self.check(0, "--strict")
        for doc in bundle["docs"]:
            path = self.root / doc
            original = path.read_text(encoding="utf-8")
            path.write_text(original.replace(bundle["snapshot"]["msUiVersion"], "0.0.1"), encoding="utf-8")
            issues = self.check(1, "--strict")["versionIssues"]
            self.assertEqual([(i["id"], i["file"]) for i in issues], [(bundle["id"], doc)])
            path.write_text(original, encoding="utf-8")
        sync.save_json(self.root / bundle["sourceFile"], {"version": "0.0.1"})
        issues = self.check(1, "--update-baseline")["versionIssues"]
        self.assertEqual([i["file"] for i in issues], [bundle["sourceFile"]])

    def test_ms_ui_snapshot_without_checkout(self):
        item = self.ms_ui()
        version = item["snapshot"]["msUiVersion"]
        self.assertTrue(version)
        for doc in item["docs"]:
            path = self.root / doc
            path.parent.mkdir(parents=True, exist_ok=True)
            original = (SOURCE / doc).read_text(encoding="utf-8")
            with self.subTest(doc=doc):
                self.assertIn(version, original)
                path.write_text(original.replace(version, "1.1.2"), encoding="utf-8")
                issues = sync.check_version_assertions(self.config, False)
                self.assertEqual([(i["file"], i["expected"], i["found"]) for i in issues],
                                 [(doc, version, "1.1.2")] * original.count(version))
            path.write_text(original, encoding="utf-8")
        self.assertEqual(self.check(0, "--strict")["versionIssues"], [])

    def test_ms_ui_requires_a_match_in_each_existing_doc(self):
        item = self.ms_ui("app-ms-ui-version")
        doc = "app/index.md"
        path = self.root / doc
        original = path.read_text(encoding="utf-8")
        # The companion packages still have versions. Neither can stand in for ms-ui.
        path.write_text(original.replace(item["snapshot"]["msUiVersion"], "current"), encoding="utf-8")
        issues = self.check(1, "--strict")["versionIssues"]
        self.assertEqual([(i["id"], i["file"]) for i in issues], [(item["id"], doc)])
        self.assertIn("no match", issues[0]["error"])

        path.write_text(original, encoding="utf-8")
        item["pattern"] = r"unmatched-release-(\d+)"
        issues = self.check(1, "--update-baseline")["versionIssues"]
        existing = [name for name in item["docs"] if (self.root / name).is_file()]
        self.assertEqual([i["file"] for i in issues], existing)

    def test_ms_ui_upstream_mismatch(self):
        item = self.ms_ui()
        package = self.root / item["sourceFile"]
        package.parent.mkdir(parents=True, exist_ok=True)
        sync.save_json(package, {"version": item["snapshot"]["msUiVersion"]})
        self.check(0, "--strict")
        sync.save_json(package, {"version": "1.1.3"})
        for flag in ("--strict", "--update-baseline"):
            issues = self.check(1, flag)["versionIssues"]
            self.assertEqual([i["file"] for i in issues], [item["sourceFile"]])
            self.assertEqual(issues[0]["found"], "1.1.3")
            self.assertEqual(issues[0]["expected"], item["snapshot"]["msUiVersion"])

    def test_ms_ui_invalid_sources_do_not_disable_snapshot(self):
        item = self.ms_ui("app-ms-ui-version")
        package = self.root / item["sourceFile"]
        package.parent.mkdir(parents=True, exist_ok=True)
        doc = self.root / "app/index.md"
        doc.write_text("ms-ui v1.1.3\n", encoding="utf-8")
        for contents in ("{", "[]", "{}", '{"version": null}'):
            with self.subTest(contents=contents):
                package.write_text(contents, encoding="utf-8")
                issues = sync.check_version_assertions(self.config, False)
                self.assertEqual([i["file"] for i in issues], [item["sourceFile"], "app/index.md"])
        del item["snapshot"]
        issues = sync.check_version_assertions(self.config, False)
        self.assertIn("snapshot.msUiVersion", issues[0]["error"])

    def test_historical_changelogs_are_excluded(self):
        docs = self.ms_ui()["docs"]
        for doc in ("guide/changelog.md", "en/guide/changelog.md"):
            self.assertNotIn(doc, docs)
            docs.append(doc)  # A later config change must not reinterpret release history.
            path = self.root / doc
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text("ms-ui v1.1.3\n", encoding="utf-8")
        self.check(0, "--strict")
        (self.root / "index.md").write_text("ms-ui v1.1.3\n", encoding="utf-8")
        issues = self.check(1, "--strict")["versionIssues"]
        self.assertEqual([i["file"] for i in issues], ["index.md"])

    def make_skills(self, *names):
        repo = self.root.parent / "mugsun-skills"
        for name in names:
            path = repo / name / "SKILL.md"
            path.parent.mkdir(parents=True)
            path.touch()
        return repo

    def test_skills_catalog_matches_v2_paths(self):
        rule = next(r for r in self.config["rules"] if r["id"] == "skills-catalog")
        self.assertEqual(rule["repo"], "mugsun-skills")
        for path, expected in (
            ("skills/mugsun-ui/SKILL.md", True),
            ("skills/mugsun-autopilot/SKILL.md", True),
            ("README.md", True),
            ("README_EN.md", True),
            ("mcp/mugsun-mcp-server.mjs", True),
            ("hooks/hooks.json", True),
            ("scripts/install.sh", True),
            ("mugsun-ui/SKILL.md", False),
            ("skills/a/sub/SKILL.md", False),
        ):
            with self.subTest(path=path):
                self.assertEqual(any(sync.match_glob(path, g) for g in rule["globs"]), expected)

    def test_skills_count_prefers_v2_in_head(self):
        repo = self.make_skills("old")
        (repo / ".git").mkdir()
        head = "\n".join(("old/SKILL.md", "skills/a/SKILL.md", "skills/b/SKILL.md",
                          "skills/.env-x/SKILL.md", "skills/dist/SKILL.md", "skills/target/SKILL.md",
                          "skills/a/sub/SKILL.md", "skills/SKILL.md", "other/b/SKILL.md"))
        with patch.object(sync, "run_git", return_value=(0, head, "")) as git:
            counts = sync.check_count_assertions(self.config, require_all=False)
            self.assertEqual(counts["summary"]["skillsActual"], 2)
            git.assert_called_once_with(repo, ["ls-tree", "-r", "--name-only", "HEAD"])

    def test_skills_count_empty_v2_catalog_in_head(self):
        repo = self.make_skills("old")
        (repo / ".git").mkdir()
        head = "old/SKILL.md\nskills/README.md"
        with patch.object(sync, "run_git", return_value=(0, head, "")):
            self.assertEqual(sync.count_skills(repo), 0)

    def test_skills_count_legacy_head_ignores_untracked_v2(self):
        repo = self.make_skills("skills/new")
        (repo / ".git").touch()
        head = "\n".join(("a/SKILL.md", "b/SKILL.md", "dist/SKILL.md", ".env-x/SKILL.md",
                          "a/sub/SKILL.md", "skills-old/c/SKILL.md"))
        with patch.object(sync, "run_git", return_value=(0, head, "")):
            self.assertEqual(sync.count_skills(repo), 2)

    def test_autopilot_skills_count_in_both_readmes_against_head(self):
        repo = self.root.parent / "mugsun-skills"
        (repo / ".git").mkdir(parents=True)
        catalog = [f"skills/s{n}/SKILL.md" for n in range(19)]
        catalog.append("skills/mugsun-autopilot/SKILL.md")
        head = "\n".join(catalog)
        for count in (20, 19):
            with self.subTest(documented=count):
                (self.root / "README.md").write_text(f"{count} 套 Agent Skills", encoding="utf-8")
                (self.root / "README_EN.md").write_text(f"{count} Agent Skills", encoding="utf-8")
                with patch.object(sync, "run_git", return_value=(0, head, "")) as git:
                    counts = sync.check_count_assertions(self.config, require_all=False)
                    git.assert_called_once_with(repo, ["ls-tree", "-r", "--name-only", "HEAD"])
                self.assertEqual(counts["summary"]["skillsActual"], 20)
                self.assertEqual(counts["issues"], [] if count == 20 else [
                    {"id": "skills-count", "file": name, "expected": 20, "found": 19}
                    for name in ("README.md", "README_EN.md")
                ])

    def test_skills_count_v2_fallback(self):
        repo = self.make_skills("old", "skills/a", "skills/b", "skills/dist", "skills/b/sub")
        with patch.object(sync, "run_git", return_value=(1, "", "unavailable")) as git:
            self.assertEqual(sync.count_skills(repo), 2)
            git.assert_not_called()
            (repo / ".git").touch()
            self.assertEqual(sync.count_skills(repo), 2)
            git.assert_called_once()

    def test_skills_count_legacy_fallback_until_skills_dir_exists(self):
        repo = self.make_skills("a", "b", "target", "a/sub")
        self.assertEqual(sync.count_skills(repo), 2)
        (repo / "skills").mkdir()
        self.assertEqual(sync.count_skills(repo), 0)

    def test_skills_count_legacy_fallback_with_regular_skills_file(self):
        repo = self.make_skills("a", "b")
        (repo / "skills").touch()
        self.assertEqual(sync.count_skills(repo), 2)

    def test_cloud_prerequisites_without_checkout(self):
        for prefix in ("", "en/"):
            for page in ("cloud/index.md", "cloud/deploy.md"):
                doc = prefix + page
                path = self.root / doc
                original = path.read_text(encoding="utf-8")
                self.assertIn("JDK 25", original)
                self.assertIn("Java 25", original)
                cases = {
                    "build": original.replace("JDK 25", "JDK 21", 1),
                    "runtime": original.replace("Java 25", "Java 21", 1),
                    "comment only": "<!-- JDK 25 -->",
                    "example only": "```\nJava 25\n```",
                    "missing": None,
                }
                for name, text in cases.items():
                    with self.subTest(doc=doc, case=name):
                        if text is None:
                            path.unlink()
                        else:
                            path.write_text(text, encoding="utf-8")
                        issues = self.check(1, "--strict")["versionIssues"]
                        self.assertEqual([i["file"] for i in issues], [doc])
                path.write_text(original, encoding="utf-8")
        self.assertEqual(self.check(0, "--strict")["versionIssues"], [])

    def test_java_requirements_ignore_artifact_suffixes(self):
        for module in ("boot", "core"):
            for prefix in ("", "en/"):
                doc = f"{prefix}{module}/index.md"
                path = self.root / doc
                original = path.read_text(encoding="utf-8")
                path.write_text("JDK 25 LTS with `jdk15on` and `jdk18on`", encoding="utf-8")
                self.check(0, "--strict")
                for invalid in ("JDK21 and `jdk18on`", "`jdk15on`", "Java 25 and JDK 21"):
                    path.write_text(invalid, encoding="utf-8")
                    issues = self.check(1, "--strict")["versionIssues"]
                    self.assertEqual([i["file"] for i in issues], [doc])
                path.write_text(original, encoding="utf-8")

    def test_cloud_pom(self):
        pom = self.root.parent / "mugsun-cloud" / "pom.xml"
        pom.parent.mkdir()
        for version, status in (("25", 0), ("26", 1), ("", 1)):
            pom.write_text('<project xmlns="http://maven.apache.org/POM/4.0.0"><properties>'
                           f'<java.version>{version}</java.version></properties></project>', encoding="utf-8")
            self.check(status, "--strict")

    def test_update_checks_before_writing(self):
        git = sync.check_git_drift(self.config, False)
        git.update(hasDrift=True, headShas={"mugsun-cloud": "a" * 40})
        images = sync.check_image_integrity()
        with patch.object(sync, "check_git_drift", return_value=git):
            for check, result in (
                ("check_version_assertions", [{"id": "test", "error": "version"}]),
                ("check_count_assertions", {"issues": ["count"]}),
                ("check_homepage_parity", [{"key": "test"}]),
                *(("check_image_integrity", {**images, key: ["test"]}) for key in images if key != "totalAssets"),
            ):
                with self.subTest(check=check, result=result), patch.object(sync, check, return_value=result):
                    self.assertTrue(self.check(1, "--update-baseline")["hasFailure"])
                    self.assertEqual(sync.load_json(sync.BASELINE_PATH), self.config)
            self.assertEqual(self.check(0, "--update-baseline")["updatedRepos"], 1)
            self.assertEqual(sync.load_json(sync.BASELINE_PATH)["repos"]["mugsun-cloud"]["lastSyncedSha"], "a" * 40)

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
        count = self.config["countAssertions"]["app"]["testFiles"]
        for prefix, pages, tools, tests in (("app/", "12 个业务页", "21 个工具", f"{count} 个测试文件"),
                                            ("en/app/", "12 pages", "21 tools", f"{count} test files")):
            for page, before, after in (
                ("index.md", pages, pages.replace("12", "11")),
                ("ai-factory.md", tools, tools.replace("21", "20")),
                ("ai-factory.md", "`get_ui_craft_spec`", "`get_unknown_spec`"),
                ("ai-factory.md", tests, tests.replace(str(count), str(count - 1))),
                ("getting-started.md", tests, tests.replace(str(count), str(count - 1))),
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
