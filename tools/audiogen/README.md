# Krsna Leela audio generator

All game audio is synthesised offline (no samples). Regenerate with:

    python3 tools/audiogen/build.py              # all music + sfx + manifest (~40 s on 4 cores)
    python3 tools/audiogen/build.py music        # only music
    python3 tools/audiogen/build.py sfx          # only sfx
    python3 tools/audiogen/build.py title kirtan ui_click   # selected names
    python3 tools/audiogen/verify.py             # numeric checks (levels, loop seams, beat grid)

Requirements: Python 3, numpy 2.x, `ffmpeg` with libvorbis. Output goes to `assets/audio/music/*.ogg`,
`assets/audio/sfx/*.ogg` and `assets/audio/manifest.json`. Everything is deterministic (fixed seeds).

## Files
- `dsp.py`   zero-phase FFT filters, periodic noise, wrap-around mixer, synthetic stereo reverb IR, K-weighted loudness, limiter.
- `inst.py`  instruments: tanpura (jawari), santoor/vina/sitar plucks (additive KS-style), bansuri / shehnai / harmonium
             lead voice with meend + delayed vibrato + breath, tabla/mridanga/dholak strokes, nagada, kartal, manjira,
             bell, conch, cow bell, birds. Phrase DSL: `G:2 ~R:1 S':0.5 -:1` (beats; `~` meend, `'`/`,` octave, `-` rest).
- `music.py` the 15 compositions (swara notation, Sa = D).
- `sfx.py`   the 38 sound effects.
- `build.py` renders, masters (-14 LUFS-ish K-weighted, ceiling -2 dBFS so decoded Vorbis stays under -1 dBFS) and encodes.
- `verify.py` decodes the .ogg files and checks peak, loudness, loop seams and beat-grid alignment.

## Looping and rhythm sync
Music is rendered circularly: events wrap around the loop end, reverb is a circular FFT convolution and the high-pass is
circular, so loops are seamless and the .ogg length is exactly `bars * 8 * 60 / bpm` seconds. Beat k of every track is at
`first_beat_sec + k * 60 / bpm` with `first_beat_sec = 0.0` (the downbeat drum hit is at sample 0).
Rhythm-game tracks (`vraja_day`, `rasa`, `kirtan`, `danger`, `battle`, `mathura`) have a drum stroke on every beat.
Ambient tracks list a nominal bpm/beat grid only; their pulse is loose. Ambience SFX loops are built from periodic noise
and wrap-around events, so they loop sample-exactly. Godot: set `loop = true` on the imported stream for entries with
`"loop": true` in the manifest.
