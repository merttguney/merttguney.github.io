# ADR 0003 — "Ask about Mert": RAG on Neon Functions + Gemini free tier

- Status: accepted (2026-12-17), revised 2026-12-18 (see Revision 1)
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

## Revision 1 (2026-12-18): whole-portfolio context, pinned model, visitor features

Research (architecture review, recruiter/engineer expectations, Gemini/Neon limits) and a local eval
changed three decisions:

- **No retrieval.** The portfolio is 17 notes, about 4k tokens. Top-5 retrieval left projects out of list
  questions ("which projects used RAG?" matched 9 notes). Every question now carries all notes; this
  removed the embedding call, the re-index race and the missing-project answers. `app.rag_chunks` stays
  unused; retrieval can return from git history (8c36a61) if the content passes ~30k tokens.
- **Pinned model: `gemini-3.1-flash-lite`.** `-latest` aliases are re-pointed by Google, sometimes to
  preview models. On the 18-question eval, 3.1 Flash-Lite passed 36/36 runs at ~1.0 s average;
  3.5 Flash-Lite passed 17/18 at ~3.4 s.
- **Fixes:** the global daily counter no longer moves for visitors over their own limit; the visitor key
  uses `x-forwarded-for`, which Neon's edge overwrites (a client-sent `x-real-ip` passes through, so it is
  not trusted); the cache key keeps `#`/`+` (C#, C and C++ differ); empty or blocked model output gets
  its own error.
- **Visitor features:** sources jump to and highlight the page section; CV/email/LinkedIn buttons when the
  answer is about hiring or missing; follow-ups (last 3 questions, not cached); copy; thumbs up/down
  stored with the log; a "how it works" panel; Esc, focus trap and live region.
- **Transparency and privacy:** a notice under the input says answers are AI-generated, processed by
  Google Gemini and kept anonymously for 90 days (EU AI Act Art. 50 disclosure). Questions are stored with
  emails and phone numbers removed and deleted after 90 days. We stay on the free tier knowingly: Google
  may use free-tier prompts to improve its products, and its terms ask for paid services when serving
  EEA/UK/CH users; the notice tells visitors, and moving to the paid tier is a config-free switch
  (enable billing on the key's project).
- **Deploys:** changes are tested on a separate `askdev` function (no logging) and the eval before the
  production function is touched. Neon keeps serving older deployments' warm instances for a minute or
  two after a deploy.

## Revision 2 (2026-12-22): abuse hardening

- **Cache key = what the model sees.** Invisible characters were dropped from the key but sent to the model, so
  a doctored question could have stored its answer under a normal one. They are now removed from the question
  itself, and the key ignores only case, spacing and sentence punctuation. Cached answers expire after 7 days.
- **Cached answers have a log budget** (30 per visitor, 1,000 in total per day). Past it they are still served,
  but nothing more is stored, so repeats can't fill the free database.
- One IPv6 /64 counts as one visitor; requests from other origins, oversized or malformed ones are refused.
- Known limit: about 14 different networks can still use up the 200 daily questions. The assistant is then off
  until midnight UTC; nothing else is affected.

## Revision 2 (2026-12-23): retries and plainer Turkish

- **Retries.** On 2026-12-23, 3 of 28 local eval requests got no answer within 25 seconds, and asking again worked. A
  try now gets 6, then 8, then 10 seconds. Timeouts, network errors and 5xx are retried; 429 is not.
- **Turkish style rules** (no report-style endings, no "canlıda") are sent only with Turkish questions. In the shared
  prompt they made the model answer some English questions in Turkish.
- **"In use"** is counted only when a project's note says customers or a company use it now; a proof of concept isn't.
- **Language:** on the English site every answer is English. On the Turkish site, the default, an English question still
  gets an English answer.
- **Eval:** 27 questions, now with the ones offered on the page and a check for stiff Turkish. 53/54 over two runs,
  1.26 s on average, 2.3 s at p95. The one miss got no answer from Gemini in three tries; a second one was saved by a retry.

## Revision 3 (2026-12-24): overlapping tries and prepared answers

On release night Gemini was slow for a few minutes and one of the home page's own questions failed every time.
A streamed copy of the request showed why: the first word came after 6.9 s, but the first try was cancelled at 6 s.

- **Overlapping tries:** a slow request is no longer cancelled. A second one starts after 5 s and a third after 12 s;
  the first answer wins, and the function gives up after 30 s. This replaces the 6, 8 and 10 second limits of Revision 2.
- **Prepared answers:** the site offers 12 questions of its own (two suggestions and four project questions, in two
  languages). `POST { warm: true }` answers those missing from the cache, four per call, and renews them after 5 of
  their 7 days. The content sync workflow calls it on every run; after deploying `ask`, run `npm run ask:warm`.
- **Abuse:** anyone can call it, but it costs one query when nothing is missing and is limited to 24 working calls a day.
- **Gap:** between saving new content and the next sync, these questions go to the model like any other.
- **Limits:** now 30 questions per visitor and 400 overall a day (were 15 and 200). People on one school or mobile
  network share an address, so 15 could run out between strangers. Gemini's free tier allows 500 requests a day per
  Google project for this model (`quotaValue` in its 429 answer) and this project is not shared; 400 leaves room for retries and prepared answers. The live
  values are stored on the function and win over the defaults in the code: change them with
  `neonctl functions deploy ask … --config-var LIMIT_PER_VISITOR_DAY=30 --config-var LIMIT_GLOBAL_DAY=400`.
- **Model checked again:** `gemini-3.1-flash-lite` 27/27 at 1.1 s on average, `gemini-3.5-flash-lite` 27/27 at 2.0 s with
  three questions asked again and weaker Turkish. 3.1 stays. Google shuts it down on 2027-05-07 and names 3.5 as the
  replacement, so repeat this comparison by April 2027 (`npm run ask:eval -- --model …`) and switch `GEMINI_MODEL`.

## Revision 4 (2026-12-24): 100 questions and a backup model

- **Eval:** 103 questions (100 in the first run) (`functions/ask/eval-cases.ts`, was 27): role details, skills, facts the portfolio does not
  have, false premises, sloppy typing, follow-ups and attempts to change the rules. It also fails answers that rate him
  ("proficient"), point to buttons that are not shown, or speak as Mert. First full run: 85/100. The failures were fixed
  and a full run gave 99/102. The last three (one was the check itself) passed three times each after summers and
  "projects by technology" became ready-made lists in the notes.
- **Backup model:** when `gemini-3.1-flash-lite` is slow for 5 s, fails or is out of quota, the next try goes to
  `gemini-3.5-flash-lite` (`GEMINI_BACKUP_MODEL`), which has a quota of its own.
- **Fixes:** a role that continues next to the main one (IEEE) was noted as past; questions typed without Turkish letters
  did not get the Turkish style rules; roles from another year were counted into "summer 2026".
- **Conversation:** follow-ups now carry the last three questions *and* the answers shown (before: questions only), as
  untrusted context; facts still come only from the notes. The conversation stays in the tab (sessionStorage) across
  pages and is cleared by a reload. Suggestions are asked without the conversation, so they always get their prepared answer.
- **When it goes wrong:** a slow answer says so after 6 s, a failed one has "Try again", and at the limit the email link
  already contains the question. "New chat" no longer waits for the old answer. On phones the top bar offers the
  assistant from the first screen.
