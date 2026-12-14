# Sound: the score and the mix

Both are synthesized from scratch in Python: no samples, no existing melodies. Run both through
`../tts/.venv/bin/python scripts/build.py --audio`, which runs make_music.py, then make_sound.py, then rebuilds the page.

## The brief the user gave

BGM must be **柔和、悠扬，和情景相匹配**: soft, lilting, matched to each scene.
- No war drums, and no big percussion by default. Drums were used once, for a requested 豪迈 batch, and never since.
- The score follows the story: a quiet, curious hook; a turn at the match cut; warmth or ache per section; one gentle
  swell at the emotional peak; a resolution under the 感悟 and the end card.
- You can't listen to the result. Say so in the report ("music checked by measurement only"), and check what you can
  measure: loudness and the levels block's printout.

## _score.py (in the series folder)

`from _score import Score; sc = Score(cue, END, seed)`. Then `c(id)`, `d(id)` and `e(id)` give a phrase's start,
duration and end.
- **Instruments** (mono, placed with `put(x, at, pan, g)`):
  - `piano_note`: felt piano;
  - `string_note` and `strings(at, notes, dur, vel, attack, release, bright)`: a string section;
  - `bowed_note`: an erhu-like solo, with slides and vibrato;
  - `cello_note`;
  - `pluck_note`: zither / guzheng;
  - `xiao_note`: bamboo flute;
  - `bell_note`: music box, for memories and night;
  - `drum_note`: avoid.
- **Phrases:**
  - `melody(at, [(note|None, beats)…], beat, inst, vel, pan)`, where inst is piano, erhu, xiao, bell, pluck or cello;
  - `fit(t0, t1, phrase)` returns the beat that makes a phrase fill a span;
  - `arp(t0, t1, notes, step, vel)` is a broken chord;
  - `prog(t0, t1, [(bass, [upper…])…], vel, strings, arp_step, …)` is a chord progression spread over a span;
  - `gliss(at, notes, step, vel)` is a zither glissando, good for match cuts and the sun breaking out.
- **`write(path)`** adds a stereo hall, gentle bus compression, a high-pass and the fade.

## make_music.py

The template is a working default. It walks the sections, picks chords by emotion, rotates xiao, piano and erhu, adds a
glissando at the match cut, swells at `music.swell` and resolves at the 感悟. Rewrite it per episode once the cut is
settled; `assets/examples/*/scripts/make_music.py` shows the expected level. The good scores:
- **One theme per episode**, 8–12 notes, pentatonic, shaped like the story: a climbing phrase for a mountain, a falling
  one for parting. Vary it by instrument, octave and mode.
- **The hook in a different colour** from the story: music box and a high pad for the modern night; warm piano for a
  crowd.
- **The match cut** marked by a falling glissando into the xiao theme.
- **Scene by scene:**
  - sad stretches move to the relative minor with the erhu;
  - travel gets a walking zither;
  - a 6/8 lilt suits boats and dances;
  - bells suit stars, birds and memories.
- **One swell**, at the line the episode is built around: the theme on piano, erhu and xiao together, with strings
  opening. Keep it gentle.
- **The 感悟** in major, slower, piano and xiao, resolving on the tonic under the end card.
- A docstring at the top describing the score in words, as in the examples. It helps the next edit.

## make_sound.py

Only the SOUND DESIGN block changes per episode:
- **Beds**, placed with `span(a, b, fade)` on cues: birds, breeze, wind, water lapping, a river, rain, a crowd murmur, a
  quiet room, a city hum, crickets.
- **One-shots** with `put()`: a cup clink, footsteps, a page turning, a temple bell, a phone shutter.

Keep beds quiet (gain 0.02–0.08): texture under the voice.

Leave the **LEVELS** block alone: `GAP_DB, DUCK_DB, CARVE_DB = 8, 5, 4`.
- The music sits 8 dB under speech between lines and 13 dB under it while the narrator speaks, with a 4 dB carve in the
  voice band and a slow release.
- These numbers were tuned with the user over many episodes. The printout confirms the gain.

Healthy measurements for a finished mix are about −15 LUFS integrated with peaks near −0.7 dBFS. Check with
`ffmpeg -i assets/mix.wav -af ebur128 -f null -`.
