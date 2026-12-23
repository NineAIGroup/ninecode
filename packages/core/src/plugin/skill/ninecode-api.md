## [API](https://ninecode.ai/docs/build/api)

NineCode exposes an HTTP API from its server.

Use your built-in tools first (including `tools.ninecode.*` and other Code Mode
namespaces in `search(...)`). Only fall back to `fetch("ninecode:///api/...")`
for things they do not cover. It reaches this NineCode server,
already signed in, and uses the session's directory. The `sessionID` global
holds the calling session's ID:

```js
const session = await (await fetch(`ninecode:///api/session/${sessionID}`)).json()
```

Read `skill://ninecode/api.md` for the available endpoints, then the file it
points to for the group you need.
