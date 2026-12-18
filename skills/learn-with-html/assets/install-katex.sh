#!/usr/bin/env bash
# Copy KaTeX 0.16.x (pinned) into ./vendor for offline inlining.
set -euo pipefail
VERSION="${KATEX_VERSION:-0.16.22}"
ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT"
if [ ! -d node_modules/katex ]; then
  npm install --no-save --no-package-lock "katex@${VERSION}" >/dev/null
fi
D=node_modules/katex/dist
mkdir -p vendor/fonts vendor/contrib
cp "$D/katex.min.css" vendor/
cp "$D/katex.min.js" vendor/
cp "$D/contrib/auto-render.min.js" vendor/
cp -R "$D/fonts/." vendor/fonts/
node -e "const p=require('./node_modules/katex/package.json');console.log('KaTeX '+p.version+' -> vendor/')"
