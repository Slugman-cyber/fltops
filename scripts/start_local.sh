#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

OPEN_BROWSER=true
USE_DOCKER=true
GENERATE_SMTP_DEFAULTS=false

# parse flags
for arg in "$@"; do
  case "$arg" in
    --no-docker)
      USE_DOCKER=false
      shift || true
      ;;
    --no-open)
      OPEN_BROWSER=false
      shift || true
      ;;
    --smtp-defaults)
      GENERATE_SMTP_DEFAULTS=true
      shift || true
      ;;
  esac
done

echo "Starting local environment for Flight-OpsPortal..."

# default SMTP settings (safe defaults) — do NOT include credentials here
export SMTP_HOST=${SMTP_HOST:-smtp.mail.me.com}
export SMTP_PORT=${SMTP_PORT:-587}
export EMAIL_TO=${EMAIL_TO:-andylaws100@icloud.com}

echo "SMTP_HOST=${SMTP_HOST} SMTP_PORT=${SMTP_PORT} EMAIL_TO=${EMAIL_TO}"

if [ "$GENERATE_SMTP_DEFAULTS" = true ]; then
  ENV_FILE=".env.local"
  echo "Writing SMTP defaults to $ENV_FILE"
  cat > "$ENV_FILE" <<EOF
# Local environment for Flight-OpsPortal
# Fill in SMTP_USER and SMTP_PASS with real credentials to enable sending
SMTP_HOST=${SMTP_HOST}
SMTP_PORT=${SMTP_PORT}
SMTP_USER=
SMTP_PASS=
EMAIL_TO=${EMAIL_TO}
# Optional: EMAIL_FROM (defaults to SMTP_USER)
EMAIL_FROM=
EOF
  echo "$ENV_FILE created — edit SMTP_USER/SMTP_PASS and restart the script."
  exit 0
fi
PG_PORT="5432"

if [ "$USE_DOCKER" = true ]; then
  if ! command -v docker >/dev/null 2>&1; then
    echo "Docker not found. Re-running without Docker (use --no-docker to skip this check)."
    USE_DOCKER=false
  fi
fi

if [ "$USE_DOCKER" = true ]; then
  CONTAINER_NAME="flight-postgres"
  PG_USER="postgres"
  PG_PASS="secret"
  PG_DB="flightops"

  if [ "$(docker ps -a --format '{{.Names}}' | grep -x "$CONTAINER_NAME" || true)" = "$CONTAINER_NAME" ]; then
    echo "Found existing container $CONTAINER_NAME"
    if [ "$(docker inspect -f '{{.State.Running}}' $CONTAINER_NAME)" != "true" ]; then
      echo "Starting existing container..."
      docker start $CONTAINER_NAME
    fi
  else
    echo "Creating and starting Postgres container: $CONTAINER_NAME"
    docker run --name $CONTAINER_NAME -e POSTGRES_PASSWORD=$PG_PASS -e POSTGRES_USER=$PG_USER -e POSTGRES_DB=$PG_DB -p ${PG_PORT}:5432 -d postgres:15
  fi

  echo "Waiting for Postgres to be ready..."
  RETRIES=30
  until docker exec $CONTAINER_NAME pg_isready -U $PG_USER >/dev/null 2>&1 || [ $RETRIES -le 0 ]; do
    sleep 1
    RETRIES=$((RETRIES-1))
  done
  if [ $RETRIES -le 0 ]; then
    echo "Postgres did not become ready in time" >&2
    exit 1
  fi

  export DATABASE_URL="postgres://$PG_USER:$PG_PASS@localhost:$PG_PORT/$PG_DB"
  echo "DATABASE_URL set to $DATABASE_URL"
fi

echo "Installing dependencies..."
npm install

echo "Building app..."
npm run build

if [ "$USE_DOCKER" = true ]; then
  echo "Starting server (production)..."

  echo "Note: set SMTP_USER and SMTP_PASS in your shell before running if you want real outgoing email. EMAIL_TO defaults to ${EMAIL_TO}."

  # start server in background so we can open the browser
  NODE_ENV=production DATABASE_URL="${DATABASE_URL:-}" node dist/index.cjs &
  SERVER_PID=$!

  echo "Server PID: $SERVER_PID"

  # wait briefly for server to start
  sleep 1
else
  echo "Starting dev server (no Docker) — uses in-memory fallback if available."
  echo "Note: set SMTP_USER and SMTP_PASS in your shell before running if you want real outgoing email. EMAIL_TO defaults to ${EMAIL_TO}."

  # run the dev server (tsx) in background so we can open the browser
  NODE_ENV=development npm run dev &
  SERVER_PID=$!

  echo "Dev server PID: $SERVER_PID"

  # wait briefly for server to start
  sleep 1
fi

if [ "$OPEN_BROWSER" = true ]; then
  # macOS
  if command -v open >/dev/null 2>&1; then
    open "http://localhost:5000"
  # linux
  elif command -v xdg-open >/dev/null 2>&1; then
    xdg-open "http://localhost:5000"
  fi
fi

wait $SERVER_PID
