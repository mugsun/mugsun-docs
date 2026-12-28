#!/usr/bin/env python3
"""Check upstream repo drift, version/count assertions, homepage ZH/EN parity, and image integrity.

Pure Python 3 stdlib; sibling repos are optional unless --require-all is passed.
Usage:
  python3 scripts/check-upstream-sync.py [--strict] [--json] [--require-all] [--update-baseline]
"""

from __future__ import annotations

import argparse
import datetime as dt
import fnmatch
import glob
import json
import os
import re
import subprocess
import sys
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
BASELINE_PATH = ROOT / "scripts" / "sync-baseline.json"
MANIFEST_PATH = ROOT / "scripts" / "screenshots.manifest.json"
IGNORED_REF_DIRS = ("node_modules", ".git/", ".vitepress/dist", ".vitepress/cache", "public/demo/")
REF_EXTS = (".md", ".vue", ".ts", ".js", ".mjs", ".css", ".yml", ".yaml", ".json")


def load_json(path: Path) -> dict[str, Any]:
    with path.open("r", encoding="utf-8") as f:
        return json.load(f)


def save_json(path: Path, data: dict[str, Any]) -> None:
    tmp = path.with_suffix(path.suffix + ".tmp")
    with tmp.open("w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        f.write("\n")
    tmp.replace(path)


def run_git(repo_path: Path, args: list[str]) -> tuple[int, str, str]:
    proc = subprocess.run(
        ["git", "-C", str(repo_path), *args],
        capture_output=True,
        text=True,
        check=False,
    )
    return proc.returncode, proc.stdout.strip(), proc.stderr.strip()


def match_glob(path: str, pattern: str) -> bool:
    """Match repo-relative path against simple glob including **."""
    norm = path.replace("\\", "/")
    pat = pattern.replace("\\", "/")
    if "**" not in pat:
        return fnmatch.fnmatch(norm, pat)
    regex_parts = []
    i = 0
    while i < len(pat):
        if pat[i : i + 3] == "**/":
            regex_parts.append("(?:.*/)?")
            i += 3
        elif pat[i : i + 2] == "**":
            regex_parts.append(".*")
            i += 2
        elif pat[i] == "*":
            regex_parts.append("[^/]*")
            i += 1
        elif pat[i] == "?":
            regex_parts.append("[^/]")
            i += 1
        else:
            regex_parts.append(re.escape(pat[i]))
            i += 1
    return re.fullmatch("".join(regex_parts), norm) is not None


def extract_frontmatter(md_path: Path) -> str:
    txt = md_path.read_text(encoding="utf-8")
    parts = txt.split("---", 2)
    if len(parts) < 3 or not txt.startswith("---"):
        return ""
    return parts[1]


def count_yaml_list_items(frontmatter: str, dotted_key: str) -> int | None:
    """Count top-level list items under landing.<dotted_key> in VitePress frontmatter."""
    keys = ["landing", *dotted_key.split(".")]
    lines = frontmatter.splitlines()

    def find_block(start_idx: int, end_idx: int, min_indent: int, key: str) -> tuple[int, int, int] | None:
        i = start_idx
        while i < end_idx:
            raw = lines[i]
            stripped = raw.strip()
            if not stripped or stripped.startswith("#"):
                i += 1
                continue
            indent = len(raw) - len(raw.lstrip(" "))
            if indent < min_indent:
                return None
            if indent == min_indent and stripped.startswith(f"{key}:"):
                j = i + 1
                while j < end_idx:
                    nraw = lines[j]
                    nstr = nraw.strip()
                    if not nstr or nstr.startswith("#"):
                        j += 1
                        continue
                    nind = len(nraw) - len(nraw.lstrip(" "))
                    if nind <= indent:
                        break
                    j += 1
                return i, j, indent
            i += 1
        return None

    start, end, min_ind = 0, len(lines), 0
    for key in keys:
        found = find_block(start, end, min_ind, key)
        if not found:
            return None
        key_line, end, key_ind = found
        start = key_line + 1
        min_ind = key_ind + 2

    # Find indent of the first list item "- " directly under the key
    item_indent = None
    count = 0
    for i in range(start, end):
        raw = lines[i]
        stripped = raw.strip()
        if not stripped or stripped.startswith("#"):
            continue
        indent = len(raw) - len(raw.lstrip(" "))
        if stripped.startswith("- "):
            if item_indent is None:
                item_indent = indent
            if indent == item_indent:
                count += 1
    return count


def check_git_drift(baseline: dict[str, Any], require_all: bool) -> dict[str, Any]:
    repos_cfg = baseline.get("rules", [])
    repo_reports: list[dict[str, Any]] = []
    warnings: list[str] = []
    impacted_docs: set[str] = set()
    impacted_sections: set[str] = set()
    impacted_shots: set[str] = set()
    missing_repos: list[str] = []
    head_shas: dict[str, str] = {}

    for name, info in baseline.get("repos", {}).items():
        repo_path = (ROOT / info["path"]).resolve()
        last_sha = info.get("lastSyncedSha", "")
        if not (repo_path / ".git").exists():
            missing_repos.append(name)
            msg = f"Sibling repo '{name}' not found at {repo_path} (skipping git drift)"
            if require_all:
                warnings.append(msg)
            continue

        rc, head, err = run_git(repo_path, ["rev-parse", "HEAD"])
        if rc != 0:
            warnings.append(f"{name}: failed to read HEAD: {err}")
            continue
        head_shas[name] = head

        if not last_sha:
            repo_reports.append({"repo": name, "head": head, "lastSyncedSha": "", "commits": 0, "files": [], "rules": []})
            continue
        if last_sha == head:
            repo_reports.append({"repo": name, "head": head, "lastSyncedSha": last_sha, "commits": 0, "files": [], "rules": []})
            continue

        rc_cnt, cnt_out, _ = run_git(repo_path, ["rev-list", "--count", f"{last_sha}..HEAD"])
        commit_count = int(cnt_out) if rc_cnt == 0 and cnt_out.isdigit() else -1
        rc_files, files_out, files_err = run_git(repo_path, ["log", "--name-only", "--format=", f"{last_sha}..HEAD"])
        if rc_files != 0:
            warnings.append(f"{name}: git log {last_sha[:8]}..HEAD failed: {files_err}")
            continue
        changed_files = sorted({line.strip() for line in files_out.splitlines() if line.strip()})

        matched_rules = []
        for rule in repos_cfg:
            if rule["repo"] != name:
                continue
            hits = [f for f in changed_files if any(match_glob(f, g) for g in rule.get("globs", []))]
            if hits:
                matched_rules.append({"id": rule["id"], "matchedFiles": len(hits), "docs": rule.get("docs", []), "screenshots": rule.get("screenshots", [])})
                impacted_docs.update(rule.get("docs", []))
                impacted_sections.update(rule.get("homepageSections", []))
                impacted_shots.update(rule.get("screenshots", []))

        repo_reports.append(
            {
                "repo": name,
                "lastSyncedSha": last_sha,
                "head": head,
                "commits": commit_count,
                "changedFilesCount": len(changed_files),
                "matchedRules": matched_rules,
            }
        )

    return {
        "repos": repo_reports,
        "headShas": head_shas,
        "missingRepos": missing_repos,
        "warnings": warnings,
        "impactedDocs": sorted(impacted_docs),
        "impactedHomepageSections": sorted(impacted_sections),
        "impactedScreenshots": sorted(impacted_shots),
        "hasDrift": any(r.get("commits", 0) != 0 for r in repo_reports),
    }


def check_version_assertions(baseline: dict[str, Any], require_all: bool) -> list[dict[str, Any]]:
    issues: list[dict[str, Any]] = []
    for item in baseline.get("versionAssertions", []):
        src = (ROOT / item["sourceFile"]).resolve()
        if not src.exists():
            if require_all:
                issues.append({"id": item["id"], "error": f"Missing upstream file: {src}"})
            continue
        expected = None
        if item["sourceType"] == "json":
            expected = str(load_json(src).get(item["jsonKey"], "")).strip()
        if not expected:
            issues.append({"id": item["id"], "error": f"Could not extract version from {src}"})
            continue
        pat = re.compile(item["pattern"], re.IGNORECASE)
        for doc_rel in item.get("docs", []):
            doc_path = ROOT / doc_rel
            if not doc_path.exists():
                continue
            for idx, line in enumerate(doc_path.read_text(encoding="utf-8", errors="ignore").splitlines(), start=1):
                for m in pat.finditer(line):
                    found = m.group(1)
                    if found != expected:
                        issues.append(
                            {
                                "id": item["id"],
                                "file": doc_rel,
                                "line": idx,
                                "expected": expected,
                                "found": found,
                                "snippet": line.strip()[:120],
                            }
                        )
    return issues


def check_count_assertions(baseline: dict[str, Any], require_all: bool) -> dict[str, Any]:
    cfg = baseline.get("countAssertions", {})
    issues: list[dict[str, Any]] = []
    summary: dict[str, Any] = {}

    # 1. ZH vs EN page parity
    zh_pages = set()
    en_pages = set()
    for p in ROOT.rglob("*.md"):
        rel = p.relative_to(ROOT).as_posix()
        if any(x in rel for x in ("node_modules/", ".vitepress/", ".github/", "docs/", "public/")):
            continue
        if rel in ("README.md", "README_EN.md", "CHANGELOG.md", "CONTRIBUTING.md", "AGENTS.md", "CLAUDE.md", "SECURITY.md"):
            continue
        if rel.startswith("en/"):
            en_pages.add(rel[3:])
        else:
            zh_pages.add(rel)
    only_zh = sorted(zh_pages - en_pages)
    only_en = sorted(en_pages - zh_pages)
    summary["zhPages"] = len(zh_pages)
    summary["enPages"] = len(en_pages)
    if only_zh or only_en:
        issues.append({"id": "page-parity", "onlyZh": only_zh, "onlyEn": only_en})

    # 2. Skills count parity
    skills_repo = (ROOT / cfg.get("skillsRepo", "../mugsun-skills")).resolve()
    if skills_repo.exists():
        actual_skills = len(list(skills_repo.glob("*/SKILL.md")))
        summary["skillsActual"] = actual_skills
        for readme in ("README.md", "README_EN.md"):
            rp = ROOT / readme
            if not rp.exists():
                continue
            txt = rp.read_text(encoding="utf-8")
            m = re.search(r"(\d+)\s*(?:个|项)?\s*(?:Agent\s*)?Skills?", txt, re.IGNORECASE)
            if m and int(m.group(1)) != actual_skills:
                issues.append({"id": "skills-count", "file": readme, "expected": actual_skills, "found": int(m.group(1))})
    elif require_all:
        issues.append({"id": "skills-count", "error": f"Missing skills repo: {skills_repo}"})

    # 3. mugsun-pc unit test count consistency across docs
    found_counts: dict[str, int] = {}
    for entry in cfg.get("pcUnitTestDocs", []):
        fp = ROOT / entry["file"]
        if not fp.exists():
            continue
        txt = fp.read_text(encoding="utf-8")
        m = re.search(entry["pattern"], txt)
        if m:
            found_counts[entry["file"]] = int(m.group(1))
    summary["pcUnitTestCounts"] = found_counts
    if len(set(found_counts.values())) > 1:
        issues.append({"id": "pc-unit-test-mismatch", "counts": found_counts})

    return {"summary": summary, "issues": issues}


def check_homepage_parity(baseline: dict[str, Any]) -> list[dict[str, Any]]:
    zh_fm = extract_frontmatter(ROOT / "index.md")
    en_fm = extract_frontmatter(ROOT / "en" / "index.md")
    issues: list[dict[str, Any]] = []
    for key in baseline.get("homepageParityKeys", []):
        zc = count_yaml_list_items(zh_fm, key)
        ec = count_yaml_list_items(en_fm, key)
        if zc is None or ec is None or zc != ec:
            issues.append({"key": key, "zh": zc, "en": ec})
    return issues


def check_image_integrity() -> dict[str, Any]:
    assets: set[str] = set()
    for sub in ("public/screenshots", "public/readme"):
        base = ROOT / sub
        if not base.exists():
            continue
        for p in base.rglob("*"):
            if p.is_file():
                assets.add(p.relative_to(ROOT / "public").as_posix())

    refs: dict[str, set[str]] = {}
    ref_re = re.compile(r"(?:screenshots|readme)/[A-Za-z0-9_./-]+\.(?:png|gif|jpg|jpeg|webp)")
    for p in ROOT.rglob("*"):
        if not p.is_file():
            continue
        rel = p.relative_to(ROOT).as_posix()
        if any(x in rel for x in IGNORED_REF_DIRS):
            continue
        if rel == "scripts/screenshots.manifest.json":
            continue
        if p.suffix not in REF_EXTS:
            continue
        txt = p.read_text(encoding="utf-8", errors="ignore")
        for m in ref_re.findall(txt):
            refs.setdefault(m, set()).add(rel)

    orphans = sorted(assets - set(refs.keys()))
    missing = sorted(set(refs.keys()) - assets)

    manifest_missing: list[str] = []
    manifest_extra: list[str] = []
    if MANIFEST_PATH.exists():
        manifest = load_json(MANIFEST_PATH)
        m_outputs = {entry["output"].removeprefix("public/") for entry in manifest.get("screenshots", [])}
        manifest_extra = sorted(assets - m_outputs)
        # Missing files are only flagged if they're not marked plannedNew=true
        planned = {
            entry["output"].removeprefix("public/")
            for entry in manifest.get("screenshots", [])
            if entry.get("plannedNew")
        }
        manifest_missing = sorted((m_outputs - assets) - planned)

    return {
        "totalAssets": len(assets),
        "orphans": orphans,
        "missingRefs": missing,
        "untrackedInManifest": manifest_extra,
        "manifestMissingFiles": manifest_missing,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Check mugsun-docs sync drift against sibling repos.")
    parser.add_argument("--strict", action="store_true", help="Exit 1 on any drift, mismatch, orphan, or missing ref.")
    parser.add_argument("--json", action="store_true", help="Emit JSON report.")
    parser.add_argument("--require-all", action="store_true", help="Treat missing sibling repos as errors.")
    parser.add_argument("--update-baseline", action="store_true", help="Write current sibling HEAD SHAs to sync-baseline.json.")
    args = parser.parse_args()

    baseline = load_json(BASELINE_PATH)
    git_res = check_git_drift(baseline, args.require_all)

    if args.update_baseline:
        updated = 0
        for name, sha in git_res["headShas"].items():
            if name in baseline["repos"] and baseline["repos"][name]["lastSyncedSha"] != sha:
                baseline["repos"][name]["lastSyncedSha"] = sha
                updated += 1
        baseline["updatedAt"] = dt.date.today().isoformat()
        save_json(BASELINE_PATH, baseline)
        print(f"Updated baseline ({updated} repo SHA(s) changed) -> {BASELINE_PATH}")
        return 0

    ver_issues = check_version_assertions(baseline, args.require_all)
    cnt_res = check_count_assertions(baseline, args.require_all)
    hp_issues = check_homepage_parity(baseline)
    img_res = check_image_integrity()

    missing_repo_err = args.require_all and bool(git_res["missingRepos"])
    has_failure = any(
        [
            git_res["hasDrift"],
            bool(ver_issues),
            bool(cnt_res["issues"]),
            bool(hp_issues),
            bool(img_res["orphans"]),
            bool(img_res["missingRefs"]),
            bool(img_res["untrackedInManifest"]),
            bool(img_res["manifestMissingFiles"]),
            missing_repo_err,
        ]
    )

    report = {
        "hasFailure": has_failure,
        "git": git_res,
        "versionIssues": ver_issues,
        "counts": cnt_res,
        "homepageParityIssues": hp_issues,
        "images": img_res,
    }

    if args.json:
        print(json.dumps(report, ensure_ascii=False, indent=2))
    else:
        print("=== mugsun-docs upstream sync check ===")
        if git_res["missingRepos"]:
            print(f"[info] Optional sibling repos not present: {', '.join(git_res['missingRepos'])}")
        for w in git_res["warnings"]:
            print(f"[warn] {w}")

        print("\n[1] Git commit drift:")
        for r in git_res["repos"]:
            if r.get("commits", 0) == 0:
                print(f"  OK    {r['repo']} @ {r['head'][:8]}")
            else:
                rule_ids = ", ".join(m["id"] for m in r["matchedRules"]) or "no rule match"
                print(f"  DRIFT {r['repo']} {r['lastSyncedSha'][:8]}..{r['head'][:8]} ({r['commits']} commits, {r['changedFilesCount']} files) [{rule_ids}]")
        if git_res["impactedDocs"]:
            print(f"  Impacted docs ({len(git_res['impactedDocs'])}): {', '.join(git_res['impactedDocs'][:15])}{' ...' if len(git_res['impactedDocs']) > 15 else ''}")
        if git_res["impactedHomepageSections"]:
            print(f"  Impacted homepage sections: {', '.join(git_res['impactedHomepageSections'])}")
        if git_res["impactedScreenshots"]:
            ids = ",".join(git_res["impactedScreenshots"])
            print(f"  Impacted screenshots: {ids}")
            print(f"  Recapture cmd: node scripts/capture-screenshots.mjs --only {ids}")

        print("\n[2] Version assertions:")
        if not ver_issues:
            print("  OK")
        else:
            print(f"  FAIL ({len(ver_issues)} mismatch(es))")
            for vi in ver_issues[:15]:
                if "error" in vi:
                    print(f"    - {vi['id']}: {vi['error']}")
                else:
                    print(f"    - {vi['file']}:{vi['line']} found {vi['found']} != expected {vi['expected']}")
            if len(ver_issues) > 15:
                print(f"    ... and {len(ver_issues) - 15} more")

        print("\n[3] Count assertions:")
        s = cnt_res["summary"]
        print(f"  Pages: ZH={s['zhPages']} EN={s['enPages']} | Skills={s.get('skillsActual', 'n/a')} | PC tests={s['pcUnitTestCounts']}")
        if not cnt_res["issues"]:
            print("  OK")
        else:
            for ci in cnt_res["issues"]:
                print(f"  FAIL {ci}")

        print("\n[4] Homepage ZH/EN structural parity:")
        if not hp_issues:
            print("  OK")
        else:
            for hi in hp_issues:
                print(f"  FAIL {hi['key']}: zh={hi['zh']} en={hi['en']}")

        print("\n[5] Image integrity (public/screenshots & public/readme):")
        print(f"  Total assets: {img_res['totalAssets']}")
        for label, key in (
            ("Orphans", "orphans"),
            ("Missing refs", "missingRefs"),
            ("Untracked in manifest", "untrackedInManifest"),
            ("Manifest missing files", "manifestMissingFiles"),
        ):
            vals = img_res[key]
            if vals:
                print(f"  FAIL {label} ({len(vals)}): {', '.join(vals[:10])}{' ...' if len(vals) > 10 else ''}")
            else:
                print(f"  OK   {label}: 0")

        print(f"\nResult: {'DRIFT / ISSUES DETECTED' if has_failure else 'CLEAN'}")

    return 1 if (args.strict and has_failure) else 0


if __name__ == "__main__":
    sys.exit(main())
