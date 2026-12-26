#!/bin/sh
# Builds the flashable zips into dist/. Needs python3 with ziglang (pip install ziglang) for the zip tool.
set -eu
cd "$(dirname "$0")/.."
V="$(sed -n 's/^version=//p' module/module.prop)"; N=Primals-Modern-Video-To-Bootanimation
mkdir -p dist build
for p in arm64-v8a:aarch64-linux-musl armeabi-v7a:arm-linux-musleabihf x86_64:x86_64-linux-musl x86:x86-linux-musl; do
  python3 -m ziglang cc -target "${p#*:}" -Os -static -s src/pmz.c -o "build/pmz-${p%%:*}"
done
python3 tools/pack.py "dist/$N-$V-arm64.zip" arm64-v8a
python3 tools/pack.py "dist/$N-$V-universal.zip" arm64-v8a armeabi-v7a x86_64 x86
ls -l dist
