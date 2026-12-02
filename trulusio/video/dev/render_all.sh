#!/bin/bash
# Full render: 720x1280 composition, 3 parallel single-tab processes (several tabs in one browser tile the
# frame in headless swangle), then concat, lanczos upscale to 1080x1920 and mux the mix.
cd "$(dirname "$0")/.."
export CH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome
PROPS='{"post":{"msaa":2}}'
mkdir -p out/final
RANGES="0-559 560-1119 1120-1679"
for r in $RANGES; do
  [ -f out/final/part_$r.mp4 ] && continue
  ( npx remotion render src/index.ts TrulusioEp1-720 out/final/part_$r.tmp.mp4 --frames=$r --browser-executable=$CH --gl=swangle \
      --concurrency=1 --timeout=400000 --codec h264 --crf 14 --props="$PROPS" --log=error \
    && mv out/final/part_$r.tmp.mp4 out/final/part_$r.mp4 && echo "part $r done $(date +%T)" ) &
done
wait
for r in $RANGES; do [ -f out/final/part_$r.mp4 ] || { echo "MISSING $r"; exit 1; }; echo "file 'part_$r.mp4'"; done > out/final/list.txt
ffmpeg -v error -y -f concat -safe 0 -i out/final/list.txt -map 0:v:0 -vf "scale=1080:1920:flags=lanczos" -c:v libx264 -crf 16 -preset slow -pix_fmt yuv420p out/final/video_1080.mp4
ffmpeg -v error -y -i out/final/video_1080.mp4 -i ../audio_out/mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 256k -af loudnorm=I=-14:TP=-1.5:LRA=11 -shortest out/final/trulusio_ep1.mp4
echo ALLDONE
