#!/usr/bin/env bash
# Package the web build (dist/) as an Android app with Capacitor and sign it.
#
# With RELEASE_KEYSTORE (path to a keystore file) and RELEASE_KEYSTORE_PASSWORD
# set, the APK is signed with that key, so a new version installs over the old
# one. RELEASE_KEY_ALIAS defaults to "krsnaleela". Without them a throwaway key
# is made and the APK can't update an installed copy.
#
# With a third argument it also builds an Android App Bundle (.aab) for the
# Google Play Store, signed with the same key (use it as Play's upload key).
#
# Needs: Node, JDK 21, ANDROID_HOME with build-tools. Run `npm run build` first.
# usage: tools/android_apk.sh <version, e.g. 0.2.0> <out.apk> [out.aab]
set -euo pipefail
ver="${1#v}"
mkdir -p "$(dirname "$2")"
out="$(cd "$(dirname "$2")" && pwd)/$(basename "$2")"
aab=""
if [ -n "${3:-}" ]; then mkdir -p "$(dirname "$3")"; aab="$(cd "$(dirname "$3")" && pwd)/$(basename "$3")"; fi
test -f dist/index.html || { echo "dist/ is missing: run npm run build first" >&2; exit 1; }

# versionCode from the version: 0.2.0 -> 200 (the Godot builds used 1-3).
IFS=. read -r ma mi pa _ <<< "${ver%%-*}"
code=$((10#${ma:-0} * 10000 + 10#${mi:-0} * 100 + 10#${pa:-0}))
[ "$code" -gt 3 ] || code=4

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
  if ! keytool -certreq -keystore "$ks" -storepass "$pass" -alias "$alias" -keypass "$pass" -file /dev/null >/dev/null 2>&1; then
    echo "::error::The key '$alias' has its own password, different from the keystore's. Run 'keytool -keypasswd -keystore <file> -alias $alias' to set it to the keystore password, then update ANDROID_KEYSTORE_BASE64."
    exit 1
  fi
  echo "Release keystore OK: key '$alias'"
}

work="$(mktemp -d)"
if [ -n "${RELEASE_KEYSTORE:-}" ]; then
  ks="$RELEASE_KEYSTORE"
  alias="$(printf '%s' "${RELEASE_KEY_ALIAS:-krsnaleela}" | tr -d '\r\n')"
  # Pasted secrets often end in a newline; a password never should.
  KS_PASS="$(printf '%s' "${RELEASE_KEYSTORE_PASSWORD:?RELEASE_KEYSTORE_PASSWORD is not set}" | tr -d '\r\n')"
  check_keystore "$ks" "$KS_PASS" "$alias"
else
  echo "::warning::No release keystore given: the APK is signed with a throwaway key and can't update an installed copy. Set the ANDROID_KEYSTORE_BASE64 and ANDROID_KEYSTORE_PASSWORD secrets (see README)."
  ks="$work/throwaway.keystore"; alias=throwaway; KS_PASS=throwaway-pass
  keytool -genkeypair -keyalg RSA -keysize 2048 -validity 9999 -alias "$alias" -keystore "$ks" \
    -storepass "$KS_PASS" -keypass "$KS_PASS" -dname "CN=Throwaway,O=Krsna Leela" >/dev/null
fi
export KS_PASS

npm install --no-save --no-audit --no-fund @capacitor/cli@8 @capacitor/core@8 @capacitor/android@8 @capacitor/assets@3 >/dev/null
rm -rf android
npx cap add android
if [ -f resources/icon.png ]; then
  npx @capacitor/assets generate --android --assetPath resources \
    --iconBackgroundColor '#140d12' --iconBackgroundColorDark '#140d12' \
    --splashBackgroundColor '#140d12' --splashBackgroundColorDark '#140d12' || echo "::warning::icon generation failed; using the default icon"
fi
npx cap sync android

# Version, landscape, keep the screen on while playing, full screen.
sed -i -E "s/versionCode [0-9]+/versionCode $code/; s/versionName \"[^\"]*\"/versionName \"$ver\"/" android/app/build.gradle
sed -i 's/android:name=".MainActivity"/android:name=".MainActivity"\n            android:screenOrientation="sensorLandscape"/' android/app/src/main/AndroidManifest.xml
grep -q 'screenOrientation' android/app/src/main/AndroidManifest.xml
main_java="$(find android/app/src/main/java -name MainActivity.java | head -1)"
cat > "$main_java" <<'JAVA'
package io.github.dmdhrumilmistry.krsnaleela;

import android.graphics.Rect;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.WebView;
import androidx.activity.OnBackPressedCallback;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;
import java.util.Arrays;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        immersive();
        View decor = getWindow().getDecorView();
        // Capacitor's SystemBars plugin shows the bars when it loads, in a task
        // queued during super.onCreate: hide them again after it.
        decor.post(this::immersive);
        // Back (the button, or the swipe in from a side) goes to the game first:
        // it shuts the open page or the map, or pauses. When the game has no use
        // for it (the title screen) Android has it, and the app goes.
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                WebView web = getBridge() != null ? getBridge().getWebView() : null;
                if (web == null) { leave(this); return; }
                web.evaluateJavascript("!!(window.__androidBack && window.__androidBack())", (res) -> {
                    if (!"true".equals(res)) leave(this);
                });
            }
        });
        // The thumbs live at the bottom corners (the stick on the left, the
        // buttons on the right): keep the system's Back swipe out of there.
        decor.addOnLayoutChangeListener((v, l, t, r, b, ol, ot, or2, ob) -> guardEdges(v));
        decor.post(() -> guardEdges(decor));
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        // Back from another app, a dialog or the shade: the bars go again.
        if (hasFocus) immersive();
    }

    private void immersive() {
        WindowInsetsControllerCompat c = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        c.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        c.hide(WindowInsetsCompat.Type.systemBars());
    }

    private void leave(OnBackPressedCallback cb) {
        cb.setEnabled(false);
        getOnBackPressedDispatcher().onBackPressed();
        cb.setEnabled(true);
    }

    private void guardEdges(View v) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) return;
        int w = v.getWidth(), h = v.getHeight();
        if (w == 0 || h == 0) return;
        float dp = getResources().getDisplayMetrics().density;
        // Android honours at most 200 dp of each side.
        int tall = Math.min(h, (int) (200 * dp)), wide = Math.min(w / 2, (int) (160 * dp));
        v.setSystemGestureExclusionRects(Arrays.asList(new Rect(0, h - tall, wide, h), new Rect(w - wide, h - tall, w, h)));
    }
}
JAVA

