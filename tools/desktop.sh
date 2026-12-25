#!/usr/bin/env bash
# Package the web build (dist/) for the desktop with Electron.
# usage: tools/desktop.sh <version> <platform: linux|win32|darwin> <arch: x64|arm64|universal> <out.zip>
set -euo pipefail
ver="${1#v}"; platform="$2"; arch="$3"
mkdir -p "$(dirname "$4")"
out="$(cd "$(dirname "$4")" && pwd)/$(basename "$4")"
test -f dist/index.html || { echo "dist/ is missing: run npm run build first" >&2; exit 1; }
root="$PWD"
cd desktop
rm -rf app build && cp -r ../dist app
npm pkg set version="$ver"
npm install --no-audit --no-fund >/dev/null
icon=()
[ -f ../resources/icon.icns ] && [ "$platform" = darwin ] && icon=(--icon=../resources/icon.icns)
[ -f ../resources/icon.ico ] && [ "$platform" = win32 ] && icon=(--icon=../resources/icon.ico)
npx @electron/packager . "Krsna Leela" --platform="$platform" --arch="$arch" --out=build --overwrite \
  --app-version="$ver" --app-bundle-id=io.github.dmdhrumilmistry.krsnaleela --asar --prune=true \
  --ignore='^/build' ${icon[@]+"${icon[@]}"}
dir="$(ls -d build/*/ | head -1)"
cp "$root/INSTALL.md" "$root/LICENSE" "$dir" 2>/dev/null || true
rm -f "$out"
if [ "$platform" = darwin ]; then
  (cd "$dir" && ditto -c -k --sequesterRsrc --keepParent "Krsna Leela.app" "$out" 2>/dev/null || zip -qry "$out" "Krsna Leela.app" INSTALL.md LICENSE)
elif command -v zip >/dev/null; then
  (cd "$dir" && zip -qry "$out" .)
else
  (cd "$dir" && 7z a -tzip -bd "$out" . >/dev/null)
fi
rm -rf app build
git -C "$root" checkout -- desktop/package.json 2>/dev/null || true
ls -la "$out"
