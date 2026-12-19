# Jissen — server

The planned Rust operational backend: APIs, account and provider management, scheduling, execution-engine supervision, risk checks, reconciliation and persistence. Clients may disconnect without stopping operations.

Nothing is built here yet. The first endpoint will be scoped once the web shell needs real data. Candidate stack: Tokio, Axum, Serde, SQLx and Tracing, with dependencies still to be verified.
