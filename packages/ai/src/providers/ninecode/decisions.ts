import { Provider } from "../../provider.js"
import { ninecode } from "../ninecode.js"
export type Settings = Provider.SettingsOf<typeof ninecode, "system-one">
export const model = Provider.entrypoint(ninecode, { api: "system-one" })
