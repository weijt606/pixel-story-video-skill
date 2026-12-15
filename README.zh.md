# pixel-story-video-skill

![用这个 skill 做出的三张横版封面，像素风诗人肖像配竖排诗题：《将进酒》李白（老年，月下）、《望岳》杜甫（白天的泰山）、《泊船瓜洲》王安石（月下江面）](./assets/covers-banner-zh.png)

[![English](https://img.shields.io/badge/README-English-1f6feb?style=flat-square)](./README.md)
[![中文](https://img.shields.io/badge/README-%E4%B8%AD%E6%96%87-15803d?style=flat-square)](./README.zh.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-111111?style=flat-square)](./LICENSE)
[![Skill version](https://img.shields.io/badge/skill-1.0.2-orange?style=flat-square)](./CHANGELOG.md)
[![selftest](https://img.shields.io/github/actions/workflow/status/weijt606/pixel-story-video-skill/selftest.yml?branch=main&label=selftest&style=flat-square)](./.github/workflows/selftest.yml)

> This README comes in two languages: **[English](./README.md)** (the default) and **中文** (this page). Use the badges above to switch.

> **目标只有一个：用两分钟像素画，让一千年前的一句话重新打动人。**

这是一个 agent 技能，用来做带旁白的中文像素风故事视频。古诗词、成语、历史片段、传说都能做。

每一期的结构都一样：

1. 用一个大家都认得的现代事件开场，比如夜爬泰山、二〇二〇年印着「山川异域，风月同天」的物资箱、春运回家潮。
2. 一个匹配剪辑把画面带回古代，讲那个真实的人、当时的处境。
3. 朗读原文，原文一句句打在画面上。
4. 讲出原文没说出口的部分。
5. 最后一张安静的「感悟」卡收尾。

交付物是一个可以直接上传的 MP4（1920×1080），以及横版、9:16、3:4 三张封面。

![《望岳》一期的八帧：夜爬泰山的头灯沿山路蜿蜒而上、日出时的泰山、少年杜甫站在山脚、阳光下的山景、云海上的杜甫、晚年的杜甫、今天夜爬泰山的年轻人，以及竖排全诗的片尾卡](./assets/contact-sheet-wangyue-zh.jpg)

<sub>真实成片：杜甫《望岳》（123 秒），用本 skill 制作。稿子见 [`examples/specs/wangyue.json`](./examples/specs/wangyue.json)。</sub>

所有内容都不用素材、不用授权、不描摹：

- **画面：** 用 JavaScript 在 640×360 的缓冲区里逐帧绘制。
- **配乐：** 用 Python 逐个音符合成，乐器有钢琴、弦乐、二胡、箫、古筝、八音盒。
- **旁白：** IndexTTS-2 配音，参考音色是合成的，不克隆任何真人的声音。每一句都用 Whisper 转写回来，逐个音节核对，多音字也在内。
- **渲染：** 用 [HyperFrames](https://www.npmjs.com/package/hyperframes)。

这套格式是在一个四十期的系列（像素诗词）里打磨出来的，其中两期作为完整示例随仓库提供。

## 快速上手

这个 skill 是一个文件夹，里面是 markdown 规则加脚本（`SKILL.md`、`references/`、`scripts/`、`assets/`），用的是开放的 Agent Skills 格式。只要 agent 能读文件、能执行命令、能看图，就能用。

**Claude Code，一步装好：**

```text
/plugin install pixel-story-video --marketplace weijt606/pixel-story-video-skill
```

装好后输入 `/pixel-story-video`，或者直接说「做一期像素诗词，讲《静夜思》」「再做三首」「把卧薪尝胆做成像素故事」。

**Codex、Cursor、Gemini CLI 等其他 agent，用 GitHub CLI 一步装好**（需要 gh 2.90 及以上）：

```bash
gh skill install weijt606/pixel-story-video-skill pixel-story-video --agent codex --scope user
```

把 `codex` 换成 `cursor`、`gemini-cli`、`claude-code`、`opencode`，或 `gh skill install --help` 里列出的其他名字即可。

**手动安装：** 克隆仓库，把 `skills/pixel-story-video/` 复制到你的 agent 读取 skill 的目录（Claude Code 是 `~/.claude/skills/pixel-story-video/`）。

**然后配置一次本机环境。** 第一次运行时会自动检查，缺什么见 [`references/setup.md`](./skills/pixel-story-video/references/setup.md)。需要：

- 一台 Apple Silicon 的 Mac（旁白跑在 MLX 上）；
- Node 18+、ffmpeg、whisper.cpp；
- IndexTTS-2 的模型权重，需要自己下载并转换；
- 磁盘：每渲染一期约 3 GB 空闲空间。

目前只在 Claude Code 上完整跑通过。其他 agent 用的是同一套文件，理论上可用，但还没实测；遇到问题欢迎提 issue。

## 一次完整运行

1. **选题和开场钩子。** 选大家熟悉的作品，题材要有变化，每一期都要有一个点得出名字的现代事件。详见 [`storytelling.md`](./skills/pixel-story-video/references/storytelling.md)。
2. **写稿子。** 稿子里包括：逐句的旁白，每句带一个情绪；原文，多音字写上替身读音；开场大字；地名标签。`new_episode.py` 会先检查稿子，再生成这一期的工程。详见 [`spec.md`](./skills/pixel-story-video/references/spec.md)。
3. **配音。** IndexTTS-2 把每句话一口气读完，再按停顿切开，然后用 Whisper 核对读音。
4. **画面。** agent 对着旁白的时间点画场景、画人物脸部、排镜头，画完再抽帧检查。
5. **配乐和混音。** 每期一段原创主题，默认柔和、悠扬、不用鼓。音量按实测响度压在人声下面。
6. **渲染。** `finish.sh` 依次做检查、渲染、压分享版、出联系表；`covers.py` 画三张封面。

批量做的时候，支持子代理的 agent 可以每期交给一个子代理并行做。显卡和渲染器有锁，各期会排队轮流用。

## 示例

| 稿子 | 演示内容 |
|---|---|
| [`examples/specs/wangyue.json`](./examples/specs/wangyue.json) | 杜甫《望岳》：八句诗；多音字用替身字（扶读夫、层读曾）；「了」用行内拼音读 liǎo；地名标签、配乐高潮位置、封面设置 |
| [`examples/specs/woxin.json`](./examples/specs/woxin.json) | 卧薪尝胆：没有原文的故事，片尾卡只显示标题 |

两期的完整工程源码（画面代码和配乐都在内）放在 [`skills/pixel-story-video/assets/examples/`](./skills/pixel-story-video/assets/examples/)：

- `ep20-jiangnan`：杜甫《江南逢李龟年》，范本期；
- `ep38-wangyue`：用现代事件开场的一期。

## 仓库结构

```text
.claude-plugin/
  plugin.json, marketplace.json      # Claude Code 插件清单
skills/
  pixel-story-video/
    SKILL.md                         # 流程、交付标准、踩过的坑
    references/                      # 稿子格式、选题、画面、声音、环境与合规
    scripts/
      init_series.py                 # 新建系列文件夹，检查本机环境
      new_episode.py                 # 检查稿子，生成一期工程
      tts/                           # 权重下载脚本、合成参考音色
    assets/
      series/                        # 每个系列共用的工具：锁、配乐库、finish.sh、covers.py
      template/                      # 单期模板：像素引擎、页面外壳、构建、配音、配乐、混音
      examples/                      # 两期完整工程，供参考
examples/specs/                      # 稿子示例
scripts/selftest.sh                  # CI：用示例稿子生成工程，无界面跑一遍画面代码
assets/                              # 本 README 用到的图片
```

## 致谢与参考

这个 skill 只是在别人的成果上加了一层规则和脚本。感谢：

- [HyperFrames](https://www.npmjs.com/package/hyperframes)，HeyGen 出品（Apache-2.0）：把网页渲染成视频
- [IndexTTS-2](https://github.com/index-tts/index-tts)，bilibili IndexTeam 出品（bilibili 模型使用许可协议）：可控制情绪的旁白配音
- [mlx-indextts](https://github.com/solar2ain/mlx-indextts)（MIT）：让 IndexTTS 跑在 Apple MLX 上
- [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M)、[kokoro-onnx](https://github.com/thewh1teagle/kokoro-onnx)、[misaki](https://github.com/hexgrad/misaki)（Apache-2.0）：生成合成参考音色
- [whisper.cpp](https://github.com/ggerganov/whisper.cpp)（MIT）：核对读音
- [Fusion Pixel 字体](https://github.com/TakWolf/fusion-pixel-font)，TakWolf 制作（SIL OFL 1.1）：画面上唯一用到的字体，随许可文本一起附带
- [GSAP](https://gsap.com)（Standard "No Charge" License）：页面时间轴

完整许可信息见 [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md)。本仓库不包含任何模型权重、音色或第三方音频。

## 合规使用

- **标注 AI 内容。** 旁白是 AI 合成的。《人工智能生成合成内容标识办法》自 2025 年 9 月 1 日起施行，要求 AI 生成的音视频加标识；欧盟《人工智能法》也有类似的透明度义务。发布时请勾选平台的 AI 内容声明（抖音、B站、视频号等都有），或在简介里写明。skill 每次做完都会提醒。
- **模型许可声明。** IndexTTS-2 的许可协议把用模型输出创作的作品算作衍生品，发布衍生品时要声明与原权利人无关、原权利人不背书。在每期视频的简介里加一句即可，同时也起到 AI 标识的作用：
  > 旁白由 AI（IndexTTS-2）合成。本作品对原模型所作的任何改动与原模型原始权利人无关，原始权利人对本作品不背书、不担保、不承担责任。
- **声音。** 旁白音色是合成的。未经本人同意，不要换成真人的录音。
- **事实。** 开场只用公开报道过的事实，传说类内容标「据说」。IndexTTS-2 的许可协议也禁止用它生成虚假信息。
- **画面。** 开场画的都是通用的像素造型，不出现商标、真实包装上的文字，也不画能认出来的真人。
- **模型许可。** IndexTTS-2 的权重按其许可协议可以免费使用；月活超过 1 亿或年收入超过 1 亿人民币时，需要向 bilibili 另外申请商用许可。权重里附带的 `LICENSE_ZH.txt` 请自行阅读。

## 参与贡献

见 [CONTRIBUTING.md](./CONTRIBUTING.md)。欢迎贡献：新的画面技法、效果好的开场钩子、配乐库的新乐器，以及让其他 agent 跑通的修复。

## 许可

代码以 MIT 发布，见 [LICENSE](./LICENSE)。随附的 Fusion Pixel 字体采用 SIL Open Font License 1.1。

## 更新

**1.0.2**：英文 README 改用《小王子》作示例；中文 README 精简配图。

**1.0.1**：补齐字体的组件许可，加入发布视频时用的 IndexTTS-2 声明。

**1.0.0**：首次公开发布。

- 从稿子到分享版 MP4 和封面的完整流程；
- 两期完整示例；
- 不需要显卡、可在 CI 里运行的自检。
- AI 内容标识提醒内置在交付步骤里。

完整历史见 [CHANGELOG.md](./CHANGELOG.md)。
