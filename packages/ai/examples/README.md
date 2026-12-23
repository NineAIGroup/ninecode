# Examples

Small runnable programs for every public API of `@ninecode/ai`, with the Promise version (`<name>.ts`) next to the
Effect version (`<name>.effect.ts`) wherever the API exists on both entry points. They import only public paths
(`@ninecode/ai`, `@ninecode/ai/effect`, `@ninecode/ai/providers`, `@ninecode/ai/apis`, `@ninecode/ai/testing`).

| Topic                    | Examples                                                                                                                                                                             |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [basics](basics)         | `text`, `generate`, `stream` and `collect`, conversations, finish reasons, raw events, the message model                                                                             |
| [tools](tools)           | `ai.loop`, tool calls you run yourself, Zod / Valibot / JSON Schema tools, freeform tools, async tools                                                                               |
| [media](media)           | images (and previews, and jobs), speech, transcription (and jobs), video (polled, streamed, jobs), embeddings, decisions, `Media` inputs and asset helpers, media `request` builders |
| [providers](providers)   | built-in providers and package paths, every provider and wire API, `Provider.make`, custom `Api.make`                                                                                |
| [errors](errors)         | the `reason` union, `isRetryable`, `retryAfterMs` and retries, incomplete answers                                                                                                    |
| [http](http)             | client and per-call middleware, timeouts in milliseconds and `Duration`s, `native` options, `http` overlays                                                                          |
| [websocket](websocket)   | a WebSocket pool with `closeIdleAfter` behind `AI.make({ webSocket })` / `WebSocket.Service`                                                                                         |
| [compaction](compaction) | `ai.compact` with the endpoint and the streamed checkpoint                                                                                                                           |
| [testing](testing)       | `TestLLM`, `TestAI` and `compileRequest`; a fake `fetch` for the Promise API                                                                                                         |

[`tutorial.ts`](tutorial.ts) is a longer walkthrough of the Effect API (`bun examples/tutorial.ts <example>`).

## Running

Each file runs on its own with the provider's key in the environment:

```sh
OPENAI_API_KEY=... bun examples/basics/text.ts
OPENAI_API_KEY=... bun examples/basics/text.effect.ts
```

## How they run in tests

[`test/examples.test.ts`](../test/examples.test.ts) runs every example offline against recorded HTTP and WebSocket
traffic in `test/fixtures/recordings/examples/<topic>/<name>.json`. The examples take their transport from one place:

- A Promise example exports `main(fetch?)` and builds its client with `const ai = AI.make({ fetch })`. With no
  argument that is the default `ai`; the test passes a `fetch` that answers from the cassette. The WebSocket example
  also takes a `connector`.
- An Effect example exports `program`, which needs `AI.Service`, and runs it with `AI.layerFetch` when started
  directly. The test provides `AI.layerWith(<recorded HttpClient>)` instead. An example that builds its own services
  exports `layer(base)` too.

The Promise and Effect versions of an example share one cassette, so they must send the same requests. Without a
cassette, and outside CI, the test records one live with the key from the environment. Media and transcription jobs
replay copies of `xai-video` and `assemblyai-transcription` recordings with the running polls dropped, so replay never
waits between polls; `errors/retry` starts with a hand-written 429.

## Snippets for docs

Mark the part of an example docs should show with `// #region <id>` and `// #endregion`; regions with the same id in
one file join, so a snippet can include the imports. Then:

- `bun script/examples.ts snippets` prints every region as JSON, keyed `<topic>/<file>#<id>` with its file and code,
  for the docs site to read.
- A block in `README.md` preceded by `<!-- example: <topic>/<file>#<id> -->` is that region;
  `bun script/examples.ts readme` refreshes them and the test fails when one is stale.

## Parity with `ninecode-ai` (Rust)

Every Promise example here has a Rust twin in `packages/ai-rs/crates/ninecode-ai/examples/<topic>_<name>.rs` with the
same `#region` ids and shared cassettes. Intentional differences:

- **TypeScript-only:** `testing/test-ai.effect.ts`, `testing/test-llm.effect.ts` (Effect-only test doubles), and
  `tutorial.ts` (interactive Effect walkthrough).
- **Rust-only:** 14 provider-focused examples (`providers_alibaba.rs`, `providers_amazon_bedrock.rs`,
  `providers_anthropic.rs`, `providers_anthropic_cache.rs`, `providers_anthropic_compatible.rs`,
  `providers_anthropic_pdf.rs`, `providers_azure.rs`, `providers_google.rs`, `providers_google_vertex.rs`,
  `providers_meta.rs`, `providers_minimax.rs`, `providers_moonshot.rs`, `providers_tier1_fleet.rs`, and
  `providers_zai.rs`) demonstrating typed Rust provider handles and per-provider option structs.

