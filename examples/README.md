# Examples

Example specs: the input to `new_episode.py`. The field-by-field reference is [`spec.md`](../skills/pixel-story-video/references/spec.md).

| File | What it shows |
|---|---|
| [`specs/wangyue.json`](./specs/wangyue.json) | 杜甫《望岳》, the script of a released episode: hook, story, eight 原文 lines with stand-ins and inline pinyin, place tags, the score's swell and the cover block |
| [`specs/woxin.json`](./specs/woxin.json) | 卧薪尝胆: a short story without an original text (`"poem": []`) |

To try one:

```bash
python3 skills/pixel-story-video/scripts/init_series.py /tmp/demo --name 像素故事 --prefix pixel-story
python3 skills/pixel-story-video/scripts/new_episode.py /tmp/demo examples/specs/woxin.json
```

That scaffolds and builds the episode with estimated timings. Voice, picture, score, render and covers follow the workflow in [`SKILL.md`](../skills/pixel-story-video/SKILL.md).

The complete source of two finished episodes is in [`skills/pixel-story-video/assets/examples/`](../skills/pixel-story-video/assets/examples/).
