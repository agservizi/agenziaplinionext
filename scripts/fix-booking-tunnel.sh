#!/bin/sh
# Callers: ssh coresuite-server (ops). API: GET /api/booking/health on booking.agenziaplinio.it
# Schema: cloudflared ingress hostname -> service URL. No DB.
# User: "prenota non funziona mi da Non riesco a collegarmi al calendario"

set -e
CFG="/opt/cloudflared/config.yml"
DOCKER="/Volume1/@apps/DockerEngine/dockerd/bin/docker"
TARGET="http://192.168.1.19:3001"

echo "precheck_pc=$(curl -sS -m 4 -o /dev/null -w '%{http_code}' "$TARGET/api/booking/health" || echo 000)"

cp -f "$CFG" "$CFG.bak-booking-$(date +%Y%m%d-%H%M%S)"

python3 - <<'PY'
from pathlib import Path
import re
p = Path("/opt/cloudflared/config.yml")
text = p.read_text()
target = "http://192.168.1.19:3001"
for host in ("booking.agenziaplinio.it", "api.agenziaplinio.it"):
    pat = re.compile(
        rf"(  - hostname: {re.escape(host)}\n    service: )http://[^\n]+",
        re.M,
    )
    new_text, n = pat.subn(rf"\1{target}", text, count=1)
    if n != 1:
        raise SystemExit(f"failed to patch {host} (matches={n})")
    text = new_text
    print(f"PATCHED_{host}")
p.write_text(text)
print("CONFIG_OK")
PY

grep -n -A1 -E "booking.agenziaplinio.it|api.agenziaplinio.it" "$CFG"

"$DOCKER" restart cloudflared_corehost
sleep 8
"$DOCKER" ps --filter name=cloudflared_corehost --format '{{.Names}} {{.Status}}'

i=0
while [ "$i" -lt 18 ]; do
  code=$(curl -sS -o /dev/null -w "%{http_code}" --connect-timeout 8 "https://booking.agenziaplinio.it/api/booking/health" 2>/dev/null || echo 000)
  echo "try=$i code=$code"
  case "$code" in 200) break ;; esac
  i=$((i + 1))
  sleep 5
done

curl -sS --connect-timeout 10 "https://booking.agenziaplinio.it/api/booking/health" || true
echo
echo DONE
