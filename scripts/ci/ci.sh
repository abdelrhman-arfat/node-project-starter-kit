#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "${SCRIPT_DIR}/../.." && pwd)"

DO_PUSH=true
TESTS_ONLY=false
JEST_ARGS=()

for arg in "$@"; do
  case "${arg}" in
    --no-push)
      DO_PUSH=false
      ;;
    --tests-only)
      TESTS_ONLY=true
      DO_PUSH=false
      ;;
    *)
      JEST_ARGS+=("${arg}")
      ;;
  esac
done

cd "${ROOT_DIR}"

bash "${SCRIPT_DIR}/clean-mac.sh"

if [[ "${TESTS_ONLY}" == false ]]; then
  bash "${SCRIPT_DIR}/run-checks.sh"
fi

bash "${SCRIPT_DIR}/run-tests.sh" ${JEST_ARGS[@]+"${JEST_ARGS[@]}"}

if [[ "${DO_PUSH}" == true ]]; then
  CURRENT_BRANCH="$(git rev-parse --abbrev-ref HEAD)"
  echo "[ci] All checks and tests passed. Pushing branch '${CURRENT_BRANCH}' to origin..."
  git push -u origin "${CURRENT_BRANCH}"
  echo "[ci] Push completed."
else
  echo "[ci] All checks and tests passed (git push skipped)."
fi
