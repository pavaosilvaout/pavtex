#!/bin/bash
# Full render in 4 chunks (720x1280 internal buffer, no MSAA, 1080x1920 output), then concat + mux the mix.
cd "$(dirname "$0")/.."
export CH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome
PROPS='{"scale":1,"post":{"dpr":0.6667,"msaa":0}}'
mkdir -p out/final
for r in 0-419 420-839 840-1259 1260-1679; do
  [ -f out/final/part_$r.mp4 ] && continue
  npx remotion render src/index.ts TrulusioEp1 out/final/part_$r.tmp.mp4 --frames=$r --browser-executable=$CH --gl=swangle \
    --concurrency=2 --timeout=300000 --codec h264 --crf 16 --props="$PROPS" --log=error && mv out/final/part_$r.tmp.mp4 out/final/part_$r.mp4
  echo "chunk $r done $(date +%T)"
done
printf "file 'part_0-419.mp4'\nfile 'part_420-839.mp4'\nfile 'part_840-1259.mp4'\nfile 'part_1260-1679.mp4'\n" > out/final/list.txt
ffmpeg -v error -y -f concat -safe 0 -i out/final/list.txt -map 0:v:0 -c copy out/final/video_silent.mp4
ffmpeg -v error -y -i out/final/video_silent.mp4 -i ../audio_out/mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 256k -af loudnorm=I=-14:TP=-1.5:LRA=11 -shortest out/final/trulusio_ep1.mp4
echo ALLDONE
