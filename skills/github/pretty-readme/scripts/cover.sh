#!/usr/bin/env bash
# Render a README cover to PNG (1280x640) with headless Chrome or Chromium.
#
#   cover.sh html <file.html> <out.png>   render a filled assets/cover.html
#   cover.sh url  <https://...> <out.png> screenshot a live demo
#
# Browser: $CHROME_BIN, else google-chrome, chromium, chromium-browser,
# else the newest Playwright Chromium in ~/.cache/ms-playwright.
set -euo pipefail

usage() { echo "usage: $0 html <file.html> <out.png> | url <url> <out.png>" >&2; exit 2; }
[[ $# -eq 3 ]] || usage

mode=$1 source=$2 out=$3
case $mode in
  html)
    [[ -f $source ]] || { echo "not found: $source" >&2; exit 1; }
    target="file://$(cd "$(dirname "$source")" && pwd)/$(basename "$source")"
    ;;
  url) target=$source ;;
  *) usage ;;
esac

find_browser() {
  if [[ -n ${CHROME_BIN:-} ]]; then echo "$CHROME_BIN"; return; fi
  for bin in google-chrome google-chrome-stable chromium chromium-browser; do
    if command -v "$bin" >/dev/null; then command -v "$bin"; return; fi
  done
  local pw
  pw=$(ls -d "$HOME"/.cache/ms-playwright/chromium-*/chrome-linux*/chrome 2>/dev/null | sort -V | tail -1 || true)
  [[ -n $pw ]] && { echo "$pw"; return; }
  echo "no Chrome or Chromium found; set CHROME_BIN" >&2
  exit 1
}

browser=$(find_browser)
mkdir -p "$(dirname "$out")"
out_abs="$(cd "$(dirname "$out")" && pwd)/$(basename "$out")"
profile=$(mktemp -d)
trap 'rm -rf "$profile"' EXIT

# Give web fonts, remote icons and client-side apps time to load.
"$browser" --headless=new --disable-gpu --hide-scrollbars --no-first-run \
  --user-data-dir="$profile" --window-size=1280,640 \
  --virtual-time-budget=8000 --screenshot="$out_abs" "$target" >/dev/null 2>&1

if ! file "$out_abs" 2>/dev/null | grep -q 'PNG image data, 1280 x 640'; then
  echo "screenshot failed: $out_abs" >&2
  exit 1
fi
echo "$out_abs"
