//! Only describe what the failed request proved. A failed response can follow a successful admission.

use ninecode_kit::wire_error::{WireError, WireKind};

/// What an error says when it proves nothing about the prompt (a read that didn't parse, say).
pub const NO_RECEIPT: &str = "no delivery receipt";
pub const SIGN_IN_PAGE: &str = "the network sent it to a sign-in page";
pub const WEB_PAGE: &str = "the network answered with a web page, not NineCode";
pub const NOT_NINECODE: &str = "the answer didn't come from NineCode";
pub const SKILL_LOAD: &str = "couldn't load a skill";
pub const SIGN_IN: &str = "sign in to NineCode";
pub const PERMISSION_DENIED: &str = "permission denied";
pub const SESSION_NOT_FOUND: &str = "session not found";
pub const SERVER_TIMED_OUT: &str = "server timed out";
pub const SESSION_REJECTED: &str = "the session rejected this message";
pub const TOO_LARGE: &str = "message is too large";
pub const SERVER_BUSY: &str = "server is busy";
pub const SERVER_ERROR: &str = "server error";
pub const REJECTED: &str = "NineCode rejected this message";
pub const NO_ANSWER_IN_TIME: &str = "server didn't answer in time";
pub const UNREACHABLE: &str = "can't reach NineCode";
pub const CONNECTION_INTERRUPTED: &str = "connection interrupted";
pub const WAITING_FOR_CONNECTION: &str = "waiting for connection";
pub const ATTACHMENT_UNREADABLE: &str = "Couldn't read its attachment";
pub const READY_TO_EDIT: &str = "Ready to edit";
pub const COULD_NOT_SAVE: &str = "Couldn't save message";
pub const CHECK_REWIND: &str = "Check the rewind before resending";
pub const COULD_NOT_CONFIRM_WORKTREE: &str = "Couldn't confirm the new worktree";
pub const SESSION_MISSING: &str = "Session not found";

pub fn words(error: &WireError) -> &'static str {
    // Something between the app and NineCode answered (`ninecode_kit::wire_error`): a captive
    // portal or a proxy. It isn't a refusal by NineCode, so it never reads as one.
    match &error.kind {
        WireKind::Redirected { .. } => return SIGN_IN_PAGE,
        WireKind::NotNineCode { what, .. } if what.contains("text/html") => return WEB_PAGE,
        WireKind::NotNineCode { .. } => return NOT_NINECODE,
        _ => {}
    }
    if error.is_skill_load_error() {
        return SKILL_LOAD;
    }
    match error.status() {
        Some(401) => SIGN_IN,
        Some(403) => PERMISSION_DENIED,
        Some(404) => SESSION_NOT_FOUND,
        Some(408 | 504) => SERVER_TIMED_OUT,
        Some(409) => SESSION_REJECTED,
        Some(413) => TOO_LARGE,
        Some(425 | 429 | 503) => SERVER_BUSY,
        Some(500..=599) => SERVER_ERROR,
        Some(400..=499) => REJECTED,
        _ => match &error.kind {
            WireKind::TimedOut => NO_ANSWER_IN_TIME,
            WireKind::Unreachable(_) => UNREACHABLE,
            WireKind::Dropped(_) => CONNECTION_INTERRUPTED,
            _ => NO_RECEIPT,
        },
    }
}

/// Display-time translation for canonical outbox failure/wait reasons stored in SQLite.
/// Unknown reasons (such as server-provided skill load messages) pass through unchanged.
pub fn localize(why: &str) -> &str {
    match why {
        SIGN_IN_PAGE => ninecode_i18n::t!("rune.sendFailed.reason.signInPage"),
        WEB_PAGE => ninecode_i18n::t!("rune.sendFailed.reason.webPage"),
        NOT_NINECODE => ninecode_i18n::t!("rune.sendFailed.reason.notNineCode"),
        SKILL_LOAD => ninecode_i18n::t!("rune.sendFailed.reason.skillLoad"),
        SIGN_IN => ninecode_i18n::t!("rune.sendFailed.reason.signIn"),
        PERMISSION_DENIED => ninecode_i18n::t!("rune.sendFailed.reason.permissionDenied"),
        SESSION_NOT_FOUND => ninecode_i18n::t!("rune.sendFailed.reason.sessionNotFound"),
        SERVER_TIMED_OUT => ninecode_i18n::t!("rune.sendFailed.reason.serverTimedOut"),
        SESSION_REJECTED => ninecode_i18n::t!("rune.sendFailed.reason.sessionRejected"),
        TOO_LARGE => ninecode_i18n::t!("rune.sendFailed.reason.tooLarge"),
        SERVER_BUSY => ninecode_i18n::t!("rune.sendFailed.reason.serverBusy"),
        SERVER_ERROR => ninecode_i18n::t!("rune.sendFailed.reason.serverError"),
        REJECTED => ninecode_i18n::t!("rune.sendFailed.reason.rejected"),
        NO_ANSWER_IN_TIME => ninecode_i18n::t!("rune.sendFailed.reason.noAnswerInTime"),
        UNREACHABLE => ninecode_i18n::t!("rune.sendFailed.reason.unreachable"),
        CONNECTION_INTERRUPTED => ninecode_i18n::t!("rune.sendFailed.reason.connectionInterrupted"),
        NO_RECEIPT => ninecode_i18n::t!("rune.sendFailed.reason.noReceipt"),
        WAITING_FOR_CONNECTION => ninecode_i18n::t!("rune.sendFailed.reason.waitingConnection"),
        ATTACHMENT_UNREADABLE => ninecode_i18n::t!("rune.sendFailed.reason.attachmentUnreadable"),
        READY_TO_EDIT => ninecode_i18n::t!("rune.sendFailed.reason.readyToEdit"),
        COULD_NOT_SAVE => ninecode_i18n::t!("rune.sendFailed.reason.couldNotSave"),
        CHECK_REWIND => ninecode_i18n::t!("rune.sendFailed.reason.checkRewind"),
        COULD_NOT_CONFIRM_WORKTREE => ninecode_i18n::t!("rune.sendFailed.reason.couldNotConfirmWorktree"),
        SESSION_MISSING => ninecode_i18n::t!("rune.sendFailed.reason.sessionMissing"),
        _ => why,
    }
}
