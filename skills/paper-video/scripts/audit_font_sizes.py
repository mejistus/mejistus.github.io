#!/usr/bin/env python3
"""Flag text below the paper-video readability floor.

Usage:
  python3 audit_font_sizes.py <path> [--min 20] [--critical 14]

Scans .tsx/.ts files for numeric `fontSize` values. Decorative microtype can be
accepted manually, but anything that carries meaning must clear the floor.
"""
import argparse
import re
from pathlib import Path

ap = argparse.ArgumentParser()
ap.add_argument("path")
ap.add_argument("--min", type=float, default=20, dest="min_size")
ap.add_argument("--critical", type=float, default=14, dest="critical_size")
args = ap.parse_args()
root = Path(args.path)
files = [root] if root.is_file() else sorted(root.rglob("*"))
files = [p for p in files if p.suffix in (".tsx", ".ts") and "node_modules" not in p.parts]
pat = re.compile(r"fontSize\s*[:=]\s*['\"]?(\d+(?:\.\d+)?)")
warn, cric = [], []
for p in files:
    try:
        lines = p.read_text().splitlines()
    except Exception:
        continue
    for i, line in enumerate(lines, 1):
        for m in pat.finditer(line):
            size = float(m.group(1))
            rec = (size, f"{p}:{i}: {size:g}px  {line.strip()[:120]}")
            if size < args.critical_size:
                cric.append(rec)
            elif size < args.min_size:
                warn.append(rec)
for label, rows in (("CRITICAL (<critical)", cric), ("SMALL (<min)", warn)):
    print(f"\n{label}: {len(rows)}")
    for _, r in sorted(rows):
        print(r)
print(f"\nScanned {len(files)} files. Floors: essential >= {args.min_size:g}px, critical >= {args.critical_size:g}px.")
raise SystemExit(1 if cric else 0)
