# pixel-story-video-skill

![The three covers each episode ships with, drawn for The Little Prince: landscape, 9:16 and 3:4, each with a pixel-art portrait of a 1930s pilot in a leather flying helmet with goggles pushed up, under a night sky, and the title THE LITTLE PRINCE](./assets/covers-banner-en.png)

[![English](https://img.shields.io/badge/README-English-1f6feb?style=flat-square)](./README.md)
[![中文](https://img.shields.io/badge/README-%E4%B8%AD%E6%96%87-15803d?style=flat-square)](./README.zh.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-111111?style=flat-square)](./LICENSE)
[![Skill version](https://img.shields.io/badge/skill-1.0.2-orange?style=flat-square)](./CHANGELOG.md)
[![selftest](https://img.shields.io/github/actions/workflow/status/weijt606/pixel-story-video-skill/selftest.yml?branch=main&label=selftest&style=flat-square)](./.github/workflows/selftest.yml)

> This README comes in two languages: **English** (this page, the default) and **[中文](./README.zh.md)**. Use the badges above to switch.

> **One goal: let a line written long ago land again, in two minutes of pixel art.**

An agent skill that makes short narrated story videos in hand-drawn pixel art: a poem, a famous line, a moment from history, a legend.

Every episode has the same shape. Here it is with *The Little Prince*:

1. **A modern event everyone recognises.** 1998, off Marseille: a fisherman hauls up his net and finds a silver bracelet engraved with two names, Antoine de Saint-Exupéry and his wife Consuelo.
2. **A match cut back to the real person.** The bracelet glints, and we are in the Libyan desert in 1935. Saint-Exupéry's plane has crashed in the sand. He and his mechanic walk for days without water until a Bedouin finds them.
3. **The original, recited and typed onto the screen line by line.** *"On ne voit bien qu'avec le cœur. L'essentiel est invisible pour les yeux."* One sees clearly only with the heart; what is essential is invisible to the eye.
4. **What the text leaves unsaid.** He wrote the book in New York in 1942, in exile, far from occupied France: a pilot stranded in the desert, a rose left behind on a small planet. On 31 July 1944 he took off from Corsica on a reconnaissance flight and never came back. The book ends with the little prince vanishing too.
5. **A quiet closing card** with one thought to take away.

You get one share-ready MP4 (1920×1080) and three covers (landscape, 9:16, 3:4).

> **Language today:** narration, on-screen text and the pronunciation check are built for Mandarin, so the finished episodes it makes are in Chinese (the format was worked out over 像素诗词, a forty-episode series on Chinese classical poetry). The *Little Prince* pictures on this page were drawn with the skill's own pixel engine and cover layout, with English text, to show the format; they are stills, not a narrated episode. English narration is not supported yet.

![Nine stills for The Little Prince: a fishing boat off Marseille at dawn in 1998, a silver bracelet engraved with two names lying in the net, a crashed plane in the Libyan desert at night in 1935, two men walking across the dunes at noon, the pilot in his flying helmet, a single red rose on a small round world among the stars with the French line typed above it, a desk in New York in 1942 with the city through the window, a twin-boom plane leaving Corsica over the sea in 1944, and the closing card](./assets/contact-sheet-little-prince.jpg)

<sub>Stills drawn with the skill's pixel engine for this README. No characters or illustrations from the book are reproduced; the rose and the small world are original pixel art. *Le Petit Prince* is a work by Antoine de Saint-Exupéry; this project is not affiliated with or endorsed by his estate or publishers.</sub>

Nothing is sampled, licensed or traced:
- **Picture:** drawn frame by frame in JavaScript into a 640×360 buffer.
- **Score:** synthesised note by note in Python: felt piano, strings, erhu, xiao, zither and music box.
- **Narrator:** IndexTTS-2 speaking with a synthetic reference voice, so no real person's voice is cloned. Every take is transcribed back with Whisper and checked syllable by syllable, polyphones included.
- **Render:** [HyperFrames](https://www.npmjs.com/package/hyperframes).

The format was worked out over that forty-episode series. Two of its episodes ship as full examples.

## Quick start

The skill is a folder of markdown rules plus scripts (`SKILL.md`, `references/`, `scripts/`, `assets/`) in the open Agent Skills format. Any agent that can read files, run shell commands and look at images can use it.

**Claude Code, one step:**

```text
/plugin install pixel-story-video --marketplace weijt606/pixel-story-video-skill
```

Then call `/pixel-story-video`, or just ask: "make a pixel poem video about Li Bai's Quiet Night Thought", "make three more", "turn the story of the Trojan Horse into a pixel story video". You can ask in English; the episode comes out narrated in Mandarin.

**Codex, Cursor, Gemini CLI and other agents, one step with the GitHub CLI** (gh 2.90 or newer):

```bash
gh skill install weijt606/pixel-story-video-skill pixel-story-video --agent codex --scope user
```

Swap `codex` for `cursor`, `gemini-cli`, `claude-code`, `opencode` or any other name in `gh skill install --help`.

**By hand:** clone the repo and copy `skills/pixel-story-video/` to wherever your agent loads skills (for Claude Code, `~/.claude/skills/pixel-story-video/`).

**Then set up the machine once.** The first run checks it for you; [`references/setup.md`](./skills/pixel-story-video/references/setup.md) covers each item. You need:
- a Mac with Apple silicon (the narrator runs on MLX);
- Node 18+, ffmpeg and whisper.cpp;
- the IndexTTS-2 weights, which you download and convert yourself;
- about 3 GB of free disk per render.

Only the Claude Code path has been run end to end. Other agents should work with the same files, but treat them as untested and open an issue if something breaks.

## What a run looks like

1. **Pick the stories and their hooks.** Well-known texts, varied themes, a named modern event for each. See [`storytelling.md`](./skills/pixel-story-video/references/storytelling.md).
2. **Write a spec.** It holds the script phrase by phrase with an emotion for each, the original lines with spoken stand-ins for polyphones, the hook text and the place tags. `new_episode.py` validates it and scaffolds the episode. See [`spec.md`](./skills/pixel-story-video/references/spec.md).
3. **Voice.** IndexTTS-2 speaks each sentence in one breath, cuts it at the pauses and checks it with Whisper.
4. **Picture.** The agent writes the scenes, the faces and the cut list against the narration cues, then checks frames.
5. **Score and mix.** An original theme follows the story, with soft, lilting music by default and no drums. The level sits under the voice by measured loudness.
6. **Render.** `finish.sh` checks, renders, encodes the share MP4 and makes a contact sheet. `covers.py` draws the three covers.

For a batch, agents that support sub-agents build episodes in parallel. Locks make them take turns on the GPU and the renderer.

## Examples

| Spec | What it shows |
|---|---|
| [`examples/specs/wangyue.json`](./examples/specs/wangyue.json) | Du Fu, "Gazing at Mount Tai": an eight-line poem with spoken stand-ins for characters that have more than one reading, inline pinyin, place tags, the score's swell and the cover |
| [`examples/specs/woxin.json`](./examples/specs/woxin.json) | 卧薪尝胆 "sleeping on brushwood, tasting gall", the king who spent years in humiliation planning his comeback: a story with no original text, so the end card shows the title only |

The two complete episode sources, picture code and score included, are in [`skills/pixel-story-video/assets/examples/`](./skills/pixel-story-video/assets/examples/):
- `ep20-jiangnan` (Du Fu meeting an old court singer in the south, decades after the empire fell), the model episode;
- `ep38-wangyue` ("Gazing at Mount Tai"), a modern-hook episode.

## Repository layout

```text
.claude-plugin/
  plugin.json, marketplace.json      # Claude Code plugin manifest
skills/
  pixel-story-video/
    SKILL.md                         # workflow, deliverable, lessons learned
    references/                      # spec, storytelling, picture, sound, setup + compliance
    scripts/
      init_series.py                 # create a series folder, check the machine
      new_episode.py                 # validate a spec, scaffold an episode
      tts/                           # weight downloader, synthetic reference voices
    assets/
      series/                        # shared per-series tools: locks, score library, finish.sh, covers.py
      template/                      # one episode: pixel engine, page shell, build, voice, score, mix
      examples/                      # two full episodes for reference
examples/specs/                      # example specs
scripts/selftest.sh                  # CI: scaffold the examples, run their picture code headless
assets/                              # images for this README
```

## Credits & references

This skill is a thin layer of rules and scripts over other people's work. Thanks to:

- [HyperFrames](https://www.npmjs.com/package/hyperframes) by HeyGen (Apache-2.0): HTML-to-video rendering
- [IndexTTS-2](https://github.com/index-tts/index-tts) by bilibili's IndexTeam (bilibili 模型使用许可协议): the narrator, with emotion control
- [mlx-indextts](https://github.com/solar2ain/mlx-indextts) (MIT): IndexTTS on Apple MLX
- [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M), [kokoro-onnx](https://github.com/thewh1teagle/kokoro-onnx) and [misaki](https://github.com/hexgrad/misaki) (Apache-2.0): the synthetic reference voices
- [whisper.cpp](https://github.com/ggerganov/whisper.cpp) (MIT): the pronunciation check
- [Fusion Pixel Font](https://github.com/TakWolf/fusion-pixel-font) by TakWolf (SIL OFL 1.1): the only font on screen, bundled with its licence
- [GSAP](https://gsap.com) (Standard "No Charge" License): the page timeline

Full licence details are in [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md). No model weights, voices or third-party audio are included in this repository.

## Responsible use

- **Label AI content.** The narration is AI-synthesised. China's 《人工智能生成合成内容标识办法》 (in force since 2025-09-01) requires AI-generated audio and video to be labelled, and the EU AI Act has similar transparency duties. When you publish, tick the platform's AI-content declaration (抖音, B站, 视频号 and others all have one) or say so in the description. The skill reminds you at the end of every run.
- **Model licence notice.** The IndexTTS-2 licence treats works made from its output as derivatives, which must say they are not endorsed by bilibili. Put one line in each video's description; it also serves as the AI label:
  > 旁白由 AI（IndexTTS-2）合成。本作品对原模型所作的任何改动与原模型原始权利人无关，原始权利人对本作品不背书、不担保、不承担责任。
- **Voices.** The narrator is synthetic. Don't swap in a recording of a real person without their consent.
- **Facts.** Hooks use only publicly reported facts, and legends are marked 据说. The IndexTTS-2 licence also forbids generating false information.
- **Pictures.** Hooks are drawn as generic pixel art: no logos, trademarks, real packaging text or recognisable likenesses.
- **Model licence.** The IndexTTS-2 weights are free to use under their licence, but a commercial licence from bilibili is required above 100 million monthly active users or 100 million RMB annual revenue. Read `LICENSE_ZH.txt`, which comes with the weights.

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md). New scene techniques, hooks that worked, instruments for the score library and fixes for other agents are all welcome.

## License

MIT, see [LICENSE](./LICENSE). The bundled Fusion Pixel font is under the SIL Open Font License 1.1.

## What's new

**1.0.2**: an English walkthrough with *The Little Prince*, with new images.

**1.0.1**: bundled the font's component licences and added the IndexTTS-2 notice for published videos.

**1.0.0**: first public release.
- Everything from spec to share MP4 and covers.
- Two example episodes.
- A self-test that runs in CI without a GPU.
- AI-content labelling built into the delivery step.

The full history is in [CHANGELOG.md](./CHANGELOG.md).
