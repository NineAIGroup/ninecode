import type { NineCodeEvent } from "@ninecode/client"
import { useClient } from "./client"

type EventMetadata = {
  directory: string | undefined
}
type NineCodeEventMap = { [Type in NineCodeEvent["type"]]: Extract<NineCodeEvent, { type: Type }> }

export function useEvent() {
  const client = useClient()

  function subscribe(handler: (event: NineCodeEvent, metadata: EventMetadata) => void) {
    return client.event.listen(({ details }) => {
      if (details.type === "server.connected") return
      handler(details, { directory: details.location?.directory })
    })
  }

  function on<T extends NineCodeEvent["type"]>(
    type: T,
    handler: (event: NineCodeEventMap[T], metadata: EventMetadata) => void,
  ) {
    return client.event.on(type, (event) => {
      handler(event, { directory: event.location?.directory })
    })
  }

  return {
    subscribe,
    on,
  }
}
