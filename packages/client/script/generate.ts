import { NodeFileSystem } from "@effect/platform-node"
import { compile, emitEffectImported, emitEffectShape, emitPromise, write } from "@ninecode/httpapi-codegen"
import {
  ClientApi,
  clientNamespace,
  deprecatedClientPaths,
  effectOmitEndpoints,
  groupNames,
  promiseOmitEndpoints,
} from "@ninecode/protocol/client"
import { Agent } from "@ninecode/schema/agent"
import { Artifact } from "@ninecode/schema/artifact"
import { Automation } from "@ninecode/schema/automation"
import { BlobStore } from "@ninecode/schema/blob-store"
import { Command } from "@ninecode/schema/command"
import { Config } from "@ninecode/schema/config"
import { Credential } from "@ninecode/schema/credential"
import { EnvSecret } from "@ninecode/schema/env-secret"
import { Event } from "@ninecode/schema/event"
import { EventLog } from "@ninecode/schema/event-log"
import { FileDiff } from "@ninecode/schema/file-diff"
import { FileSystem } from "@ninecode/schema/filesystem"
import { Form } from "@ninecode/schema/form"
import { Generate } from "@ninecode/schema/generate"
import { Instruction } from "@ninecode/schema/instruction"
import { InstructionEntry } from "@ninecode/schema/instruction-entry"
import { Integration } from "@ninecode/schema/integration"
import { Job } from "@ninecode/schema/job"
import { Location } from "@ninecode/schema/location"
import { Mcp } from "@ninecode/schema/mcp"
import { Model } from "@ninecode/schema/model"
import { Money } from "@ninecode/schema/money"
import { Permission } from "@ninecode/schema/permission"
import { PermissionSaved } from "@ninecode/schema/permission-saved"
import { Plugin } from "@ninecode/schema/plugin"
import { Project } from "@ninecode/schema/project"
import { Worktree } from "@ninecode/schema/worktree"
import { AgentAttachment, FileAttachment, Prompt, PromptMention } from "@ninecode/schema/prompt"
import { PromptInput } from "@ninecode/schema/prompt-input"
import { Provider } from "@ninecode/schema/provider"
import { Pty } from "@ninecode/schema/pty"
import { Push } from "@ninecode/schema/push"
import { PtyTicket } from "@ninecode/schema/pty-ticket"
import { Question } from "@ninecode/schema/question"
import { Reference } from "@ninecode/schema/reference"
import { AbsolutePath, RelativePath } from "@ninecode/schema/schema"
import { Session } from "@ninecode/schema/session"
import { SessionAsset } from "@ninecode/schema/session-asset"
import { SessionContextUsage } from "@ninecode/schema/session-context-usage"
import { SessionMessage } from "@ninecode/schema/session-message"
import { SessionInbox } from "@ninecode/schema/session-inbox"
import { Shell } from "@ninecode/schema/shell"
import { Skill } from "@ninecode/schema/skill"
import { Snapshot } from "@ninecode/schema/snapshot"
import { UsageLimits } from "@ninecode/schema/usage-limits"
import { Vcs } from "@ninecode/schema/vcs"
import { WebSearch } from "@ninecode/schema/websearch"
import { Workspace } from "@ninecode/schema/workspace"
import { Effect, Schema } from "effect"
import { fileURLToPath } from "url"

