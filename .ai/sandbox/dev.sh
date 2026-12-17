#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
[[ -d /run/sandbox/source/.git && -f fixture.mjs ]] || { echo "Run inside the Forma sandbox only"; exit 1; }
if env | grep -Eq '^(UMBRACO_|RAILWAY_|ConnectionStrings__)'; then echo 'Unexpected credentials/config'; exit 1; fi
if compgen -G 'apps/b2*/.env*' >/dev/null; then echo 'Remove local env files first'; exit 1; fi
export NEXT_TELEMETRY_DISABLED=1 UMBRACO_API_URL=http://127.0.0.1:22579
export ALLOW_LOCAL_UMBRACO_IMAGES=true
cert="$HOME/.local/state/forma-cms/firefox.pem"
if [[ -f "$cert" && ${FORMA_FIXTURES_ONLY:-0} != 1 ]]; then
  export NODE_EXTRA_CA_CERTS="$cert"
  export UMBRACO_PAGE_API_URL=https://127.0.0.1:8080
  export UMBRACO_B2B_HOME_PATH=/b2b/
  export NEXT_PUBLIC_UMBRACO_MEDIA_URL="$UMBRACO_PAGE_API_URL"
  for page in home b2b; do
    curl --cacert "$cert" -fsS "$UMBRACO_PAGE_API_URL/umbraco/delivery/api/v2/content/item/$page/" >/dev/null || {
      echo "Start the sandbox CMS and publish Home and B2B, or run with FORMA_FIXTURES_ONLY=1"
      exit 1
    }
  done
fi
node -e 'if (process.versions.node.split(".")[0] !== "26") throw Error("Node 26 required")'
[[ "$(pnpm --version)" == "10.24.0" ]] || { echo "pnpm 10.24.0 required"; exit 1; }
pnpm install --frozen-lockfile --ignore-scripts
node --test tests/product-price.test.mjs
pids=()
trap 'kill "${pids[@]}" 2>/dev/null || true' EXIT
node fixture.mjs & pids+=("$!")
for i in {1..30}; do
  if curl -fsS "$UMBRACO_API_URL/umbraco/delivery/api/v2/content/item/home" 2>/dev/null | grep -q 'Forma Goods sandbox'; then break; fi
  sleep .2
done
kill -0 "${pids[0]}"
pnpm --filter ./apps/b2b --fail-if-no-match dev --hostname 0.0.0.0 --port 3000 & pids+=("$!")
pnpm --filter ./apps/b2c --fail-if-no-match dev --hostname 0.0.0.0 --port 3001 & pids+=("$!")
wait -n
