import { ensurePluginRuntime, provides } from "@ninecode/plugin/runtime"
import { Plugin, PluginContextProvider, usePlugin } from "@ninecode/plugin/tui"
import { ensureRuntimePluginSupport } from "@opentui/solid/runtime-plugin-support/configure"

ensurePluginRuntime()
ensureRuntimePluginSupport({
  additional: {
    "@ninecode/plugin/tui": { Plugin, PluginContextProvider, usePlugin },
  },
  preserve: provides,
})
