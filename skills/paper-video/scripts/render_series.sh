#!/bin/zsh
# Serial render queue.
# Usage: render_series.sh <series> <slug=CompositionId> [...]
set -euo pipefail
if [ "$#" -lt 2 ]; then
  echo "usage: render_series.sh <series> <slug=CompositionId> [...]" >&2
  exit 1
fi
SERIES="$1"; shift
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
for PAIR in "$@"; do
  SLUG="${PAIR%%=*}"
  COMP="${PAIR#*=}"
  if [ -z "$SLUG" ] || [ -z "$COMP" ] || [ "$SLUG" = "$PAIR" ]; then
    echo "bad pair: $PAIR (expected slug=CompositionId)" >&2
    exit 1
  fi
  OUT="out/special-topics/$SERIES/$SLUG"
  mkdir -p "$OUT"
  echo "=== rendering $SLUG ($COMP) ==="
  nice -n 10 npx remotion render src/index.ts "$COMP" "$OUT/$SLUG-raw.mp4" \
    --codec=h264 --crf=15 --pixel-format=yuv420p \
    --audio-codec=aac --audio-bitrate=320k --concurrency=3
  python3 "$SCRIPT_DIR/master_audio.py" "$OUT/$SLUG-raw.mp4" "$OUT/$SLUG-1080p.mp4"
  rm -f "${OUT:?}/${SLUG:?}-raw.mp4"
done
