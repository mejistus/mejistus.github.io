#!/bin/zsh
# Create dirs + a starter episode from the bundled template.
# Usage: scaffold_episode.sh <series> <slug> <ComponentName> <D-XX> "<中文标题>"
set -euo pipefail
if [ "$#" -ne 5 ]; then
  echo "usage: scaffold_episode.sh <series> <slug> <ComponentName> <D-XX> <title-cn>" >&2
  exit 1
fi
SERIES="$1"; SLUG="$2"; COMP="$3"; NO="$4"; TITLE_CN="$5"
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$SCRIPT_DIR/../../.." && pwd)"
EP_DIR="$ROOT/src/episodes/special-topics/$SERIES/$SLUG"
DOC_DIR="$ROOT/special-topics/$SERIES/$SLUG"
if [ -e "$EP_DIR/index.tsx" ]; then
  echo "refusing to overwrite existing episode: $EP_DIR/index.tsx" >&2
  exit 1
fi
mkdir -p "$EP_DIR" "$ROOT/public/episodes/$SLUG" "$DOC_DIR"
cp "$SCRIPT_DIR/../templates/episode/index.tsx" "$EP_DIR/index.tsx"
python3 - "$EP_DIR/index.tsx" "$SLUG" "$COMP" "$NO" "$TITLE_CN" <<'PY'
import sys
from pathlib import Path
p = Path(sys.argv[1]); slug, comp, no, title = sys.argv[2:]
s = p.read_text()
s = s.replace("id: 'new-episode'", f"id: '{slug}'")
s = s.replace("number: 'D-XX'", f"number: '{no}'")
s = s.replace("code: 'METHOD'", f"code: '{comp}'")
s = s.replace("title: 'METHOD'", f"title: '{comp}'")
s = s.replace("titleCn: '一句话说明这集在讲什么'", f"titleCn: '{title}'")
p.write_text(s)
PY
if [ ! -e "$DOC_DIR/README.md" ]; then
  cp "$SCRIPT_DIR/../templates/series/episode-README-template.md" "$DOC_DIR/README.md"
fi
echo "created $EP_DIR/index.tsx and $DOC_DIR/"
echo "next: fill the script/fact sheet, replace the template Scene, then register the composition."
