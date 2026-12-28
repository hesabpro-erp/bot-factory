#!/usr/bin/env bash
set -euo pipefail
BASE="${1:-http://localhost:3000}"
OUT="$(cd "$(dirname "$0")/.." && pwd)/docs/screenshots"
P="$(mktemp -d)"; CHROME="${CHROME:-google-chrome}"; mkdir -p "$OUT"
shot() { "$CHROME" --headless=new --disable-gpu --no-sandbox --hide-scrollbars --force-device-scale-factor=1 \
  --virtual-time-budget=8000 --user-data-dir="$P" --window-size="$2,$3" --screenshot="$OUT/$1.png" "$4" 2>/dev/null; echo "saved $1"; }
shot 01-landing 1440 1150 "$BASE/"
shot 02-login 1440 950 "$BASE/login"
shot 03-dashboard 1440 1000 "$BASE/login/demo/admin"
shot 04-builder 1440 1050 "$BASE/app/builder"
shot 05-knowledge 1440 1100 "$BASE/app/knowledge"
shot 06-inbox 1440 1000 "$BASE/app/inbox?id=3"
shot 07-flows 1440 1100 "$BASE/app/flows"
shot 08-ai 1440 900 "$BASE/app/ai"
shot 09-analytics 1440 1250 "$BASE/app/analytics"
shot 10-integrations 1440 1150 "$BASE/app/integrations"
shot 11-billing 1440 1100 "$BASE/app/billing"
shot 12-admin 1440 900 "$BASE/app/admin"
shot 13-mobile-agent 420 900 "$BASE/login/demo/agent"
shot 14-mobile-client 420 900 "$BASE/login/demo/client"
rm -rf "$P"
