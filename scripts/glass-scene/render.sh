#!/usr/bin/env bash
# Renders the glass service objects: a 1600px still and 25 frames of a turn,
# by day and by night. Needs Python with bpy 5, numpy, scipy and scikit-image,
# and a C++ compiler. About two hours on four cores; a second run resumes.
#   PYTHON=/path/to/python bash scripts/glass-scene/render.sh <renders-dir>
#   node scripts/encode-glass-frames.mjs <renders-dir>
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
out="$(mkdir -p "$1" && cd "$1" && pwd)"
export GLASS_WORK="${GLASS_WORK:-/tmp/glass}"
mkdir -p "$GLASS_WORK/cache"
g++ -O3 -march=native -ffast-math -fopenmp "$here/photons.cpp" -o "$GLASS_WORK/photons"
turn="$(python3 -c 'print([-52 + 2 * i for i in range(25)])')"

render() { # shape, mode, yaws, samples, width, height, output
  "${PYTHON:-python3}" -W ignore "$here/glass.py" "{\"resume\":1,\"shape\":\"$1\",\"mode\":\"$2\",\"rays\":900000,\"tex\":2000,\"blur\":2.4,\"yaw\":$3,\"spp\":$4,\"w\":$5,\"h\":$6,\"out\":\"$7\"}"
}

for shape in website content ads aeo; do
  for mode in day night; do
    mkdir -p "$out/$shape-$mode"
    render "$shape" "$mode" "[-28]" 140 1600 1378 "$out/still-$shape-$mode"
    render "$shape" "$mode" "$turn" 64 960 827 "$out/$shape-$mode/"
  done
done
