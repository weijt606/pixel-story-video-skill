# Setup: what the machine needs

`init_series.py` checks all of this and prints MISSING lines. The pipeline was built on an Apple-silicon Mac, because the
TTS runs on MLX.

| Need | Used for | Install |
|---|---|---|
| ffmpeg, ffprobe | voice check, share encode, contact sheet, 3:4 crop | `brew install ffmpeg` |
| Node 18+ and npx | HyperFrames check, snapshot and render (pinned `hyperframes@0.8.168` in series.json) | nodejs.org or `brew install node` |
| whisper-cli and a ggml model | transcribing each voice take back for the pinyin check | `brew install whisper-cpp`; model `ggml-large-v3-turbo-q5_0.bin` (huggingface.co/ggerganov/whisper.cpp) in `~/.cache/whisper.cpp/`, or set `WHISPER_MODEL` |
| headless Chrome | covers | downloaded by the first `hyperframes render` (`~/.cache/hyperframes/chrome/…`); puppeteer's also works |
| Disk | — | about 3 GB per render in flight; keep 10 GB or more free for a batch |

## The TTS folder (`<series>/tts`, or set `PIXEL_TTS_DIR`)

```
tts/
  .venv/                      python 3.11+ with mlx-indextts, numpy, soundfile, pypinyin
  models/mlx-indexTTS-2.0/    IndexTTS-2 weights converted to MLX
  refs/zm_yunjian.wav …       synthetic reference voices (Kokoro, Apache-2.0): no real person's voice is cloned
```

If the user already has a series, point `--tts` at its `tts/` folder; init_series links it. To build one from scratch
(about 10 GB download plus conversion; ask the user before starting it):

1. **The MLX port of IndexTTS.**
   ```
   cd tts && git clone https://github.com/solar2ain/mlx-indextts.git && cd mlx-indextts
   uv sync --extra convert
   ln -s mlx-indextts/.venv ../.venv
   ```
   Or make `tts/.venv` with `uv venv` and `uv pip install -e mlx-indextts`. Then add the check tools:
   `uv pip install --python tts/.venv/bin/python pypinyin soundfile`.
2. **The IndexTTS-2 weights.** `sh $SK/scripts/tts/dl.sh` (run inside `tts/`) fetches them into `weights/indexTTS-2`,
   resuming interrupted downloads (set `HF_HOST=https://hf-mirror.com` to use a mirror). Then convert:
   ```
   cd mlx-indextts && uv run mlx-indextts convert --model-dir ../weights/indexTTS-2 -o ../models/mlx-indexTTS-2.0
   ```
   Read the model licence (`weights/indexTTS-2/LICENSE_ZH.txt`, § compliance below) before use.
3. **The synthetic reference voices.** `$SK/scripts/tts/make_refs.py`, run from `tts/` with a python that has
   `kokoro-onnx` and `misaki[zh]`, synthesises one calm sentence per Chinese Kokoro voice into `refs/<voice>.wav`. It
   reads Kokoro's model from `~/.cache/hyperframes/tts`, which HyperFrames' own TTS downloads. A synthetic reference
   keeps the narrator from being any real person.

Voice generation takes a few minutes per episode on an M-series Mac. Run it in the background through
`python3 ../locked.py gpu …`, so parallel episodes don't fight over the GPU.

## Fonts

`assets/fonts/FusionPixel12-zh_hans.woff2` (Fusion Pixel, SIL OFL; the licence file sits next to it) is copied into every
episode. It is the only font the page uses.

## Compliance

- **IndexTTS-2 weights** are under the *bilibili 模型使用许可协议*. They are downloaded by each user and never redistributed
  with this skill. The licence is a free, worldwide, non-exclusive licence. A separate commercial licence from bilibili is
  required only if the user or their affiliates have more than 100 million monthly active users or more than 100 million
  RMB annual revenue. It also forbids:
  - using the model to generate false information, discriminatory content or privacy violations;
  - using it to improve other AI models.

  Keep the narration factual: the storytelling rules (true dates and numbers, 据说 for legends) serve this too.
  The licence counts works created from the model's output as derivatives (§1.5). Anyone publishing a derivative must
  state that it is not endorsed by the original rights holder (§4.1a). One line in the video description covers both
  that and the AI label:

  > 旁白由 AI（IndexTTS-2）合成。本作品对原模型所作的任何改动与原模型原始权利人无关，原始权利人对本作品不背书、不担保、不承担责任。

- **The narrator's voice is synthetic.** The reference clips come from Kokoro (Apache-2.0) voices, so no real person's
  voice is cloned. Don't swap in a recording of a real person without their consent.
- **AI content labelling.** In mainland China the 《人工智能生成合成内容标识办法》 (in force since 2025-09-01) requires
  AI-generated or synthesised audio and video to carry a label. When publishing on 抖音, B站 or 视频号, tick the platform's
  "AI 生成内容" declaration, or say in the description that the narration is AI-synthesised. Other regions have similar
  rules, such as the EU AI Act's transparency duties.
- **Hooks about real events** use only publicly reported facts. They are drawn as generic pixel art with no logos,
  trademarks, real packaging text or recognisable likenesses. Film titles are mentioned in narration only, never shown
  with posters or stills.
- **Classical texts** (诗词, 史书) are in the public domain. Narration, pictures and music are original to each episode.
- **Third-party code and fonts:** see `THIRD_PARTY_NOTICES.md` at the repository root.
