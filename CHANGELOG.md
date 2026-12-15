# Changelog

All notable changes to the `pixel-story-video` skill are recorded here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html) for the skill itself (declared in the `metadata.version` field of `skills/pixel-story-video/SKILL.md`).

## [Unreleased]

## [1.0.2] - 2026-12-15

Documentation only. The skill's files are unchanged from 1.0.1.

### Changed

- **English README.** It walks through the format with *The Little Prince*: the bracelet found off Marseille in 1998, the 1935 desert crash, the line *"L'essentiel est invisible pour les yeux"*, and the last flight from Corsica in 1944. Its images are stills of that story, drawn with the skill's pixel engine and cover layout. A note makes clear that episodes are narrated in Mandarin today, and that the README is not affiliated with the author's estate.
- **Chinese README.** It keeps the 像素诗词 example with fewer images: three covers instead of six, and eight frames of 《望岳》 instead of sixteen.
- **LICENSE** is the plain MIT text, so GitHub detects it. The font notice it used to carry is in `THIRD_PARTY_NOTICES.md` and both READMEs.

## [1.0.1] - 2026-12-14

Fixes from an open-source compliance review.

### Added

- **Font component licences.** Fusion Pixel merges glyphs from Ark Pixel, Cubic 11 and Galmuri. Their licence files now ship in `fonts/LICENSES/`, as in the upstream release, and `THIRD_PARTY_NOTICES.md` records that the font file is the unmodified upstream release.
- **IndexTTS-2 derivative notice.** The model licence counts works made from its output as derivatives, and these must state that they are not endorsed by the rights holder (§1.5, §4.1a). `references/setup.md`, both READMEs and the delivery step in `SKILL.md` now give a one-line description disclaimer that also serves as the AI label.

### Fixed

- `init_series.py` no longer tries to copy a `__pycache__` folder from the tools folder, which broke the CI self-test.

## [1.0.0] - 2026-12-14

First public release, packaged from a forty-episode pixel-art poetry series.

### Added

- **The workflow** in `SKILL.md`:
  - the deliverable: one share MP4 and three covers per episode;
  - nine steps from choosing a story to the report;
  - parallel batches for agents with sub-agents;
  - a list of mistakes made before and how to avoid them.
- **The scripts:**
  - `init_series.py` creates a series folder and checks the machine;
  - `new_episode.py` validates a JSON spec (subtitle length, polyphone stand-ins, ids, no episode numbers) and scaffolds an episode.
- **The episode template:**
  - a 640×360 pixel engine and the page shell;
  - the build step, with narration timing, subtitles, the typed 原文, the 感悟 card, and an end card that switches to two rows for long texts;
  - IndexTTS-2 narration with a Whisper and pinyin check, inline pinyin for polyphones, and years read digit by digit;
  - a default synthesised score and a mix with fixed music levels under the voice;
  - placeholder scenes that render as they are.
- **The series tools:**
  - the GPU and render locks;
  - the score library (`_score.py`);
  - `finish.sh` (check, render, share encode, contact sheet);
  - `covers.py` (landscape, 9:16 and 3:4 covers from a `cover` block in the spec);
  - a headless JS frame test.
- **References:** the spec format, storytelling and hooks, picture and covers, sound, and setup with a compliance section.
- **Two full example episodes** (《江南逢李龟年》 and 《望岳》) and two example specs, a poem and a story without an original text.
- **CI self-test** that needs no GPU: every script parses, the example specs scaffold and build, and their picture code runs headless for every frame.
- **Responsible use:** an AI-content labelling reminder in the delivery step, and licence notes for IndexTTS-2, Kokoro, HyperFrames and the font.
