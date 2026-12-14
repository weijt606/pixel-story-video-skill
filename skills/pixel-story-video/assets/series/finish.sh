#!/bin/zsh
# check, render, encode the share version, delete the intermediate, make a contact sheet:  ./finish.sh ep41-slug
# Run from the series folder. Heavy steps go through the render lock so parallel episodes take turns.
set -e; setopt null_glob
d=${1%/}; S=$(cd "$(dirname "$0")" && pwd); cd "$S/$d"
pre=$(python3 -c "import json;print(json.load(open('../series.json')).get('prefix','pixel-story'))")
HF=$(python3 -c "import json;print(json.load(open('../series.json')).get('hyperframes','hyperframes@0.8.168'))")
rm -f -- cover.html cover-v.html                                 # leftover cover pages make check fail (multiple root compositions)
python3 ../locked.py render npx --yes $HF check
v=output/$pre-$d-v1-landscape.mp4; s=output/$pre-$d-share.mp4
python3 ../locked.py render npx --yes $HF render -o $v --quiet
ffmpeg -v error -y -i $v -c:v libx264 -b:v 2M -maxrate 3M -bufsize 4M -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart $s
rm -f $v
cd "$S"; ./sheet.sh $d
