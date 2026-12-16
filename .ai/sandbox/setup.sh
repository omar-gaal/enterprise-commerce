#!/usr/bin/env bash
# Executed via sbx exec -i, never on the Mac.
set -euo pipefail
[[ -d /run/sandbox/source/.git && $(uname -m) == aarch64 ]] || exit 1
tools="$HOME/.local/forma"
mkdir -p "$tools" "$HOME/.local/bin"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
cd "$tmp"
if [[ ! -x "$tools/node/bin/node" ]]; then
  curl -fsS --retry 2 --max-time 300 https://nodejs.org/dist/v26.13.1/node-v26.13.1-linux-arm64.tar.gz -o node.tgz
  echo '80a330b35415382878df18d41afbd106ea89bfb3be0087d6608e289a14c5cc7d  node.tgz' | sha256sum -c -
  mkdir node
  tar xzf node.tgz --strip-components=1 -C node
  mv node "$tools/node"
fi
if [[ ! -f "$tools/pnpm/bin/pnpm.cjs" ]]; then
  curl -fsS --retry 2 --max-time 120 https://registry.npmjs.org/pnpm/-/pnpm-10.24.0.tgz -o pnpm.tgz
  hash=$(echo 'Af+K5xtEGZA7ZcYPstydNM+LtuBtA73hEu8496NNaQTEJLpmvqXNzxKJAjC/OflYBHMUDtnJRv7zKLblI4o0Wg==' | base64 -d | od -An -tx1 -v | tr -d ' \n')
  echo "$hash  pnpm.tgz" | sha512sum -c -
  mkdir pnpm
  tar xzf pnpm.tgz --strip-components=1 -C pnpm
  mv pnpm "$tools/pnpm"
fi
if [[ ! -e "$tools/atomic/usr/lib/aarch64-linux-gnu/libatomic.so.1" ]]; then
  curl -fsS --retry 2 --max-time 60 https://deb.debian.org/debian/pool/main/g/gcc-14/libatomic1_14.2.0-19_arm64.deb -o atomic.deb
  echo '7ccff90234484bf21ae5ecb79d25b6a84b2f4038f65dd139085b2e3a937cd8dc  atomic.deb' | sha256sum -c -
  dpkg-deb -x atomic.deb "$tools/atomic"
fi
cat > node-wrapper <<'WRAPPER'
#!/bin/sh
export LD_LIBRARY_PATH="$HOME/.local/forma/atomic/usr/lib/aarch64-linux-gnu"
exec "$HOME/.local/forma/node/bin/node" "$@"
WRAPPER
chmod +x node-wrapper
mv -f node-wrapper "$HOME/.local/bin/node"
ln -sf "$tools/pnpm/bin/pnpm.cjs" "$HOME/.local/bin/pnpm"
node -v
pnpm -v
