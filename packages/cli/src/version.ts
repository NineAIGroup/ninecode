import { Option, Schema } from "effect"

declare const NINECODE_VERSION: string
declare const NINECODE_CHANNEL: string
declare const NINECODE_ARTIFACT: string
declare const NINECODE_RELEASE_HIGHLIGHTS: string

const version = typeof NINECODE_VERSION === "string" ? NINECODE_VERSION : "local"
const channel = typeof NINECODE_CHANNEL === "string" ? NINECODE_CHANNEL : "local"
const artifact = typeof NINECODE_ARTIFACT === "string" ? NINECODE_ARTIFACT : "cli"
// Stable release builds embed the release notes' Highlights; every other build has none.
const highlights =
  typeof NINECODE_RELEASE_HIGHLIGHTS === "string"
    ? Option.getOrElse(
        Schema.decodeUnknownOption(
          Schema.fromJsonString(Schema.Array(Schema.Struct({ title: Schema.String, body: Schema.String }))),
        )(NINECODE_RELEASE_HIGHLIGHTS),
        () => [],
      )
    : []

export {
  version as NINECODE_VERSION,
  channel as NINECODE_CHANNEL,
  artifact as NINECODE_ARTIFACT,
  highlights as NINECODE_HIGHLIGHTS,
}
export const NINECODE_LOCAL = channel === "local"
