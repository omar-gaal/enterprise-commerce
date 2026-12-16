#!/usr/bin/env bash
set -euo pipefail
name=${1:?Supply the sandbox name}
profile="$HOME/Library/Application Support/Firefox/Forma Sandbox-$name"
test -f "$profile/cert9.db"
exec /Applications/Firefox.app/Contents/MacOS/firefox -no-remote -profile "$profile" https://127.0.0.1:3380/umbraco/
