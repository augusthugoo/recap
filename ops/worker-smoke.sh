#!/usr/bin/env bash
# Only local workerd and fake credentials; no mail endpoints are called.
set -euo pipefail
origin=https://127.0.0.1:8789
log="$RUNNER_TEMP/recap-worker.log"
wrangler dev --config apps/api/wrangler.staging.json --local --ip 127.0.0.1 --port 8789 --local-protocol https --persist-to "$RUNNER_TEMP/recap-d1" --var ENABLE_CLOUD_API:true --var "RECAP_ORIGIN:$origin" --var BETTER_AUTH_SECRET:qa-only-fake-secret-not-for-deployment-123456789 --var BREVO_API_KEY:qa-fake-key --var BREVO_SENDER_EMAIL:qa@example.invalid >"$log" 2>&1 &
pid=$!
trap 'kill "$pid" 2>/dev/null || true; wait "$pid" 2>/dev/null || true' EXIT
ready=0
for i in $(seq 1 45); do
  if curl -kfsS --max-time 3 "$origin/api/health" >"$RUNNER_TEMP/recap-health.json" 2>/dev/null; then ready=1; break; fi
  if ! kill -0 "$pid" 2>/dev/null; then break; fi
  sleep 2
done
if [ "$ready" != 1 ]; then cat "$log"; exit 1; fi
python3 - "$RUNNER_TEMP/recap-health.json" <<'PY'
import json,sys
assert json.load(open(sys.argv[1])) == {'ok':True,'environment':'staging'}
PY
expect() {
  expected="$1"; shift
  actual=$(curl -ksS --max-time 15 -o "$RUNNER_TEMP/recap-response.json" -w '%{http_code}' "$@")
  if [ "$actual" != "$expected" ]; then echo "Expected $expected, got $actual"; cat "$log"; exit 1; fi
}
expect 200 "$origin/"
expect 200 "$origin/api/auth/get-session"
expect 401 "$origin/api/profile"
expect 401 "$origin/api/players?q=qa"
expect 403 -X POST -H 'Content-Type: application/json' -d '{}' "$origin/api/profile"
expect 415 -X POST -H "Origin: $origin" -d '{}' "$origin/api/profile"
expect 404 "$origin/api/not-found"
echo 'WORKER SMOKE OK: assets, auth session route, protected API, origin, content type, unknown routes.'
