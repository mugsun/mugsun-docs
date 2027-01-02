#!/usr/bin/env python3
"""Check the documentation media without modifying or recapturing assets."""

import json
import re
import struct
import sys
import xml.etree.ElementTree as ET
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
START = {
    "start-wizard": ("zh", "light"),
    "start-wizard-dark": ("zh", "dark"),
    "start-wizard-en": ("en", "light"),
    "start-wizard-en-dark": ("en", "dark"),
}
SIZE = (2880, 1800)
HEATMAP = "05-page-module-heatmap.svg"
SOAK = "06-soak-stability-timeline.svg"


def require(condition, message):
    if not condition:
        raise ValueError(message)


def check_png(path):
    """Validate chunk boundaries, CRCs and decoded scanlines of site screenshots."""
    data = path.read_bytes()
    require(data.startswith(b"\x89PNG\r\n\x1a\n"), "invalid PNG signature")
    offset = 8
    compressed = bytearray()
    chunks = []
    while offset < len(data):
        require(offset + 12 <= len(data), "truncated PNG chunk")
        length, kind = struct.unpack_from(">I4s", data, offset)
        end = offset + 8 + length
        require(end + 4 <= len(data), "truncated PNG data")
        crc = struct.unpack_from(">I", data, end)[0]
        require(zlib.crc32(data[offset + 4:end]) == crc, f"bad CRC in {kind!r}")
        payload = data[offset + 8:end]
        require(chunks or kind == b"IHDR", "IHDR must be first")
        if kind == b"IHDR":
            require(not chunks and length == 13, "invalid IHDR")
            width, height, depth, color, method, filt, interlace = struct.unpack(">IIBBBBB", payload)
            require(width and height and width * height <= 80_000_000, "invalid screenshot dimensions")
            depths = {0: (1, 2, 4, 8, 16), 2: (8, 16), 3: (1, 2, 4, 8), 4: (8, 16), 6: (8, 16)}
            require(depth in depths.get(color, ()), "invalid bit depth or color type")
            require((method, filt, interlace) == (0, 0, 0), "expected a non-interlaced PNG")
            channels = {0: 1, 2: 3, 3: 1, 4: 2, 6: 4}[color]
            stride = 1 + (width * channels * depth + 7) // 8
        elif kind == b"PLTE":
            require(b"PLTE" not in chunks and b"IDAT" not in chunks, "misplaced palette")
            require(color not in (0, 4) and 0 < length <= 768 and length % 3 == 0, "bad palette")
        elif kind == b"IDAT":
            require(b"IDAT" not in chunks or chunks[-1] == kind, "nonconsecutive IDAT chunks")
            require(color != 3 or b"PLTE" in chunks, "missing palette")
            compressed.extend(payload)
        elif kind == b"IEND":
            require(length == 0 and end + 4 == len(data), "invalid IEND or trailing bytes")
        else:
            require(re.fullmatch(rb"[a-z][a-zA-Z][A-Z][a-zA-Z]", kind), "unknown critical chunk")
        chunks.append(kind)
        offset = end + 4

    require(compressed and chunks[-1] == b"IEND", "missing IDAT or IEND")
    decoder = zlib.decompressobj()
    pixels = decoder.decompress(compressed, height * stride + 1)
    require(decoder.eof and not decoder.unused_data, "corrupt compressed data")
    require(len(pixels) == height * stride and max(pixels[::stride]) <= 4, "invalid PNG scanlines")
    return width, height


def check_chart(path):
    svg = ET.parse(path).getroot()
    require(svg.tag == "{http://www.w3.org/2000/svg}svg", "expected SVG root")
    labels = ["".join(node.itertext()) for node in svg.findall(".//{*}text")]
    visible = re.sub(r"\s+", "", " ".join(labels))
    # Restrict matches to labels, excluding drawing coordinates and comments.
    if path.name == HEATMAP:
        require(re.search(r"(?<!\d)14[个大](?:业务)?模块", visible), "missing 14-module label")
        stale = r"(?<!\d)11[个大](?:业务)?模块"
    else:
        require(re.search(r"JVMHeap150\.8[-–—~至]733\.24MB", visible), "expected JVM Heap 150.8–733.24 MB")
        stale = r"(?<!\d)260[-–—~至]480"
    for value in [visible, *svg.attrib.values()]:
        require(not re.search(stale, re.sub(r"\s+", "", value)), "stale benchmark label")


def main():
    manifest = json.loads((ROOT / "scripts/screenshots.manifest.json").read_text(encoding="utf-8"))
    baseline = json.loads((ROOT / "scripts/sync-baseline.json").read_text(encoding="utf-8"))
    errors = []
    outputs = set()
    ids = set()
    count = 0
    for entry in manifest["screenshots"]:
        name, output = entry["id"], entry["output"]
        try:
            require(name not in ids and output not in outputs, "duplicate ID or file")
            outputs.add(output)
            ids.add(name)
            path = ROOT / output
            require(path.is_file(), "missing file")
            require(path.resolve().is_relative_to(ROOT / "public"), "outside public/")
            if name in START:
                require(output == f"public/readme/{name}.png", "wrong Start image path")
                require(entry["category"] == "OTHER_REPO_IMAGE", "protect Start from PC recapture")
                require((entry.get("lang"), entry.get("theme")) == START[name], "wrong locale or theme")
            if path.suffix.lower() == ".gif" and entry["category"] == "OTHER_REPO_IMAGE":
                continue
            require(path.suffix.lower() == ".png", "expected a PNG screenshot")
            size = check_png(path)
            if name in START or entry["category"] == "HOMEPAGE_SHOWCASE":
                require(size == SIZE, f"expected 2880×1800, found {size}")
            count += 1
        except (OSError, ValueError, zlib.error) as exc:
            errors.append(f"{output}: {exc}")

    for folder in ("readme", "screenshots"):
        for path in (ROOT / "public" / folder).rglob("*.png"):
            if path.relative_to(ROOT).as_posix() not in outputs:
                errors.append(f"unregistered PNG: {path.relative_to(ROOT)}")
    for name in START.keys() - ids:
        errors.append(f"missing manifest ID: {name}")
    for name in ("start-generator", "start-web"):
        rule = next((r for r in baseline["rules"] if r["id"] == name), {})
        if rule.get("repo") != "mugsun-start" or START.keys() - set(rule.get("screenshots", [])):
            errors.append(f"{name}: expected all four Start screenshot IDs")
    for chart in (HEATMAP, SOAK):
        try:
            check_chart(ROOT / "public/benchmark" / chart)
        except (ET.ParseError, OSError, ValueError) as exc:
            errors.append(f"{chart}: {exc}")
    if errors:
        print("\n".join(errors), file=sys.stderr)
        return 1
    print(f"Media OK: {count} PNGs including 4 Start images, 2 benchmark SVGs")
    return 0


if __name__ == "__main__":
    sys.exit(main())
