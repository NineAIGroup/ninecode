import { Effect } from "effect"
import { AI, ai } from "@ninecode/ai/effect"
import { openai } from "@ninecode/ai/providers"

// #region outcomes
export const program = ai
  .generate({ model: openai().model("gpt-4.1-mini"), prompt: "Write a long poem about the sea.", maxTokens: 16 })
  .pipe(Effect.map((response) => response.finish))
// #endregion

if (import.meta.main) console.log(await Effect.runPromise(program.pipe(Effect.provide(AI.layerFetch))))
