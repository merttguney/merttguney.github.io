/**
 * "Ask about Mert": the portfolio assistant, a Neon Function.
 *
 *   POST { q, lang, history? }   →  { answer, sources: [{id,title}], contact, token, cached }
 *   POST { token, vote: 1 | -1 } →  { ok }                       (thumbs up/down on an answer)
 *   POST { warm: true }          →  { total, prepared, left }    (prepares answers to the site's own questions)
 *   GET                          →  { ok, configured, model }
 *
 * Free-tier budget, in the order a request meets it:
 *   1. answer cache (first questions only; follow-ups carry history and skip it). Cached answers are
 *      always served, but only a limited number a day is logged, so repeats can't fill the database
 *   2. per-visitor and global daily limits, checked before any model call; a visitor over
 *      their own limit no longer counts against the global one
 *   3. one generation call with the whole portfolio as context (see core.ts)
 * Secrets: GEMINI_API_KEY (write-only env). Everything else is plain config.
 * Stored: questions with emails/phones redacted, kept 90 days; daily counters keyed by a salted,
 * daily-rotating hash of the client IP (the raw IP is never stored).
 */
import { answerQuestion, clean, ModelError, normalize, PROMPT_REV, redact, visitorNet, type Answer, type Lang, type Turn } from "./core.ts";
import { readyQuestions } from "./ready.ts";
import type { Content } from "../../apps/web/src/content/schema.ts";

const env = (k: string, d = "") => process.env[k] ?? d;
const CFG = {
  origins: env("ALLOWED_ORIGINS", "https://mertguney.dev,https://merttguney.github.io").split(","),
  model: env("GEMINI_MODEL", "gemini-3.1-flash-lite"),
  backup: env("GEMINI_BACKUP_MODEL", "gemini-3.5-flash-lite"),
  perVisitorDay: Number(env("LIMIT_PER_VISITOR_DAY", "30")),
  globalDay: Number(env("LIMIT_GLOBAL_DAY", "400")),
  // Cached answers cost no model call; past these they are still answered, just not logged.
  cachedLogVisitorDay: Number(env("LIMIT_CACHED_LOG_VISITOR_DAY", "30")),
  cachedLogGlobalDay: Number(env("LIMIT_CACHED_LOG_GLOBAL_DAY", "1000")),
  log: env("ASK_LOG", "on") !== "off",
  debug: env("ASK_DEBUG", "off") === "on"
};
const MIN_Q = 2; // "cv"
const MAX_Q = 300;
const MAX_A = 700;
const MAX_HISTORY = 3;
/** Far above four 300-character questions; anything larger is not from the widget. */
const MAX_BODY = 16_000;

/* ── Postgres over Neon's HTTP SQL endpoint (no driver, keeps the bundle tiny) ── */

type Row = Record<string, unknown>;
async function sql(query: string, params: unknown[] = []): Promise<Row[]> {
  const url = env("DATABASE_URL");
  const res = await fetch(`https://${new URL(url).hostname}/sql`, {
    method: "POST",
    headers: { "Neon-Connection-String": url, "Content-Type": "application/json" },
    body: JSON.stringify({ query, params }),
    signal: AbortSignal.timeout(20_000)
  });
  const body = (await res.json()) as { rows?: Row[]; message?: string };
  if (!res.ok) throw new Error(`sql: ${body.message ?? res.status}`);
  return body.rows ?? [];
}

/* ── helpers ── */

