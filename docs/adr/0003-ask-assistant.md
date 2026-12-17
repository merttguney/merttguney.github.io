# ADR 0003 — "Ask about Mert": RAG on Neon Functions + Gemini free tier

- Status: accepted (2026-12-17)
- Builds on: [ADR 0002](0002-cms-on-neon.md)

## Context

An AI Engineer portfolio should show the work, not only describe it. Phase 3 adds an assistant that
answers visitors' questions from the site's own content. Constraints as before: no cost, MCP-
controllable, and the free quotas must last.

## Decision

- **Server: Neon Functions** (`functions/ask`, same branch and region as the database). Free plan:
  10 active + 400 waiting Capacity-Hours and 1M invocations per month; a model call is mostly waiting.
  Deployed over the Neon MCP; the bundle is ~10 kB (no DB driver: Neon's HTTP SQL endpoint over fetch).
- **Model: Gemini API free tier** (`gemini-flash-lite-latest` for answers, `gemini-embedding-001` at 768
  dimensions). The free tier has no billing account, so going over a limit returns 429, never a bill.
  Neon's AI Gateway was rejected: it needs a card and prepaid credits. Model names are config, not code.
- **Retrieval: pgvector** in `app.rag_chunks` ([migration](../../db/migrations/0002_ask_rag.sql)). One
  chunk per profile section, project and role, holding both languages, so one embedding serves TR and EN.
- **Quota discipline**, in the order a request meets it:
  1. Answer cache keyed by language + normalized question; invalidated when content changes.
  2. Limits checked before any model call: 15 per visitor per day (salted IP hash that rotates daily,
     no raw IP stored) and 200 per day overall. All tunable via config without a redeploy.
  3. Re-indexing only when `site_content.updated_at` changes: one batch embedding call per content edit.
  4. One query embedding + one short generation per uncached question.
- **Safety:** the prompt limits answers to the retrieved context and the subject; output is rendered as
  text; CORS allows mertguney.dev and the github.io origin (and localhost); questions are capped at 300 characters. The only
  secret, `GEMINI_API_KEY`, is a write-only function variable.

## Consequences

- Content edits in the admin reach the assistant automatically (next question re-indexes).
- `app.ask_log` shows what visitors ask, which tells what to add to the site.
- If Gemini's free tier changes, swap the model in config, or move to another provider in `gemini()`.
- Visitor questions are sent to Google's API; free-tier data may be used to improve Google's products.
  Only public portfolio content and the visitor's question are sent.
