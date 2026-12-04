#!/usr/bin/env bash
# shots-levels: screenshot every level with the bot playing, in parallel, then build a contact sheet.
#
#   tools/shots-levels.sh [--style toon|pixel16] [--out DIR] [--seed N] [--wait MS[,MS...]] [-j N] [--title FILE]
#
#   --style   art style (default toon); files are named <lNN>-<style>[-b|-c].png (first wait unsuffixed, then -b, -c)
#   --wait    comma list of capture times in ms after autostart (default 25000,55000)
#   -j        parallel headless Chromes (default 8; om1 has 24 cores, run it there with tools/remote/rexec.sh)
#   --title   image to put first on the contact sheet (e.g. docs/screens/title-pixel16.png)
# Writes PNG8 (256-colour) files plus <out>/contact-<style>.png (4 columns of 480x270, first capture of each level).
# Needs node (tools/shot.mjs + headless Chrome) and ImageMagick. Exit 1 if any capture failed or logged console errors.
set -euo pipefail
cd "$(dirname "$0")/.."
STYLE=toon OUT=out/shots/levels SEED=1 WAITS=25000,55000 J=8 TITLE=""
while [ $# -gt 0 ]; do
  case "$1" in
    --style) STYLE=${2:?}; shift ;; --out) OUT=${2:?}; shift ;; --seed) SEED=${2:?}; shift ;;
    --wait) WAITS=${2:?}; shift ;; -j) J=${2:?}; shift ;; --title) TITLE=${2:?}; shift ;;
    -h|--help) sed -n 2,11p "$0"; exit 0 ;; *) echo "shots-levels: unknown arg $1" >&2; exit 2 ;;
  esac; shift
done
[[ "$STYLE" =~ ^(toon|pixel16)$ ]] || { echo "shots-levels: bad --style" >&2; exit 2; }
mkdir -p "$OUT"
IM=convert; command -v magick >/dev/null && IM=magick
IDS=$(node -e 'import("./src/core/defs.js").then((m) => console.log(m.LEVEL_IDS.join(" ")))')
IFS=, read -ra WS <<< "$WAITS"
SUF=("" -b -c -d -e)
# One line per capture: "<levelId> <waitMs> <outFile>"
jobs_list() { for L in $IDS; do for i in "${!WS[@]}"; do echo "$L ${WS[$i]} $OUT/${L%%-*}-$STYLE${SUF[$i]}.png"; done; done; }
export STYLE SEED IM
capture() { # levelId waitMs file
  if node tools/shot.mjs --url "/index.html?autostart=1&bot=1&seed=$SEED&level=$1&style=$STYLE" --wait "$2" --timeout "$(( $2 + 30000 ))" --strict --out "$3" > "$3.log" 2>&1; then
    "$IM" "$3" -colors 256 "PNG8:$3" && rm -f "$3.log"
  else echo "FAIL $1 @${2}ms (see $3.log)" >&2; return 1; fi
}
export -f capture
FAILED=0
jobs_list | xargs -P "$J" -n 3 bash -c 'capture "$0" "$1" "$2"' || FAILED=1
FIRST=(); for L in $IDS; do FIRST+=("$OUT/${L%%-*}-$STYLE.png"); done
montage ${TITLE:+"$TITLE"} "${FIRST[@]}" -tile 4x -geometry 480x270+4+4 -background '#222' "$OUT/contact-$STYLE.png"
echo "shots-levels: $(ls "$OUT"/*-"$STYLE"*.png | grep -vc contact) shots + $OUT/contact-$STYLE.png${FAILED:+ }$( [ $FAILED = 1 ] && echo '(SOME FAILED)')"
exit $FAILED
