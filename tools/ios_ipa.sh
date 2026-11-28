#!/usr/bin/env bash
# Build an unsigned .ipa from the Xcode project Godot exports (macOS + Xcode).
# Sideloading tools (AltStore, SideStore, Sideloadly) sign it on install with
# the player's own Apple ID.
# usage: tools/ios_ipa.sh <dir with the .xcodeproj> <output.ipa>
set -euo pipefail
src="$1"
mkdir -p "$(dirname "$2")"
out="$(cd "$(dirname "$2")" && pwd)/$(basename "$2")"
cd "$src"
proj="$(ls -d ./*.xcodeproj | head -1)"
scheme="$(xcodebuild -list -json -project "$proj" | python3 -c 'import json,sys; p=json.load(sys.stdin)["project"]; print((p.get("schemes") or p["targets"])[0])')"
echo "Building $proj (scheme $scheme), unsigned"
xcodebuild -quiet -project "$proj" -scheme "$scheme" -configuration Release \
  -sdk iphoneos -destination 'generic/platform=iOS' -derivedDataPath "$PWD/.ipa-build" \
  CODE_SIGNING_ALLOWED=NO CODE_SIGNING_REQUIRED=NO CODE_SIGN_IDENTITY="" \
  DEVELOPMENT_TEAM="" PROVISIONING_PROFILE_SPECIFIER="" build
app="$(find .ipa-build/Build/Products -maxdepth 2 -name '*.app' -type d | head -1)"
test -n "$app" || { echo "no .app was built" >&2; exit 1; }
rm -rf .ipa-pack && mkdir -p .ipa-pack/Payload && cp -R "$app" .ipa-pack/Payload/
rm -f "$out" && (cd .ipa-pack && zip -qry "$out" Payload)
rm -rf .ipa-pack .ipa-build
ls -la "$out"
