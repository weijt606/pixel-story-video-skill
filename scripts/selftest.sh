#!/usr/bin/env bash
# Self-test that needs no GPU, voice model or browser: every script parses, the example specs scaffold into
# episodes, each builds with estimated timings, and the picture code runs headless for every frame without errors.
set -euo pipefail
export PYTHONDONTWRITEBYTECODE=1
cd "$(dirname "$0")/.."
SK=skills/pixel-story-video
echo "== python parses"
find . -name '*.py' -not -path './.git/*' -print0 | xargs -0 -n1 python3 -m py_compile
echo "== shell parses"
for f in $(find . -name '*.sh' -not -path './.git/*'); do
  if head -1 "$f" | grep -q zsh; then if command -v zsh > /dev/null; then zsh -n "$f"; else echo "skip $f (zsh not installed)"; fi
  else bash -n "$f"; fi
done
echo "== js parses"
node --check $SK/assets/series/_jstest.js
echo "== scaffold + build + headless frames"
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
python3 $SK/scripts/init_series.py "$T/series" --name 像素诗词 --seal '像素<br />诗词' --prefix pixel-poems > /dev/null
for spec in examples/specs/*.json; do
  python3 $SK/scripts/new_episode.py "$T/series" "$spec"
done
for ep in "$T"/series/ep*/; do
  out=$(node "$T/series/_jstest.js" "$ep"); echo "$(basename "$ep"): $out"; [ "$out" = "no errors" ]
done
echo "== spec validation rejects a bad script"
python3 - "$T" <<'PY'
import json, sys
s = json.load(open('examples/specs/woxin.json', encoding='utf-8')); s['n'] = 99; s['slug'] = 'bad'
s['lines'][0][1] = '像素故事第三期' + '很长' * 20
json.dump(s, open(sys.argv[1] + '/bad.json', 'w', encoding='utf-8'), ensure_ascii=False)
PY
if python3 $SK/scripts/new_episode.py "$T/series" "$T/bad.json" 2>/dev/null; then echo "bad spec was accepted"; exit 1; fi
echo "all good"
