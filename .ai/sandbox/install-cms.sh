#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
lab=${1:?Supply the folder printed by prepare}
name=$(basename "$lab" | tr '_' '-' | sed 's/-*$//')
python3 -B forma.py verify "$lab"
hosts=(deb.debian.org:443 builds.dotnet.microsoft.com:443 api.nuget.org:443)
paths=('/debian/pool/main/i/icu/libicu76_76.1-4_arm64.deb' '/dotnet/Sdk/10.0.405/dotnet-sdk-10.0.405-linux-arm64.tar.gz' '/**')
added=()
close_rules() {
  local failed=0
  for i in "${added[@]}"; do
    sbx policy rm network --force --sandbox "$name" --method GET,HEAD --path "${paths[$i]}" --resource "${hosts[$i]}" || failed=1
  done
  return "$failed"
}
trap close_rules EXIT
for i in 0 1 2; do
  sbx policy allow network --sandbox "$name" --method GET,HEAD --path "${paths[$i]}" "${hosts[$i]}"
  added+=("$i")
done
sbx exec -i "$name" bash -s < cms-setup.sh
