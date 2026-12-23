# rune-theme-ninecode

Vendored copy of the theme crate from https://github.com/anomalyco/rune at
rev `96322fb1cf1dcfe150e4b9eaf3e7351f8305e71f` (the same rev the rest of the
Rune dependencies pin), renamed from its upstream package name to
`rune-theme-ninecode` so the workspace carries no upstream product wording.
Upstream is MIT licensed; see `LICENSE` in this directory. Font licenses are
in `assets/fonts/`.

Changes from upstream:

- Package and crate renamed; provider icon ids renamed to `ninecode` /
  `ninecode-go` to match this fork's provider ids.
- `assets/theme.json` name changed to `NineCode`.
- Generator scripts under upstream `tools/` are not vendored; the generated
  catalogs in `src/` are committed as-is (renamed). Regenerating icons means
  re-vendoring from upstream and re-applying the rename.
- Dev-dependencies dropped and the crate-level doc example marked `ignore`
  (it referenced the upstream `rune_kit` facade, which this workspace aliases
  to `rune-kit-core`).

To update: fetch the upstream theme crate at the new pinned rev, replace
`src/` and `assets/`, re-apply the rename, and keep this file and `LICENSE`.
