#!/usr/bin/env bash
# Build the static site and publish it to the gh-pages branch.
set -euo pipefail
cd "$(dirname "$0")/.."
OUT=$(mktemp -d)
trap 'rm -rf "$OUT"' EXIT
VITE_BASE=/P6_Term1_Quiz/ VITE_STATIC_HOSTING=true npx vite build --outDir "$OUT" --emptyOutDir
touch "$OUT/.nojekyll"
cp "$OUT/index.html" "$OUT/404.html"   # SPA fallback
REMOTE=$(git remote get-url origin)
SHA=$(git rev-parse --short HEAD)
cd "$OUT"
git init -q -b gh-pages
git add -A
git -c user.name="$(git -C "$OLDPWD" log -1 --format=%an)" -c user.email="$(git -C "$OLDPWD" log -1 --format=%ae)" \
  commit -qm "Deploy $SHA"
git push -f "$REMOTE" gh-pages
echo "Deployed $SHA to gh-pages"
