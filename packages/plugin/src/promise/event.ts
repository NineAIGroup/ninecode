import type { NineCodeEvent } from "@ninecode/client"
import type { SelectedEvent, SubscribeOptions } from "@ninecode/client/promise/api"

// Space events go only to event stream subscribers of their space, never to plugins.
type EventType = Exclude<NineCodeEvent["type"], "server.connected" | `experimental.space.${string}`>

export interface EventDomain {
  readonly subscribe: <Type extends EventType = EventType>(
    options?: SubscribeOptions<Type>,
  ) => AsyncIterable<SelectedEvent<NineCodeEvent, Type>>
}
