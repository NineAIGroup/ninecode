# C09: the database name in `debug paths`

TypeScript: `databasePath` names the file after the channel embedded at build time (`version.ts`):
`ninecode.db` for `latest`, `dev`, `beta`, `next`, and `prod`, else `ninecode-<channel>.db`. A build run from
source has channel `local`, so it prints `ninecode-local.db`.

Rust: the same rule, `NINECODE_DB` and `NINECODE_DISABLE_CHANNEL_DB` included, but the channel is read at run
time: `NINECODE_CHANNEL`, else `latest`. Without the variable it prints `ninecode.db`, the
database of a released client.

Reason: the Rust client has no build channel, and `latest` is the channel whose service and
database it uses by default. The P-CLI scenario `C.1/debug-paths` sets `NINECODE_DISABLE_CHANNEL_DB=1` so both
sides print `ninecode.db`.
