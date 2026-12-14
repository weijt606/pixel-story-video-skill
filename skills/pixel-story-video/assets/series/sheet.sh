#!/bin/zsh
# contact sheet of 16 evenly spaced frames from an episode's share file:  ./sheet.sh ep13-wanglun
d=$1; f=$(ls $d/output/*-share.mp4 | head -1); dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f")
mkdir -p $d/snap/acc; rm -f $d/snap/acc/*.png(N)
for i in {0..15}; do t=$(python3 -c "print(round(0.6 + $i * ($dur - 2.5) / 15, 2))"); ffmpeg -v error -y -ss $t -i "$f" -frames:v 1 -vf scale=640:-1 $d/snap/acc/f$(printf %02d $i).png; done
ffmpeg -v error -y -pattern_type glob -i "$d/snap/acc/f*.png" -vf tile=4x4 $d/snap/acc/sheet.png; echo $d/snap/acc/sheet.png $dur
