#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
ERROR_DIR="${ROOT_DIR}/testing-error"
TIMESTAMP="$(date +"%Y-%m-%d_%H-%M-%S")"
LOG_FILE="${ERROR_DIR}/test-failures-${TIMESTAMP}.log"

cd "${ROOT_DIR}"

echo "[ci] Running Jest test suite..."
set +e
TEST_OUTPUT="$(npx jest --no-color "$@" 2>&1)"
TEST_EXIT=$?
set -e

if [[ ${TEST_EXIT} -ne 0 ]]; then
  mkdir -p "${ERROR_DIR}"
  FAILED_FILES="$(echo "${TEST_OUTPUT}" | grep -E '^FAIL ' || true)"
  {
    echo "=== JEST TEST SUITE FAILED ==="
    echo "Timestamp: $(date -Iseconds)"
    echo "Command: npx jest --no-color $*"
    echo ""
    echo "--- Failed Test Files ---"
    if [[ -n "${FAILED_FILES}" ]]; then
      echo "${FAILED_FILES}"
    else
      echo "(No FAIL lines matched; see full output below)"
    fi
    echo ""
    echo "--- Full Output ---"
    echo "${TEST_OUTPUT}"
  } > "${LOG_FILE}"

  echo "[ci] ERROR: Tests failed. Detailed log saved to: testing-error/$(basename "${LOG_FILE}")" >&2
  echo "${TEST_OUTPUT}" >&2
  exit "${TEST_EXIT}"
fi

echo "${TEST_OUTPUT}"
echo "[ci] All Jest tests passed."
