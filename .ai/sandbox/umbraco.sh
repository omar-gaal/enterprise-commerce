#!/usr/bin/env bash
# Host launcher for a narrow, local-only Umbraco schema inventory.
set -euo pipefail
cd "$(dirname "$0")"
lab=${1:?Supply the absolute folder printed by prepare}
name=$(basename "$lab" | tr '_' '-' | sed 's/-*$//')
operation=${2:-documents}
case "$operation" in
  install|tools|documents|datatypes) ;;
  *) echo 'Expected install, tools, documents or datatypes' >&2; exit 2 ;;
esac
python3 -B forma.py verify "$lab" >/dev/null
sbx exec -i "$name" bash -s -- "$operation" <<'GUEST'
set -euo pipefail
umask 077
state="$HOME/.local/state/forma-cms"
cd "$state"
test -s firefox.pem
mkdir -p cli
cd cli
if [[ $1 == install ]]; then
  pnpm add --ignore-scripts --save-exact @umbraco-cms/mcp-dev@17.8.2
  exit
fi
test "$(node -p "require('./node_modules/@umbraco-cms/mcp-dev/package.json').version")" = 17.8.2
if [[ ! -s "$state/cli-secret" ]]; then
  echo 'Missing local API user credentials.' >&2
  exit 1
fi
export UMBRACO_CLIENT_ID=umbraco-back-office-forma-schema
export UMBRACO_CLIENT_SECRET="$(cat "$state/cli-secret")"
export NODE_EXTRA_CA_CERTS="$state/firefox.pem"
export UMBRACO_BASE_URL=https://127.0.0.1:8080
export NO_PROXY=127.0.0.1,localhost
unset NODE_TLS_REJECT_UNAUTHORIZED
case "$1" in
  tools) args=(--list-tools) ;;
  documents) args=(--call get-all-document-types) ;;
  datatypes) args=(--call get-all-data-types) ;;
esac
exec node_modules/.bin/umbraco --umbraco-readonly \
  --umbraco-include-tools get-all-document-types,get-all-data-types "${args[@]}"
GUEST
