#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
ERROR_DIR="${ROOT_DIR}/testing-error"
TIMESTAMP="$(date +"%Y-%m-%d_%H-%M-%S")"
LOG_FILE="${ERROR_DIR}/check-errors-${TIMESTAMP}.log"

run_step() {
  local label="$1"
  shift
  echo "[ci] Running ${label}..."
  local output
  if ! output="$("$@" 2>&1)"; then
    mkdir -p "${ERROR_DIR}"
    {
      echo "=== CI CHECK FAILED: ${label} ==="
      echo "Timestamp: $(date -Iseconds)"
      echo "Command: $*"
      echo ""
      echo "${output}"
    } > "${LOG_FILE}"
    echo "[ci] ERROR: ${label} failed. Full log saved to: testing-error/$(basename "${LOG_FILE}")" >&2
    echo "${output}" >&2
    exit 1
  fi
}

cd "${ROOT_DIR}"
run_step "typecheck (tsc --noEmit)" npm run typecheck
run_step "lint (eslint src)" npm run lint
run_step "format:check (prettier --check .)" npm run format:check
echo "[ci] All static checks passed."
