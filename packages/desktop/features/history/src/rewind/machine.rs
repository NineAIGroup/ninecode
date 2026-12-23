//! Thin adapter binding `ninecode_runtime::machines::rewind` to [`SavedDraft`].

use super::SavedDraft;

pub use ninecode_runtime::machines::rewind::{DOUBT_SECS, TIMEOUT_SECS};

pub type Rollback = ninecode_runtime::machines::rewind::Rollback<SavedDraft>;
pub type Operation = ninecode_runtime::machines::rewind::Operation<SavedDraft>;
pub type Doubt = ninecode_runtime::machines::rewind::Doubt<SavedDraft>;
pub type State = ninecode_runtime::machines::rewind::State<SavedDraft>;
pub type SessionRevert = ninecode_runtime::machines::rewind::SessionRevert<SavedDraft>;
pub type Event = ninecode_runtime::machines::rewind::Event<SavedDraft>;
pub type Effect = ninecode_runtime::machines::rewind::Effect<SavedDraft>;
