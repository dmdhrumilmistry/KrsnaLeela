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
# Check the keystore before Godot does, so a bad secret gets a precise message
# (Godot only says "Username and/or Password is invalid"). Prints key names,
# never passwords.
check_keystore() {
  local ks="$1" pass="$2" alias="$3" list aliases
  if ! list="$(keytool -list -keystore "$ks" -storepass "$pass" 2>&1)"; then
    echo "::error::Can't open the release keystore: $(printf '%s\n' "$list" | grep -m1 -i 'error' | sed 's/^keytool error: //')"
    echo "::error::Check that ANDROID_KEYSTORE_PASSWORD is the keystore's password and that ANDROID_KEYSTORE_BASE64 holds the whole keystore file in base64."
    exit 1
  fi
  aliases="$(printf '%s\n' "$list" | sed -n 's/^\([^,]*\), .*PrivateKeyEntry.*/\1/p')"
  if ! printf '%s\n' "$aliases" | grep -qxF "$alias"; then
    echo "::error::The keystore has no key named '$alias'. Keys in it: $(printf '%s' "$aliases" | paste -sd, -). Set the ANDROID_KEY_ALIAS secret to the right one."
    exit 1
  fi
  # Godot signs with one password for both the keystore and the key.
  if ! keytool -certreq -keystore "$ks" -storepass "$pass" -alias "$alias" -keypass "$pass" -file /dev/null >/dev/null 2>&1; then
    echo "::error::The key '$alias' has its own password, different from the keystore's. Godot needs them to be the same: run 'keytool -keypasswd -keystore <file> -alias $alias' to set it to the keystore password, then update ANDROID_KEYSTORE_BASE64."
    exit 1
  fi
  echo "Release keystore OK: key '$alias'"
}

if [ -n "${RELEASE_KEYSTORE:-}" ]; then
  alias="${RELEASE_KEY_ALIAS:-krsnaleela}"
  alias="$(printf '%s' "$alias" | tr -d '\r\n')"
  # Pasted secrets often end in a newline; a password never should.
  pass="$(printf '%s' "${RELEASE_KEYSTORE_PASSWORD:?RELEASE_KEYSTORE_PASSWORD is not set}" | tr -d '\r\n')"
  check_keystore "$RELEASE_KEYSTORE" "$pass" "$alias"
  export GODOT_ANDROID_KEYSTORE_RELEASE_PATH="$RELEASE_KEYSTORE"
  export GODOT_ANDROID_KEYSTORE_RELEASE_USER="$alias"
  export GODOT_ANDROID_KEYSTORE_RELEASE_PASSWORD="$pass"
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
