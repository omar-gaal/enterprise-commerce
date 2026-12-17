#!/usr/bin/env bash
# Optional static demo photos only. No database or Media Library changes.
set -euo pipefail
cd "$(dirname "$0")/../.."
lab=${1:?Supply the existing Forma lab folder}
name=$(basename "$lab" | tr '_' '-' | sed 's/-*$//')
python3 -B .ai/sandbox/forma.py verify "$lab" >/dev/null
copy_photo() {
  local src="apps/cms/wwwroot/media/$1"
  [[ -f "$src" && ! -L "$src" ]] || { echo "Missing photo: $src"; exit 1; }
  sbx exec -i "$name" bash -ec '
    cd apps/cms/wwwroot/media
    test ! -L forma-demo
    mkdir -p forma-demo
    dest="forma-demo/$1"
    if test -e "$dest"; then
      cmp - "$dest"
    else
      set -C
      cat > "$dest"
    fi
  ' photo "$2" < "$src"
}
copy_photo 1itnthcy/black-floor-paint.jpg wood.jpg
copy_photo sr1fqboj/floor-paint.jpg floor.jpg
copy_photo smzjvgsg/not-floor-paint.webp sample.webp
