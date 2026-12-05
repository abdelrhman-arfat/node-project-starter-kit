#!/usr/bin/env bash
set -euo pipefail

if command -v dot_clean >/dev/null 2>&1; then
  echo "[ci] Running dot_clean -m ."
  dot_clean -m .
else
  echo "[ci] dot_clean not found; skipping macOS metadata cleanup."
fi
