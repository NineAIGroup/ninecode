import { expect, test } from "bun:test"
import { App } from "@ninecode/core/app"

test("formats app metadata as a user agent", () => {
  expect(App.useragent(App.make({ name: "sdk", version: "1.2.3", channel: "beta" }))).toBe("ninecode/beta/1.2.3/sdk")
})
