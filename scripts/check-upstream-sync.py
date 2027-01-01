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
import json
import os
import re
import subprocess
import sys
import xml.etree.ElementTree as ET
from pathlib import Path
from typing import Any, Iterator

ROOT = Path(__file__).resolve().parent.parent
BASELINE_PATH = ROOT / "scripts" / "sync-baseline.json"
MANIFEST_PATH = ROOT / "scripts" / "screenshots.manifest.json"
SKIP_DIRS = {".git", "node_modules", "dist", "target", "unpackage"}
REF_EXTS = (".md", ".vue", ".ts", ".js", ".mjs", ".css", ".yml", ".yaml", ".json")


def source_files(root: Path) -> Iterator[Path]:
    """Prune generated trees before traversal, including in local full checkouts."""
    for current, dirs, files in os.walk(root):
        base = Path(current)
        dirs[:] = [d for d in dirs if d not in SKIP_DIRS and not d.startswith(".env")
                   and base / d not in (ROOT / ".vitepress/cache", ROOT / "public/demo")]
        for name in files:
            if name.startswith(".env") or name.endswith((".key", ".pem")) or fnmatch.fnmatch(name, "application-prod*.yml"):
                continue
            path = base / name
            if not path.is_symlink():
                yield path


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
    try:
        proc = subprocess.run(
            ["git", "-C", str(repo_path), *args],
            capture_output=True,
            text=True,
            check=False,
        )
    except OSError as exc:
        return 1, "", str(exc)
    return proc.returncode, proc.stdout.strip(), proc.stderr.strip()


def match_glob(path: str, pattern: str) -> bool:
    """Match repo-relative path against simple glob including **."""
    norm = path.replace("\\", "/")
    pat = pattern.replace("\\", "/")
    if "**" not in pat:
        # fnmatch treats "/" as an ordinary character. Only ** may cross directories.
        return norm.count("/") == pat.count("/") and fnmatch.fnmatch(norm, pat)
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
    errors: list[str] = []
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

        rc, head, err = run_git(repo_path, ["rev-parse", "--verify", "HEAD^{commit}"])
        if rc != 0 or not head:
            errors.append(f"{name}: failed to read HEAD: {err or 'empty result'}")
            continue
        head_shas[name] = head

        if not last_sha:
            repo_reports.append({"repo": name, "head": head, "lastSyncedSha": "", "commits": 0, "files": [], "rules": []})
            continue
        if last_sha == head:
            repo_reports.append({"repo": name, "head": head, "lastSyncedSha": last_sha, "commits": 0, "files": [], "rules": []})
            continue

        # Use the same resolved commit for both reads even if HEAD moves.
        span = f"{last_sha}..{head}"
        rc_cnt, cnt_out, cnt_err = run_git(repo_path, ["rev-list", "--count", span])
        if rc_cnt != 0 or not cnt_out.isdigit():
            errors.append(f"{name}: git rev-list {last_sha[:8]}..HEAD failed: {cnt_err or 'invalid count'}")
            continue
        commit_count = int(cnt_out)
        rc_files, files_out, files_err = run_git(repo_path, ["log", "--name-only", "--format=", span])
        if rc_files != 0:
            errors.append(f"{name}: git log {last_sha[:8]}..HEAD failed: {files_err}")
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
        "errors": errors,
        "impactedDocs": sorted(impacted_docs),
        "impactedHomepageSections": sorted(impacted_sections),
        "impactedScreenshots": sorted(impacted_shots),
        "hasDrift": any(r.get("commits", 0) != 0 for r in repo_reports),
    }


