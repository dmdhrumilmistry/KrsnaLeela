# Kṛṣṇa Līlā - a life in Vraja

A realistic, cinematic open-world game for the web, Windows, macOS, Linux,
Android and iOS, built with **Three.js + Vite**, with every model made in
**Blender**. You live in Vraja as a cowherd child, a **gopa** or **gopī** you
name yourself, and go through the pastimes of Lord Kṛṣṇa told in the **Tenth
Canto of Śrīmad-Bhāgavatam**: all ninety chapters, from the prophecy at
Devakī's wedding to the reunion at Kurukṣetra.

**Play it in the browser: https://dmdhrumilmistry.github.io/KrsnaLeela/play/**
or download it from the [download page](https://dmdhrumilmistry.github.io/KrsnaLeela/).

* **An open Vraja.** Walk, run, climb the kadamba trees, wade and swim in the
  Yamunā. Gokula and Vṛndāvana, the pastures and Tālavana, Kāliya's pool,
  Govardhana hill and the road to Mathurā are one continuous land, with day
  and night, cattle, peacocks and village life.
* **You are there.** You churn butter with Mother Yaśodā and bring every rope
  in Gokula to the mortar. You shelter under Govardhana in the storm, run after
  Akrūra's chariot, and wait for news from Mathurā and Dvārakā.
* **Kṛṣṇa asks you things.** He tells riddles, wants your opinion, quizzes you
  on what you saw, and remembers what you chose.
* **Filmed like a film.** Conversations are shot with a film camera: over the
  shoulder, close on Kṛṣṇa when He asks, wide for the storyteller, with depth
  of field and letterbox. Every chapter opens with a title card over its place.
* **Days in Vraja.** Between chapters you roam the village and choose whom to
  spend the day with. Every choice shapes your bonds with the sakhās
  (Kṛṣṇa's friends), the gopīs, the elders, the cows and the forest.
* **Fifteen small games** from village life: churning, gathering, herding
  calves, the rāsa rhythm dance, the flute-echo game, finding who is hiding,
  sneaking past watchers, dodging hail in the storm, and more.
* **Every line is spoken.** Each of the fifty-one people of the story has a
  voice of their own: Kṛṣṇa and the sakhās as children, Mother Yaśodā, the
  elders, the demons and the devas. The music is calm rāga music on tanpura,
  bansuri, santoor and soft tabla, with the birds, river, wind and crickets of
  each place and hour around it.
* **The Leela Book** holds a plain-language summary of every chapter, your
  journal, your keepsakes and your bonds, with a link to read each chapter at
  [vedabase.io](https://vedabase.io/en/library/sb/10/).

## How it is made

The engine began as the author's Rāmāyaṇa game *Sundara*
([github.com/dmdhrumilmistry/ramayana](https://github.com/dmdhrumilmistry/ramayana)):
its sky, clouds, water, painted PBR materials, grass, trees, post-processing,
movement, cameras and touch controls. `docs/ARCHITECTURE.md` describes the
pieces.

| What | Made by | Output |
|---|---|---|
| People | MakeHuman's CC0 base body shaped by [ara3d](https://www.npmjs.com/package/ara3d), with CMU motion capture, then dressed in Blender: skin, hair, garments, jewellery, Kṛṣṇa's peacock feather and flute (`npm run characters`, `scripts/blender/figure`) | `public/characters/*.glb` |
| Demons and creatures | sculpted, rigged and animated in Blender (`scripts/blender/beasts`) | `public/beasts/*.glb` |
| The land, villages, Mathurā, trees, animals | Blender with CC0 Poly Haven photo surfaces (`npm run photos`, `npm run world`, `npm run land`) | `public/world/` |
| Story | 90 chapters, 83 vignettes and the ending (`src/story`), written in the game's own words after SB Canto 10 | |
| Minigames | `src/games` | |
| Voices | every line spoken with [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) (Apache-2.0), a voice per person, shaped with pitch, tape speed and reverb (`node scripts/voices/lines.mjs`, then `python scripts/voices/speak.py make` and `index`) | `public/voices/` |
| Music and ambience | rāga pieces and the sounds of Vraja, synthesized with numpy and scipy (`python scripts/music/compose.py`, `python scripts/music/ambience.py`) | `public/audio/` |

Blender runs headless through the `bpy` Python module
(`pip install bpy scipy pillow numpy`; set `BLENDER_PYTHON` to that Python).
Fonts: EB Garamond, Cormorant Garamond, Yatra One and Tiro Devanagari
Sanskrit, all under the SIL Open Font License.

## Running from source

```bash
npm install
```

```bash
npm run dev
```

Open the printed address. Useful URL parameters: `?chapter=25` (jump to a
chapter), `?gopi`, `?q=low|medium|high`, `?autoplay` (plays itself, for tests).
`npm run build` writes the static game to `dist/`.

Test every story script headless:

```bash
node tools/story-test.mjs
```

## Platforms

One web build runs everywhere:

* **Web**: GitHub Pages. The **Deploy web build** workflow publishes the
  download page from `web/` at the root and the game at `/play/` on every push
  to `main` (set **Settings → Pages → Source** to **GitHub Actions** once).
* **Windows, macOS, Linux**: Electron (`desktop/`, `tools/desktop.sh`).
* **Android**: Capacitor (`capacitor.config.json`, `tools/android_apk.sh`),
  signed with the project's release key.
* **iOS**: Capacitor (`tools/ios_ipa.sh`), an unsigned `.ipa` for sideloading
  and the Xcode project.

**Making a release:** Actions → **Release** → Run workflow, enter a version
such as `v0.2.0`. It builds every platform, tags, publishes the release and
attaches the files; the download page picks it up.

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

### Google Play Store

Every release also attaches `KrsnaLeela-android.aab`, an Android App Bundle
signed with the same release key, ready to upload to the Play Console:

1. In the [Play Console](https://play.google.com/console), create the app with
   the package name `io.github.dmdhrumilmistry.krsnaleela`.
2. Under **App integrity** (app signing), keep **Play App Signing**
   on (Google holds the key that signs what players download). Your release
   key becomes the **upload key**: Play registers it with the first bundle
   you upload.
3. Upload `KrsnaLeela-android.aab` to a testing track or to production. Each
   release has a higher version code (0.2.0 is 200, 0.2.1 is 201, 1.0.0 is
   10000), as Play requires.

The store listing (screenshots, description, content rating and privacy
form) is filled in once in the Play Console. The game collects no data.

## About the text

The story follows Śrīmad-Bhāgavatam Canto 10. Every summary, line of
dialogue and narration in this game is written for it, not copied from any
translation. Each chapter links to its source text at vedabase.io.

## License

MIT for the code (see `LICENSE`). The fonts keep their own OFL licenses in
`assets/fonts/`.
