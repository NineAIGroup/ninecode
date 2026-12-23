# `@ninecode/plugin`

Authoring interfaces and runtime loader support for NineCode V2 plugins:

- `@ninecode/plugin` — [Promise plugin API](./src/README.md)
- `@ninecode/plugin/effect` — [Effect plugin API](./src/effect/README.md)
- `@ninecode/plugin/rpc` — portable RPC contract definitions
- `@ninecode/plugin/tui` — terminal UI plugin API
- `@ninecode/plugin/gui-experimental/*` — generated Psychoscript authoring declarations (`ninecode.d.ts`, `types/plugin.d.ts`, `types/ui.d.ts`), `tsconfig.json`, and `plugin.schema.json` for NineCode Desktop GUI plugins

## Desktop GUI Editor Types And Schema (`@ninecode/plugin/gui-experimental/*`)

NineCode Desktop loads Psychoscript GUI plugins described by a `plugin.toml` manifest. To get TypeScript/JavaScript IntelliSense and TOML validation inside a Psychoscript plugin folder (for example, a `gui/` subfolder inside a hybrid package) without affecting ESM `@ninecode/plugin` server/TUI imports, add a scoped `tsconfig.json` in that folder:

```json
// gui/tsconfig.json
{
  "extends": "@ninecode/plugin/gui-experimental/tsconfig.json"
}
```

In `plugin.toml`, point `#:schema` at the bundled JSON schema for editor completion and validation:

```toml
#:schema ../node_modules/@ninecode/plugin/gui-experimental/plugin.schema.json
id = "my-plugin"
name = "My Plugin"
version = "0.1.0"
contract = "1.22"
```

> Note: `@ninecode/plugin/gui-experimental/*` ships editor declarations, `tsconfig.json`, and `plugin.schema.json` (copied from `packages/desktop/plugins/` during `build` and `pack` so the monorepo keeps a single generated source of truth). Export `./gui-experimental` pointing directly at `plugin.toml` on NineCode Desktop (no dual export).

## Packaging And Runtime `effect`

When the NineCode CLI loads server or TUI plugins, it resolves imports of `effect`, exported `effect/*` subpaths, and `@ninecode/plugin` entrypoints (including imports from dependencies inside a plugin's `node_modules`) to the host's runtime module instances so fibers, loggers, and `Schema` parsers share one copy.

- Declare `"effect": "^4.0.0"` as a `peerDependency` (and `devDependency` for local type-checking and testing) rather than a bundled runtime dependency.
- Do not bundle `effect` into published plugin files; if you build with a bundler, keep `effect` and `effect/*` external. Two copies of `effect` do not share fiber, logger, or `Schema` internals.
- Plugins and their `node_modules` dependencies always receive NineCode's host `effect` instance. Use `effect` APIs and module paths compatible with the NineCode release you target; dependencies built on another `effect` major (such as Effect 3) are not supported.
- Only public `effect` subpaths are provided. A plugin that imports one of Effect's private `internal` modules fails to load with an error naming the path.
- The compiled NineCode binary does not include the Scalar and Swagger UI assets used by Effect's HTTP API docs pages; serving those pages from a plugin shows a notice instead.