def visible_markdown(text: str) -> str:
    """Keep prose and table boundaries, ignoring example blocks and HTML comments."""
    lines = []
    fence = ""
    in_comment = False
    for raw in text.splitlines():
        if fence:
            closing = re.fullmatch(r" {0,3}(`{3,}|~{3,})[ \t]*", raw)
            if closing and closing[1].startswith(fence):
                fence = ""
            lines.append("")
            continue
        if not in_comment:
            opening = re.match(r"^ {0,3}(`{3,}|~{3,})", raw)
            if opening or raw.startswith(("    ", "\t")):
                fence = opening[1] if opening else ""
                lines.append("")
                continue
        line = ""
        while raw:
            if in_comment:
                _, end, raw = raw.partition("-->")
                in_comment = not end
            else:
                prefix, start, raw = raw.partition("<!--")
                line += prefix
                in_comment = bool(start)
        lines.append(line)
    return "\n".join(lines)


def table_rows(text: str, header: tuple[str, ...]) -> list[list[str]]:
    """Read one complete guide table. Unknown or malformed rows must never disappear."""
    def cells(line: str) -> list[str]:
        body = line.strip().removeprefix("|").removesuffix("|")
        values = []
        for cell in re.split(r"(?<!\\)\|", body):
            value = cell.strip()
            if len(value) >= 2 and value.startswith("`") and value.endswith("`"):
                value = value[1:-1].strip()
            values.append(value)
        return values

    lines = text.splitlines()
    starts = [i for i, line in enumerate(lines) if "|" in line and tuple(cells(line)) == header]
    if len(starts) != 1:
        raise ValueError(f"expected one {header} table, found {len(starts)}")
    start = starts[0] + 1
    divider = cells(lines[start]) if start < len(lines) else []
    if len(divider) != len(header) or not all(re.fullmatch(r":?-+:?", c) for c in divider):
        raise ValueError(f"invalid {header} table separator")
    rows = []
    for line in lines[start + 1:]:
        if not line.strip() or line.startswith("#"):
            break
        row = cells(line)
        if len(row) != len(header) or not all(row):
            raise ValueError(f"malformed {header} data row {len(rows) + 1}")
        rows.append(row)
    return rows


def check_start_catalog(item: dict[str, Any], src: Path, require_all: bool) -> list[dict[str, Any]]:
    """Check both guides against the pinned catalog subset, even in docs-only CI."""
    issues = []
    snapshot = item["snapshot"]
    platform = snapshot["platform"]
    starters = sorted((name, f"mugsun-starter-{name}") for name in snapshot["starterIds"])

    def fail(file: str, detail: str) -> None:
        issues.append({"id": item["id"], "file": file, "error": f"{file}: {detail}"})

    # A missing checkout is optional. A missing catalog in an existing checkout is not.
    if src.is_file():
        try:
            catalog = load_json(src)
            for key, version in platform.items():
                if catalog["platform"][key] != version:
                    fail(item["sourceFile"], f"snapshot platform.{key} differs from catalog")
            if catalog["catalogVersion"] != snapshot["catalogVersion"]:
                fail(item["sourceFile"], "snapshot catalogVersion differs from catalog")
            if any(s["groupId"] != "com.mugsun" for s in catalog["starters"]):
                fail(item["sourceFile"], "unexpected starter groupId")
            if sorted((s["id"], s["artifactId"]) for s in catalog["starters"]) != starters:
                fail(item["sourceFile"], "snapshot starter IDs or artifacts differ from catalog")
        except (OSError, ValueError, KeyError, TypeError) as exc:
            fail(item["sourceFile"], f"invalid catalog: {exc}")
    elif require_all or src.parent.parent.exists():
        fail(item["sourceFile"], "missing upstream catalog")

    checks = {
        "description": (r'^description:\s*"?mugsun-start\s+([\w.-]+)', snapshot["catalogVersion"]),
        "catalogVersion": (r"(?:元数据|catalog)\s+`v([^`\n]+)`", snapshot["catalogVersion"]),
        "metadata": (r"`catalog\.json`\s*[（(]`v([^`\n]+)`", snapshot["catalogVersion"]),
        "BOM": (r"`com\.mugsun:mugsun-bom:([^`\n]+)`", platform["mugsunCoreVersion"]),
        "Spring Boot": (r"Spring Boot `([\w.-]+)`", platform["springBootVersion"]),
        "starter count": (r"\b(\d+)\s*(?:个\s*)?starters?\b", str(len(starters))),
    }
    for name in ("boot", "pc", "app"):
        checks[name] = (rf"`{name} ([\w.-]+)`", platform[f"{name}Version"])

    for doc in item["docs"]:
        path = ROOT / doc
        if not path.is_file():
            fail(doc, "missing guide")
            continue
        text = visible_markdown(path.read_text(encoding="utf-8"))
        for field, (pattern, expected) in checks.items():
            found = re.findall(pattern, text, re.MULTILINE | re.IGNORECASE)
            if set(found) != {expected}:
                fail(doc, f"{field}: expected {expected}, found {found}")
        try:
            rows = table_rows(text, ("ID", "Maven artifactId", "Purpose" if doc.startswith("en/") else "用途"))
        except ValueError as exc:
            fail(doc, f"starter table: {exc}")
            continue
        if len(rows) != len(starters):
            fail(doc, f"starter table: expected {len(starters)} rows, found {len(rows)}")
        if any(len({row[i] for row in rows}) != len(rows) for i in (0, 1)):
            fail(doc, "duplicate starter ID or artifactId")
        if sorted((row[0], row[1]) for row in rows) != starters:
            fail(doc, "starter ID / artifactId table differs from catalog")
    return issues


