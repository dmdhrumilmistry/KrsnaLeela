# Installing Kṛṣṇa Līlā

Download the file for your device from the
**[download page](https://dmdhrumilmistry.github.io/KrsnaLeela/)** or the
[latest release](https://github.com/dmdhrumilmistry/KrsnaLeela/releases/latest),
or play in the browser at **https://dmdhrumilmistry.github.io/KrsnaLeela/play/**.

| Device | File |
|---|---|
| Web browser | nothing to install - open the link above |
| Windows 10/11 (64-bit) | `KrsnaLeela-windows-x86_64.zip` |
| macOS 11+ (Apple Silicon and Intel) | `KrsnaLeela-macos-universal.zip` |
| Linux (64-bit) | `KrsnaLeela-linux-x86_64.zip` |
| Android 8+ (arm64) | `KrsnaLeela-android.apk` |
| iPhone / iPad | `KrsnaLeela-ios.ipa` (sideload it, see below), or `KrsnaLeela-ios-xcode-project.zip` to build it yourself |

`SHA256SUMS.txt` lists checksums if you want to verify a download.

The builds are not signed with a paid Apple or Microsoft developer
certificate, so each system shows a one-time warning. The steps below get past
it safely.

---

## Web

Open https://dmdhrumilmistry.github.io/KrsnaLeela/play/ in a recent Chrome, Edge,
Firefox or Safari (WebGL 2). The world loads first; people and places stream in
as you reach them, and are cached after that. Your progress is saved in the
browser. On a phone, landscape works best.

## Windows

1. Unzip `KrsnaLeela-windows-x86_64.zip` anywhere (e.g. your Desktop).
2. Double-click **Krsna Leela.exe**.
3. If Windows shows *"Windows protected your PC"*, click **More info** →
   **Run anyway**. This appears once because the game isn't code-signed.

## macOS

1. Unzip `KrsnaLeela-macos-universal.zip` and drag **Krsna Leela.app** into
   **Applications**.
2. macOS quarantines apps downloaded from the internet that aren't notarised by
   Apple, and may say *"Krsna Leela is damaged and can't be opened"*. That
   message is about the missing notarisation, not a broken file. Clear the
   quarantine flag once in **Terminal**:

   ```bash
   xattr -cr "/Applications/Krsna Leela.app"
   ```

3. Open the app normally. (Alternatively: right-click the app → **Open** →
   **Open**, or **System Settings → Privacy & Security → Open Anyway**.)

## Linux

```bash
unzip KrsnaLeela-linux-x86_64.zip -d KrsnaLeela
```

```bash
./KrsnaLeela/"Krsna Leela"
```

If it fails to start with a sandbox error on some distributions, run it with
`--no-sandbox`. Needs graphics drivers with OpenGL or Vulkan (any GPU from the
last ~10 years).

## Android

1. Download `KrsnaLeela-android.apk` on your phone or tablet.
2. Open it. Android asks to allow installing apps from this source (your
   browser or file manager) - allow it, then tap **Install**.
3. If Play Protect warns about an unknown developer, tap **More details** →
   **Install anyway**.

**Updating:** install the new APK over the old one. The one exception is
updating from 0.1.0 or 0.1.1. Those were signed with a temporary key, so
Android says the app "conflicts with an existing package". Uninstall the old
version first, once. (Saves from the old Godot versions 0.1.x don't carry over
to 0.2, which is a new game engine.)

**From 0.2.x to 0.3.0:** the app's package name changed to
`io.github.dmdhrumilmistry.krsnaleela`, so 0.3.0 installs as a new app next to
the old one rather than over it. Uninstall the old Kṛṣṇa Līlā afterwards. Your
progress is kept per app, so 0.3.0 starts a fresh save. Later updates install
over 0.3.0 as usual.

## iPhone and iPad

Apple only runs apps from the App Store or apps signed for your device. The
`.ipa` in each release is unsigned. A sideloading tool signs it with your own
Apple ID (a free one is fine) as it installs it.

**With Sideloadly (Windows or Mac):**

1. Install [Sideloadly](https://sideloadly.io) on your computer and connect
   your iPhone or iPad with a cable.
2. Download `KrsnaLeela-ios.ipa` and drag it into Sideloadly.
3. Enter your Apple ID and press **Start**.
4. On the device, go to **Settings → General → VPN & Device Management** and
   trust your Apple ID.
5. iOS 16 and later: turn on **Settings → Privacy & Security → Developer
   Mode** when asked, and restart.

**With AltStore or SideStore (on the device):** install
[AltStore](https://altstore.io) once, following its guide. Then download
`KrsnaLeela-ios.ipa` on your iPhone, for example by scanning the QR code on the
download page. Open it in AltStore from **My Apps → +**.

**Build it yourself (Mac with Xcode):**

1. Unzip `KrsnaLeela-ios-xcode-project.zip` and open
   `ios/App/App.xcodeproj` (or `App.xcworkspace` if present) in **Xcode**.
2. Select the **App** target → **Signing & Capabilities** → tick
   **Automatically manage signing** and choose your Apple ID team. If Xcode
   says the bundle identifier is taken, change `io.github.dmdhrumilmistry.krsnaleela` to
   something unique such as `com.yourname.krsnaleela`.
3. Connect your device, choose it as the run destination and press **Run**.
4. On the device: **Settings → General → VPN & Device Management** → trust
   your developer certificate.

A free Apple ID signature lasts 7 days, after which the app won't open until you re-sign it. Sideloadly and AltStore can refresh it. A paid developer account lasts a year.

---

## Controls

| | Keyboard and mouse | Touch | Gamepad |
|---|---|---|---|
| Move | `W` `A` `S` `D` | floating stick (left side) | left stick |
| Look | mouse (captured when you play; or drag) | drag on the right side | right stick |
| Run | hold `Shift` | push the stick far | LT |
| Jump | `Space` | jump button | A |
| Climb a tree | walk into it; `W`/`S` up and down | push into it | left stick |
| Talk, take, use | `F` or left click | the hand button | X |
| Next line, pick a choice | `Space`, `Enter` or click; `1`-`4` | tap; tap a choice | A; stick |
| Map | `M` or `Tab` | tap the minimap | Map button |
| Menu and Leela Book | `Esc` | the menu button | Start |

## Where saves are kept

Saves stay on your device: in the browser's storage for the site on the web,
and in the app's own storage in the desktop and phone apps.

## Making a release (maintainers)

On GitHub: **Actions → Release → Run workflow**, type a version such as
`v0.2.0`, and run it. The workflow builds every platform from `main`, tags it,
publishes the release and attaches the files above within ~10 minutes; the
download page picks it up automatically. (Publishing a release by hand under
**Releases → Draft a new release** triggers the same build.)
The Android APK and the Play Store bundle (`KrsnaLeela-android.aab`) are signed with the project's release key; the README explains uploading the bundle to Google Play.
