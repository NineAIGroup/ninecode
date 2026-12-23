import { Agent } from "@ninecode/core/agent"
import { App } from "@ninecode/core/app"
import { Artifact } from "@ninecode/core/artifact"
import { BlobStore } from "@ninecode/core/blob-store"
import { AISDK } from "@ninecode/core/aisdk"
import { Automation } from "@ninecode/core/automation"
import { Command } from "@ninecode/core/command"
import { Config } from "@ninecode/core/config"
import { Credential } from "@ninecode/core/credential"
import { Database } from "@ninecode/core/database/database"
import { aiHttpClient } from "@ninecode/core/effect/app-node-platform"
import { Environment } from "@ninecode/core/environment/index"
import { FileAccess } from "@ninecode/core/file-access"
import { Flag } from "@ninecode/core/flag"
import { LayerNodePlatform } from "@ninecode/util/effect/app-node-platform"
import { AppProcess } from "@ninecode/util/process"
import { LayerNode } from "@ninecode/util/effect/layer-node"
import { Bus } from "@ninecode/core/bus"
import { FileSystem } from "@ninecode/core/filesystem"
import { FSUtil } from "@ninecode/util/fs-util"
import { Global } from "@ninecode/util/global"
import { Form } from "@ninecode/core/form"
import { Generate } from "@ninecode/core/generate"
import { InstructionDiscovery } from "@ninecode/core/instruction-discovery"
import { Identity } from "@ninecode/core/identity"
import { Integration } from "@ninecode/core/integration"
import { Job } from "@ninecode/core/job"
import { KV } from "@ninecode/core/kv"
import { Location } from "@ninecode/core/location"
import { Machines } from "@ninecode/core/machine/machines"
import { Mcp } from "@ninecode/core/mcp/index"
import { Model } from "@ninecode/core/model"
import { ModelsDev } from "@ninecode/core/models-dev"
import { Npm } from "@ninecode/util/npm"
import { Plugin } from "@ninecode/core/plugin"
import { PluginHooks } from "@ninecode/core/plugin/hooks"
import { ProviderRefresh } from "@ninecode/core/plugin/provider/refresh"
import { Provider } from "@ninecode/core/provider"
import { PushList } from "@ninecode/core/push/list"
import { PushSender } from "@ninecode/core/push/sender"
import { Session } from "@ninecode/core/session"
import { SessionInbox } from "@ninecode/core/session/inbox"
import { SessionRunnerModel } from "@ninecode/core/session/runner/model"
import { SharedCache } from "@ninecode/core/shared-cache"
import { InstructionEntry } from "@ninecode/core/session/instruction-entry"
import { PersistentPty } from "@ninecode/core/persistent-pty"
import { LocationServiceMap } from "@ninecode/core/location-service-map"
import { AppNodeBuilder } from "@ninecode/core/effect/app-node-builder"
import { Permission } from "@ninecode/core/permission"
import { Reference } from "@ninecode/core/reference"
import { Rpc } from "@ninecode/core/rpc"
import { Skill } from "@ninecode/core/skill"
import { SkillDiscovery } from "@ninecode/core/skill/discovery"
import { Watcher } from "@ninecode/core/filesystem/watcher"
import { Tool } from "@ninecode/core/tool"
import { Vcs } from "@ninecode/core/vcs"
import { VideoGeneration } from "@ninecode/core/video-generation"
import { WebSearch } from "@ninecode/core/websearch"
import { Worktree } from "@ninecode/core/worktree"
import { WorktreeStrategies } from "@ninecode/core/worktree/strategies"
import { Effect, Layer } from "effect"
import { tempLocationLayer } from "../fixture/location"
import { emptyMcpLayer } from "../fixture/mcp"
import { offlineModels } from "../fixture/models"

const npmLayer = Layer.succeed(
  Npm.Service,
  Npm.Service.of({
    add: (name) => Effect.succeed({ directory: "", name }),
    resolve: (name) => Effect.succeed({ directory: "", name }),
    check: () => Effect.succeed(false),
    update: (name) => Effect.succeed({ directory: "", name }),
    follows: () => Effect.succeed(false),
    reject: () => Effect.succeed(false),
    which: () => Effect.undefined,
  }),
)

const generateLayer = Layer.succeed(
  Generate.Service,
  Generate.Service.of({
    text: () => Effect.succeed(""),
    speech: () => Effect.die("unused"),
    image: () => Effect.die("unused"),
    decisions: () => Effect.die("unused"),
    transcription: () => Effect.die("unused"),
    video: {
      start: () => Effect.die("unused"),
      status: () => Effect.die("unused"),
      result: () => Effect.die("unused"),
      cancel: () => Effect.die("unused"),
    },
  }),
)

const configLayer = Config.testLayer()

const permissionLayer = Layer.succeed(
  Permission.Service,
  Permission.Service.of({
    close: Effect.void,
    ask: (input) => Effect.succeed({ id: input.id ?? Permission.ID.create(), effect: "ask" }),
    assert: () => Effect.void,
    assertNotDenied: () => Effect.void,
    allows: () => Effect.succeed(false),
    reply: () => Effect.void,
    get: () => Effect.succeed(undefined),
    forSession: () => Effect.succeed([]),
    list: () => Effect.succeed([]),
    nested: () => Effect.void,
  }),
)

export const makePluginTestLayer = (
  permission = permissionLayer,
  generate = generateLayer,
  replacements: LayerNode.Replacements = [],
) =>
  AppNodeBuilder.build(
    LayerNode.group([
      App.node,
      AppProcess.node,
      FileSystem.node,
      FSUtil.node,
      Location.node,
      Npm.node,
      Credential.node,
      Config.node,
      Flag.node,
      Database.node,
      Environment.node,
      FileAccess.node,
      Global.node,
      Bus.node,
      Form.node,
      Generate.node,
      LayerNodePlatform.httpClient,
      aiHttpClient,
      Plugin.node,
      ProviderRefresh.node,
      Agent.node,
      Artifact.node,
      AISDK.node,
      Automation.node,
      BlobStore.node,
      Provider.node,
      Model.node,
      ModelsDev.node,
      Command.node,
      InstructionDiscovery.node,
      Identity.node,
      Integration.node,
      Job.node,
      KV.node,
      Machines.node,
      Mcp.node,
      SessionInbox.node,
      Session.node,
      SessionRunnerModel.node,
      SharedCache.node,
      InstructionEntry.node,
      PersistentPty.node,
      LocationServiceMap.node,
      Permission.node,
      PluginHooks.node,
      PushList.node,
      PushSender.node,
      Reference.node,
      Rpc.node,
      Skill.node,
      SkillDiscovery.node,
      Tool.node,
      Vcs.node,
      VideoGeneration.node,
      Watcher.node,
      WebSearch.node,
      Worktree.node,
      WorktreeStrategies.node,
    ]),
    [
      Location.node.replace(tempLocationLayer),
      Npm.node.replace(npmLayer),
      Config.node.replace(configLayer),
      Mcp.node.replace(emptyMcpLayer),
      Generate.node.replace(generate),
      Permission.node.replace(permission),
      offlineModels,
      ...replacements,
    ],
  ).pipe(Layer.provideMerge(configLayer))

export const PluginTestLayer = makePluginTestLayer()
