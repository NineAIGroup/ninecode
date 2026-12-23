//! Thin adapter binding `ninecode_runtime::machines::fork` to [`crate::rewind::SavedDraft`].

use crate::rewind::SavedDraft;

pub use ninecode_runtime::machines::fork::{Surface, TIMEOUT_SECS, Target};

pub type Boundary = ninecode_runtime::machines::fork::Boundary<SavedDraft>;
pub type State = ninecode_runtime::machines::fork::State<SavedDraft>;
pub type Fork = ninecode_runtime::machines::fork::Fork<SavedDraft>;
pub type Event = ninecode_runtime::machines::fork::Event<SavedDraft>;
pub type Effect = ninecode_runtime::machines::fork::Effect<SavedDraft>;
