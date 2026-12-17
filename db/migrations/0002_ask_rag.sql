-- "Ask about Mert" assistant (functions/ask). Applied 2026-12-17 over the Neon MCP.
-- Everything lives in schema app, which the Data API does not expose; only the function
-- (as neondb_owner via the injected DATABASE_URL) reads and writes it.
create extension if not exists vector;

-- One row per retrieval chunk (both languages in one chunk), 768-d Gemini embeddings.
create table app.rag_chunks (
  id text primary key, title text not null, body text not null,
  embedding vector(768) not null, content_version text not null
);
-- Which site_content version is indexed; the function re-embeds only when it changes.
create table app.rag_state (id int primary key default 1 check (id = 1), content_version text, indexed_at timestamptz);
insert into app.rag_state (id) values (1);

-- Answer cache: normalized question + language → answer; dropped when content changes.
create table app.ask_cache (
  key text primary key, lang text not null, answer text not null, sources jsonb not null,
  content_version text not null, created_at timestamptz not null default now(), hits int not null default 0
);
-- Daily counters: one per hashed visitor (salted, rotates daily) and one global ('all').
create table app.ask_usage (day date not null, bucket text not null, count int not null default 0, primary key (day, bucket));
-- Questions asked, to see what visitors want to know.
create table app.ask_log (
  id bigint generated always as identity primary key, at timestamptz not null default now(),
  lang text, question text, cached boolean, ms int
);

revoke all on all tables in schema app from anonymous, authenticated;