def check_java_version(item: dict[str, Any], src: Path, require_all: bool) -> list[dict[str, Any]]:
    """Check the pinned major even in docs-only CI, and compare the POM when available."""
    expected = item["expected"]
    issues = []

    def fail(file: str, message: str) -> None:
        issues.append({"id": item["id"], "file": file, "error": f"{file}: {message}"})

    if src.is_file():
        try:
            actual = ET.parse(src).findtext("./{*}properties/{*}java.version", "").strip()
            if actual != expected:
                fail(item["sourceFile"], f"expected java.version {expected}, found {actual or 'none'}")
        except (OSError, ET.ParseError) as exc:
            fail(item["sourceFile"], str(exc))
    elif require_all:
        fail(item["sourceFile"], "missing upstream POM")

    # Dependency artifact suffixes such as jdk15on and jdk18on are not JDK requirements.
    pattern = re.compile(r"(?<![a-z])(?:JDK|Java)[\s`*-]*(\d+)(?![a-z0-9_])", re.IGNORECASE)
    for doc in item["docs"]:
        path = ROOT / doc
        if not path.is_file():
            fail(doc, "missing Java prerequisite page")
            continue
        matches = pattern.findall(visible_markdown(path.read_text(encoding="utf-8")))
        if not matches or any(version != expected for version in matches):
            fail(doc, f"expected Java {expected}, found {', '.join(matches) or 'no prerequisite'}")
    return issues


