import { Provider } from "../../provider.js"
import { ninecode } from "../ninecode.js"
export type Settings = Provider.SettingsOf<typeof ninecode, "openai-transcription">
export const model = Provider.entrypoint(ninecode, { api: "openai-transcription" })
