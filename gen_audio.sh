#!/usr/bin/env bash
# Erzeugt deutsche Hörtexte (.m4a) aus audio/scripts/*.txt mit der macOS-Sprachausgabe. Nur auf dem Mac ausführen.
set -euo pipefail
cd "$(dirname "$0")"
[ "$(uname)" = Darwin ] || { echo "❌ Dieses Skript läuft nur auf macOS."; exit 1; }
if [ "${1:-}" = "--voices" ]; then say -v '?' | grep -i 'de_DE'; exit 0; fi
VOICE="${VOICE:-Anna}"; RATE="${RATE:-145}"
say -v '?' | grep -q "^$VOICE " || { echo "❌ Stimme '$VOICE' nicht gefunden. Verfügbare deutsche Stimmen:"; say -v '?' | grep -i de_DE; exit 1; }
for f in audio/scripts/*.txt; do
  n=$(basename "$f" .txt)
  echo "▶ $n (Stimme: $VOICE, Tempo: $RATE)"
  # 0,5 s Stille am Anfang und 1,2 s am Ende, damit weder Anfang noch Ende abgeschnitten wirken
  { echo '[[slnc 500]]'; sed 's/^[[:space:]]*$/[[slnc 800]]/' "$f"; echo; echo '[[slnc 1200]]'; } | say -v "$VOICE" -r "$RATE" -o "audio/$n.aiff" -f -
  [ -f "audio/$n.m4a" ] && [ ! -f "audio/original-backup/$n.m4a" ] && { mkdir -p audio/original-backup; cp "audio/$n.m4a" "audio/original-backup/$n.m4a"; }
  afconvert -f m4af -d aac -b 64000 "audio/$n.aiff" "audio/$n.m4a"; rm -f "audio/$n.aiff"
  afinfo "audio/$n.m4a" | grep -i 'estimated duration' || true
done
echo "✅ Fertig: audio/*.m4a"