def check_version_assertions(baseline: dict[str, Any], require_all: bool) -> list[dict[str, Any]]:
    issues: list[dict[str, Any]] = []
    for item in baseline.get("versionAssertions", []):
        src = (ROOT / item["sourceFile"]).resolve()
        if item["sourceType"] == "start-catalog":
            issues.extend(check_start_catalog(item, src, require_all))
            continue
        if item["sourceType"] == "maven-java":
            issues.extend(check_java_version(item, src, require_all))
            continue
        # Pin the docs independently of the checkout, including during a baseline refresh.
        is_ms_ui = item["id"] in {"ms-ui-version", "app-ms-ui-version"}
        expected = item.get("snapshot", {}).get("msUiVersion")
        if is_ms_ui and not expected:
            issues.append({"id": item["id"], "error": "Missing snapshot.msUiVersion"})
            continue
        if src.is_file():
            try:
                package = load_json(src)
                actual = package.get(item["jsonKey"]) if isinstance(package, dict) else None
                if not isinstance(actual, str) or not actual.strip():
                    raise ValueError(f"missing or invalid {item['jsonKey']}")
                if expected and actual != expected:
                    issues.append({"id": item["id"], "file": item["sourceFile"],
                                   "expected": expected, "found": actual,
                                   "error": f"{item['sourceFile']}: expected {expected}, found {actual}"})
                expected = expected or actual
            except (OSError, ValueError) as exc:
                issues.append({"id": item["id"], "file": item["sourceFile"],
                               "error": f"{item['sourceFile']}: {exc}"})
        elif require_all:
            issues.append({"id": item["id"], "error": f"Missing upstream file: {src}"})
        if not expected:
            continue
        pat = re.compile(item["pattern"], re.IGNORECASE)
        for doc_rel in item.get("docs", []):
            doc_path = ROOT / doc_rel
            # Historical releases must keep their original versions, even if listed by mistake.
            if doc_path.name.lower() == "changelog.md" or not doc_path.is_file():
                continue
            matched = False
            for idx, line in enumerate(doc_path.read_text(encoding="utf-8", errors="ignore").splitlines(), start=1):
                for m in pat.finditer(line):
                    matched = True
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
            if is_ms_ui and not matched:
                issues.append({"id": item["id"], "file": doc_rel,
                               "error": f"{doc_rel}: no match for ms-ui version (expected {expected})"})
    return issues


def check_app_guides(snapshot: dict[str, Any]) -> list[dict[str, Any]]:
    """Check the pinned App inventory in both languages without a private checkout."""
    issues = []
    fields = {
        "businessPages": (snapshot["businessPages"], r"个业务页|pages, including|app pages\b"),
        "tabs": (snapshot["tabs"], r"个底部标签页|main-package tabs\b"),
        "subpackagePages": (snapshot["businessPages"] - snapshot["tabs"], r"个分包页|subpackage pages\b"),
        "tools": (len(snapshot["tools"]), r"个\s*(?:MCP\s*)?工具|(?:MCP\s+)?tools\b"),
        "skills": (len(snapshot["skills"]), r"套技能|skills\b"),
        "prompts": (snapshot["prompts"], r"个提示词|prompts\b"),
        "staticChecks": (snapshot["staticChecks"], r"项静态检查|static checks\b"),
        "testFiles": (snapshot["testFiles"], r"个测试文件|test files\b"),
    }
    guides = {
        "index.md": ("businessPages", "tabs", "subpackagePages", "tools", "skills"),
        "ai-factory.md": ("skills", "tools", "prompts", "staticChecks", "testFiles"),
        "getting-started.md": ("staticChecks", "testFiles", "tools"),
    }
    for prefix in ("app/", "en/app/"):
        for page, keys in guides.items():
            doc = prefix + page
            path = ROOT / doc
            if not path.is_file():
                issues.append({"id": "app-guide", "file": doc, "error": "missing guide"})
                continue
            text = visible_markdown(path.read_text(encoding="utf-8"))
            for key in keys:
                expected, units = fields[key]
                found = re.findall(rf"(\d+)\s*(?:{units})", text, re.IGNORECASE)
                if set(found) != {str(expected)}:
                    issues.append({"id": f"app-{key}", "file": doc, "expected": expected, "found": found})
            if page == "ai-factory.md":
                tables = {"tools": ("工具名", "作用"), "skills": ("技能", "用途")}
                if prefix.startswith("en/"):
                    tables = {"tools": ("Tool name", "Purpose"), "skills": ("Skill", "Purpose")}
                for key, header in tables.items():
                    try:
                        names = [row[0] for row in table_rows(text, header)]
                        if sorted(names) != sorted(snapshot[key]):
                            raise ValueError(f"{key} list differs from App snapshot")
                    except ValueError as exc:
                        issues.append({"id": f"app-{key}-list", "file": doc, "error": str(exc)})
    return issues


