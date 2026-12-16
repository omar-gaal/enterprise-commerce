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
curl -fsS --max-time 10 http://127.0.0.1:3380/umbraco/delivery/api/v2/content |
  python3 -c 'import json,sys; print("Delivery API OK:",json.load(sys.stdin)["total"])'
curl -fsSL --max-time 15 http://127.0.0.1:3380/umbraco/ -o /dev/null
echo 'Backoffice: http://127.0.0.1:3380/umbraco/'
