#!/bin/bash
# Usage: scripts/build.sh <board> [extra cmake arguments]
# Example: scripts/build.sh nice60//zmk
# Always builds from a clean folder and saves the full log next to it.
set -euo pipefail
source "$(dirname "$0")/env.sh"
board="${1:?give a board, for example nice60//zmk}"; shift
name="${board//\//_}"
out="$KB84_ROOT/build/$name"
mkdir -p "$KB84_ROOT/build"
cd "$KB84_WS"
west build -p always -s zmk/app -d "$out" -b "$board" -- \
  -DZMK_CONFIG="$KB84_ROOT/config" "$@" 2>&1 | tee "$KB84_ROOT/build/$name.log"
echo "--- warnings in this build:"
grep -i 'warning' "$KB84_ROOT/build/$name.log" || echo none
