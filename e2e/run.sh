#!/usr/bin/env bash
# Builds everything, starts it, runs the scenarios, then cleans up.
# Extra arguments go to Playwright, e.g. ./run.sh --grep "Claim"
set -euo pipefail
cd "$(dirname "$0")"

set -a
source ./backend.env
export NEXT_PUBLIC_API_BASE_URL=http://localhost:8180
set +a
mkdir -p .logs

cleanup() { docker compose down -v >/dev/null 2>&1 || true; }
trap cleanup EXIT

echo "Building frontend and backend, starting database..."
docker compose up -d --wait >.logs/database.log 2>&1 & db=$!
(cd .. && npm run build) >.logs/frontend-build.log 2>&1 & fe=$!
(cd "$BACKEND_DIR" && eval "$BACKEND_BUILD") >.logs/backend-build.log 2>&1 & be=$!

failed=0
wait $db || { echo "Database did not start:"; tail -20 .logs/database.log; failed=1; }
wait $fe || { echo "Frontend build failed:"; tail -40 .logs/frontend-build.log; failed=1; }
wait $be || { echo "Backend build failed:"; tail -40 .logs/backend-build.log; failed=1; }
[ $failed = 0 ] || exit 1

npx bddgen
npx playwright test "$@"
