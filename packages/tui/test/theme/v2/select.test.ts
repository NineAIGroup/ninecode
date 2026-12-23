import { expect, test } from "bun:test"
import { selectTheme, selectThemeMode, supportsThemeMode, themeModes } from "@ninecode/theme/tui"
import { getNineCodeClassicTheme } from "../../../src/theme"

test("selects complete light and dark themes independently", () => {
  const light = selectTheme(getNineCodeClassicTheme(), "light")
  const dark = selectTheme(getNineCodeClassicTheme(), "dark")
  expect(selectTheme(getNineCodeClassicTheme())).toEqual(light)
  expect(light.hue).toEqual(getNineCodeClassicTheme().light.hue)
  expect(dark.text).toEqual(getNineCodeClassicTheme().base.text)
  expect(dark.hue).toEqual(getNineCodeClassicTheme().dark.hue)
  expect(selectThemeMode(getNineCodeClassicTheme(), "dark")).toEqual({ theme: dark, mode: "dark" })
})

test("selects the available mode when the requested mode is missing", () => {
  const lightOnly = { base: getNineCodeClassicTheme().base, light: getNineCodeClassicTheme().light } as const
  const darkOnly = { base: getNineCodeClassicTheme().base, dark: getNineCodeClassicTheme().dark } as const

  expect(themeModes(lightOnly)).toEqual(["light"])
  expect(themeModes(darkOnly)).toEqual(["dark"])
  expect(supportsThemeMode(lightOnly, "light")).toBeTrue()
  expect(supportsThemeMode(lightOnly, "dark")).toBeFalse()
  expect(selectThemeMode(lightOnly, "dark")).toEqual({ theme: selectTheme(getNineCodeClassicTheme(), "light"), mode: "light" })
  expect(selectThemeMode(darkOnly, "light")).toEqual({ theme: selectTheme(getNineCodeClassicTheme(), "dark"), mode: "dark" })
})
