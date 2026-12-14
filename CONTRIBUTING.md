# Contributing

Thanks for considering a contribution. The bar is: does it make the next episode better, or the next agent's run smoother?

## Ground rules

- **Nothing sampled, licensed or traced.** Pictures are drawn in code, music is synthesised, and the narrator's reference voice is synthetic. Don't add stock images, recorded audio, existing melodies or a real person's voice.
- **Facts stay true.** Example scripts must hold up to checking: dates, ages, places, who said what. Mark legends with 据说.
- **No logos or real likenesses** in example scenes. Use made-up glyphs (`glyph()`) for any writing in the picture.
- **Keep the shared files shared.** `engine.js`, `shell.html`, `build.py`, `gen_voice_v2.py` and the LEVELS block of `make_sound.py` serve every episode. Change them only for a reason that applies to all episodes, and say what it fixed.
- **Explain the why** in the docs, as the existing references do. A rule with a reason gets followed; a bare MUST gets argued with.

## What to contribute

The most useful contributions, in rough order:

1. **Fixes for other agents.** It has been run end to end only on Claude Code. Reports and patches from Codex, Cursor, Gemini CLI and others are very welcome.
2. **Hooks that worked**, added to the table in `references/storytelling.md` with the text, the modern event and the match cut.
3. **Scene techniques**, as reusable helpers in the template's `world.js`: water, weather, crowds, lamps, vehicles.
4. **Instruments or phrases** for `_score.py`.
5. **Example specs** for new kinds of text: a 元曲, a 史记 passage, a legend.
6. **Bug fixes**: layout edge cases (very long titles, many 原文 lines), voice-check false alarms.

## Before you open a pull request

Run the self-test. It needs Python 3 and Node, but no GPU, voice model or browser:

```bash
./scripts/selftest.sh
```

If you touched the voice, render or cover code, also make one real episode from `examples/specs/woxin.json`. It is about 30 seconds long. Say in the PR what you checked: the contact sheet, the covers, a listen to the narration.

## Versioning

Bump `metadata.version` in `skills/pixel-story-video/SKILL.md`, the version in `.claude-plugin/*.json` and the badge in both READMEs together, and add a CHANGELOG entry.
