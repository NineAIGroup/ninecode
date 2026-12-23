import { createHash } from "node:crypto"
import { readFile } from "node:fs/promises"
import { createRequire } from "node:module"
import path from "node:path"

export type NinecodePtyAsset = {
  readonly source: string
  readonly version: string
  readonly sha256: string
}

type Target = {
  readonly platform: string
  readonly arch: string
  readonly libc?: "glibc" | "musl"
}

const core = createRequire(path.resolve(import.meta.dirname, "../../core/package.json"))

async function asset(source: string, version: string): Promise<NinecodePtyAsset> {
  return {
    source,
    version,
    sha256: createHash("sha256")
      .update(await readFile(source))
      .digest("hex"),
  }
}

// The PTY daemon (packages/process-daemon, Rust crate ninecode-pty) is built
// from this repo and embedded when available. Resolution order:
//   1. NINECODE_PTY_BIN (explicit local/CI-built binary, current platform only)
//   2. NINECODE_SIGNED_HELPERS_DIR (signed Windows helper)
//   3. @ninecode/pty-<platform> optional package, if installed
//   4. cargo release output under packages/process-daemon/target (same platform)
// If none is present the CLI is built without an embedded PTY daemon and
// falls back to a `ninecode-pty` executable on PATH at runtime.
export async function resolveNinecodePty(target: Target): Promise<NinecodePtyAsset | undefined> {
  if (target.platform !== "darwin" && target.platform !== "linux" && target.platform !== "win32") return undefined
  if (target.arch !== "arm64" && target.arch !== "x64") return undefined

  const binary = target.platform === "win32" ? "ninecode-pty.exe" : "ninecode-pty"
  const local = process.env.NINECODE_PTY_BIN
  if (local && (target.platform !== process.platform || target.arch !== process.arch))
    throw new Error("NINECODE_PTY_BIN can only be embedded in a build for the current platform and architecture")
  if (local) return asset(path.resolve(local), "local")

  const signedRoot = process.env.NINECODE_SIGNED_HELPERS_DIR
  if (signedRoot && target.platform === "win32") {
    const signed = path.resolve(signedRoot, "ninecode-pty", `win32-${target.arch}`, binary)
    if (!(await Bun.file(signed).exists()))
      throw new Error(`Missing signed ninecode-pty helper for win32-${target.arch}: ${signed}`)
    return asset(signed, "signed")
  }

  const suffix = [target.platform, target.arch, target.platform === "linux" ? (target.libc ?? "glibc") : undefined]
    .filter(Boolean)
    .map((value) => (value === "glibc" ? "gnu" : value))
    .join("-")
  const name = `@ninecode/pty-${suffix}`
  try {
    const pty = createRequire(core.resolve("@ninecode/pty/package.json"))
    const manifest: unknown = JSON.parse(await readFile(pty.resolve(`${name}/package.json`), "utf8"))
    if (!manifest || typeof manifest !== "object" || !("version" in manifest) || typeof manifest.version !== "string")
      throw new Error(`Invalid package metadata for ${name}`)
    return asset(pty.resolve(`${name}/bin/${binary}`), manifest.version)
  } catch {}

  if (target.platform === process.platform && target.arch === process.arch) {
    const root = path.resolve(import.meta.dirname, "../../process-daemon")
    for (const candidate of [path.join(root, "target", "release", binary), path.join(root, "target", "debug", binary)]) {
      if (await Bun.file(candidate).exists()) return asset(candidate, "local")
    }
  }

  console.warn(
    `ninecode-pty: no binary found for ${suffix}; building without embedded PTY daemon ` +
      `(set NINECODE_PTY_BIN or cargo build --release in packages/process-daemon)`,
  )
  return undefined
}
