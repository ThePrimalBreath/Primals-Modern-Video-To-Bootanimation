#!/bin/sh
# All tests. Needs mksh and python3 with ziglang and playwright.
set -e
cd "$(dirname "$0")/.."
sh tools/build.sh >/dev/null
chmod +x bins/ffmpeg-x86_64
bash tests/engine.sh
python3 tests/gui.py
