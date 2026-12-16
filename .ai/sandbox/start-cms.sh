#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
lab=${1:?Supply the folder printed by prepare}
name=$(basename "$lab" | tr '_' '-' | sed 's/-*$//')
python3 -B forma.py verify "$lab"
sbx run -d --name "$name"
if ! sbx port ls "$name" | grep -Eq '^127\.0\.0\.1 +3380 +8080 +tcp4'; then
  sbx port publish "$name" 127.0.0.1:3380:8080
fi
sbx exec -i "$name" bash -s < cms.sh
cert="$lab/loopback.crt"
if [[ -f "$lab/issuer.pem" ]]; then
  cert="$lab/issuer.pem"
else
  sbx exec "$name" cat /home/agent/.local/state/forma-cms/loopback.crt > "$cert"
fi
base=https://127.0.0.1:3380
curl -fsS --cacert "$cert" --max-time 10 "$base/umbraco/delivery/api/v2/content" |
  python3 -c 'import json,sys; print("Delivery API OK:",json.load(sys.stdin)["total"])'
curl -fsSL --cacert "$cert" --max-time 15 "$base/umbraco/" -o /dev/null
# Check the actual anonymous OpenIddict challenge, not just the app shell.
challenge=$(openssl rand -base64 32 | tr '+/' '-_' | tr -d '=\n')
curl -fsS --cacert "$cert" --max-time 15 -G -o /dev/null -w 'Authorization HTTP %{http_code}\n' \
  "$base/umbraco/management/api/v1/security/back-office/authorize" \
  --data-urlencode client_id=umbraco-back-office --data-urlencode response_type=code \
  --data-urlencode "redirect_uri=$base/umbraco/oauth_complete" --data-urlencode scope=offline_access \
  --data-urlencode code_challenge_method=S256 --data-urlencode "code_challenge=$challenge"
echo "Backoffice: $base/umbraco/"
