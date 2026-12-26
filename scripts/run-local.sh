#!/usr/bin/env bash
# Runs backend, statistics-service and frontend-v2 without Docker. Ctrl+C stops them all.
# On Windows, run it from Git Bash: bash scripts/run-local.sh

set -uo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.." || exit 1

JAR=statistics-service/target/quarkus-app/quarkus-run.jar
NEXT=node_modules/next/dist/bin/next
URL=http://localhost:3002/en
pids=()

fail() { echo "ERROR: $*" >&2; exit 1; }

prefix() { while IFS= read -r line; do printf '[%s] %s\n' "$1" "$line"; done; }

# Prints the ports that already accept connections.
busy_ports() {
  node -e '
    for (const port of process.argv.slice(1)) {
      const socket = require("net").connect(port, "localhost");
      socket.on("connect", () => { console.log(port); socket.destroy(); });
      socket.on("error", () => {});
    }' "$@"
}

# On Windows, kill does not reach the children of native processes; taskkill /T does.
stop_all() {
  trap - EXIT
  trap '' INT TERM
  [ ${#pids[@]} -eq 0 ] && return
  echo "Stopping services..."
  # Frontend first, so an open tab does not log errors about a missing backend.
  for ((i = ${#pids[@]} - 1; i >= 0; i--)); do
    local pid=${pids[i]}
    if [ -r "/proc/$pid/winpid" ]; then
      MSYS_NO_PATHCONV=1 taskkill /T /F /PID "$(cat "/proc/$pid/winpid")" >/dev/null 2>&1
    else
      kill "$pid" 2>/dev/null
    fi
  done
  wait 2>/dev/null
}

command -v node >/dev/null || fail "Node 24 is required."
command -v java >/dev/null || fail "Java 21 is required."
[ -f .env ] || fail "The root .env is missing (copy it from .env.example)."

busy=$(busy_ports 3000 8081 3002 | tr '\n' ' ')
[ -z "$busy" ] || fail "Ports already in use: $busy(if it is Docker, run: docker compose stop)"

for dir in backend frontend-v2; do
  [ -d "$dir/node_modules" ] || npm --prefix "$dir" install || fail "npm install failed in $dir."
done

if [ ! -f "$JAR" ] || [ -n "$(find statistics-service/src/main statistics-service/pom.xml -newer "$JAR" -print -quit)" ]; then
  echo "Building statistics-service..."
  (cd statistics-service && ./mvnw -q package -DskipTests) || fail "The statistics-service build failed."
fi

trap stop_all EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

node --watch backend/index.js > >(prefix backend) 2>&1 &
pids+=($!)
java -Xmx256m -jar "$JAR" > >(prefix stats) 2>&1 &
pids+=($!)
(cd frontend-v2 && exec node "$NEXT" dev -p 3002) > >(prefix frontend) 2>&1 &
pids+=($!)

for _ in {1..30}; do
  if [ "$(busy_ports 3000 8081 3002 | wc -l)" -eq 3 ]; then
    echo "Ready: $URL (Ctrl+C to stop)"
    break
  fi
  sleep 1
done

wait -n "${pids[@]}"
echo "A service stopped, so the others will stop too." >&2
exit 1
