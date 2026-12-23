export * as NinecodeConfig from "./ninecode-config.js"

import { existsSync, readFileSync } from "node:fs"
import os from "node:os"
import path from "node:path"

/**
 * External service endpoints for the ninecode rebrand (NIN-631).
 *
 * Every outbound destination that used to be hardcoded (models catalog,
 * update check, console/auth, inference, attribution headers, user agent,
 * web/schema URLs, OAuth client metadata) is read from ninecode-config.json
 * so it can be repointed (own proxy, localhost) or disabled without
 * recompiling. Defaults preserve the current upstream values so existing
 * accounts/models/services keep working.
 *
 * Lookup order: $NINECODE_CONFIG, ./ninecode-config.json (cwd),
 * ninecode-config.json next to the executable, $XDG_CONFIG_HOME/ninecode/,
 * ~/.config/ninecode/. Missing file = built-in defaults, never a crash.
 * Env overrides (single values): NINECODE_MODELS_URL, NINECODE_UPDATE_URL,
 * NINECODE_CONSOLE_URL, NINECODE_INFERENCE_URL,
 * NINECODE_DISABLE_MODELS_FETCH=1, NINECODE_DISABLE_AUTOUPDATE=1,
 * NINECODE_ATTRIBUTION_REFERER, NINECODE_ATTRIBUTION_TITLE.
 */
export interface Services {
  readonly models: { readonly baseUrl: string; readonly enabled: boolean }
  readonly updates: { readonly baseUrl: string; readonly installUrl: string; readonly enabled: boolean }
  readonly console: { readonly baseUrl: string }
  readonly inference: { readonly baseUrl: string }
  readonly web: {
    readonly docsUrl: string
    readonly shareBaseUrl: string
    readonly schemaUrl: string
    readonly themeUrl: string
    readonly configSchemaUrl: string
  }
  readonly attribution: { readonly referer: string; readonly title: string }
  readonly userAgent: { readonly name: string }
  readonly oauth: { readonly clientMetadataUrl: string; readonly clientUri: string; readonly logoUri: string }
}

export const defaults: Services = {
  models: { baseUrl: "https://models.opencode.ai", enabled: true },
  updates: { baseUrl: "https://opencode.ai/update/api", installUrl: "https://opencode.ai/v2/install", enabled: true },
  console: { baseUrl: "https://opencode.ai/console" },
  inference: { baseUrl: "https://opencode.ai/inference" },
  web: {
    docsUrl: "https://opencode.ai/docs",
    shareBaseUrl: "https://opencode.ai",
    schemaUrl: "https://opencode.ai/v2/cli.json",
    themeUrl: "https://opencode.ai/theme.json",
    configSchemaUrl: "https://opencode.ai/config.json",
  },
  attribution: { referer: "https://opencode.ai/", title: "ninecode" },
  userAgent: { name: "ninecode" },
  oauth: {
    clientMetadataUrl: "https://opencode.ai/oauth/opencode/client.json",
    clientUri: "https://opencode.ai",
    logoUri: "https://opencode.ai/web-app-manifest-512x512.png",
  },
}

let cached: { services: Services; path?: string } | undefined

function candidates(): string[] {
  const list: string[] = []
  if (process.env.NINECODE_CONFIG) list.push(process.env.NINECODE_CONFIG)
  list.push(path.join(process.cwd(), "ninecode-config.json"))
  if (process.execPath) list.push(path.join(path.dirname(process.execPath), "ninecode-config.json"))
  const xdg = process.env.XDG_CONFIG_HOME
  if (xdg) list.push(path.join(xdg, "ninecode", "ninecode-config.json"))
  list.push(path.join(os.homedir(), ".config", "ninecode", "ninecode-config.json"))
  return list
}

function merge(base: Services, raw: unknown): Services {
  if (!raw || typeof raw !== "object") return base
  const services = (raw as { services?: Record<string, Record<string, unknown>> }).services
  if (!services || typeof services !== "object") return base
  const out: Record<string, Record<string, unknown>> = {}
  for (const [section, values] of Object.entries(base)) {
    const override = services[section]
    out[section] = { ...values }
    if (!override || typeof override !== "object") continue
    for (const [key, value] of Object.entries(override)) {
      if (!(key in values)) {
        if (process.env.NINECODE_CONFIG_DEBUG) console.error(`[ninecode-config] unknown key services.${section}.${key}`)
        continue
      }
      if (typeof value !== typeof (values as Record<string, unknown>)[key]) {
        if (process.env.NINECODE_CONFIG_DEBUG)
          console.error(`[ninecode-config] ignoring services.${section}.${key}: wrong type`)
        continue
      }
      out[section][key] = value
    }
  }
  return out as unknown as Services
}

function envOverrides(services: Services): Services {
  const env = process.env
  const truthy = (value?: string) => value === "1" || value?.toLowerCase() === "true"
  return {
    ...services,
    models: {
      baseUrl: env.NINECODE_MODELS_URL ?? services.models.baseUrl,
      enabled: truthy(env.NINECODE_DISABLE_MODELS_FETCH) ? false : services.models.enabled,
    },
    updates: {
      ...services.updates,
      baseUrl: env.NINECODE_UPDATE_URL ?? services.updates.baseUrl,
      enabled: truthy(env.NINECODE_DISABLE_AUTOUPDATE) ? false : services.updates.enabled,
    },
    console: { baseUrl: env.NINECODE_CONSOLE_URL ?? services.console.baseUrl },
    inference: { baseUrl: env.NINECODE_INFERENCE_URL ?? services.inference.baseUrl },
    attribution: {
      referer: env.NINECODE_ATTRIBUTION_REFERER ?? services.attribution.referer,
      title: env.NINECODE_ATTRIBUTION_TITLE ?? services.attribution.title,
    },
  }
}

export function load(): { services: Services; path?: string } {
  if (cached) return cached
  let services = defaults
  let found: string | undefined
  for (const candidate of candidates()) {
    if (!existsSync(candidate)) continue
    try {
      services = merge(defaults, JSON.parse(readFileSync(candidate, "utf8")))
      found = candidate
    } catch (error) {
      console.error(`[ninecode-config] failed to parse ${candidate}: ${error}; using built-in defaults`)
    }
    break
  }
  if (process.env.NINECODE_CONFIG_DEBUG)
    console.error(`[ninecode-config] ${found ? `loaded ${found}` : "no config file found, using built-in defaults"}`)
  cached = { services: envOverrides(services), path: found }
  return cached
}

export function services(): Services {
  return load().services
}

/** Test hook: drop the cache so the next load re-reads env/files. */
export function reload(): { services: Services; path?: string } {
  cached = undefined
  return load()
}
