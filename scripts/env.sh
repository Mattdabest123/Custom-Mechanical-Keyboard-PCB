# Source this file: it points the shell at the tools inside this project.
KB84_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]:-$0}")/.." && pwd)"
export KB84_ROOT
export KB84_WS="$KB84_ROOT/workspace"
export PATH="$KB84_ROOT/.venv/bin:$PATH"
export ZEPHYR_TOOLCHAIN_VARIANT=zephyr
export ZEPHYR_SDK_INSTALL_DIR="$KB84_ROOT/.tools/zephyr-sdk-0.17.0"
export ZEPHYR_BASE="$KB84_WS/zephyr"
# Tells CMake where Zephyr is, so nothing is registered in ~/.cmake.
export Zephyr_DIR="$ZEPHYR_BASE/share/zephyr-package/cmake"
