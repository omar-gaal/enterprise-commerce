#!/usr/bin/env bash
# Runs only in the Debian arm64 VM via sbx exec -i.
set -euo pipefail
[[ -d /run/sandbox/source/.git && $(uname -m) == aarch64 ]] || exit 1
export DOTNET_ROOT="$HOME/.local/forma/dotnet"
export LD_LIBRARY_PATH="$HOME/.local/forma/icu/usr/lib/aarch64-linux-gnu"
export DOTNET_CLI_TELEMETRY_OPTOUT=1 DOTNET_NOLOGO=1
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
if [[ ! -e "$LD_LIBRARY_PATH/libicuuc.so.76" ]]; then
  curl -fsS --retry 2 --max-time 120 https://deb.debian.org/debian/pool/main/i/icu/libicu76_76.1-4_arm64.deb -o "$tmp/icu.deb"
  echo "62eb15577c881b7d02aa861e3eb860902335630cc8174daf525b48c2fa39298f  $tmp/icu.deb" | sha256sum -c -
  dpkg-deb -x "$tmp/icu.deb" "$HOME/.local/forma/icu"
fi
if [[ ! -x "$DOTNET_ROOT/dotnet" ]]; then
  curl -fsS --retry 2 --max-time 600 https://builds.dotnet.microsoft.com/dotnet/Sdk/10.0.405/dotnet-sdk-10.0.405-linux-arm64.tar.gz -o "$tmp/sdk.tgz"
  echo "edd11c67120c01ca567547f5eaf018fbff6dad7f3bf09b2528b81f4e52c99aec931be3a486552578b988937ef3fabf7a097e9d9fdc91473c79503ae3cee8d7bb  $tmp/sdk.tgz" | sha512sum -c -
  mkdir -p "$DOTNET_ROOT"
  tar xzf "$tmp/sdk.tgz" -C "$DOTNET_ROOT"
fi
"$DOTNET_ROOT/dotnet" --version
cd apps/cms
"$DOTNET_ROOT/dotnet" restore --source https://api.nuget.org/v3/index.json
"$DOTNET_ROOT/dotnet" build --no-restore -c Release
