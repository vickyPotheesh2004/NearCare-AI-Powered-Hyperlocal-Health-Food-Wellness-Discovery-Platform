# NearCare decisions

## 2027-01-01 — NearCare-only scope

TopicPulse is excluded from this implementation. No TopicPulse artifact is
created or modified.

## 2027-01-01 — Modular monolith

NearCare uses independently testable provider and domain-service interfaces in a
single FastAPI process. This keeps the prototype low-latency and free-tier
friendly while retaining clear extraction boundaries.

## 2027-01-01 — Deterministic intent first

The initial parser uses an allowlist and bounded regex rules. Optional LLM
refinement is disabled by default and cannot create places or pass GPS/source
content.

## 2027-01-01 — Provider configuration is explicit

No provider key is committed or assumed. The backend returns a safe
configuration error when live credentials are absent rather than emitting demo
businesses.
