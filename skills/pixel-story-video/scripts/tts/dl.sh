#!/bin/sh
# Download the IndexTTS-2 weights file by file, resuming until each file's size matches the server.
# Run inside the tts/ folder:  sh dl.sh            (from huggingface.co)
#                              HF_HOST=https://hf-mirror.com sh dl.sh   (a mirror, if huggingface.co is slow or blocked)
# The weights are under the bilibili Model Use License (LICENSE_ZH.txt, downloaded alongside): read it before use.
H=${HF_HOST:-https://huggingface.co}
get() { repo=$1; f=$2; dst=$3/$f; mkdir -p "$(dirname "$dst")"
  want=$(curl -sIL --max-time 30 "$H/$repo/resolve/main/$f" | tr -d '\r' | awk 'tolower($1)=="content-length:"{v=$2} END{print v}')
  n=0; while [ "$(stat -f%z "$dst" 2>/dev/null || stat -c%s "$dst" 2>/dev/null || echo 0)" -lt "${want:-1}" ] && [ $n -lt 200 ]; do
    curl -sL -C - --connect-timeout 20 --speed-limit 2000 --speed-time 40 -o "$dst" "$H/$repo/resolve/main/$f"; n=$((n+1)); sleep 1; done
  echo "$f $(stat -f%z "$dst" 2>/dev/null || stat -c%s "$dst") / $want"; }
for f in config.yaml bpe.model feat1.pt feat2.pt wav2vec2bert_stats.pt s2mel.pth gpt.pth \
  qwen0.6bemo4-merge/added_tokens.json qwen0.6bemo4-merge/chat_template.jinja qwen0.6bemo4-merge/config.json \
  qwen0.6bemo4-merge/generation_config.json qwen0.6bemo4-merge/merges.txt qwen0.6bemo4-merge/model.safetensors \
  qwen0.6bemo4-merge/special_tokens_map.json qwen0.6bemo4-merge/tokenizer.json qwen0.6bemo4-merge/tokenizer_config.json \
  qwen0.6bemo4-merge/vocab.json LICENSE_ZH.txt; do get IndexTeam/IndexTTS-2 $f weights/indexTTS-2; done
