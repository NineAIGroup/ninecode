//! Row lookup and family costs for a large session catalog.

pub use ninecode_runtime::catalog::*;

pub(crate) static CATALOG: ninecode_kernel::Slot<Catalog> = ninecode_kernel::Slot::new();
