export const available = true

export async function resolveBinary() {
  return process.env.NINECODE_PTY_BIN || "ninecode-pty"
}
