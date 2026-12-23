//! NineCode Zen / Go inference provider ([`NineCode`]).

use crate::protocols::{anthropic_messages, openai_chat};
#[cfg(feature = "google")]
use crate::protocols::{gemini, google_interactions};
use crate::provider::{AuthSource, Provider};

pub(crate) const DEFAULT_CHAT_BASE_URL: &str = "https://ninecode.ai/inference/openai/v1";
pub(crate) const DEFAULT_MESSAGES_BASE_URL: &str = "https://ninecode.ai/inference/anthropic/v1";
pub(crate) const DEFAULT_GOOGLE_BASE_URL: &str = "https://ninecode.ai/inference/google/v1beta";
pub(crate) const DEFAULT_XAI_BASE_URL: &str = "https://ninecode.ai/inference/xai/v1";
pub(crate) const DEFAULT_MINIMAX_VIDEO_BASE_URL: &str = "https://ninecode.ai/inference/minimax";
pub(crate) const DEFAULT_SYSTEM_ONE_BASE_URL: &str = "https://ninecode.ai/inference/systemone/v1";

define_provider_handle! {
    /// Typed NineCode Zen / Go inference provider handle.
    pub struct NineCode;
}
impl_provider_default_from_env!(NineCode);
impl_provider_language!(NineCode);
impl_provider_named_api!(
    NineCode,
    chat,
    crate::api::ApiKind::Language,
    "chat-completions",
    "Build an NineCode Chat Completions model."
);
impl_provider_named_api!(
    NineCode,
    messages,
    crate::api::ApiKind::Language,
    "messages",
    "Build an NineCode Anthropic Messages model."
);
impl_provider_named_api!(
    NineCode,
    responses,
    crate::api::ApiKind::Language,
    "responses",
    "Build an NineCode OpenAI Responses model.",
    cfg = "openai-responses"
);
impl_provider_named_api!(
    NineCode,
    gemini,
    crate::api::ApiKind::Language,
    "generate-content",
    "Build an NineCode Gemini GenerateContent model.",
    cfg = "google"
);
impl_provider_named_api!(
    NineCode,
    interactions,
    crate::api::ApiKind::Language,
    "interactions",
    "Build an NineCode Google Interactions model.",
    cfg = "google"
);
impl_provider_image!(NineCode);
impl_provider_video!(NineCode);
impl_provider_embedding!(NineCode);
impl_provider_decision!(NineCode);
impl_provider_transcription!(NineCode);
impl_provider_speech!(NineCode);

