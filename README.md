# Kṛṣṇa Līlā - a life in Vraja

A story game made with **Godot 4.7**, for Linux, macOS, Windows, Android, iOS
and the web. You live in Vraja as a cowherd child, a **gopa** or **gopī** you
name and dress yourself. Chapter by chapter you go through the pastimes of
Lord Kṛṣṇa told in the **Tenth Canto of Śrīmad-Bhāgavatam**: all ninety
chapters, from the prophecy at Devakī's wedding to the reunion at Kurukṣetra.

* **You are there.** You churn butter with Mother Yaśodā and carry every rope
  in Gokula to the mortar. You hide under Govardhana in the storm, run after
  Akrūra's chariot, and wait for news from Mathurā and Dvārakā.
* **Kṛṣṇa asks you things.** He tells riddles, wants your opinion, quizzes you
  on what you saw, and remembers what you chose.
* **Days in Vraja.** Between chapters you spend a day in the village and
  choose whom to visit. Every choice shapes your bonds with the sakhās
  (Kṛṣṇa's friends), the gopīs, the elders, the cows and the forest.
* **Small games** built from village life: churning, gathering, herding
  calves, rhythm dances, the flute-echo game, finding who is hiding, and more.
* **The Leela Book** holds a plain-language summary of every chapter, your
  journal, your keepsakes, and a link to read each chapter at
  [vedabase.io](https://vedabase.io/en/library/sb/10/).

## Look

The style is modelled on the Godot showcase game *Sovereign Tower*. Scenes are
a 3D diorama with toon shading and ink outlines. Trees, props, clouds and hills
are hand-drawn illustration cards standing in that space, on painted ground.
Characters are anime-style illustrated cut-outs that walk around the world and
appear as large animated busts in dialogue. A parchment and carved-wood
interface frames it all, and each scene is colour-graded for its mood.

All art and audio is generated from source in this repository:

| What | Generator | Output |
|---|---|---|
| Characters (vector rigs) | `tools/artgen/` | `assets/art/characters/*.json` |
| Environment cards and textures | `tools/envgen/` | `assets/art/env/` |
| UI frames and icons | `tools/uigen/` | `assets/art/ui/`, `assets/art/icons/` |
| Music and sound | `tools/audiogen/` (numpy + ffmpeg) | `assets/audio/` |

Fonts: EB Garamond and Tiro Devanagari Sanskrit, both under the SIL Open Font License.

## Installing

Get it from the **[download page](https://dmdhrumilmistry.github.io/KrsnaLeela/)**
(Windows, macOS, Linux, Android APK, iPhone/iPad .ipa), or play in the browser at
https://dmdhrumilmistry.github.io/KrsnaLeela/play/.
**[INSTALL.md](INSTALL.md)** walks through each platform, including the
one-time macOS step (`xattr -cr "/Applications/Krsna Leela.app"`) for an app
that isn't notarised by Apple.

## Running from source

Install [Godot 4.7](https://godotengine.org/download), then:

```bash
godot --path .            # play
godot --path . --editor   # open in the editor
```

Controls:

| Input | Move | Talk / use / advance | Menu | Leela Book |
|---|---|---|---|---|
| Keyboard | WASD / arrows | Space / E / Enter | Esc | B or Tab |
| Mouse | click the ground | click | | |
| Touch | on-screen joystick | the action button, or tap the dialogue | | |
| Gamepad | left stick | A | B | LB |

## Exporting

`export_presets.cfg` defines Web, Linux, Windows, macOS, Android and iOS. With
the export templates installed:

```bash
godot --headless --path . --export-release "Web" dist/web/index.html
```

```bash
godot --headless --path . --export-release "Linux" dist/linux/KrsnaLeela.x86_64
```

The **Build** workflow (`.github/workflows/build.yml`) plays every chapter
headless as a test, then exports:

- **Web, Linux, Windows and macOS** builds.
- **Android:** a debug-signed APK.
- **iOS:** an Xcode project, and an unsigned `.ipa` built from it by
  `tools/ios_ipa.sh` for sideloading. Open the project in Xcode to sign it with your team.

Running **Actions → Release → Run workflow** with a version (or publishing a
GitHub release) runs `.github/workflows/release.yml`, which tags `main` and attaches the Windows, macOS, Linux and
web zips, the Android APK, the iOS `.ipa` and Xcode project, and checksums to the release.
### Android signing key (one-time setup)

Release APKs are signed with one permanent key, so each new version installs
over the old one and players keep their progress. The key lives only in two
repository secrets. Create it once, on your own computer:

```bash
keytool -genkeypair -v -keystore krsnaleela-release.keystore -alias krsnaleela -keyalg RSA -keysize 4096 -validity 36500 -dname "CN=Krsna Leela"
```

`keytool` asks for a password; use a long one. Then store both as secrets
(or add them by hand under **Settings → Secrets and variables → Actions**):

```bash
base64 < krsnaleela-release.keystore | tr -d '\n' | gh secret set ANDROID_KEYSTORE_BASE64 --repo dmdhrumilmistry/KrsnaLeela
```

```bash
gh secret set ANDROID_KEYSTORE_PASSWORD --repo dmdhrumilmistry/KrsnaLeela
```

**Back up `krsnaleela-release.keystore` and its password** somewhere safe and
private. Never commit it. If it is lost, future APKs can't update installed
copies and every player has to uninstall and reinstall.

If your key's alias isn't `krsnaleela` (Android Studio's wizard names it
`key0`), also set `ANDROID_KEY_ALIAS`. The key and the keystore must share one
password. Before exporting, the Release workflow checks the keystore and
reports exactly what's wrong: wrong password, unknown alias (it lists the
aliases it found), a separate key password, or a truncated base64 secret. Without these
secrets, the Release workflow still builds, but the APK is debug-signed with
a throwaway key, and the run shows a warning. Pull-request builds sign with a
throwaway key made on the spot, so the signing path is tested on every PR.

iOS signing for the App Store is left to you: set your team in the iOS preset
or the `IOS_TEAM_ID` secret.

The web export is single-threaded, so it runs on any static host without
special headers. The **Deploy web build** workflow (`.github/workflows/deploy.yml`)
publishes the website on every push to `main`: the download page from `web/`
at the root and the playable build at `/play/` - set **Settings → Pages →
Source** to **GitHub Actions** once.

## Project layout

```
src/
  main.gd               title → character → (interlude → chapter)×90 → ending
  core/                 Game state & save, Audio, Art library (autoloads)
  world/                Stage (3D diorama), Locations, MeshGen, Effects
  actors/               Figure (illustrated cut-out), RigPose, PlayerController
  ui/                   dialogue/choices/cards/HUD, Leela Book, title, settings
  leela/                Leela (story API), Interlude, vignettes, catalog, ending
  chapters/ch01..ch90   one script per chapter of SB Canto 10
  games/                minigames
shaders/                toon, outline, card, ground, water, sky, grade
docs/                   STORY_API.md (how to write a chapter), ART_SPEC.md
tools/                  art/audio generators, preview and screenshot helpers
```

To write or edit a chapter, see **`docs/STORY_API.md`**. The model chapter
is `src/chapters/ch09.gd` (Dāmodara-līlā).

## Testing

To autoplay one chapter at full speed, without a window:

```bash
godot --headless --path . -- --chapter=9 --autoplay
```

To autoplay every interlude and chapter (`--gopi` takes the gopī path):

```bash
godot --headless --path . -- --test-all
```

To watch a chapter play at real speed and capture frames to `build/capture/`:

```bash
tools/shot.sh --chapter=9 --demo --capture=2.5
```

## About the text

The story follows Śrīmad-Bhāgavatam Canto 10. Every summary, line of
dialogue and narration in this game is written for it, not copied from any
translation. Each chapter links to its source text at vedabase.io.

## License

MIT for the code (see `LICENSE`). The fonts keep their own OFL licenses in
`assets/fonts/`.
