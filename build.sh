#!/usr/bin/env bash
# Joins src/ into one self-contained index.html
set -euo pipefail
cd "$(dirname "$0")"
{ cat src/head.html
  for f in engine duel poses moves view referee app; do echo "<script>"; cat "src/$f.js"; echo "</script>"; done
  echo "</body></html>"
} > index.html
