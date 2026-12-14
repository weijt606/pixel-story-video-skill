---
name: pixel-story-video
description: 生成像素故事视频 — make narrated pixel-art story videos in Chinese (像素诗词 / 像素故事), one finished episode at a time or a batch in parallel. Each episode opens on a recognisable modern hook, tells the real story behind a poem, idiom, historical moment or legend in hand-drawn 640x360 pixel art, recites the 原文 with typed-in lines, ends on a 感悟 card, and ships as one share MP4 plus three covers (landscape, 9:16, 3:4), with an original synthesized score and IndexTTS-2 narration. Use this skill whenever the user asks for 像素诗词, 像素故事, a pixel-art poem or story video, "再做几首/几期", a new episode of an existing pixel series, covers or titles/tags for such videos, or wants a Chinese classical poem, 成语 or history story turned into a short video for Douyin/Bilibili/视频号, even if they don't say "pixel".
license: MIT
compatibility: macOS on Apple silicon (IndexTTS-2 runs on MLX), Node 18+, ffmpeg, whisper.cpp; see references/setup.md
metadata:
  version: 1.0.1
  language_support: [zh]
  tools: [Read, Edit, Write, Grep, Glob, Bash]
---

# 像素故事 · pixel story videos

An episode is a 1.5–3 minute landscape video (1920x1080, shown from a 640x360 hand-drawn pixel buffer): a narrator tells a
real story, the picture is drawn frame by frame in JavaScript, the score is synthesized note by note, and everything is
rendered with HyperFrames. Nothing is sampled, licensed or traced: no real person's voice, no existing tune, no real logos.

The format was refined over 40 episodes of a real series and the feedback of its owner. Each rule below has a reason, and
breaking one usually means redoing the episode. If the user states different preferences, theirs win.

## What "done" means (the deliverable)

For each episode, `<series>/epNN-slug/output/` holds exactly:
- `<prefix>-epNN-slug-share.mp4` (H.264 2 Mbit/s + AAC, faststart: the one file the user uploads),
- `cover-epNN-landscape.png`, `cover-epNN-douyin-9x16.png`, `cover-epNN-douyin-3x4.png`.

The intermediate v1-landscape render is deleted after the share encode. An episode reported without covers is not done.
Look at every cover image yourself before reporting.

Then report, in Chinese:
- for each episode: duration and file path;
- what the hook is and how it cuts to the story;
- the lines to check by ear (Whisper BAD lines you judged false alarms, polyphones fixed with inline pinyin);
- that the music was checked by measurement only, not by listening;
- titles and tags, per episode:
  - 标题: one hook-style title;
  - 备选标题: two alternatives;
  - 标签: about ten #tags.
  Never put "第X首" or any episode number in titles, covers or cards: episodes are often published out of order.

## Workflow

Paths: `SK` is this skill's folder. The series folder holds shared tools and the episodes (for example
`~/videos/series-pixel-poems`). If the user already has one, work inside it. Check that it has
`series.json`, `finish.sh` and `covers.py`; if they're missing, run `init_series.py` on it to add them.

1. **Machine and series.** For a new series, run
   `python3 $SK/scripts/init_series.py <series> --name 像素诗词 --seal '像素<br />诗词' --prefix pixel-poems --tts <tts dir>`.
   It copies the tools, writes `series.json` and checks the machine (ffmpeg, node, whisper, the TTS venv and models, Chrome,
   disk). Fix anything MISSING with `references/setup.md` before going on. Free disk matters: a render needs about 3 GB.
2. **Choose the stories and hooks.** Read `references/storytelling.md`. Pick high-profile texts, vary the themes, avoid
   anything already made (list the `ep*/episode.json` titles; older series may keep them in a `make_covers.py`), and give each
   one a named modern hook. For a batch, decide all of them first.
3. **Write the spec** (`references/spec.md`):
   - the narration script, phrase by phrase, with ids and emotions;
   - the 原文 lines, with spoken stand-ins for polyphones;
   - the hook text and the place tags;
   - the next free episode number.

   Then run `python3 $SK/scripts/new_episode.py <series> spec.json`. It validates the script (line length, stand-ins,
   ids, no episode numbers), writes the episode folder and builds once with estimated timings.
4. **Voice** (GPU, one at a time, runs in the background for several minutes per episode):
   `cd <ep> && python3 ../locked.py gpu ../tts/.venv/bin/python scripts/gen_voice_v2.py > voice/gen.log 2>&1`.
   For a batch, run the episodes one after another in a single background shell loop.
   - Read the BAD lines at the end of `voice/gen.log`.
   - Judge each one (`references/storytelling.md` § polyphones). Redo a line with
     `... gen_voice_v2.py zm_yunjian p2` after fixing its spoken text.
   - Never loop forever on a false alarm: note it for the user to check by ear.
