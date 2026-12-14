# Storytelling: choosing, hooking, writing the narration

## Choosing what to make

- **High-profile texts.** The user wants poems and stories people already half-know: the ones in textbooks, on 中秋 cards,
  quoted in films. The video's job is to make a familiar line land again. Obscure texts don't travel.
- **Vary the themes inside a batch.** Don't make three about homesickness. Cover:
  - ambition, friendship across distance, love and loss, homesickness;
  - resilience after failure, seeing things differently, a quiet life, old age, patriotism (sparingly).
  - Mix eras (唐, 宋, 元曲, 清) and authors.
- **Avoid repeats.** List what the series has: `ls <series>`, and the titles in `ep*/episode.json` (an older series may list them in
  its `make_covers.py`).
- **Beyond poems** the same format works:
  - a 成语 with its classical source as the 原文 (卧薪尝胆, 破釜沉舟);
  - a historical moment around one famous line (出师表 lines, 史记 sentences);
  - a legend (嫦娥, 牛郎织女).
  - Keep the 原文 short: four to twelve lines.

## The hook: a named modern event or phenomenon

The first 10–15 seconds show something from today that viewers recognise instantly. They are drawn in the same pixel
style, the narration names them, and they connect to the text by an object, a phrase or a feeling. Then a match cut
carries the picture into the past.

Hooks that worked:

| Text | Hook | Match cut |
|---|---|---|
| 水调歌头 | the 天宫 space station; 嫦娥 and 玉兔 on the moon | the moon held still while the camera tilts down to 苏轼 on his terrace |
| 将进酒 | the film 长安三万里 (1.8 billion yuan), audiences reciting along | the cinema screen becomes old 李白 |
| 赋得古原草送别 | big-city rent, "居大不易" | the skyline dissolves into 长安's walls |
| 望岳 | young people night-climbing 泰山 for the sunrise | the mountain silhouette holds while 2020s dawn turns into 736 daylight |
| 送柴侍御 | 2020 aid boxes printed with 山川异域，风月同天, and the reply 青山一道同云雨 | the moon over the sea becomes the moon over 龙标's river |
| 泊船瓜洲 | 春运: billions of trips home | the train window becomes the boat window |

What makes a hook work:
- **Specific and named:** a film, a place, a year, a number. Not "你有没有过这样的时候……". That generic form was
  replaced on purpose.
- **The link is real:** the line was printed on the boxes; the film recites the poem; the space station is named after
  the palace in the moon.
- **An open question it raises** that the story answers: "可你知道吗？写这首诗的时候，正是李白最失意的时候。"
- **Facts must be true.** Check dates, numbers and who said what. When a story is a legend (顾况 teasing 白居易's
  name, the ten drafts of 绿), say 据说.
- **Draw without logos, real packaging text or real faces.** Use stylised crowds, made-up glyphs and generic vehicles.

## The story (the ep20 model)

ep20 《江南逢李龟年》 is the episode the user singled out as the model. Its shape:
1. **Hook:** a question from life: meeting someone from your childhood, decades later, far from home.
2. **Who they were:** concrete details. 李龟年 was the most famous singer of the 盛唐; 杜甫 was fourteen and heard him at
   the prince's banquets.
3. **What happened:** the 安史之乱. 长安 fell; 杜甫's youngest son starved; the singer sang for strangers.
4. **The 原文, in its moment:** forty years later, in 长沙, old and ill, they meet. Each line is recited, then said again
   plainly, and the narration shows what it carries ("可花，正在落。我们，又见面了。").
5. **What the poem leaves unsaid:** "那个盛世，那些流亡，那些死去的人，他一个字都没有提。" Then the plain fact of
   what came after: 杜甫 died on that boat that winter.
6. **感悟:** two quiet sentences, not a moral lecture: "最重的话，往往说得最轻。一句又见面了，就是半辈子。"

## Writing the narration

- Short spoken phrases, with commas where a person breathes. Write for the ear: 那一年，他四十一岁，在山东密州做官。
- Concrete nouns and numbers over adjectives. Ages, years, distances, what someone ate, lost or carried.
- Let the 原文 speak first, then explain it in one line, in today's words. Don't gloss every character.
- Turn the story once: a reveal ("可你注意，题目叫望岳。他没有爬上去。"), an irony, or the thing nobody says.
- The 感悟 is the viewer's takeaway in 2 short sentences, under about 26 characters each, calm and warm. Avoid
  slogans, "我们要……" and exclamation marks.
- No episode numbers, no "关注我", no platform talk.

## Polyphones and the voice check

IndexTTS reads characters by its own guess, so polyphones in the 原文 are the usual failure (曾 céng/zēng, 还 huán/hái,
重 chóng/zhòng, 朝 zhāo/cháo, 将 qiāng/jiāng, 为 wèi/wéi, 了 liǎo/le, 觉 jué/jiào, 夫 fú/fū, 应 yīng/yìng, 数 shǔ/shù).

1. **Stand-in character.** Put a character with the right reading in the *spoken* text only, and declare it in `fix` as
   `[stand-in, original]`. Examples:
   - 层 for 曾 (céng), 环 for 还 (huán), 虫 for 重 (chóng), 招 for 朝 (zhāo);
   - 枪 for 将 (qiāng), 位 for 为 (wèi), 决 for 觉 (jué), 扶 for 夫 (fú), 英 for 应 (yīng), 字 for 眦 (zì).
   - The stand-in must not appear anywhere in the narration, because the check maps it back everywhere.
2. **Inline pinyin**, when no stand-in reads right (了 liǎo): write `青未liao3` in the spoken text. The voice check
   treats the token as that syllable.
3. **Judge BAD lines before regenerating.** Whisper often mishears homophones and the check then reports BAD:
   - 抗疫 heard as 抗议, 何曾 as 合层, 凌 as 灵;
   - numbers, 长 read as zhǎng, names (刘禹锡 heard as 刘雨昕).

   If the mishearing is a homophone of the right reading, keep the take and list the line for the user to check by
   ear. Regenerate only when the reading itself is wrong, which shows as a different syllable.

## Titles and tags (part of the delivery)

Give these for each episode, in this format:

**一、作者《诗名》**
- 标题: the hook plus the turn, as a question or contrast, under about 30 characters. Example: "半夜爬泰山的年轻人，在山顶念的那句诗，是一个落榜生写的"
- 备选标题:
  - another angle;
  - the famous line plus a twist.
- 标签: #诗名 #作者 #名句 #钩子事件 … #古诗词 #像素艺术 #国风 #诗词里的中国 (about 10)

No series name with a number, and no "第X首".
