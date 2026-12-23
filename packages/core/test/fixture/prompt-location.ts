import type { FileSystem } from "@ninecode/core/filesystem"
import { Bus } from "@ninecode/core/bus"
import { Image } from "@ninecode/core/image"
import { LocationServiceMap } from "@ninecode/core/location-service-map"
import { makeLocationServiceMap } from "./location-service-map"
import type { LocationServices } from "@ninecode/core/location-services"
import { Plugin } from "@ninecode/core/plugin"
import { PluginHooks } from "@ninecode/core/plugin/hooks"
import { Skill } from "@ninecode/core/skill"
import type { Location } from "@ninecode/schema/location"
import { makeGlobalNode } from "@ninecode/util/effect/app-node"
import { LayerNode } from "@ninecode/util/effect/layer-node"
import { Effect, Layer } from "effect"

// Plain-prompt unit fixtures use virtual directories.
export const promptLocationNode = makeGlobalNode({
  service: LocationServiceMap.Service,
  layer: Layer.effect(
    LocationServiceMap.Service,
    Effect.gen(function* () {
      const bus = yield* Bus.Service
      return yield* makeLocationServiceMap(
        (_ref: Location.Ref) =>
          LayerNode.compile(LayerNode.group([PluginHooks.node, Image.node, Skill.node, Plugin.node]), {
            replacements: [
              Bus.node.replace(Layer.succeed(Bus.Service, bus)),
              Plugin.node.replace(Layer.mock(Plugin.Service, { awaitActivation: Effect.void })),
            ],
          }) as unknown as Layer.Layer<LocationServices, FileSystem.DirectoryNotFoundError>,
      )
    }),
  ),
  deps: [Bus.node],
})
