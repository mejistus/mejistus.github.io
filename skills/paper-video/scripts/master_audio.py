#!/usr/bin/env python3
"""Two-pass loudness normalization for a rendered episode."""
import json
import re
import subprocess
import sys
from pathlib import Path

if len(sys.argv) != 3:
    raise SystemExit("usage: master_audio.py <input.mp4> <output.mp4>")

src, dst = Path(sys.argv[1]), Path(sys.argv[2])
info = json.loads(
    subprocess.check_output(
        [
            "ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "json", str(src)
        ],
        text=True,
    )
)
duration = float(info["format"]["duration"])
trim = min(150.0, duration)

measure = subprocess.run(
    [
        "ffmpeg", "-hide_banner", "-nostats", "-i", str(src),
        "-filter_complex", "[0:a]loudnorm=I=-14:TP=-1.0:LRA=9:print_format=json",
        "-f", "null", "-",
    ],
    capture_output=True,
    text=True,
)
m = re.search(r"\{[\s\S]*?\}", measure.stderr)
if not m:
    raise SystemExit("could not parse loudnorm measurement")
stats = json.loads(m.group(0))
af = (
    "loudnorm=I=-14:TP=-1.0:LRA=9:"
    f"measured_I={stats['input_i']}:measured_TP={stats['input_tp']}:"
    f"measured_LRA={stats['input_lra']}:measured_thresh={stats['input_thresh']}:"
    f"offset={stats.get('target_offset', 0)}:linear=true"
)
subprocess.run(
    [
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "warning",
        "-i", str(src), "-t", f"{trim:.3f}",
        "-map", "0:v:0", "-map", "0:a:0", "-c:v", "copy",
        "-af", af,
        "-c:a", "aac", "-b:a", "320k", "-ar", "48000",
        "-movflags", "+faststart",
        str(dst),
    ],
    check=True,
)
print(f"mastered {dst} ({trim:.2f}s)")
