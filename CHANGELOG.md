# Changelog

All notable changes to the `pixel-story-video` skill are recorded here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html) for the skill itself (declared in the `metadata.version` field of `skills/pixel-story-video/SKILL.md`).

## [Unreleased]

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