def count_skills(repo: Path) -> int:
    """Prefer skills/ over the legacy root layout, using HEAD when available."""
    def included(name: str) -> bool:
        return name not in SKIP_DIRS and not name.startswith(".env")

    if (repo / ".git").exists():
        status, files, _ = run_git(repo, ["ls-tree", "-r", "--name-only", "HEAD"])
        if status == 0:
            paths = files.splitlines()
            prefix = "skills/" if any(path.startswith("skills/") for path in paths) else ""
            pattern = re.compile(prefix + r"([^/]+)/SKILL\.md")
            return sum(
                1 for path in paths
                if (match := pattern.fullmatch(path)) and included(match.group(1))
            )

    if not repo.is_dir():
        return 0
    catalog = repo / "skills"
    base = catalog if catalog.is_dir() else repo
    return sum(
        1 for directory in base.iterdir()
        if included(directory.name) and directory.is_dir() and (directory / "SKILL.md").is_file()
    )


def check_count_assertions(baseline: dict[str, Any], require_all: bool) -> dict[str, Any]:
    cfg = baseline.get("countAssertions", {})
    issues: list[dict[str, Any]] = []
    summary: dict[str, Any] = {}

    # 1. ZH vs EN page parity
    zh_pages = set()
    en_pages = set()
    for p in source_files(ROOT):
        if p.suffix != ".md":
            continue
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
        actual_skills = count_skills(skills_repo)
        summary["skillsActual"] = actual_skills
        for readme in ("README.md", "README_EN.md"):
            rp = ROOT / readme
            if not rp.exists():
                continue
            txt = rp.read_text(encoding="utf-8")
            m = re.search(r"(\d+)\s*(?:个|项|套)?\s*(?:Agent\s*)?Skills?", txt, re.IGNORECASE)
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

    if "app" in cfg:
        issues.extend(check_app_guides(cfg["app"]))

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
        for p in source_files(base):
            assets.add(p.relative_to(ROOT / "public").as_posix())

    refs: dict[str, set[str]] = {}
    ref_re = re.compile(r"(?:screenshots|readme)/[A-Za-z0-9_./-]+\.(?:png|gif|jpg|jpeg|webp)")
    for p in source_files(ROOT):
        rel = p.relative_to(ROOT).as_posix()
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
    manifest_extra = sorted(assets)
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

    missing_repo_err = args.require_all and bool(git_res["missingRepos"])
    git_failed = bool(git_res["errors"]) or missing_repo_err
    ver_issues = check_version_assertions(baseline, args.require_all)
    cnt_res = check_count_assertions(baseline, args.require_all)
    hp_issues = check_homepage_parity(baseline)
    img_res = check_image_integrity()

    # Updating acknowledges Git drift only. All independent checks must pass first.
    blocked = any(
        [
            git_failed,
            bool(ver_issues),
            bool(cnt_res["issues"]),
            bool(hp_issues),
            bool(img_res["orphans"]),
            bool(img_res["missingRefs"]),
            bool(img_res["untrackedInManifest"]),
            bool(img_res["manifestMissingFiles"]),
        ]
    )

    if args.update_baseline and not blocked:
        updated = 0
        for name, sha in git_res["headShas"].items():
            if name in baseline["repos"] and baseline["repos"][name]["lastSyncedSha"] != sha:
                baseline["repos"][name]["lastSyncedSha"] = sha
                updated += 1
        baseline["updatedAt"] = dt.date.today().isoformat()
        save_json(BASELINE_PATH, baseline)
        if args.json:
            print(json.dumps({"hasFailure": False, "updatedRepos": updated}))
        else:
            print(f"Updated baseline ({updated} repo SHA(s) changed) -> {BASELINE_PATH}")
        return 0

    has_failure = blocked or git_res["hasDrift"]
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
        for error in git_res["errors"]:
            print(f"[error] {error}")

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

    return 1 if (args.strict or args.update_baseline) and has_failure else 0


if __name__ == "__main__":
    sys.exit(main())
