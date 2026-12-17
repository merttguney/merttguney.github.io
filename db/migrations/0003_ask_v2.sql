-- Ask assistant v2 (functions/ask): whole-portfolio context instead of retrieval, feedback, retention.
-- rag_chunks / rag_state are no longer used by the function. They stay so retrieval can come back
-- (see git history of functions/ask/index.ts at 8c36a61) if the portfolio outgrows a single prompt.

-- Feedback: each answer gets an unguessable token the widget sends back with a thumbs up/down.
alter table app.ask_log add column token uuid not null default gen_random_uuid() unique;
alter table app.ask_log add column vote smallint check (vote in (-1, 1));
-- How many earlier questions the visitor's conversation carried (0 = first question).
alter table app.ask_log add column turn smallint not null default 0;
-- Retention (90 days) deletes by time.
create index ask_log_at on app.ask_log (at);

-- Answers cached under the old retrieval pipeline have a different source shape.
truncate app.ask_cache;