tasks=(assembleRelease); [ -n "$aab" ] && tasks+=(bundleRelease)
(cd android && ./gradlew --no-daemon -q "${tasks[@]}")
unsigned="android/app/build/outputs/apk/release/app-release-unsigned.apk"
test -s "$unsigned"
bt="$(ls -d "$ANDROID_HOME"/build-tools/*/ | sort -V | tail -1)"
"${bt}zipalign" -f -p 4 "$unsigned" "$work/aligned.apk"
"${bt}apksigner" sign --ks "$ks" --ks-key-alias "$alias" --ks-pass env:KS_PASS --key-pass env:KS_PASS --v4-signing-enabled false --out "$out" "$work/aligned.apk"
"${bt}apksigner" verify --print-certs "$out" | grep -E 'certificate (DN|SHA-256 digest):' | sort -u
echo "APK $out (version $ver, code $code)"
ls -la "$out"

if [ -n "$aab" ]; then
  # An app bundle is signed like a jar. Google Play re-signs what it delivers
  # with the app signing key; this key is the upload key.
  bundle="android/app/build/outputs/bundle/release/app-release.aab"
  test -s "$bundle"
  jarsigner -keystore "$ks" -storepass:env KS_PASS -keypass:env KS_PASS \
    -sigalg SHA256withRSA -digestalg SHA-256 -signedjar "$aab" "$bundle" "$alias" >/dev/null
  jarsigner -verify "$aab" | tail -1
  echo "AAB $aab (version $ver, code $code)"
  ls -la "$aab"
fi
rm -rf "$work"
