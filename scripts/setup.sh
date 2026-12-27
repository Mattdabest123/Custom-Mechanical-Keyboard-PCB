#!/bin/bash
# Installs everything inside this project folder. Nothing is installed system-wide.
# Safe to run again: finished steps are skipped or refreshed.
set -euo pipefail
source "$(dirname "$0")/env.sh"
cd "$KB84_ROOT"

SDK_VERSION=0.17.0
SDK_URL="https://github.com/zephyrproject-rtos/sdk-ng/releases/download/v$SDK_VERSION"
case "$(uname -s)-$(uname -m)" in
  Darwin-arm64)  HOST=macos-aarch64 ;;
  Darwin-x86_64) HOST=macos-x86_64 ;;
  *) echo "This script supports macOS only"; exit 1 ;;
esac

install_sdk() {
  if [ -x "$ZEPHYR_SDK_INSTALL_DIR/arm-zephyr-eabi/bin/arm-zephyr-eabi-gcc" ]; then
    echo "SDK already installed"; return
  fi
  local dl="$KB84_ROOT/.tools/download"
  local sdk="zephyr-sdk-${SDK_VERSION}_${HOST}_minimal.tar.xz"
  local arm="toolchain_${HOST}_arm-zephyr-eabi.tar.xz"
  mkdir -p "$dl"
  for f in sha256.sum "$sdk" "$arm"; do
    curl -fsSL --retry 3 -o "$dl/$f" "$SDK_URL/$f"
  done
  for f in "$sdk" "$arm"; do
    (cd "$dl" && grep -E "[ *]$f\$" sha256.sum | shasum -a 256 -c -)
  done
  tar -xJf "$dl/$sdk" -C "$KB84_ROOT/.tools"
  tar -xJf "$dl/$arm" -C "$ZEPHYR_SDK_INSTALL_DIR"
  rm -r "$dl"
}

install_python_and_sources() {
  [ -x .venv/bin/python ] || python3 -m venv .venv
  .venv/bin/python -m pip install -q --disable-pip-version-check -r scripts/requirements.txt
  # The west workspace is a subfolder, because Zephyr's own "zephyr" folder
  # would otherwise clash with this project's zephyr/module.yml.
  # workspace/config is a link to config/, so there is only one west.yml.
  mkdir -p "$KB84_WS/.west"
  [ -e "$KB84_WS/config" ] || ln -s ../config "$KB84_WS/config"
  if [ ! -f "$KB84_WS/.west/config" ]; then
    printf '[manifest]\npath = config\nfile = west.yml\n\n[zephyr]\nbase = zephyr\n' > "$KB84_WS/.west/config"
  fi
  (cd "$KB84_WS" && west update --narrow --fetch-opt=--filter=tree:0)
  .venv/bin/python -m pip install -q --disable-pip-version-check \
    -r "$KB84_WS/zephyr/scripts/requirements-base.txt"
}

# The two halves do not depend on each other, so run them together.
install_sdk & sdk_pid=$!
status=0
install_python_and_sources & src_pid=$!
wait "$src_pid" || status=1
wait "$sdk_pid" || status=1
[ "$status" -eq 0 ] || { echo "SETUP FAILED"; exit 1; }
echo "SETUP OK"