const promiseContract = compile(ClientApi, {
  groupNames,
  omitEndpoints: promiseOmitEndpoints,
  namespace: clientNamespace,
  aliases: deprecatedClientPaths,
})
const effectContract = compile(ClientApi, {
  groupNames,
  omitEndpoints: effectOmitEndpoints,
  namespace: clientNamespace,
  aliases: deprecatedClientPaths,
})
const effectTypeReferences = [
  ...namespaceTypes("Agent", "@ninecode/schema/agent", Agent),
  ...namespaceTypes("Artifact", "@ninecode/schema/artifact", Artifact),
  ...namespaceTypes("BlobStore", "@ninecode/schema/blob-store", BlobStore),
  ...namespaceTypes("Automation", "@ninecode/schema/automation", Automation),
  ...namespaceTypes("Command", "@ninecode/schema/command", Command),
  ...namespaceTypes("Config", "@ninecode/schema/config", Config),
  ...namespaceTypes("Credential", "@ninecode/schema/credential", Credential),
  ...namespaceTypes("EnvSecret", "@ninecode/schema/env-secret", EnvSecret),
  ...namespaceTypes("Event", "@ninecode/schema/event", Event),
  ...namespaceTypes("EventLog", "@ninecode/schema/event-log", EventLog),
  ...namespaceTypes("FileDiff", "@ninecode/schema/file-diff", FileDiff),
  ...namespaceTypes("FileSystem", "@ninecode/schema/filesystem", FileSystem),
  ...namespaceTypes("Form", "@ninecode/schema/form", Form),
  ...namespaceTypes("Generate", "@ninecode/schema/generate", Generate),
  ...namespaceTypes("Instruction", "@ninecode/schema/instruction", Instruction),
  ...namespaceTypes("InstructionEntry", "@ninecode/schema/instruction-entry", InstructionEntry),
  ...namespaceTypes("Integration", "@ninecode/schema/integration", Integration),
  ...namespaceTypes("Job", "@ninecode/schema/job", Job),
  typeReference("Location.PublicRef", "@ninecode/schema/location", Location.PublicRef),
  typeReference("Location.PublicInfo", "@ninecode/schema/location", Location.PublicInfo),
  ...namespaceTypes("Mcp", "@ninecode/schema/mcp", Mcp),
  ...namespaceTypes("Model", "@ninecode/schema/model", Model),
  ...namespaceTypes("Money", "@ninecode/schema/money", Money),
  ...namespaceTypes("Permission", "@ninecode/schema/permission", Permission),
  ...namespaceTypes("PermissionSaved", "@ninecode/schema/permission-saved", PermissionSaved),
  ...namespaceTypes("Plugin", "@ninecode/schema/plugin", Plugin),
  ...namespaceTypes("Project", "@ninecode/schema/project", Project),
  ...namespaceTypes("Worktree", "@ninecode/schema/worktree", Worktree),
  ...namespaceTypes("PromptInput", "@ninecode/schema/prompt-input", PromptInput),
  ...namespaceTypes("Provider", "@ninecode/schema/provider", Provider),
  ...namespaceTypes("Pty", "@ninecode/schema/pty", Pty),
  ...namespaceTypes("Push", "@ninecode/schema/push", Push),
  ...namespaceTypes("PtyTicket", "@ninecode/schema/pty-ticket", PtyTicket),
  ...namespaceTypes("Question", "@ninecode/schema/question", Question),
  ...namespaceTypes("Reference", "@ninecode/schema/reference", Reference),
  ...namespaceTypes("Session", "@ninecode/schema/session", Session),
  ...namespaceTypes("SessionAsset", "@ninecode/schema/session-asset", SessionAsset),
  ...namespaceTypes("SessionContextUsage", "@ninecode/schema/session-context-usage", SessionContextUsage),
  ...namespaceTypes("SessionMessage", "@ninecode/schema/session-message", SessionMessage),
  ...namespaceTypes("SessionInbox", "@ninecode/schema/session-inbox", SessionInbox),
  ...namespaceTypes("Shell", "@ninecode/schema/shell", Shell),
  ...namespaceTypes("Skill", "@ninecode/schema/skill", Skill),
  ...namespaceTypes("Snapshot", "@ninecode/schema/snapshot", Snapshot),
  ...namespaceTypes("UsageLimits", "@ninecode/schema/usage-limits", UsageLimits),
  ...namespaceTypes("Vcs", "@ninecode/schema/vcs", Vcs),
  ...namespaceTypes("WebSearch", "@ninecode/schema/websearch", WebSearch),
  ...namespaceTypes("Workspace", "@ninecode/schema/workspace", Workspace),
  typeReference("Prompt", "@ninecode/schema/prompt", Prompt),
  typeReference("PromptMention", "@ninecode/schema/prompt", PromptMention),
  typeReference("FileAttachment", "@ninecode/schema/prompt", FileAttachment),
  typeReference("AgentAttachment", "@ninecode/schema/prompt", AgentAttachment),
  typeReference("AbsolutePath", "@ninecode/schema/schema", AbsolutePath),
  typeReference("RelativePath", "@ninecode/schema/schema", RelativePath),
]

await Effect.runPromise(
  Effect.all(
    [
      write(
        emitPromise(promiseContract, {
          mutableOutputs: true,
        }),
        fileURLToPath(new URL("../src/promise/generated", import.meta.url)),
      ),
      write(
        emitEffectImported(effectContract, {
          module: "../../contract",
          api: "ClientApi",
          shapeModule: "../api/api.js",
        }),
        fileURLToPath(new URL("../src/effect/generated", import.meta.url)),
      ),
      write(
        emitEffectShape(effectContract, {
          typeReferences: effectTypeReferences,
          outputTypes: {
            "event.subscribe": {
              name: "NineCodeEvent",
              import: 'import type { NineCodeEvent } from "@ninecode/protocol/groups/event"',
            },
          },
        }),
        fileURLToPath(new URL("../src/effect/api", import.meta.url)),
      ),
    ],
    { concurrency: 3, discard: true },
  ).pipe(Effect.provide(NodeFileSystem.layer)),
)

function namespaceTypes(namespace: string, module: string, values: object) {
  return Object.entries(values).flatMap(([name, schema]) =>
    Schema.isSchema(schema) ? [typeReference(`${namespace}.${name}`, module, schema)] : [],
  )
}

function typeReference(name: string, module: string, schema: Schema.Top) {
  return {
    schema,
    name,
    import: `import type { ${name.split(".")[0]} } from ${JSON.stringify(module)}`,
  }
}