## Every export

Generated by `bun script/examples.ts audit` from the runtime exports of each public entry point and the methods of each
`ai`; type-only exports aren't listed. `bun script/examples.ts unused` prints the ones no example uses.

<!-- prettier-ignore-start -->
<!-- audit -->
| Export | Entry points | Promise examples | Effect examples | Coverage |
| --- | --- | --- | --- | --- |
| `AI` | `@ninecode/ai` `@ninecode/ai/effect` | [basics/conversation](basics/conversation.ts), [basics/generate](basics/generate.ts), [basics/outcomes](basics/outcomes.ts) and 36 more | [basics/conversation](basics/conversation.effect.ts), [basics/generate](basics/generate.effect.ts), [basics/messages](basics/messages.effect.ts) and 37 more | both |
| `AIError` | `@ninecode/ai` `@ninecode/ai/effect` | [errors/incomplete](errors/incomplete.ts), [errors/reasons](errors/reasons.ts), [errors/retry](errors/retry.ts) and 3 more | [providers/custom-api](providers/custom-api.effect.ts), [testing/test-llm](testing/test-llm.effect.ts) | both |
| `Api` | `@ninecode/ai` `@ninecode/ai/effect` | [providers/custom-api](providers/custom-api.ts) | [providers/custom-api](providers/custom-api.effect.ts) | both |
| `CompactionPart` | `@ninecode/ai` `@ninecode/ai/effect` | [basics/messages](basics/messages.ts) | [basics/messages](basics/messages.effect.ts) | both |
| `EffortPart` | `@ninecode/ai` `@ninecode/ai/effect` | [basics/messages](basics/messages.ts) | [basics/messages](basics/messages.effect.ts) | both |
| `Media` | `@ninecode/ai` `@ninecode/ai/effect` | [media/inputs](media/inputs.ts) | [media/inputs](media/inputs.effect.ts), [testing/test-ai](testing/test-ai.effect.ts) | both |
| `MediaPart` | `@ninecode/ai` `@ninecode/ai/effect` | — | — | not covered |
| `Message` | `@ninecode/ai` `@ninecode/ai/effect` | [basics/conversation](basics/conversation.ts), [basics/generate](basics/generate.ts), [basics/messages](basics/messages.ts) and 8 more | [basics/conversation](basics/conversation.effect.ts), [basics/generate](basics/generate.effect.ts), [basics/messages](basics/messages.effect.ts) and 9 more | both |
| `ModelID` | `@ninecode/ai` `@ninecode/ai/effect` | [basics/messages](basics/messages.ts) | [basics/messages](basics/messages.effect.ts) | both |
| `Provider` | `@ninecode/ai` `@ninecode/ai/effect` | [providers/catalog](providers/catalog.ts), [providers/custom-api](providers/custom-api.ts), [providers/provider-make](providers/provider-make.ts) | [providers/catalog](providers/catalog.effect.ts), [providers/custom-api](providers/custom-api.effect.ts), [providers/provider-make](providers/provider-make.effect.ts) | both |
| `ProviderID` | `@ninecode/ai` `@ninecode/ai/effect` | — | [basics/messages](basics/messages.effect.ts) | Effect only |
| `ReasoningEfforts` | `@ninecode/ai` `@ninecode/ai/effect` | [basics/messages](basics/messages.ts) | [basics/messages](basics/messages.effect.ts) | both |
| `ReasoningPart` | `@ninecode/ai` `@ninecode/ai/effect` | [basics/messages](basics/messages.ts) | [basics/messages](basics/messages.effect.ts) | both |
| `Secret` | `@ninecode/ai` `@ninecode/ai/effect` | [providers/built-in](providers/built-in.ts) | [providers/built-in](providers/built-in.effect.ts) | both |
| `StreamEvent` | `@ninecode/ai` `@ninecode/ai/effect` | [providers/custom-api](providers/custom-api.ts) | [providers/custom-api](providers/custom-api.effect.ts), [testing/test-llm](testing/test-llm.effect.ts) | both |
| `SystemPart` | `@ninecode/ai` `@ninecode/ai/effect` | [basics/messages](basics/messages.ts) | [basics/messages](basics/messages.effect.ts) | both |
| `TextPart` | `@ninecode/ai` `@ninecode/ai/effect` | [basics/messages](basics/messages.ts) | [basics/messages](basics/messages.effect.ts) | both |
| `ToolCallPart` | `@ninecode/ai` `@ninecode/ai/effect` | [basics/messages](basics/messages.ts) | [basics/messages](basics/messages.effect.ts) | both |
| `ToolDefinition` | `@ninecode/ai` `@ninecode/ai/effect` | [basics/messages](basics/messages.ts) | [basics/messages](basics/messages.effect.ts) | both |
| `ToolEntry` | `@ninecode/ai` `@ninecode/ai/effect` | — | — | not covered |
| `ToolNamespace` | `@ninecode/ai` `@ninecode/ai/effect` | — | — | not covered |
| `ToolResultPart` | `@ninecode/ai` `@ninecode/ai/effect` | [basics/messages](basics/messages.ts) | [basics/messages](basics/messages.effect.ts) | both |
| `ToolResultValue` | `@ninecode/ai` `@ninecode/ai/effect` | — | — | not covered |
| `WebSocket` | `@ninecode/ai` `@ninecode/ai/effect` | [websocket/pool](websocket/pool.ts) | [websocket/pool](websocket/pool.effect.ts) | both |
| `ai` | `@ninecode/ai` `@ninecode/ai/effect` | [basics/messages](basics/messages.ts), [basics/stream](basics/stream.ts), [basics/text](basics/text.ts) and 7 more | [basics/conversation](basics/conversation.effect.ts), [basics/generate](basics/generate.effect.ts), [basics/messages](basics/messages.effect.ts) and 38 more | both |
| `isContextOverflow` | `@ninecode/ai` `@ninecode/ai/effect` | [errors/reasons](errors/reasons.ts) | [errors/reasons](errors/reasons.effect.ts) | both |
| `isRetryable` | `@ninecode/ai` `@ninecode/ai/effect` | [errors/reasons](errors/reasons.ts) | [errors/reasons](errors/reasons.effect.ts) | both |
| `tool` | `@ninecode/ai` `@ninecode/ai/effect` | [tools/async-tools](tools/async-tools.ts), [tools/bash-agent](tools/bash-agent.ts), [tools/freeform](tools/freeform.ts) and 3 more | [testing/test-llm](testing/test-llm.effect.ts), [tools/async-tools](tools/async-tools.effect.ts), [tools/bash-agent](tools/bash-agent.effect.ts) and 4 more | both |
| `ai.bytes` | `@ninecode/ai` `@ninecode/ai/effect` | [media/google-interactions-image](media/google-interactions-image.ts), [media/image](media/image.ts), [media/inputs](media/inputs.ts) and 1 more | [media/google-interactions-image](media/google-interactions-image.effect.ts), [media/image](media/image.effect.ts), [media/inputs](media/inputs.effect.ts) and 1 more | both |
| `ai.base64` | `@ninecode/ai` `@ninecode/ai/effect` | [media/inputs](media/inputs.ts) | [media/inputs](media/inputs.effect.ts) | both |
| `ai.dataUrl` | `@ninecode/ai` `@ninecode/ai/effect` | [media/inputs](media/inputs.ts) | [media/inputs](media/inputs.effect.ts) | both |
| `ai.chunks` | `@ninecode/ai` `@ninecode/ai/effect` | [media/inputs](media/inputs.ts) | [media/inputs](media/inputs.effect.ts) | both |
| `ai.materialize` | `@ninecode/ai` `@ninecode/ai/effect` | [media/inputs](media/inputs.ts), [media/video](media/video.ts) | [media/inputs](media/inputs.effect.ts), [media/video](media/video.effect.ts) | both |
| `ai.file` | `@ninecode/ai` `@ninecode/ai/effect` | [media/decisions](media/decisions.ts), [media/inputs](media/inputs.ts), [media/transcription-jobs](media/transcription-jobs.ts) and 1 more | [media/decisions](media/decisions.effect.ts), [media/inputs](media/inputs.effect.ts), [media/transcription-jobs](media/transcription-jobs.effect.ts) and 1 more | both |
| `ai.write` | `@ninecode/ai` `@ninecode/ai/effect` | [media/image](media/image.ts), [media/inputs](media/inputs.ts), [media/speech](media/speech.ts) and 1 more | [media/inputs](media/inputs.effect.ts) | both |
| `ai.request` | `@ninecode/ai` `@ninecode/ai/effect` | [basics/conversation](basics/conversation.ts), [basics/messages](basics/messages.ts), [basics/stream](basics/stream.ts) and 3 more | [basics/conversation](basics/conversation.effect.ts), [basics/messages](basics/messages.effect.ts), [basics/stream](basics/stream.effect.ts) and 4 more | both |
| `ai.generate` | `@ninecode/ai` `@ninecode/ai/effect` | [basics/conversation](basics/conversation.ts), [basics/generate](basics/generate.ts), [basics/outcomes](basics/outcomes.ts) and 6 more | [basics/conversation](basics/conversation.effect.ts), [basics/generate](basics/generate.effect.ts), [basics/outcomes](basics/outcomes.effect.ts) and 7 more | both |
| `ai.text` | `@ninecode/ai` `@ninecode/ai/effect` | [basics/text](basics/text.ts), [errors/incomplete](errors/incomplete.ts), [errors/reasons](errors/reasons.ts) and 9 more | [basics/text](basics/text.effect.ts), [errors/incomplete](errors/incomplete.effect.ts), [errors/reasons](errors/reasons.effect.ts) and 9 more | both |
| `ai.stream` | `@ninecode/ai` `@ninecode/ai/effect` | [basics/raw-events](basics/raw-events.ts), [basics/stream](basics/stream.ts) | [basics/raw-events](basics/raw-events.effect.ts), [basics/stream](basics/stream.effect.ts) | both |
| `ai.loop` | `@ninecode/ai` `@ninecode/ai/effect` | [tools/bash-agent](tools/bash-agent.ts), [tools/loop](tools/loop.ts), [tools/schemas](tools/schemas.ts) | [testing/test-llm](testing/test-llm.effect.ts), [tools/bash-agent](tools/bash-agent.effect.ts), [tools/loop](tools/loop.effect.ts) and 1 more | both |
| `ai.collect` | `@ninecode/ai` `@ninecode/ai/effect` | [basics/stream](basics/stream.ts), [tools/loop](tools/loop.ts), [tools/schemas](tools/schemas.ts) | [basics/stream](basics/stream.effect.ts), [testing/test-llm](testing/test-llm.effect.ts), [tools/bash-agent](tools/bash-agent.effect.ts) and 2 more | both |
| `ai.compact` | `@ninecode/ai` `@ninecode/ai/effect` | [compaction/checkpoint](compaction/checkpoint.ts), [compaction/endpoint](compaction/endpoint.ts) | [compaction/checkpoint](compaction/checkpoint.effect.ts), [compaction/endpoint](compaction/endpoint.effect.ts) | both |
| `ai.canCompact` | `@ninecode/ai` `@ninecode/ai/effect` | [compaction/endpoint](compaction/endpoint.ts) | [compaction/checkpoint](compaction/checkpoint.effect.ts) | both |
| `ai.image.request` | `@ninecode/ai` `@ninecode/ai/effect` | [media/requests](media/requests.ts) | [media/requests](media/requests.effect.ts) | both |
| `ai.image.generate` | `@ninecode/ai` `@ninecode/ai/effect` | [media/google-interactions-image](media/google-interactions-image.ts), [media/image](media/image.ts) | [media/google-interactions-image](media/google-interactions-image.effect.ts), [media/image](media/image.effect.ts), [testing/test-ai](testing/test-ai.effect.ts) | both |
| `ai.image.stream` | `@ninecode/ai` `@ninecode/ai/effect` | [media/image-stream](media/image-stream.ts) | [media/image-stream](media/image-stream.effect.ts) | both |
| `ai.image.start` | `@ninecode/ai` `@ninecode/ai/effect` | [media/image-jobs](media/image-jobs.ts) | [media/image-jobs](media/image-jobs.effect.ts) | both |
| `ai.image.status` | `@ninecode/ai` `@ninecode/ai/effect` | [media/image-jobs](media/image-jobs.ts) | [media/image-jobs](media/image-jobs.effect.ts) | both |
| `ai.image.result` | `@ninecode/ai` `@ninecode/ai/effect` | [media/image-jobs](media/image-jobs.ts) | [media/image-jobs](media/image-jobs.effect.ts) | both |
| `ai.image.cancel` | `@ninecode/ai` `@ninecode/ai/effect` | [media/image-jobs](media/image-jobs.ts) | [media/image-jobs](media/image-jobs.effect.ts) | both |
| `ai.decision.request` | `@ninecode/ai` `@ninecode/ai/effect` | [media/requests](media/requests.ts) | [media/requests](media/requests.effect.ts) | both |
| `ai.decision.generate` | `@ninecode/ai` `@ninecode/ai/effect` | [media/decisions](media/decisions.ts) | [media/decisions](media/decisions.effect.ts) | both |
| `ai.embedding.request` | `@ninecode/ai` `@ninecode/ai/effect` | [media/requests](media/requests.ts) | [media/requests](media/requests.effect.ts) | both |
| `ai.embedding.generate` | `@ninecode/ai` `@ninecode/ai/effect` | [media/embeddings](media/embeddings.ts) | [media/embeddings](media/embeddings.effect.ts) | both |
| `ai.video.request` | `@ninecode/ai` `@ninecode/ai/effect` | [media/requests](media/requests.ts) | [media/requests](media/requests.effect.ts) | both |
| `ai.video.generate` | `@ninecode/ai` `@ninecode/ai/effect` | [media/video](media/video.ts) | [media/video](media/video.effect.ts) | both |
| `ai.video.stream` | `@ninecode/ai` `@ninecode/ai/effect` | [media/video-stream](media/video-stream.ts) | [media/video-stream](media/video-stream.effect.ts) | both |
| `ai.video.start` | `@ninecode/ai` `@ninecode/ai/effect` | [media/video-jobs](media/video-jobs.ts) | [media/video-jobs](media/video-jobs.effect.ts) | both |
| `ai.video.status` | `@ninecode/ai` `@ninecode/ai/effect` | [media/video-jobs](media/video-jobs.ts) | [media/video-jobs](media/video-jobs.effect.ts) | both |
| `ai.video.result` | `@ninecode/ai` `@ninecode/ai/effect` | [media/video-jobs](media/video-jobs.ts) | [media/video-jobs](media/video-jobs.effect.ts) | both |
| `ai.video.cancel` | `@ninecode/ai` `@ninecode/ai/effect` | [media/video-jobs](media/video-jobs.ts) | [media/video-jobs](media/video-jobs.effect.ts) | both |
| `ai.speech.request` | `@ninecode/ai` `@ninecode/ai/effect` | [media/requests](media/requests.ts) | [media/requests](media/requests.effect.ts) | both |
| `ai.speech.generate` | `@ninecode/ai` `@ninecode/ai/effect` | [media/speech](media/speech.ts) | [media/speech](media/speech.effect.ts) | both |
| `ai.speech.stream` | `@ninecode/ai` `@ninecode/ai/effect` | [media/speech](media/speech.ts) | [media/speech](media/speech.effect.ts) | both |
| `ai.transcription.request` | `@ninecode/ai` `@ninecode/ai/effect` | [media/requests](media/requests.ts) | [media/requests](media/requests.effect.ts) | both |
| `ai.transcription.generate` | `@ninecode/ai` `@ninecode/ai/effect` | [media/transcription](media/transcription.ts) | [media/transcription](media/transcription.effect.ts) | both |
| `ai.transcription.stream` | `@ninecode/ai` `@ninecode/ai/effect` | [media/transcription](media/transcription.ts) | [media/transcription](media/transcription.effect.ts) | both |
| `ai.transcription.start` | `@ninecode/ai` `@ninecode/ai/effect` | [media/transcription-jobs](media/transcription-jobs.ts) | [media/transcription-jobs](media/transcription-jobs.effect.ts) | both |
| `ai.transcription.status` | `@ninecode/ai` `@ninecode/ai/effect` | [media/transcription-jobs](media/transcription-jobs.ts) | [media/transcription-jobs](media/transcription-jobs.effect.ts) | both |
| `ai.transcription.result` | `@ninecode/ai` `@ninecode/ai/effect` | [media/transcription-jobs](media/transcription-jobs.ts) | [media/transcription-jobs](media/transcription-jobs.effect.ts) | both |
| `ai.transcription.cancel` | `@ninecode/ai` `@ninecode/ai/effect` | [media/transcription-jobs](media/transcription-jobs.ts) | [media/transcription-jobs](media/transcription-jobs.effect.ts) | both |
| `AIErrorReason` | `@ninecode/ai/effect` | — | — | not covered |
| `AssistantMessage` | `@ninecode/ai/effect` | — | — | not covered |
| `CacheHint` | `@ninecode/ai/effect` | — | — | not covered |
| `CachePolicy` | `@ninecode/ai/effect` | — | — | not covered |
| `CachePolicyObject` | `@ninecode/ai/effect` | — | — | not covered |
| `CacheTTL` | `@ninecode/ai/effect` | — | — | not covered |
| `ChoiceAnswer` | `@ninecode/ai/effect` | — | — | not covered |
| `ChoiceQuestion` | `@ninecode/ai/effect` | — | — | not covered |
| `ChoiceValue` | `@ninecode/ai/effect` | — | — | not covered |
| `CompactionCheckpointResponse` | `@ninecode/ai/effect` | — | — | not covered |
| `CompactionResponse` | `@ninecode/ai/effect` | — | — | not covered |
| `ContentBlockID` | `@ninecode/ai/effect` | — | — | not covered |
| `ContentPart` | `@ninecode/ai/effect` | — | — | not covered |
| `DecisionAnswer` | `@ninecode/ai/effect` | — | — | not covered |
| `DecisionErrorAnswer` | `@ninecode/ai/effect` | — | — | not covered |
| `DecisionErrorReason` | `@ninecode/ai/effect` | — | — | not covered |
| `DecisionJsonPart` | `@ninecode/ai/effect` | — | — | not covered |
| `DecisionMediaPart` | `@ninecode/ai/effect` | — | — | not covered |
| `DecisionModelSchema` | `@ninecode/ai/effect` | — | — | not covered |
| `DecisionPart` | `@ninecode/ai/effect` | — | — | not covered |
| `DecisionQuestion` | `@ninecode/ai/effect` | — | — | not covered |
| `DecisionResponse` | `@ninecode/ai/effect` | — | — | not covered |
| `DecisionTextPart` | `@ninecode/ai/effect` | — | — | not covered |
| `EmbeddingModelSchema` | `@ninecode/ai/effect` | — | — | not covered |
| `EmbeddingResponse` | `@ninecode/ai/effect` | — | — | not covered |
| `EmbeddingValue` | `@ninecode/ai/effect` | — | — | not covered |
| `Finish` | `@ninecode/ai/effect` | — | — | not covered |
| `FinishDetails` | `@ninecode/ai/effect` | — | — | not covered |
| `FinishReason` | `@ninecode/ai/effect` | — | — | not covered |
| `Freeform` | `@ninecode/ai/effect` | — | — | not covered |
| `GenerationOptions` | `@ninecode/ai/effect` | — | — | not covered |
| `HttpContext` | `@ninecode/ai/effect` | — | — | not covered |
| `HttpRateLimitDetails` | `@ninecode/ai/effect` | — | — | not covered |
| `HttpTimeout` | `@ninecode/ai/effect` | — | — | not covered |
| `ImageAspectRatio` | `@ninecode/ai/effect` | — | — | not covered |
| `ImageEvent` | `@ninecode/ai/effect` | — | — | not covered |
| `ImageModelSchema` | `@ninecode/ai/effect` | — | — | not covered |
| `ImageResponse` | `@ninecode/ai/effect` | — | — | not covered |
| `JsonSchema` | `@ninecode/ai/effect` | — | — | not covered |
| `LanguageModelSchema` | `@ninecode/ai/effect` | — | — | not covered |
| `MediaEvent` | `@ninecode/ai/effect` | — | — | not covered |
| `MessageRole` | `@ninecode/ai/effect` | — | — | not covered |
| `NativeMetadata` | `@ninecode/ai/effect` | — | — | not covered |
| `NativeOptions` | `@ninecode/ai/effect` | — | — | not covered |
| `PartialResponse` | `@ninecode/ai/effect` | — | — | not covered |
| `PredicateAnswer` | `@ninecode/ai/effect` | — | — | not covered |
| `PredicateQuestion` | `@ninecode/ai/effect` | — | — | not covered |
| `RawEvent` | `@ninecode/ai/effect` | — | — | not covered |
| `ReasoningDelta` | `@ninecode/ai/effect` | — | — | not covered |
| `ReasoningEffort` | `@ninecode/ai/effect` | — | — | not covered |
| `ReasoningEnd` | `@ninecode/ai/effect` | — | — | not covered |
| `ReasoningStart` | `@ninecode/ai/effect` | — | — | not covered |
| `RequestEncoding` | `@ninecode/ai/effect` | — | — | not covered |
| `ResponseID` | `@ninecode/ai/effect` | — | — | not covered |
| `ScoreAnswer` | `@ninecode/ai/effect` | — | — | not covered |
| `ScoreQuestion` | `@ninecode/ai/effect` | — | — | not covered |
| `SpeechEvent` | `@ninecode/ai/effect` | — | — | not covered |
| `SpeechModelSchema` | `@ninecode/ai/effect` | — | — | not covered |
| `SpeechResponse` | `@ninecode/ai/effect` | — | — | not covered |
| `SpeechTimestamp` | `@ninecode/ai/effect` | — | — | not covered |
| `SpeechVoice` | `@ninecode/ai/effect` | — | — | not covered |
| `StepFinish` | `@ninecode/ai/effect` | — | — | not covered |
| `StepStart` | `@ninecode/ai/effect` | — | — | not covered |
| `SystemMessage` | `@ninecode/ai/effect` | — | — | not covered |
| `TextDelta` | `@ninecode/ai/effect` | — | — | not covered |
| `TextEnd` | `@ninecode/ai/effect` | — | — | not covered |
| `TextStart` | `@ninecode/ai/effect` | — | — | not covered |
| `TimeoutScope` | `@ninecode/ai/effect` | — | — | not covered |
| `ToolCall` | `@ninecode/ai/effect` | — | — | not covered |
| `ToolCallID` | `@ninecode/ai/effect` | — | — | not covered |
| `ToolChanges` | `@ninecode/ai/effect` | — | — | not covered |
| `ToolChoice` | `@ninecode/ai/effect` | — | — | not covered |
| `ToolFailure` | `@ninecode/ai/effect` | — | [tools/bash-agent](tools/bash-agent.effect.ts) | Effect only |
| `ToolInputDelta` | `@ninecode/ai/effect` | — | — | not covered |
| `ToolInputEnd` | `@ninecode/ai/effect` | — | — | not covered |
| `ToolInputError` | `@ninecode/ai/effect` | — | — | not covered |
| `ToolInputStart` | `@ninecode/ai/effect` | — | — | not covered |
| `ToolMessage` | `@ninecode/ai/effect` | — | — | not covered |
| `ToolResult` | `@ninecode/ai/effect` | — | — | not covered |
| `ToolRuntime` | `@ninecode/ai/effect` | — | — | not covered |
| `TranscriptionEvent` | `@ninecode/ai/effect` | — | — | not covered |
| `TranscriptionModelSchema` | `@ninecode/ai/effect` | — | — | not covered |
| `TranscriptionResponse` | `@ninecode/ai/effect` | — | — | not covered |
| `TranscriptionSegment` | `@ninecode/ai/effect` | — | — | not covered |
| `TranscriptionTimestamps` | `@ninecode/ai/effect` | — | — | not covered |
| `TranscriptionWord` | `@ninecode/ai/effect` | — | — | not covered |
| `TransportOperation` | `@ninecode/ai/effect` | — | — | not covered |
| `TransportType` | `@ninecode/ai/effect` | — | — | not covered |
| `Usage` | `@ninecode/ai/effect` | — | — | not covered |
| `UserMessage` | `@ninecode/ai/effect` | — | — | not covered |
| `VideoAspectRatio` | `@ninecode/ai/effect` | — | — | not covered |
| `VideoEvent` | `@ninecode/ai/effect` | — | — | not covered |
| `VideoModelSchema` | `@ninecode/ai/effect` | — | — | not covered |
| `VideoResponse` | `@ninecode/ai/effect` | — | — | not covered |
| `Test` | `@ninecode/ai/testing` | — | [testing/test-llm](testing/test-llm.effect.ts) | Effect only |
| `TestAI` | `@ninecode/ai/testing` | — | [testing/test-ai](testing/test-ai.effect.ts) | Effect only |
| `TestLLM` | `@ninecode/ai/testing` | — | [testing/test-ai](testing/test-ai.effect.ts), [testing/test-llm](testing/test-llm.effect.ts) | Effect only |
| `compileRequest` | `@ninecode/ai/testing` | — | [testing/test-ai](testing/test-ai.effect.ts) | Effect only |
| `complete` | `@ninecode/ai/testing` | — | [testing/test-llm](testing/test-llm.effect.ts) | Effect only |
| `failAfter` | `@ninecode/ai/testing` | — | [testing/test-llm](testing/test-llm.effect.ts) | Effect only |
| `hangAfter` | `@ninecode/ai/testing` | — | [testing/test-llm](testing/test-llm.effect.ts) | Effect only |
| `layer` | `@ninecode/ai/testing` | — | [testing/test-llm](testing/test-llm.effect.ts) | Effect only |
| `stop` | `@ninecode/ai/testing` | — | [testing/test-llm](testing/test-llm.effect.ts) | Effect only |
| `text` | `@ninecode/ai/testing` | — | [testing/test-ai](testing/test-ai.effect.ts), [testing/test-llm](testing/test-llm.effect.ts) | Effect only |
| `textWithUsage` | `@ninecode/ai/testing` | — | [testing/test-llm](testing/test-llm.effect.ts) | Effect only |
| `toolCall` | `@ninecode/ai/testing` | — | [testing/test-llm](testing/test-llm.effect.ts) | Effect only |
| `toolCalls` | `@ninecode/ai/testing` | — | [testing/test-llm](testing/test-llm.effect.ts) | Effect only |
| `ChatCompletions` | `@ninecode/ai/apis` | [providers/catalog](providers/catalog.ts), [providers/provider-make](providers/provider-make.ts) | [providers/catalog](providers/catalog.effect.ts), [providers/provider-make](providers/provider-make.effect.ts) | both |
| `CohereChat` | `@ninecode/ai/apis` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `Converse` | `@ninecode/ai/apis` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `Gemini` | `@ninecode/ai/apis` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `Interactions` | `@ninecode/ai/apis` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `Messages` | `@ninecode/ai/apis` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `MistralChat` | `@ninecode/ai/apis` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `OpenAIEmbeddings` | `@ninecode/ai/apis` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `OpenAIImages` | `@ninecode/ai/apis` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `Responses` | `@ninecode/ai/apis` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `SystemOne` | `@ninecode/ai/apis` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `Extraction` | `@ninecode/ai/experimental` | — | — | not covered |
| `ExtractionResponse` | `@ninecode/ai/experimental` | — | — | not covered |
| `Realtime` | `@ninecode/ai/experimental` | — | — | not covered |
| `cloudflareWorkersAIExtractionModel` | `@ninecode/ai/experimental` | — | — | not covered |
| `alibaba` | `@ninecode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `amazonBedrock` | `@ninecode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `anthropic` | `@ninecode/ai/providers` | [providers/built-in](providers/built-in.ts), [tools/bash-agent](tools/bash-agent.ts) | [providers/built-in](providers/built-in.effect.ts), [tools/bash-agent](tools/bash-agent.effect.ts) | both |
| `anthropicCompatible` | `@ninecode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `assemblyai` | `@ninecode/ai/providers` | [media/requests](media/requests.ts), [media/transcription-jobs](media/transcription-jobs.ts) | [media/requests](media/requests.effect.ts), [media/transcription-jobs](media/transcription-jobs.effect.ts) | both |
| `azure` | `@ninecode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `baseten` | `@ninecode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `byteplus` | `@ninecode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `cartesia` | `@ninecode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `cerebras` | `@ninecode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `cloudflareAIGateway` | `@ninecode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `cloudflareWorkersAI` | `@ninecode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `cohere` | `@ninecode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `deepgram` | `@ninecode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `deepinfra` | `@ninecode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `deepseek` | `@ninecode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `digitalocean` | `@ninecode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `elevenlabs` | `@ninecode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `fireworks` | `@ninecode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `google` | `@ninecode/ai/providers` | [media/google-interactions-image](media/google-interactions-image.ts), [providers/built-in](providers/built-in.ts) | [media/google-interactions-image](media/google-interactions-image.effect.ts), [providers/built-in](providers/built-in.effect.ts) | both |
| `googleVertex` | `@ninecode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `groq` | `@ninecode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `meta` | `@ninecode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `minimax` | `@ninecode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `mistral` | `@ninecode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `moonshot` | `@ninecode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `openai` | `@ninecode/ai/providers` | [basics/conversation](basics/conversation.ts), [basics/generate](basics/generate.ts), [basics/messages](basics/messages.ts) and 29 more | [basics/conversation](basics/conversation.effect.ts), [basics/generate](basics/generate.effect.ts), [basics/messages](basics/messages.effect.ts) and 30 more | both |
| `openaiCompatible` | `@ninecode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `ninecode` | `@ninecode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `openrouter` | `@ninecode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `togetherai` | `@ninecode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `typesafeAI` | `@ninecode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `venice` | `@ninecode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `vercelAIGateway` | `@ninecode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `volcengine` | `@ninecode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `xai` | `@ninecode/ai/providers` | [media/requests](media/requests.ts), [media/video-jobs](media/video-jobs.ts), [media/video-stream](media/video-stream.ts) and 1 more | [media/requests](media/requests.effect.ts), [media/video-jobs](media/video-jobs.effect.ts), [media/video-stream](media/video-stream.effect.ts) and 1 more | both |
| `zai` | `@ninecode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `zaiCodingPlan` | `@ninecode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
<!-- /audit -->
<!-- prettier-ignore-end -->
