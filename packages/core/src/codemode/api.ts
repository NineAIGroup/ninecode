export * as CodeModeApi from "./api.js"

import { makeGlobalNode } from "@ninecode/util/effect/app-node"
import { Context, Effect, Layer } from "effect"

export interface Interface {
  readonly fetch: (request: Request) => Effect.Effect<Response, Error>
}

/** Sends a Code Mode `ninecode://` request to this process's NineCode API. The server provides the real one. */
export class Service extends Context.Service<Service, Interface>()("@ninecode/CodeModeApi") {}

const failing = (message: string): Interface => ({ fetch: () => Effect.fail(new Error(message)) })

export const unavailable = failing("ninecode:// URLs are unavailable in this environment.")

export const disabled = failing(
  'ninecode:// URLs are off. In a local or dev build, enable them with NINECODE_FLAGS=ninecode_api or "experimental": { "ninecode_api": true }.',
)

export const node = makeGlobalNode({
  service: Service,
  layer: Layer.succeed(Service, unavailable),
  deps: [],
})

/**
 * The API path and query an `ninecode:///api/...` URL names.
 * Only that form is accepted: no host (which keeps `ninecode://<host>/` free for reaching another server later) and
 * nothing outside `/api/`.
 */
export function path(raw: string) {
  const parsed = URL.parse(raw)
  if (!parsed || !raw.startsWith("ninecode:///") || !parsed.pathname.startsWith("/api/"))
    return Effect.fail(
      new TypeError(`Invalid ninecode URI "${raw}": use ninecode:///api/..., for example "ninecode:///api/session".`),
    )
  return Effect.succeed(`${parsed.pathname}${parsed.search}`)
}
