#!/bin/bash
# Prepares a Claude Code cloud session. Does nothing on a local machine.
set -uo pipefail
[ "${CLAUDE_CODE_REMOTE:-}" = "true" ] || exit 0
cd "$CLAUDE_PROJECT_DIR" || exit 0

git config user.name "Oleksandr Shtunder"
git config user.email "4teh@ukr.net"

install_dotnet() {
  dotnet --list-sdks 2>/dev/null | grep -q '^10\.' && return 0
  local sudo=""
  [ "$(id -u)" -eq 0 ] || sudo="sudo"
  $sudo apt-get update -qq && $sudo apt-get install -y -qq dotnet-sdk-10.0
}

install_ui() {
  [ -d monument.ui/node_modules ] || (cd monument.ui && npm ci --no-audit --no-fund)
}

log=$(mktemp -d)
install_dotnet >"$log/dotnet" 2>&1 & dotnet_pid=$!
install_ui >"$log/ui" 2>&1 & ui_pid=$!

# Report failures to Claude, but let the session start.
wait "$dotnet_pid" || { echo "Setup: .NET 10 SDK was not installed:"; tail -5 "$log/dotnet"; }
wait "$ui_pid" || { echo "Setup: npm ci failed in monument.ui:"; tail -5 "$log/ui"; }
exit 0
