import { describe, expect, test } from "bun:test"
import { mkdtempSync, writeFileSync } from "node:fs"
import os from "node:os"
import path from "node:path"
import { NinecodeConfig } from "./ninecode-config.js"

describe("ninecode-config", () => {
  test("defaults preserve upstream endpoints, renamed attribution", () => {
    delete process.env.NINECODE_CONFIG
    const { services } = NinecodeConfig.reload()
    expect(services.models.baseUrl).toBe("https://models.opencode.ai")
    expect(services.console.baseUrl).toBe("https://opencode.ai/console")
    expect(services.attribution.title).toBe("ninecode")
    expect(services.userAgent.name).toBe("ninecode")
  })

  test("file overrides endpoints and disables background traffic", () => {
    const dir = mkdtempSync(path.join(os.tmpdir(), "ninecode-config-"))
    const file = path.join(dir, "ninecode-config.json")
    writeFileSync(
      file,
      JSON.stringify({
        version: 1,
        services: {
          models: { baseUrl: "http://localhost:9", enabled: false },
          updates: { enabled: false },
          inference: { baseUrl: "http://localhost:9/inference" },
        },
      }),
    )
    process.env.NINECODE_CONFIG = file
    const { services, path: loaded } = NinecodeConfig.reload()
    expect(loaded).toBe(file)
    expect(services.models).toEqual({ baseUrl: "http://localhost:9", enabled: false })
    expect(services.updates.enabled).toBe(false)
    expect(services.inference.baseUrl).toBe("http://localhost:9/inference")
    // untouched sections keep defaults
    expect(services.console.baseUrl).toBe("https://opencode.ai/console")
    delete process.env.NINECODE_CONFIG
    NinecodeConfig.reload()
  })

  test("env overrides win over file", () => {
    process.env.NINECODE_MODELS_URL = "http://localhost:1234"
    process.env.NINECODE_DISABLE_AUTOUPDATE = "1"
    const { services } = NinecodeConfig.reload()
    expect(services.models.baseUrl).toBe("http://localhost:1234")
    expect(services.updates.enabled).toBe(false)
    delete process.env.NINECODE_MODELS_URL
    delete process.env.NINECODE_DISABLE_AUTOUPDATE
    NinecodeConfig.reload()
  })
})
