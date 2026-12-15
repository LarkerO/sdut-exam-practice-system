#!/bin/sh
set -eu

if [ "${RUN_MIGRATIONS:-true}" = "true" ]; then
  echo "[entrypoint] Running database migrations..."
  node /app/migrate.mjs
  echo "[entrypoint] Database migrations completed."
else
  echo "[entrypoint] Skipping database migrations (RUN_MIGRATIONS=${RUN_MIGRATIONS})."
fi

exec "$@"
