import path from "node:path"
import { NINECODE_CHANNEL } from "./version"

export function databasePath(data: string) {
  const filename =
    process.env.NINECODE_DB ??
    (["latest", "dev", "beta", "next", "prod"].includes(NINECODE_CHANNEL) ||
    process.env.NINECODE_DISABLE_CHANNEL_DB === "1" ||
    process.env.NINECODE_DISABLE_CHANNEL_DB === "true"
      ? "ninecode.db"
      : `ninecode-${NINECODE_CHANNEL.replace(/[^a-zA-Z0-9._-]/g, "-")}.db`)
  return filename === ":memory:" ? filename : path.resolve(data, filename)
}