impl NineCode {
    /// Build the NineCode provider reading `NINECODE_API_KEY` lazily on each request.
    pub fn from_env() -> Self {
        let mut builder = Provider::builder("ninecode")
            .auth(AuthSource::bearer_env(["NINECODE_API_KEY"]))
            .api(openai_chat::api().with(|o| {
                o.base_url = Some(DEFAULT_CHAT_BASE_URL.to_owned());
            }))
            .api(anthropic_messages::api().with(|o| {
                o.base_url = Some(DEFAULT_MESSAGES_BASE_URL.to_owned());
                o.auth = Some(AuthSource::header_env("x-api-key", ["NINECODE_API_KEY"]));
                o.metadata_key = Some("anthropic".to_owned());
            }));
        #[cfg(feature = "google")]
        {
            builder = builder
                .api(gemini::api().with(|o| {
                    o.base_url = Some(DEFAULT_GOOGLE_BASE_URL.to_owned());
                    o.auth = Some(AuthSource::header_env(
                        "x-goog-api-key",
                        ["NINECODE_API_KEY"],
                    ));
                    o.metadata_key = Some("google".to_owned());
                }))
                .api(google_interactions::api().with(|o| {
                    o.base_url = Some(DEFAULT_GOOGLE_BASE_URL.to_owned());
                    o.auth = Some(AuthSource::header_env(
                        "x-goog-api-key",
                        ["NINECODE_API_KEY"],
                    ));
                    o.metadata_key = Some("google".to_owned());
                }));
        }
        #[cfg(feature = "openai-responses")]
        {
            builder = builder.api(crate::protocols::openai_responses::api().with(|o| {
                o.base_url = Some(DEFAULT_CHAT_BASE_URL.to_owned());
                o.metadata_key = Some("openai".to_owned());
                o.native_defaults_fn = Some(std::sync::Arc::new(
                    crate::protocols::shared::openai_responses_default_options,
                ));
            }));
        }
        #[cfg(feature = "embedding")]
        {
            builder = builder.api(crate::protocols::openai_embeddings::api().with(|o| {
                o.base_url = Some(DEFAULT_CHAT_BASE_URL.to_owned());
            }));
        }
        #[cfg(feature = "decision")]
        {
            builder = builder
                .api(crate::protocols::system_one::api().with(|o| {
                    o.base_url = Some(DEFAULT_SYSTEM_ONE_BASE_URL.to_owned());
                    o.headers
                        .insert("typesafe-danger-zone-images".into(), "true".into());
                }))
                .api(crate::protocols::openai_decisions::api().with(|o| {
                    o.base_url = Some(DEFAULT_CHAT_BASE_URL.to_owned());
                }));
        }
        #[cfg(feature = "transcription")]
        {
            builder = builder.api(crate::protocols::openai_transcription::api().with(|o| {
                o.base_url = Some(DEFAULT_CHAT_BASE_URL.to_owned());
            }));
        }
        // Every speech model, whoever makes it, speaks OpenAI's speech API at NineCode's inference, which also takes a
        // `language` that OpenAI's own rejects.
        #[cfg(feature = "speech")]
        {
            builder = builder.api(
                crate::protocols::openai_speech::api_with_language().with(|o| {
                    o.base_url = Some(DEFAULT_CHAT_BASE_URL.to_owned());
                }),
            );
        }
        #[cfg(feature = "image")]
        {
            builder = builder
                .api(crate::protocols::openai_images::api().with(|o| {
                    o.base_url = Some(DEFAULT_CHAT_BASE_URL.to_owned());
                }))
                .api(crate::protocols::google_images::api().with(|o| {
                    o.base_url = Some(DEFAULT_GOOGLE_BASE_URL.to_owned());
                    o.auth = Some(AuthSource::header_env(
                        "x-goog-api-key",
                        ["NINECODE_API_KEY"],
                    ));
                }))
                .api(
                    crate::protocols::google_interactions_images::api().with(|o| {
                        o.base_url = Some(DEFAULT_GOOGLE_BASE_URL.to_owned());
                        o.auth = Some(AuthSource::header_env(
                            "x-goog-api-key",
                            ["NINECODE_API_KEY"],
                        ));
                        o.metadata_key = Some("google".to_owned());
                    }),
                )
                .api(crate::protocols::xai_images::api().with(|o| {
                    o.base_url = Some(DEFAULT_XAI_BASE_URL.to_owned());
                }));
        }
        #[cfg(feature = "video")]
        {
            builder = builder
                .api(
                    crate::protocols::google_interactions_video::api().with(|o| {
                        o.base_url = Some(DEFAULT_GOOGLE_BASE_URL.to_owned());
                        o.auth = Some(AuthSource::header_env(
                            "x-goog-api-key",
                            ["NINECODE_API_KEY"],
                        ));
                    }),
                )
                .api(crate::protocols::xai_video::api().with(|o| {
                    o.base_url = Some(DEFAULT_XAI_BASE_URL.to_owned());
                }))
                .api(crate::protocols::minimax_video::api().with(|o| {
                    o.base_url = Some(DEFAULT_MINIMAX_VIDEO_BASE_URL.to_owned());
                }));
        }
        #[cfg(feature = "catalog")]
        {
            builder = builder.catalog(crate::catalog::ninecode().clone());
        }
        Self::from_provider(builder.build_builtin())
    }
}