async function sha(s: string): Promise<string> {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * The client address for the per-visitor limit. Neon's edge overwrites x-forwarded-for with the
 * real client IP (verified 2026-12-18: a client-sent value is replaced), while x-real-ip is passed
 * through as the client sent it, so it must not be trusted.
 */
function clientIp(req: Request): string {
  const hops = (req.headers.get("x-forwarded-for") ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  return hops.at(-1) ?? "unknown";
}

const allowedOrigin = (origin: string) => CFG.origins.includes(origin) || /^http:\/\/localhost:\d+$/.test(origin);

function cors(req: Request): Record<string, string> {
  const origin = req.headers.get("origin") ?? "";
  return {
    "Access-Control-Allow-Origin": allowedOrigin(origin) ? origin : CFG.origins[0]!,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "content-type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin"
  };
}

/** Content is re-read only when its version changes (module state survives between warm calls). */
let memo: { version: string; data: Content } | null = null;
async function contentFor(version: string): Promise<Content> {
  if (memo?.version === version) return memo.data;
  const [row] = await sql(`select data from public.site_content where id = 'main'`);
  if (!row) throw new Error("no content");
  memo = { version, data: row.data as Content };
  return memo.data;
}

/**
 * Counts one use for this visitor and, while they are within their own limit, one for everybody.
 * False when either limit is passed. The visitor is a salted hash that changes daily, never the raw IP.
 */
async function withinLimits(req: Request, secret: string, kind: { prefix: string; all: string; perVisitor: number; global: number }): Promise<boolean> {
  const salt = await sha(`visitor|${secret}`);
  const net = visitorNet(clientIp(req));
  const visitor = `${kind.prefix}:${(await sha(`${net}|${salt}|${new Date().toISOString().slice(0, 10)}`)).slice(0, 16)}`;
  const [u] = await sql(
    `with v as (
       insert into app.ask_usage (day, bucket, count) values (current_date, $1, 1)
       on conflict (day, bucket) do update set count = app.ask_usage.count + 1
       returning count
     ), g as (
       insert into app.ask_usage (day, bucket, count)
       select current_date, $3, 1 from v where v.count <= $2
       on conflict (day, bucket) do update set count = app.ask_usage.count + 1
       returning count
     )
     select (select count from v) as v, (select count from g) as g`,
    [visitor, kind.perVisitor, kind.all]
  );
  return !!u && u.g !== null && Number(u.g) <= kind.global;
}

/** Changes when the content or the prompt does. */
async function currentVersion(): Promise<string> {
  const [row] = await sql(`select updated_at::text || '|p' || $1 as version from public.site_content where id = 'main'`, [PROMPT_REV]);
  if (!row) throw new Error("no content");
  return String(row.version);
}

const cacheKeyOf = (q: string, lang: Lang) => sha(`${lang}|${normalize(q)}`);

async function store(cacheKey: string, lang: Lang, a: Answer, version: string): Promise<void> {
  await sql(
    `insert into app.ask_cache (key, lang, answer, sources, content_version) values ($1, $2, $3, $4, $5)
       on conflict (key) do update set answer = excluded.answer, sources = excluded.sources,
         content_version = excluded.content_version, created_at = now(), hits = 0`,
    [cacheKey, lang, a.answer, JSON.stringify({ sources: a.sources, contact: a.contact }), version]
  );
  await sql(`delete from app.ask_cache where content_version <> $1`, [version]);
}

/**
 * Answers the site's own questions before anyone asks them, a few per call. A cached answer lives 7 days, so
 * it is renewed after 5. Anyone may call this: when everything is ready it costs one query, and model calls
 * have their own daily limit here, separate from the visitors'.
 */
const WARM_PER_CALL = 4;
const WARM_CALLS_PER_DAY = 24;
async function warm(req: Request, key: string): Promise<{ total: number; prepared: number; left: number } | null> {
  const version = await currentVersion();
  const content = await contentFor(version);
  const ready = await Promise.all(readyQuestions(content).map(async (r) => ({ ...r, cacheKey: await cacheKeyOf(clean(r.q), r.lang) })));
  const fresh = await sql(
    `select key from app.ask_cache where content_version = $1 and created_at > now() - interval '5 days' and key = any($2::text[])`,
    [version, ready.map((r) => r.cacheKey)]
  );
  const have = new Set(fresh.map((r) => r.key));
  const missing = ready.filter((r) => !have.has(r.cacheKey));
  if (!missing.length) return { total: ready.length, prepared: 0, left: 0 };
  if (!(await withinLimits(req, key, { prefix: "w", all: "warm", perVisitor: WARM_CALLS_PER_DAY, global: WARM_CALLS_PER_DAY }))) return null;

  const results = await Promise.all(
    missing.slice(0, WARM_PER_CALL).map(async (r) => {
      try {
        await store(r.cacheKey, r.lang, await answerQuestion({ content, q: clean(r.q), lang: r.lang, key, model: CFG.model, backup: CFG.backup }), version);
        return 1;
      } catch (e) {
        console.warn(`not prepared: ${(e as Error).message}`);
        return 0;
      }
    })
  );
  const prepared = results.filter(Boolean).length;
  return { total: ready.length, prepared, left: missing.length - prepared };
}

type Body = { warm?: unknown; q?: unknown; lang?: unknown; history?: unknown; token?: unknown; vote?: unknown };

/* ── handler ── */

export default async function handler(req: Request): Promise<Response> {
  const headers = cors(req);
  const json = (body: unknown, status = 200) => Response.json(body, { status, headers });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers });

  const key = env("GEMINI_API_KEY");
  if (req.method === "GET") {
    const extra = CFG.debug ? { headers: [...req.headers.keys()].sort() } : {};
    return json({ ok: true, configured: !!key, model: CFG.model, ...extra });
  }
  if (req.method !== "POST") return json({ error: "method" }, 405);

  // Browsers always send Origin here. It can be forged outside a browser, so this only keeps other
  // sites from using the assistant; the limits below are what protects the quota.
  if (!allowedOrigin(req.headers.get("origin") ?? "")) return json({ error: "origin" }, 403);

  let b: Body;
  try {
    if (Number(req.headers.get("content-length") ?? 0) > MAX_BODY) return json({ error: "too_large" }, 413);
    const raw = await req.text();
    if (raw.length > MAX_BODY) return json({ error: "too_large" }, 413);
    b = JSON.parse(raw) as Body;
    if (!b || typeof b !== "object") throw new Error("not an object");
  } catch {
    return json({ error: "bad_request" }, 400);
  }

  // Feedback on an earlier answer: one vote per answer, addressed by its unguessable token.
  if (b.token !== undefined) {
    const vote = b.vote === 1 || b.vote === -1 ? b.vote : null;
    if (!vote || typeof b.token !== "string" || !/^[0-9a-f-]{36}$/.test(b.token)) return json({ error: "bad_request" }, 400);
    try {
      await sql(`update app.ask_log set vote = $2 where token::text = $1 and vote is null`, [b.token, vote]);
      return json({ ok: true });
    } catch (e) {
      console.error(e);
      return json({ error: "server" }, 500);
    }
  }

  if (b.warm === true) {
    if (!key) return json({ error: "not_configured" }, 503);
    try {
      const r = await warm(req, key);
      return r ? json(r) : json({ error: "limit" }, 429);
    } catch (e) {
      console.error(e);
      return json({ error: "server" }, 500);
    }
  }

  const q = typeof b.q === "string" ? clean(b.q) : "";
  const lang: Lang = b.lang === "tr" ? "tr" : "en";
  const history = (Array.isArray(b.history) ? b.history : [])
    .map((h: unknown): Turn => {
      const t = (typeof h === "object" && h ? h : { q: h }) as Record<string, unknown>; // older pages send only the question
      const text = (v: unknown, max: number) => (typeof v === "string" ? clean(v).slice(0, max) : "");
      return { q: text(t.q, MAX_Q), a: text(t.a, MAX_A) };
    })
    .filter((h) => h.q)
    .slice(-MAX_HISTORY);
  if (q.length < MIN_Q || q.length > MAX_Q) return json({ error: "length" }, 400);
  if (!key) return json({ error: "not_configured" }, 503);

  const t0 = Date.now();
  const log = async (cached: boolean) => {
    if (!CFG.log) return null;
    const [r] = await sql(
      `insert into app.ask_log (lang, question, cached, ms, turn) values ($1, $2, $3, $4, $5) returning token::text as token`,
      [lang, redact(q), cached, Date.now() - t0, history.length]
    );
    await sql(`delete from app.ask_log where at < now() - interval '90 days'`);
    return (r?.token as string) ?? null;
  };

  try {
    const cacheKey = await cacheKeyOf(q, lang);
    const [cur] = await sql(
      `select c.updated_at::text || '|p' || $2 as version, k.answer, k.sources
         from public.site_content c
         left join app.ask_cache k on k.key = $1 and k.content_version = c.updated_at::text || '|p' || $2 and $3
              and k.created_at > now() - interval '7 days'
        where c.id = 'main'`,
      [cacheKey, PROMPT_REV, history.length === 0]
    );
    if (!cur) throw new Error("no content");
    const version = String(cur.version);

    if (cur.answer) {
      const s = cur.sources as { sources: unknown; contact: boolean };
      let token: string | null = null;
      if (await withinLimits(req, key, { prefix: "c", all: "cached", perVisitor: CFG.cachedLogVisitorDay, global: CFG.cachedLogGlobalDay })) {
        await sql(`update app.ask_cache set hits = hits + 1 where key = $1`, [cacheKey]);
        token = await log(true);
      }
      return json({ answer: cur.answer, sources: s.sources, contact: s.contact, token, cached: true });
    }

    // Limits, before any model call. The global counter moves only for visitors within their own limit.
    if (!(await withinLimits(req, key, { prefix: "v", all: "all", perVisitor: CFG.perVisitorDay, global: CFG.globalDay })))
      return json({ error: "limit" }, 429);

    const content = await contentFor(version);
    const a = await answerQuestion({ content, q, history, lang, key, model: CFG.model, backup: CFG.backup });
    if (a.tries > 1) console.warn(`answered on try ${a.tries}${a.fromBackup ? " by the backup model" : ""}`);

    if (history.length === 0) {
      await store(cacheKey, lang, a, version);
      await sql(`delete from app.ask_usage where day < current_date - 90`);
    }
    return json({ answer: a.answer, sources: a.sources, contact: a.contact, token: await log(false), cached: false });
  } catch (e) {
    if (e instanceof ModelError) {
      if (e.code === "quota") return json({ error: "limit" }, 429);
      if (e.code === "blocked") return json({ error: "blocked" }, 422);
    }
    console.error(e);
    return json({ error: "server" }, 500);
  }
}
