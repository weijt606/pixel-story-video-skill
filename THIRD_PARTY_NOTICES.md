# Third-party notices

## Bundled in this repository

| Component | Where | Licence |
|---|---|---|
| Fusion Pixel Font (12px, zh_hans), © 2022 TakWolf, https://github.com/TakWolf/fusion-pixel-font | `skills/pixel-story-video/assets/template/assets/fonts/FusionPixel12-zh_hans.woff2` | SIL Open Font License 1.1 (full text in `OFL-FusionPixel.txt` next to the font). The unmodified upstream release file, renamed only. Fusion Pixel merges glyphs from Ark Pixel (© TakWolf, OFL 1.1), Cubic 11 (free licence) and Galmuri (© Lee Minseo, OFL 1.1); their licences are in `fonts/LICENSES/` |

Everything else in this repository is original and under the MIT licence in `LICENSE`: scripts, engine, templates,
example episodes and the synthesised-music library.

## Used at run time, not bundled

Each user installs or downloads these. Their licences apply to that use.

| Component | How it is used | Licence |
|---|---|---|
| HyperFrames (`hyperframes` on npm, HeyGen) | check, snapshot and render through `npx` | Apache-2.0 |
| GSAP | loaded from the jsDelivr CDN by the composition page | GSAP Standard "No Charge" License (gsap.com/standard-license) |
| IndexTTS-2 weights (bilibili, IndexTeam/IndexTTS-2) | narration | bilibili 模型使用许可协议: free; a commercial licence is needed above 100M MAU or 100M RMB annual revenue; see `references/setup.md` § compliance |
| mlx-indextts (solar2ain/mlx-indextts) | runs IndexTTS-2 on Apple MLX | MIT |
| Kokoro-82M voices and kokoro-onnx, misaki | synthetic reference timbres for the narrator | Apache-2.0 |
| whisper.cpp and the Whisper large-v3-turbo model | transcribing takes back for the pronunciation check | MIT |
| FFmpeg | encoding, cropping, contact sheets | LGPL/GPL (system install) |
| pypinyin, numpy, soundfile | voice check and audio | MIT, BSD-3-Clause, BSD-3-Clause |

No model weights, voices or third-party audio are included in this repository.
