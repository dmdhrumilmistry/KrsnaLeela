#!/usr/bin/env bash
# Export the Android APK.
#
# With RELEASE_KEYSTORE (path to a keystore file) and RELEASE_KEYSTORE_PASSWORD
# set, this exports a release build signed with that key, so a new version
# installs over the old one. RELEASE_KEY_ALIAS defaults to "krsnaleela".
# Without them it falls back to a debug build signed with the throwaway debug
# key from GODOT_ANDROID_KEYSTORE_DEBUG_*, which can't update an installed copy.
#
# usage: tools/android_export.sh <out.apk>
set -euo pipefail
out="$1"
mkdir -p "$(dirname "$out")"
if [ -n "${RELEASE_KEYSTORE:-}" ]; then
  export GODOT_ANDROID_KEYSTORE_RELEASE_PATH="$RELEASE_KEYSTORE"
  export GODOT_ANDROID_KEYSTORE_RELEASE_USER="${RELEASE_KEY_ALIAS:-krsnaleela}"
  export GODOT_ANDROID_KEYSTORE_RELEASE_PASSWORD="${RELEASE_KEYSTORE_PASSWORD:?RELEASE_KEYSTORE_PASSWORD is not set}"
  echo "Exporting a release APK signed with key '$GODOT_ANDROID_KEYSTORE_RELEASE_USER'"
  godot --headless --path . --export-release "Android" "$out"
else
  echo "::warning::No release keystore given: the APK is debug-signed with a throwaway key and can't update an installed copy. Set the ANDROID_KEYSTORE_BASE64 and ANDROID_KEYSTORE_PASSWORD secrets (see README)."
  godot --headless --path . --export-debug "Android" "$out"
fi
test -s "$out"
# Verify the signature (apksigner's exit code decides) and show the signer.
apksigner="$(ls -d "$ANDROID_HOME"/build-tools/*/ | sort -V | tail -1)apksigner"
certs="$("$apksigner" verify --print-certs "$out")"
signer="$(printf '%s\n' "$certs" | grep -m1 'certificate DN:' || true)"
printf '%s\n' "$certs" | grep -E 'certificate (DN|SHA-256 digest):' | sort -u || true
if [ -n "${RELEASE_KEYSTORE:-}" ] && printf '%s' "$signer" | grep -q 'Android Debug'; then
  echo "::error::Expected the release key, but the APK is signed with the debug key." >&2
  exit 1
fi
