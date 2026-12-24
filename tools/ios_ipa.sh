#!/usr/bin/env bash
# Package the web build (dist/) as an iOS app with Capacitor: an Xcode project
# (zipped) and an unsigned .ipa. Sideloading tools (AltStore, SideStore,
# Sideloadly) sign the .ipa on install with the player's own Apple ID.
#
# Needs macOS with Xcode and Node. Run `npm run build` first.
# usage: tools/ios_ipa.sh <version, e.g. 0.2.0> <out.ipa> <out-xcode-project.zip>
set -euo pipefail
ver="${1#v}"
mkdir -p "$(dirname "$2")" "$(dirname "$3")"
out="$(cd "$(dirname "$2")" && pwd)/$(basename "$2")"
proj_zip="$(cd "$(dirname "$3")" && pwd)/$(basename "$3")"
test -f dist/index.html || { echo "dist/ is missing: run npm run build first" >&2; exit 1; }

npm install --no-save --no-audit --no-fund @capacitor/cli@8 @capacitor/core@8 @capacitor/ios@8 @capacitor/assets@3 >/dev/null
rm -rf ios
npx cap add ios
if [ -f resources/icon.png ]; then
  npx @capacitor/assets generate --ios --assetPath resources \
    --iconBackgroundColor '#140d12' --splashBackgroundColor '#140d12' || echo "::warning::icon generation failed; using the default icon"
fi
npx cap sync ios
plist=ios/App/App/Info.plist
/usr/libexec/PlistBuddy -c "Set :CFBundleShortVersionString $ver" "$plist" || /usr/libexec/PlistBuddy -c "Add :CFBundleShortVersionString string $ver" "$plist"
/usr/libexec/PlistBuddy -c "Set :CFBundleVersion $ver" "$plist" || /usr/libexec/PlistBuddy -c "Add :CFBundleVersion string $ver" "$plist"
/usr/libexec/PlistBuddy -c "Delete :UISupportedInterfaceOrientations" "$plist" || true
/usr/libexec/PlistBuddy -c "Add :UISupportedInterfaceOrientations array" "$plist"
/usr/libexec/PlistBuddy -c "Add :UISupportedInterfaceOrientations:0 string UIInterfaceOrientationLandscapeLeft" "$plist"
/usr/libexec/PlistBuddy -c "Add :UISupportedInterfaceOrientations:1 string UIInterfaceOrientationLandscapeRight" "$plist"
/usr/libexec/PlistBuddy -c "Add :UIStatusBarHidden bool true" "$plist" || true
/usr/libexec/PlistBuddy -c "Add :UIRequiresFullScreen bool true" "$plist" || true

(zip -qry "$proj_zip" ios)

cd ios/App
target="$(ls -d ./*.xcworkspace 2>/dev/null | head -1 || true)"
if [ -n "$target" ]; then kind=-workspace; else target="$(ls -d ./*.xcodeproj | head -1)"; kind=-project; fi
xcodebuild -quiet $kind "$target" -scheme App -configuration Release \
  -sdk iphoneos -destination 'generic/platform=iOS' -derivedDataPath "$PWD/.ipa-build" \
  CODE_SIGNING_ALLOWED=NO CODE_SIGNING_REQUIRED=NO CODE_SIGN_IDENTITY="" \
  DEVELOPMENT_TEAM="" PROVISIONING_PROFILE_SPECIFIER="" build
app="$(find .ipa-build/Build/Products -maxdepth 2 -name '*.app' -type d | head -1)"
test -n "$app" || { echo "no .app was built" >&2; exit 1; }
rm -rf .ipa-pack && mkdir -p .ipa-pack/Payload && cp -R "$app" .ipa-pack/Payload/
rm -f "$out" && (cd .ipa-pack && zip -qry "$out" Payload)
rm -rf .ipa-pack .ipa-build
ls -la "$out" "$proj_zip"
