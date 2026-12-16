#!/usr/bin/env bash
# Run once after the first HTTPS start, with Firefox closed for this profile.
set -euo pipefail
umask 077
cd "$(dirname "$0")"
lab=${1:?Supply the absolute lab path}
name=$(basename "$lab" | tr '_' '-' | sed 's/-*$//')
profile="$HOME/Library/Application Support/Firefox/Forma Sandbox-$name"
nss="$(brew --prefix nss)/bin/certutil"
export PATH="$(brew --prefix openssl@3)/bin:$PATH"
test -x "$nss"
[[ ! -e "$profile" ]] || { echo "Profile already exists: $profile"; exit 1; }
python3 -B forma.py verify "$lab" >/dev/null
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
sbx exec "$name" cat /home/agent/.local/state/forma-cms/loopback.crt > "$tmp/original.crt"
cmp "$tmp/original.crt" "$lab/loopback.crt"
openssl x509 -in "$tmp/original.crt" -pubkey -noout > "$tmp/public.pem"
openssl req -x509 -newkey rsa:3072 -nodes -days 91 -sha256 -subj "/CN=Forma Sandbox $name" \
  -addext 'basicConstraints=critical,CA:TRUE,pathlen:0' -addext 'keyUsage=critical,keyCertSign,cRLSign' \
  -addext 'nameConstraints=critical,permitted;IP:127.0.0.1/255.255.255.255,permitted;DNS:forma-sandbox.invalid' \
  -keyout "$tmp/issuer.key" -out "$tmp/issuer.pem" 2>"$tmp/openssl.log"
cat > "$tmp/server.ext" <<'EXT'
basicConstraints=critical,CA:FALSE
keyUsage=critical,digitalSignature,keyEncipherment
extendedKeyUsage=serverAuth
subjectAltName=IP:127.0.0.1
EXT
openssl x509 -new -force_pubkey "$tmp/public.pem" -subj '/CN=forma-sandbox.invalid' \
  -CA "$tmp/issuer.pem" -CAkey "$tmp/issuer.key" -days 90 -sha256 \
  -extfile "$tmp/server.ext" -out "$tmp/server.pem"
rm "$tmp/issuer.key"
openssl verify -purpose sslserver -verify_ip 127.0.0.1 -CAfile "$tmp/issuer.pem" "$tmp/server.pem"
mkdir -p "$profile"
"$nss" -N -d "sql:$profile" --empty-password
"$nss" -A -d "sql:$profile" -t 'C,,' -n "Forma Sandbox $name" -i "$tmp/issuer.pem"
"$nss" -L -d "sql:$profile"
cp "$tmp/issuer.pem" "$lab/issuer.pem"
cat "$tmp/server.pem" "$tmp/issuer.pem" | sbx exec -i "$name" sh -ec '
  umask 077
  cd ~/.local/state/forma-cms
  cat > firefox.pem.tmp
  openssl x509 -in firefox.pem.tmp -noout -checkip 127.0.0.1
  mv firefox.pem.tmp firefox.pem'
echo "$profile"
