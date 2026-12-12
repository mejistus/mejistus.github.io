#!/bin/sh
# Rebuild a kanban board forever: board_loop.sh STATE.json OUT.html [SECONDS=900]
# Run it detached (tmux/systemd), not from a short-lived tool session, or it dies with that session.
STATE=$1; OUT=$2; EVERY=${3:-900}
DIR=$(cd "$(dirname "$0")" && pwd)
[ -n "$STATE" ] && [ -n "$OUT" ] || { echo "usage: $0 STATE.json OUT.html [SECONDS]" >&2; exit 2; }
while true; do
  python3 -I "$DIR/build_board.py" "$STATE" "$OUT" || echo "build failed $(date)" >&2
  sleep "$EVERY"
done
