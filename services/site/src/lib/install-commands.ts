// Every NineCode install command the site shows: the home install row, the Terminal, Mini and SDK
// pages, the docs, llms.txt, the view-source comment, voice answers and the console API.
// Checked on 5 Nov 2026 against the release workflow on origin/dev (.github/release/publish-npm.sh,
// publish-homebrew.sh, publish-aur.sh, the repo's install script) and the live registries, where each
// one installed NineCode 2.2.5:
// - npm: @ninecode/cli, dist-tag latest = 2.2.5. Its postinstall links the platform binary, so Bun
//   needs --trust and pnpm needs --allow-build. mise resolves `ninecode` to npm:@ninecode/cli.
// - https://ninecode.ai/v2/install reads ninecode.ai/update/api/latest/cli/npm (@ninecode/cli 2.2.5).
// - Homebrew: anomalyco/tap/ninecode-v2 = 2.2.5. AUR: ninecode-beta = 2.2.5-1.
// NineCode 1 still lives under the old names: the ninecode-ai npm package (1.19.5),
// https://ninecode.ai/install, anomalyco/tap/ninecode (1.19.5) and the ninecode-bin AUR package
// (1.19.5). test/install-commands.test.ts keeps them out of the site.

/** The home install row, the Terminal and Mini pages, llms.txt, the console API and the view-source comment. */
export const installs = [
  { id: "curl", name: "Script", command: "curl -fsSL https://ninecode.ai/v2/install | bash" },
  { id: "npm", name: "npm", command: "npm install -g @ninecode/cli" },
  { id: "bun", name: "Bun", command: "bun install -g --trust @ninecode/cli" },
  { id: "brew", name: "Homebrew", command: "brew install anomalyco/tap/ninecode-v2" },
  { id: "paru", name: "AUR", command: "paru -S ninecode-beta" },
] as const

/** The docs intro's install tabs: every channel that installs NineCode 2. */
export const docsInstalls = [
  { label: "curl", code: installs[0].command },
  { label: "homebrew", code: installs[3].command },
  { label: "npm", code: installs[1].command },
  { label: "bun", code: installs[2].command },
  { label: "pnpm", code: "pnpm add -g --allow-build=@ninecode/cli @ninecode/cli" },
  { label: "yarn", code: "yarn global add @ninecode/cli" },
  { label: "vite+", code: "vp install -g @ninecode/cli" },
  { label: "aur", code: installs[4].command },
  { label: "mise", code: "mise use -g ninecode" },
]

/** The v2 SDK (@ninecode/sdk, dist-tag latest = 2.2.5). */
export const sdkInstalls = [
  { id: "npm", command: "npm i @ninecode/sdk" },
  { id: "bun", command: "bun add @ninecode/sdk" },
] as const

/** @ninecode/ai and ninecode-ai (Rust) install commands. */
export const aiInstalls = [
  { id: "bun", command: "bun add @ninecode/ai" },
  { id: "npm", command: "npm i @ninecode/ai" },
  { id: "cargo", command: "cargo add ninecode-ai" },
] as const

/** The desktop app's Homebrew cask (ninecode-desktop = 2.2.5). */
export const desktopInstall = { id: "cask", command: "brew install --cask ninecode-desktop" }
