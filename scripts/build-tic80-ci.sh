#!/usr/bin/env bash
set -euo pipefail

mkdir -p "${1:?Usage: bash scripts/build-tic80-ci.sh BUILD_DIRECTORY}"
destination="$(cd "$1" && pwd)"
scripts="$(cd "$(dirname "$0")" && pwd)"
source_dir="$destination/source"
revision=b3dbd597eecfe6742f64001c2fe5ba6c1afe55d9

if [[ ! -d "$source_dir/.git" ]]; then
  git clone --depth 1 --branch v1.4.1 https://github.com/nesbox/TIC-80.git "$source_dir"
fi
if [[ "$(git -C "$source_dir" rev-parse HEAD)" != "$revision" ]]; then
  echo "Expected TIC-80 v1.4.1 at $revision. Use a fresh build directory." >&2
  exit 1
fi

git -C "$source_dir" submodule update --init --depth 1 --jobs 4 \
  vendor/argparse vendor/blip-buf vendor/giflib vendor/jsmn vendor/libpng \
  vendor/lua vendor/sdl2 vendor/zip vendor/zlib

cmake -S "$source_dir" -B "$destination/build" -G Ninja \
  -DCMAKE_BUILD_TYPE=RelWithDebInfo \
  -DBUILD_PRO=ON -DBUILD_SDL=ON -DBUILD_SOKOL=OFF -DBUILD_SURF=OFF \
  -DBUILD_WITH_ALL=OFF -DCMAKE_DISABLE_FIND_PACKAGE_CURL=ON \
  -DSDL_X11=OFF -DSDL_WAYLAND=OFF -DSDL_OPENGL=OFF \
  "-DCMAKE_PROJECT_TIC-80_INCLUDE=$scripts/smoke-cart.cmake"
cmake --build "$destination/build" --target tic80 smoke-cart --parallel 4
