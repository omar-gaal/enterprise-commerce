#!/usr/bin/env bash
# Executed over stdin in the VM. Never import the host's config or database.
set -euo pipefail
umask 077
[[ -d /run/sandbox/source/.git && -f apps/cms/UmbracoHeadlessCommerce.Cms.csproj ]] || exit 1
cd apps/cms
if [[ -f appsettings.json ]] || compgen -G 'appsettings.*.json' >/dev/null || env | grep -Eiq '^(UMBRACO_|RAILWAY_|ConnectionStrings__)'; then
  echo 'Unexpected CMS configuration. Refusing to start.' >&2
  exit 1
fi
state="$HOME/.local/state/forma-cms"
mkdir -p "$state"
exec 9>"$state/lock"
flock -n 9 || { echo "CMS already running"; exit 1; }
export DOTNET_ROOT="$HOME/.local/forma/dotnet"
export LD_LIBRARY_PATH="$HOME/.local/forma/icu/usr/lib/aarch64-linux-gnu"
export DOTNET_CLI_TELEMETRY_OPTOUT=1 DOTNET_NOLOGO=1
cert="$state/loopback.crt"
key="$state/loopback.key"
if [[ ! -e "$cert" && ! -e "$key" ]]; then
  openssl req -x509 -newkey rsa:2048 -nodes -days 90 -sha256 \
    -subj '/CN=Forma Goods sandbox' -addext 'subjectAltName=IP:127.0.0.1' \
    -addext 'basicConstraints=critical,CA:FALSE' -addext 'extendedKeyUsage=serverAuth' \
    -keyout "$key" -out "$cert" 2>"$state/openssl.log"
fi
if [[ -f "$state/firefox.pem" ]]; then cert="$state/firefox.pem"; fi
openssl x509 -in "$cert" -checkend 0 -noout
export ASPNETCORE_ENVIRONMENT=Development ASPNETCORE_URLS=https://0.0.0.0:8080
export ASPNETCORE_Kestrel__Certificates__Default__Path="$cert"
export ASPNETCORE_Kestrel__Certificates__Default__KeyPath="$key"
export ConnectionStrings__umbracoDbDSN="Data Source=$state/forma.sqlite.db;Foreign Keys=True"
export ConnectionStrings__umbracoDbDSN_ProviderName=Microsoft.Data.Sqlite
export Umbraco__CMS__DeliveryApi__Enabled=true Umbraco__CMS__DeliveryApi__PublicAccess=true
export Umbraco__Commerce__StorefrontApi__Enabled=false
if [[ ! -s "$state/site-id" ]]; then cat /proc/sys/kernel/random/uuid > "$state/site-id"; fi
export Umbraco__CMS__Global__Id="$(cat "$state/site-id")"
if [[ ! -s "$state/forma.sqlite.db" ]]; then
  if [[ ! -s "$state/password" ]]; then
    python3 -c 'import secrets; print("Fg9!"+secrets.token_urlsafe(27))' > "$state/password"
  fi
  export Umbraco__CMS__Unattended__InstallUnattended=true
  export Umbraco__CMS__Unattended__UnattendedUserName="Forma Sandbox"
  export Umbraco__CMS__Unattended__UnattendedUserEmail="admin@forma.example"
  export Umbraco__CMS__Unattended__UnattendedUserPassword="$(cat "$state/password")"
fi
export Umbraco__CMS__Unattended__UpgradeUnattended=false
nohup "$DOTNET_ROOT/dotnet" bin/Release/net10.0/UmbracoHeadlessCommerce.Cms.dll \
  >"$state/cms.log" 2>&1 </dev/null &
pid=$!
echo "$pid" > "$state/pid"
for i in {1..90}; do
  kill -0 "$pid" 2>/dev/null || break
  if curl -fsS --cacert "$cert" --max-time 3 https://127.0.0.1:8080/umbraco/delivery/api/v2/content 2>/dev/null |
      python3 -c 'import json,sys; data=json.load(sys.stdin); assert isinstance(data["items"],list); print("Published documents:", data["total"])' 2>/dev/null; then
    test -s "$state/forma.sqlite.db"
    exit 0
  fi
  sleep 1
done
echo "Check private log $state/cms.log in the VM" >&2
exit 1
