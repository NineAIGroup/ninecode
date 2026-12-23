// TODO: Keep additional network capabilities inside Schema and Protocol as the client grows; /effect must never import
// Core or Server. Preserve these datatype exports so internal model reorganizations do not require caller migrations.
import type { Effect } from "effect"
import type { NineCode } from "./client.js"

export * from "./generated/index"
export { NineCode } from "./client.js"
export type {
  AgentApi,
  AppApi,
  CommandApi,
  ConfigApi,
  EventApi,
  IntegrationApi,
  ModelApi,
  PluginApi,
  ProviderApi,
  ReferenceApi,
  RpcApi,
  RpcClient,
  WebSearchApi,
  SessionApi,
  SkillApi,
} from "./api.js"
export { Agent } from "@ninecode/schema/agent"
export { Command } from "@ninecode/schema/command"
export { Config } from "@ninecode/schema/config"
export { Credential } from "@ninecode/schema/credential"
export { Event } from "@ninecode/schema/event"
export { EventLog } from "@ninecode/schema/event-log"
export { FileSystem } from "@ninecode/schema/filesystem"
export { Form } from "@ninecode/schema/form"
export { Integration } from "@ninecode/schema/integration"
export { Location } from "@ninecode/schema/location"
export { Model } from "@ninecode/schema/model"
export { Permission } from "@ninecode/schema/permission"
export { PermissionSaved } from "@ninecode/schema/permission-saved"
export { Project } from "@ninecode/schema/project"
export { Worktree } from "@ninecode/schema/worktree"
export { Vcs } from "@ninecode/schema/vcs"
export { Provider } from "@ninecode/schema/provider"
export { Pty } from "@ninecode/schema/pty"
export { Question } from "@ninecode/schema/question"
export { Reference } from "@ninecode/schema/reference"
export { WebSearch } from "@ninecode/schema/websearch"
export { AbsolutePath, RelativePath } from "@ninecode/schema/schema"
export { Session } from "@ninecode/schema/session"
export { SessionInbox } from "@ninecode/schema/session-inbox"
export { SessionMessage } from "@ninecode/schema/session-message"
export { Skill } from "@ninecode/schema/skill"
export { Prompt } from "@ninecode/schema/prompt"
export { PromptInput } from "@ninecode/schema/prompt-input"
export type { NineCodeEvent } from "@ninecode/protocol/groups/event"
export type NineCodeClient = Effect.Success<ReturnType<typeof NineCode.make>>
