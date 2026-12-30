#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
case "${1:-up}" in
 up) docker compose up --detach --build --wait web
     printf 'Play at http://127.0.0.1:%s/\n' "${HOST_PORT:-5173}" ;;
 down) docker compose down ;;
 test) npm test ;;
 build) docker compose build ;;
 *) echo 'Usage: ./dev.sh [up|down|test|build]' >&2; exit 2 ;;
esac
