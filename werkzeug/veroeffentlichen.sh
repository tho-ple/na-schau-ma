#!/bin/sh
# Stempelt eine neue Version, prueft und stellt auf GitHub Pages:  sh werkzeug/veroeffentlichen.sh "Was sich geaendert hat"
# Der Stempel (?v=…) verhindert, dass Browser alte und neue Dateien mischen; ohne ihn bleibt die Seite leer.
set -eu
[ -n "${1:-}" ] || { echo "Bitte kurz sagen, was sich geaendert hat." >&2; exit 1; }
cd "$(dirname "$0")/.."; v=$(date +%y%m%d%H%M%S)
sed -i "s/?v=[0-9]*/?v=$v/g; s/\"nsm-[0-9][0-9]*\"/\"nsm-$v\"/" index.html app.js sw.js
[ "$(cat index.html app.js sw.js | grep -o "?v=$v" | wc -l)" -eq 8 ] || { echo "Stempel unvollstaendig" >&2; exit 1; }
if [ -f ../server.test.js ]; then (cd .. && node --test >/dev/null) || { echo "Servertests rot, nichts veroeffentlicht" >&2; exit 1; }; fi
node werkzeug/klicktest.mjs || { echo "Klicktest rot, nichts veroeffentlicht" >&2; exit 1; }
[ "$1" = --nur-pruefen ] && exit 0
git add -A; git commit -qm "$1"; git push -q
for i in $(seq 1 12); do curl -s -m 6 "https://tho-ple.github.io/na-schau-ma/?x=$v$i" | grep -q "v=$v" && { echo "live: $v"; exit 0; }; sleep 5; done
echo "Hochgeladen, GitHub baut noch: $v"
