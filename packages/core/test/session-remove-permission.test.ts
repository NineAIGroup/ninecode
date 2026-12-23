import { describe, expect } from "bun:test"
import { Effect, Layer } from "effect"
import { Agent } from "@ninecode/core/agent"
import { Bus } from "@ninecode/core/bus"
import { Config } from "@ninecode/core/config"
import { Database } from "@ninecode/core/database/database"
import { AppNodeBuilder } from "@ninecode/core/effect/app-node-builder"
import { Location } from "@ninecode/core/location"
import { Permission } from "@ninecode/core/permission"
import { PermissionSaved } from "@ninecode/core/permission/saved"
import { PluginHooks } from "@ninecode/core/plugin/hooks"
import { Project } from "@ninecode/core/project"
import { AbsolutePath } from "@ninecode/core/schema"
import { Session } from "@ninecode/core/session"
import { SessionExecution } from "@ninecode/core/session/execution"
import { SessionStore } from "@ninecode/core/session/store"
import { LayerNode } from "@ninecode/util/effect/layer-node"
import { location } from "./fixture/location"
import { offlineModels } from "./fixture/models"
import { testEffect } from "./lib/effect"
import { globalProjectNode } from "./lib/project"

// Permission is a location service, so this harness pins the whole graph to one Location,
// the way permission.test.ts does.
const current = Layer.succeed(
  Location.Service,
  Location.Service.of(location({ directory: AbsolutePath.make("/project") })),
)
const configTest = Config.testLayer()
const it = testEffect(
  Layer.merge(
    AppNodeBuilder.build(
      LayerNode.group([
        Database.node,
        Bus.node,
        SessionStore.node,
        PermissionSaved.node,
        Agent.node,
        PluginHooks.node,
        Permission.node,
        Session.node,
      ]),
      [
        Location.node.replace(current),
        Config.node.replace(configTest),
        Project.node.replace(globalProjectNode),
        SessionExecution.node.replace(SessionExecution.noopLayer),
        offlineModels,
      ],
    ),
    configTest,
  ),
)

const sessionLocation = Location.Ref.make({ directory: AbsolutePath.make("/project") })

describe("Session.remove", () => {
  it.effect("clears the session's pending permission requests", () =>
    Effect.gen(function* () {
      const sessions = yield* Session.Service
      const permission = yield* Permission.Service
      const agents = yield* Agent.Service
      yield* agents.transform((editor) =>
        editor.update(Agent.ID.make("test"), (agent) => {
          agent.permissions = []
        }),
      )
      const session = yield* sessions.create({ location: sessionLocation, agent: Agent.ID.make("test") })

      // A standalone request, as POST /api/session/:id/permission creates: nothing awaits it.
      const asked = yield* permission.ask({
        sessionID: session.id,
        action: "shell",
        resources: ["echo hi"],
      })
      expect(asked.effect).toBe("ask")
      expect(yield* permission.forSession(session.id)).toHaveLength(1)

      yield* sessions.remove(session.id)

      expect(yield* permission.forSession(session.id)).toEqual([])
    }),
  )
})
