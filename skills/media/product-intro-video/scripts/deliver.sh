#!/usr/bin/env bash
# Gates, renders and delivers an intro video.
#
#   deliver.sh <composition-dir> <product-name> [--skip-check]
#
# 1. `hyperframes check` must pass (lint, runtime, layout, contrast).
# 2. Renders at 30 fps into <work>/render.mp4 (<work> = the composition's parent).
# 3. Encodes H.264 + AAC, faststart, at most 9.5 MB (GitHub's limit for an
#    attached video is 10 MB): CRF 20 first, a two-pass bitrate fit if larger.
# 4. Measures loudness (target −17 to −14 LUFS, true peak ≤ −1 dBTP).
# 5. Writes $VIDEOS_DIR/<product-name>-intro.mp4 (default ~/organizations/videos),
#    plus <work>/poster.jpg and <work>/preview-in-vscode.mp4 (MP3 audio: VS Code
#    plays neither AAC nor FLAC nor Opus).
set -euo pipefail

COMP="${1:?usage: deliver.sh <composition-dir> <product-name> [--skip-check]}"
NAME="${2:?usage: deliver.sh <composition-dir> <product-name> [--skip-check]}"
SKIP_CHECK="${3:-}"
HF="${HYPERFRAMES_PKG:-hyperframes@0.8.122}"
VIDEOS="${VIDEOS_DIR:-$HOME/organizations/videos}"
LIMIT=$((${INTRO_MAX_KB:-9500} * 1024))

COMP="$(cd "$COMP" && pwd)"
WORK="$(dirname "$COMP")"
OUT="$VIDEOS/$NAME-intro.mp4"
mkdir -p "$VIDEOS"
[ -f "$COMP/index.html" ] || { echo "error: no index.html in $COMP" >&2; exit 1; }

if [ "$SKIP_CHECK" != "--skip-check" ]; then
  echo "→ check"
  report="$(npx --yes "$HF" check "$COMP" --json 2>/dev/null || true)"
  node -e '
    const raw = process.argv[1];
    let r; try { r = JSON.parse(raw.slice(raw.indexOf("{"))); } catch { console.error("check produced no report"); process.exit(1); }
    if (r.browserSkipped) { console.error("check skipped the browser audits"); process.exit(1); }
    if (r.contrast?.enabled && r.contrast.checked === 0) { console.error("contrast audit checked 0 texts: use hex/rgb colors"); process.exit(1); }
    if (!r.ok) {
      for (const s of ["lint","runtime","layout","motion","contrast"])
        for (const f of r[s]?.findings ?? [])
          if (!f.severity || f.severity === "error") console.error(`${s}: ${f.code ?? ""} ${f.selector ?? ""} @${f.time ?? "-"}s ${f.message}${f.fixHint ? " (" + f.fixHint + ")" : ""}`);
      process.exit(1);
    }' "$report" || { echo "error: hyperframes check failed (npx $HF check $COMP)" >&2; exit 1; }
fi

echo "→ render"
npx --yes "$HF" render "$COMP" -o "$WORK/render.mp4" --fps 30 --quiet

echo "→ encode"
TMP="$WORK/intro.tmp.mp4"
ffmpeg -hide_banner -loglevel error -y -i "$WORK/render.mp4" -c:v libx264 -crf 20 -preset slow \
  -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart "$TMP"
size=$(stat -c %s "$TMP")
if [ "$size" -gt "$LIMIT" ]; then
  dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$WORK/render.mp4")
  kbps=$(awk -v l="$LIMIT" -v d="$dur" 'BEGIN { printf "%d", (l * 8 / d / 1000) * 0.97 - 160 }')
  [ "$kbps" -ge 150 ] || { echo "error: ${dur%.*}s does not fit the limit at a usable bitrate (${kbps}k): shorten the video" >&2; exit 1; }
  echo "  $((size / 1024)) KB > limit, two-pass at ${kbps}k"
  ( cd "$WORK" &&
    ffmpeg -hide_banner -loglevel error -y -i render.mp4 -c:v libx264 -b:v "${kbps}k" -preset slow -pass 1 -an -f null /dev/null &&
    ffmpeg -hide_banner -loglevel error -y -i render.mp4 -c:v libx264 -b:v "${kbps}k" -preset slow -pass 2 \
      -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart "$TMP" &&
    rm -f ffmpeg2pass-0.log ffmpeg2pass-0.log.mbtree )
fi
mv "$TMP" "$OUT"

echo "→ poster and preview"
ffmpeg -hide_banner -loglevel error -y -ss 3 -i "$OUT" -frames:v 1 -q:v 3 "$WORK/poster.jpg"
ffmpeg -hide_banner -loglevel error -y -i "$OUT" -c:v copy -c:a libmp3lame -b:a 192k -movflags +faststart "$WORK/preview-in-vscode.mp4"

echo "→ loudness"
loud="$(ffmpeg -nostats -i "$OUT" -af ebur128=peak=true -f null - 2>&1 | sed -n '/Summary/,$p')"
I=$(echo "$loud" | awk '/ I:/ { print $2; exit }')
TP=$(echo "$loud" | awk '/Peak:/ { print $2; exit }')

size=$(stat -c %s "$OUT")
dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT")
res=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=s=x:p=0 "$OUT")
echo "✓ $OUT"
echo "  ${res}, ${dur%.*}s, $((size / 1024)) KB, ${I} LUFS, true peak ${TP} dBTP"
echo "  preview: $WORK/preview-in-vscode.mp4"
awk -v i="$I" -v tp="$TP" 'BEGIN { exit !(i >= -17 && i <= -14 && tp <= -1) }' ||
  { echo "warning: loudness outside −17..−14 LUFS / TP ≤ −1: adjust the voice or music volume and re-run" >&2; exit 2; }
