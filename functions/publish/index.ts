/**
 * "Publish now" for the admin panel, a Neon Function. Starts the content-sync workflow on GitHub
 * instead of waiting for its schedule.
 *
 *   GET   (Authorization: Bearer <admin session token>)  →  { run: { status, conclusion, url, at } | null }
 *   POST  (same header)                                    →  { started: true } | { running: true, run }
 *
 * Who may call it is decided by the database, not here: the caller's session token is sent to the
 * Data API's am_i_admin() RPC, which verifies the token and checks app.admins. So this function
 * holds no user list and no key material besides the GitHub token.
 * Secret: GITHUB_TOKEN, a fine-grained token limited to this repo with Actions read/write.
 */
const env = (k: string, d = "") => process.env[k] ?? d;
const CFG = {
  origins: env("ALLOWED_ORIGINS", "https://merttguney-admin.netlify.app").split(","),
  dataApi: env("DATA_API", "https://ep-aged-violet-bhnwdqwq.apirest.c-10.eu-central-1.aws.neon.tech/neondb/rest/v1"),
  repo: env("GITHUB_REPO", "merttguney/merttguney.github.io"),
  workflow: env("GITHUB_WORKFLOW", "sync-content.yml")
};

type Run = { status: string; conclusion: string | null; url: string; at: string };

function cors(req: Request): Record<string, string> {
  const origin = req.headers.get("origin") ?? "";
  const ok = CFG.origins.includes(origin) || origin === "http://localhost:5174";
  return {
    ...(ok ? { "Access-Control-Allow-Origin": origin, Vary: "Origin" } : {}),
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Authorization, Content-Type",
    "Access-Control-Max-Age": "600"
  };
}

const json = (req: Request, status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors(req), "Content-Type": "application/json" } });

async function isAdmin(req: Request): Promise<boolean> {
  const auth = req.headers.get("authorization") ?? "";
  if (!/^Bearer [\w.-]+$/.test(auth)) return false;
  const res = await fetch(`${CFG.dataApi}/rpc/am_i_admin`, {
    method: "POST",
    headers: { Authorization: auth, "Content-Type": "application/json" },
    body: "{}",
    signal: AbortSignal.timeout(15_000)
  });
  return res.ok && (await res.json()) === true;
}

function github(path: string, init: RequestInit = {}): Promise<Response> {
  return fetch(`https://api.github.com/repos/${CFG.repo}/actions/workflows/${CFG.workflow}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${env("GITHUB_TOKEN")}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "portfolio-publish",
      ...(init.body ? { "Content-Type": "application/json" } : {})
    },
    signal: AbortSignal.timeout(15_000)
  });
}

async function latestRun(): Promise<Run | null> {
  const res = await github("/runs?per_page=1&branch=main");
  if (!res.ok) throw new Error(`github runs: HTTP ${res.status}`);
  const r = ((await res.json()) as { workflow_runs?: { status: string; conclusion: string | null; html_url: string; created_at: string }[] })
    .workflow_runs?.[0];
  return r ? { status: r.status, conclusion: r.conclusion, url: r.html_url, at: r.created_at } : null;
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(req) });
  if (req.method !== "GET" && req.method !== "POST") return json(req, 405, { error: "method" });
  if (!env("GITHUB_TOKEN")) return json(req, 503, { error: "not_configured" });
  try {
    if (!(await isAdmin(req))) return json(req, 401, { error: "unauthorized" });
    const run = await latestRun();
    if (req.method === "GET") return json(req, 200, { run });

    // A queued run will still read the newest content. A running one may already have read it before the
    // last save, so start another: the workflow's concurrency group makes it wait its turn.
    if (run && run.status !== "completed" && run.status !== "in_progress") return json(req, 200, { running: true, run });
    const res = await github("/dispatches", { method: "POST", body: JSON.stringify({ ref: "main" }) });
    if (res.status !== 204) {
      console.error("dispatch failed", res.status, (await res.text()).slice(0, 300));
      return json(req, 502, { error: "github" });
    }
    return json(req, 202, { started: true });
  } catch (e) {
    console.error(e);
    return json(req, 500, { error: "server" });
  }
}
