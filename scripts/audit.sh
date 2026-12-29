#!/usr/bin/env bash
set -uo pipefail
BASE="${1:-http://localhost:3000}"
fail=0
login() { curl -s -c "/tmp/bf-$1.txt" -o /dev/null "$BASE/login/demo/$1"; }
check() { local c; c=$(curl -s -b "/tmp/bf-$1.txt" -o /dev/null -w '%{http_code}' "$BASE$3");
  if [ "$c" != "$2" ]; then echo "FAIL $1 $3 -> $c (want $2)"; fail=1; else echo "ok   $1 $3 -> $c"; fi; }
login admin; login agent; login client
for p in /app /app/builder /app/knowledge /app/inbox /app/flows /app/ai /app/analytics /app/integrations /app/billing /app/admin; do check admin 200 "$p"; done
check admin 302 /m/agent; check admin 302 /m/client
for p in /m/agent "/m/agent?act=reply" "/m/agent?act=mine"; do check agent 200 "$p"; done
check agent 302 /app; check agent 302 /m/client
for p in /m/client "/m/client?act=kb"; do check client 200 "$p"; done
check client 302 /app; check client 302 /m/agent
for p in / /login /api/health; do c=$(curl -s -o /dev/null -w '%{http_code}' "$BASE$p"); if [ "$c" != "200" ]; then echo "FAIL anon $p -> $c"; fail=1; else echo "ok   anon $p -> $c"; fi; done
c=$(curl -s -o /dev/null -w '%{http_code}' "$BASE/app"); [ "$c" = "302" ] && echo "ok   anon /app -> 302" || { echo "FAIL anon /app -> $c"; fail=1; }
m() { local c; c=$(curl -s -b "/tmp/bf-$1.txt" -o /dev/null -w '%{http_code}' -X POST ${5:+--data "$5"} "$BASE$3");
  if [ "$c" != "$2" ]; then echo "FAIL post $4 -> $c (want $2)"; fail=1; else echo "ok   post $4 -> $c"; fi; }
m admin 302 /app/ai ai "model=BF-Arabic-2&tone=مختصر&fallback=تحويل+لموظف"
m admin 302 /app/admin settings "brand_name=Bot+Factory&support_phone=0100+662+4488"
m admin 302 /app/inbox/reply reply "conversation_id=3&body=اختبار"
m agent 302 /m/agent/reply agentreply "conversation_id=4&body=اختبار"
exit $fail
