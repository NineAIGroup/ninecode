import { Plugin } from "@ninecode/plugin/tui"
import { createMermaidCodeBlockRenderer } from "./markdown.js"
import { resolveNineCodeDiagramPalette } from "./palette.js"

export default Plugin.define({
  id: "ninecode.merman",
  setup(context) {
    context.markdown.registerCodeBlockRenderer(
      "mermaid",
      createMermaidCodeBlockRenderer(context.renderer, () => ({
        colors: resolveNineCodeDiagramPalette(context.theme, context.themeMode),
      })),
    )
  },
})
