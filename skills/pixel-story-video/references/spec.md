# The episode spec (input to new_episode.py)

A JSON file. `new_episode.py` validates it, then copies it into the episode as `episode.json`. Later you add `cover` and,
optionally, `music` to that copy.

```json
{
 "n": 38, "slug": "wangyue", "title": "望岳", "by": "唐·杜甫",
 "voice": "zm_yunjian",
 "hook": ["半夜爬泰山", "只为看日出"],
 "fix": [["扶", "夫"], ["层", "曾"], ["字", "眦"]],
 "tags": [["a2", "a3", "洛阳", 300, 200], ["a4", "b1", "泰山", 1300, 200]],
 "poem": [["岱宗夫如何", "岱宗，扶如何？", "？"], ["齐鲁青未了", "齐鲁，青未liao3。", "。"], "…"],
 "lines": [
  ["h1", "每年夏天的夜里，泰山的山道上，挤满了打着手电的年轻人。", "n"],
  ["h2", "他们半夜出发，爬上好几个小时，裹着租来的军大衣，等日出。", "n"],
  ["a1", "写这句诗的人，是二十四岁的杜甫。", "n"],
  ["p1", "", "pw"], ["p2", "", "pw"],
  ["b1", "泰山啊，你到底有多高多大？从齐到鲁，青青的山色，望不到头。", "w"],
  "…",
  ["g1", "还没登顶的时候，说一句会当凌绝顶，不算狂。", "g"],
  ["g2", "那是年轻的心，先替双脚，走到了山顶。", "g"]
 ],
 "music": {"key": "D", "swell": "p7"},
 "cover": {"size": 300, "tx": 1300, "draw": "…", "vdraw": "…"}
}
```

## Fields

- **n, slug:** the folder becomes `epNN-slug`. Use the next free number in the series and a short pinyin slug.
  The number is internal only: it never appears on screen.
- **title, by:** shown on the end card and the covers. `by` is "朝代·作者" for a poem. For a story it can be the source
  ("《史记》", "成语故事") or empty.
- **voice:** a reference timbre in `<series>/tts/refs/`. These are synthetic Kokoro voices; zm_yunjian is the series
  narrator.
- **hook:** one or two short lines, at most about 8 and 12 characters. They appear big over the first shot and disappear
  when the second phrase starts. Name the thing: "半夜爬泰山 / 只为看日出", "山川异域 / 风月同天", "春运 / 几十亿人次回家".
- **fix:** polyphone stand-ins, as `[spoken stand-in, original]`. See storytelling.md § polyphones.
- **tags:** place or name labels, as `[from id, to id, text, x, y]`.
  - x, y are 1920x1080 pixels. 300,200 is top left; 1300,200 is top right; 1250,330 sits under a face.
  - A tag shows from 0.3 s after its first id starts until just before its second id starts.
  - Use one tag the first time each place or person appears.
- **poem:** the 原文 lines, as `[shown, spoken, end punctuation]`.
  - **shown** is the line as printed, without its final punctuation.
  - **spoken** adds commas at the recitation pauses (岱宗，扶如何？) and the polyphone stand-ins or inline pinyin.
  - Order matters: line k becomes phrase id `pk`.
  - May be `[]` for a story with no source text. The end card then shows only the title.
- **lines:** the whole script in order, as `[id, text, emotion]`.
  - **Ids:** `h*` hook, then story sections `a*`, `b*`, `c*`, `d*`, `e*`, `f*` (a letter per section, numbered within it),
    `p1..pN` for the 原文 (text left `""`; it comes from `poem`), and `g1`, `g2` last.
  - Split a long phrase into extra ids such as `a4b`.
  - **Text:** at most 34 characters on screen (the final 。，！： is dropped), so the subtitle fits one line. Punctuation drives the pacing:
    - a phrase ending in `，` or `：` is spoken in one breath with the next one and cut at the pause;
    - `。` or `？` ends a sentence.
  - Write numbers in Chinese characters (二零二三年, 一千二百多年前, 十八亿); digits read inconsistently.
  - **Emotion:**
    - narration: `n` neutral, `w` warm, `j` joyful, `s` surprised, `l` low, `d` sad, `a` stern, `h` heroic;
    - the 感悟: `g`;
    - 原文 lines: `pw` warm, `pl` low, `pd` sad, `pj` joyful, `ph` soaring. These are recited at 0.78–0.84× speed.
- **music** (optional, used by the template score):
  - `key`: the tonic letter of a major key, one of C D E F G A;
  - `swell`: the id where the score swells, by default the last 原文 line.
- **cover** (added after the render): see picture.md § covers.

## Length guide

- Narration: about 400–600 characters for 110–180 s.
- Hook: 4–5 phrases.
- Story before the 原文: 4–8 phrases.
- One narration phrase between each one or two 原文 lines, saying what the line means in plain words (not a
  translation of every character) and what it reveals about the person.
- Unsaid / afterwards: 3–5 phrases.
- 感悟: exactly 2.
