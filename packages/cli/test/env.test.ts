import { expect, test } from "bun:test"
import { Env } from "../src/env"

test("session environment omits server credentials", () => {
  const previousPassword = process.env.NINECODE_PASSWORD
  const previousLegacyPassword = process.env.NINECODE_SERVER_PASSWORD
  const previousValue = process.env.NINECODE_SESSION_ENV_TEST
  process.env.NINECODE_PASSWORD = "password"
  process.env.NINECODE_SERVER_PASSWORD = "legacy"
  process.env.NINECODE_SESSION_ENV_TEST = "included"

  const environment = Env.session()

  if (previousPassword === undefined) delete process.env.NINECODE_PASSWORD
  else process.env.NINECODE_PASSWORD = previousPassword
  if (previousLegacyPassword === undefined) delete process.env.NINECODE_SERVER_PASSWORD
  else process.env.NINECODE_SERVER_PASSWORD = previousLegacyPassword
  if (previousValue === undefined) delete process.env.NINECODE_SESSION_ENV_TEST
  else process.env.NINECODE_SESSION_ENV_TEST = previousValue

  expect(environment.NINECODE_PASSWORD).toBeUndefined()
  expect(environment.NINECODE_SERVER_PASSWORD).toBeUndefined()
  expect(environment.NINECODE_SESSION_ENV_TEST).toBe("included")
})
