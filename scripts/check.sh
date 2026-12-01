#!/usr/bin/env bash
# Serve out/ on a local port for the duration of one command, then stop.
# Usage: scripts/check.sh <command...>   (the site is at http://localhost:4173)
set -euo pipefail
cd "$(dirname "$0")/../out"
python3 -m http.server 4173 >/dev/null 2>&1 &
SERVER=$!
trap 'kill $SERVER 2>/dev/null' EXIT
for _ in $(seq 1 50); do curl -s -o /dev/null http://localhost:4173/ && break; sleep 0.1; done
cd - >/dev/null
"$@"