5. **Picture** (`references/picture.md`). Write `src/world.js` (palette, places), `src/scenes.js` (one draw function per
   place, plus `drawFace` with a `vgrad(-240, …)` background for the cover) and the `SHOTS` cut list in `src/main.js`.
   - Start from the template placeholders.
   - Look at `$SK/assets/examples/ep20-jiangnan` (the model episode) and `ep38-wangyue` (a modern-hook episode) for
     the level of craft expected.
   - Work before the voice exists: `python3 scripts/build.py` uses estimated timings.
   - Test with `node ../_jstest.js <ep>` (fast JS errors).
   - Then take frames through the render lock:
     `python3 ../locked.py render npx --yes hyperframes@0.8.168 snapshot --at 3,20,60 --no-end`, and look at them.
6. **Music and sound** (`references/sound.md`). Once `voice/timings.json` exists, rewrite `scripts/make_music.py` for the
   episode's scenes: the template is a working default, not the final score. Fill in the SOUND DESIGN block of
   `scripts/make_sound.py`. Then run `../tts/.venv/bin/python scripts/build.py --audio`. It needs that python, because
   make_sound needs soundfile.
7. **Render**: from the series folder, `./finish.sh epNN-slug`. This runs check, render (through the lock), the share
   encode, deletes v1 and makes the contact sheet `epNN-slug/snap/acc/sheet.png`. Look at the sheet. Fix and re-run if a
   frame is wrong: text overlapping a face, a black band, an empty shot.
8. **Covers**:
   - Add a `"cover"` block to `episode.json` (`references/picture.md` § covers), then run
     `python3 covers.py epNN-slug` from the series folder.
   - Look at the landscape and the 9:16 cover.
   - Check the face sits clear of the title, there's no black band at the top, and the title isn't clipped. Fix and re-run.
9. **Report** as described under "What done means". Remind the user that the narration is AI-synthesised: in mainland
   China the 《人工智能生成合成内容标识办法》 requires AI-generated audio/video to be labelled, so tick the platform's
   "AI 生成内容" declaration when publishing, and give them the one-line description disclaimer that the IndexTTS-2
   licence asks for (both in references/setup.md § compliance).

### Batches: one agent per episode

For several episodes:
1. Scaffold all of them yourself and start one background voice loop.
2. If your agent can run sub-agents (Claude Code forks, for example), give each episode to its own sub-agent working in
   parallel; otherwise do steps 5–7 for one episode after another. A sub-agent's brief names:
   - the episode and its hook;
   - the steps 5–7 above;
   - to wait for `voice/timings.json`, re-checking it if the wait dies, and not to stall;
   - to delete the v1 file;
   - not to make covers, but to report the exact landscape and 9:16 `drawFace` calls for the cover.
3. Make the covers yourself when each agent reports. That keeps all the cover entries in one place and lets you look at
   every image.

The `locked.py` gpu/render locks make parallel episodes take turns on the heavy steps. Watch the disk: three renders at
once can eat 10 GB. `uv cache prune` and Chrome's cache folders are safe places to free space; never delete the user's
files.

## The shape of an episode (ep20 model)

| Section | ids | Time | What happens |
|---|---|---|---|
| Hook | h1–h5 | ~10–15 s | A named modern event or phenomenon in pixel art. Big hook text on screen. A match cut (shape, moon or window held still) into the past. |
| Story | a, b, c… | — | The real human story: who, when, what was at stake. Concrete details: ages, places, what they lost. Place tags at the first scene in each place. |
| 原文 | p1…pN | — | Recited slowly, typed in at the top of the screen, interleaved with plain-language narration that says what each line means and why it hurts. |
| Unsaid | d–f | — | What the text leaves out, and what happened to the person afterwards. Return to today. |
| 感悟 | g1, g2 | — | Two calm sentences on a card. Then a 5-second end card with the 原文 in vertical columns, the title, author and seal. |

Target 100–180 s. A 4-line poem is about 110–130 s; a long ci is 150–180 s.

## Things that went wrong before, so they don't again

- **Episode numbers** anywhere: on the end card, covers or titles. Never.
- **Covers missing** at report time. Covers are part of done.
- **Black band on the 9:16 cover:** a face background starting its `vgrad` at -80 instead of -240.
- **Title clipped on the 9:16 cover:** 4-character titles need size 240; covers.py caps it automatically.
- **Leftover `cover*.html` makes `hyperframes check` fail** with multiple root compositions. covers.py deletes them;
  finish.sh does too.
- **Subtitles longer than 34 characters overflow the screen.** Split the phrase into two ids (`a4`, `a4b`).
- **A stand-in character also used in the narration.** The voice check maps it back everywhere, which causes false BADs.
- **Drums and a heroic score** on a quiet poem. The default is 柔和、悠扬 (soft and lilting); drums only when the user
  asks for 豪迈.
- **Generic hooks** ("你有没有……"). Hooks must name something specific and recognisable.
- **Real text, logos or packaging drawn into the picture.** Use `glyph()` made-up characters; draw an aid box or a
  train, not a brand.
- **A sub-agent stalls** waiting on a dead background wait. Tell sub-agents to re-check the file and continue; resume a stalled
  one (in Claude Code, with SendMessage).
