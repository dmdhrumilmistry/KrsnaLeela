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
Firefox or Safari. The first load downloads about 70 MB; after that it is
cached. Your progress is saved in the browser.

## Windows

1. Unzip `KrsnaLeela-windows-x86_64.zip` anywhere (e.g. your Desktop).
2. Double-click **KrsnaLeela.exe**.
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

On Macs the game uses Apple's Metal graphics.

## Linux

```bash
unzip KrsnaLeela-linux-x86_64.zip -d KrsnaLeela
```

```bash
chmod +x KrsnaLeela/KrsnaLeela.x86_64
```

```bash
./KrsnaLeela/KrsnaLeela.x86_64
```

Needs OpenGL 3.3 graphics drivers (any GPU from the last ~10 years).

## Android

1. Download `KrsnaLeela-android.apk` on your phone or tablet.
2. Open it. Android asks to allow installing apps from this source (your
   browser or file manager) - allow it, then tap **Install**.
3. If Play Protect warns about an unknown developer, tap **More details** →
   **Install anyway**.

**Updating:** install the new APK over the old one; your progress is kept.
The one exception is updating from 0.1.0 or 0.1.1. Those were signed with a
temporary key, so Android says the app "conflicts with an existing package".
Uninstall the old version first, once.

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
   `ios/KrsnaLeela.xcodeproj` in **Xcode**.
2. Select the **KrsnaLeela** target → **Signing & Capabilities** → tick
   **Automatically manage signing** and choose your Apple ID team. If Xcode
   says the bundle identifier is taken, change `org.krsnaleela.game` to
   something unique such as `com.yourname.krsnaleela`.
3. Connect your device, choose it as the run destination and press **Run**.
4. On the device: **Settings → General → VPN & Device Management** → trust
   your developer certificate.

A free Apple ID signature lasts 7 days, after which the app won't open until you re-sign it. Sideloadly and AltStore can refresh it. A paid developer account lasts a year.

---

## Controls

| | Keyboard | Mouse / touch | Gamepad |
|---|---|---|---|
| Move | WASD / arrows | click or tap the ground; on-screen joystick | left stick |
| Talk, use, continue | Space / E / Enter | click or tap; the ✋ button | A |
| Menu | Esc | ⚙ in the corner | B |
| Leela Book | B / Tab | 📖 in the corner | LB |

## Where saves are kept

- Windows: `%APPDATA%\Godot\app_userdata\Krsna Leela\`
- macOS: `~/Library/Application Support/Godot/app_userdata/Krsna Leela/`
- Linux: `~/.local/share/godot/app_userdata/Krsna Leela/`
- Web: the browser's storage for the site

## Making a release (maintainers)

On GitHub: **Actions → Release → Run workflow**, type a version such as
`v0.2.0`, and run it. The workflow builds every platform from `main`, tags it,
publishes the release and attaches the files above within ~10 minutes; the
download page picks it up automatically. (Publishing a release by hand under
**Releases → Draft a new release** triggers the same build.)
To sign the iOS project with your team, add an `IOS_TEAM_ID` repository
secret.
