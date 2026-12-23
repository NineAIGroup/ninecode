import { describe, expect, test } from "bun:test"
import { hasConnectedProvider } from "../../src/util/connected-provider"

const ninecode = { providerID: "ninecode", status: "active" } as const
const ollama = { providerID: "ollama", status: "active" } as const
const providers = [{ id: "ninecode" }, { id: "ollama" }]

describe("hasConnectedProvider", () => {
  test.each<[string, Parameters<typeof hasConnectedProvider>[0], boolean]>([
    ["nothing listed", { integrations: [], providers: [], models: [] }, false],
    ["only NineCode's keyless models", { integrations: [{ connections: [] }], providers, models: [ninecode] }, false],
    [
      "a stored credential",
      {
        integrations: [
          {
            connections: [
              {
                type: "credential",
                method: "key",
                id: "cred_1",
                label: "Work",
              },
            ],
          },
        ],
        providers: [],
        models: [],
      },
      true,
    ],
    [
      "a detected environment variable",
      {
        integrations: [{ connections: [{ type: "env", name: "OPENAI_API_KEY" }] }],
        providers: [],
        models: [],
      },
      true,
    ],
    ["a provider declared only in config", { integrations: [], providers, models: [ninecode, ollama] }, true],
    [
      "only deprecated models",
      {
        integrations: [],
        providers,
        models: [{ ...ollama, status: "deprecated" }],
      },
      false,
    ],
    [
      "models of a provider that is not listed",
      { integrations: [], providers: [{ id: "ninecode" }], models: [ollama] },
      false,
    ],
  ])("%s", (_, input, expected) => {
    expect(hasConnectedProvider(input)).toBe(expected)
  })
})
