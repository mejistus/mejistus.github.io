#!/bin/zsh
# Install the bundled Ink theme + production assets into a Remotion project.
# Usage: install_into_project.sh <project-root> [--force]
set -euo pipefail
TARGET="${1:-}"
FORCE="${2:-}"
if [ -z "$TARGET" ]; then
  echo "usage: install_into_project.sh <project-root> [--force]" >&2
  exit 1
fi
if [ ! -f "$TARGET/package.json" ] || [ ! -d "$TARGET/src" ]; then
  echo "not a Remotion project: $TARGET" >&2
  exit 1
fi
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
SKILL_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
THEME_DST="$TARGET/src/video-kit/ink"
if [ -e "$THEME_DST" ] && [ "$FORCE" != "--force" ]; then
  echo "theme already exists at $THEME_DST (use --force to overwrite)" >&2
  exit 1
fi
mkdir -p "$THEME_DST" "$TARGET/public/fonts" "$TARGET/public/textures" "$TARGET/public/sfx/ink" "$TARGET/public/cover"
cp -R "$SKILL_DIR/theme/." "$THEME_DST/"
cp -R "$SKILL_DIR/assets/fonts/." "$TARGET/public/fonts/"
cp -R "$SKILL_DIR/assets/textures/." "$TARGET/public/textures/"
cp -R "$SKILL_DIR/assets/sfx/ink/." "$TARGET/public/sfx/ink/"
cp "$SKILL_DIR/assets/cover/series-cover.png" "$TARGET/public/cover/series-cover.png"
mkdir -p "$TARGET/public/bgm"
if [ ! -f "$TARGET/public/bgm/README.md" ]; then
  cat > "$TARGET/public/bgm/README.md" <<'BGM'
Place the licensed background music here as `we-never.mp3` (or edit INK_BGM in src/video-kit/ink/timing.ts).
The skill does not redistribute the music.
BGM
fi
echo "Installed theme -> $THEME_DST"
echo "Installed fonts, textures, ink SFX, cover -> $TARGET/public"
echo "Next:"
echo "  1. npm install katex @remotion/fonts"
echo "  2. call loadInkFonts() from src/video-kit/ink/loadFonts.ts once in your Remotion Root"
echo "  3. add your licensed BGM at public/bgm/we-never.mp3"
echo "  4. read references/type-scale.md before laying out text"
