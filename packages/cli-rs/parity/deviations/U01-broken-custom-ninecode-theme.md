# U01: a broken custom `ninecode` theme falls back to the built-in one

**TypeScript.** A custom theme file named `ninecode` replaces the built-in `ninecode` theme
(`packages/tui/src/theme/index.ts:42-52`), and `ninecode` is the theme every failed theme falls back to. When the
custom `ninecode` is malformed, that fallback fails too: the `selected` memo rethrows for `ninecode`
(`packages/tui/src/context/theme.tsx:298-308`), so the TUI stops. For example, `setCustomThemes({ ninecode: { base:
{} } })` makes `parseTheme(allThemes().ninecode)` throw `Invalid theme: ninecode value is an invalid value`.

**Rust.** `ThemeState` (`crates/ui/src/theme/state.rs`) shows the failed theme's error toast as for any broken
theme, then loads the built-in `ninecode` theme and logs `custom theme ninecode: <message>; using the built-in
ninecode theme`. This holds whether the broken custom `ninecode` was selected or was the fallback of another theme
(a broken custom theme, or `system` without a terminal palette).

**Reason.** Defects the TypeScript client shares are fixed in Rust and recorded as deviations. A broken theme file should not stop the client.
