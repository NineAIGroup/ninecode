#!/bin/sh
# Runs ninecode-native against the elected ninecode background service, as the root `dev:live` does for the
# TypeScript TUI: the dev storage channel, the service's URL, and its private password.
#
# Usage: script/live.sh [ninecode-native arguments...]
set -eu

rs=$(cd "$(dirname "$0")/.." && pwd)
server=$(ninecode service status)
NINECODE_PASSWORD=$(ninecode service get password)
NINECODE_TUI_CHANNEL=dev
export NINECODE_PASSWORD NINECODE_TUI_CHANNEL
# Builds from the workspace so cargo reads .cargo/config.toml, then runs in the caller's directory.
(cd "$rs" && cargo build --quiet --bin ninecode-native)
exec "$rs/target/debug/ninecode-native" "$@" --server "$server"
