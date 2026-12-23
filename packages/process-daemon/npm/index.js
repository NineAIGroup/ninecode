import { existsSync } from "node:fs"
import { createRequire } from "node:module"
import path from "node:path"
import { fileURLToPath } from "node:url"

const require = createRequire(import.meta.url)
const supported = process.platform === "darwin" || process.platform === "linux" || process.platform === "win32"
const arch = process.arch === "arm64" || process.arch === "x64" ? process.arch : undefined
const libc = process.platform === "linux" ? (process.report.getReport().header.glibcVersionRuntime ? "gnu" : "musl") : ""
const suffix = [process.platform, arch, libc].filter(Boolean).join("-")
const binary = process.platform === "win32" ? "ninecode-pty.exe" : "ninecode-pty"

function resolve() {
  if (!supported || !arch) return undefined
  if (process.env.NINECODE_PTY_BIN) return process.env.NINECODE_PTY_BIN
  // Published form: per-platform optional dependency @ninecode/pty-<suffix>.
  try {
    return path.join(path.dirname(require.resolve(`@ninecode/pty-${suffix}/package.json`)), "bin", binary)
  } catch {}
  // In-repo form: cargo build output of packages/process-daemon.
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
  for (const candidate of [
    path.join(root, "target", "release", binary),
    path.join(root, "target", "debug", binary),
  ]) {
    if (existsSync(candidate)) return candidate
  }
  return undefined
}

export const binaryPath = resolve()
