/**
 * Public Neon endpoints for the portfolio project (young-hall-52283017, branch main, db neondb).
 * None of these are secrets: reads use a short-lived anonymous token and RLS allows only SELECT;
 * writes need a signed-in admin session.
 */
export const NEON = {
  dataApi: "https://ep-aged-violet-bhnwdqwq.apirest.c-10.eu-central-1.aws.neon.tech/neondb/rest/v1",
  auth: "https://ep-aged-violet-bhnwdqwq.neonauth.c-10.eu-central-1.aws.neon.tech/neondb/auth"
} as const;

/** Unpublished posts stay in the database: they must not reach the public repo or the site's bundle. */
export function withoutDrafts<T>(content: T): T {
  const posts = (content as { posts?: unknown }).posts;
  if (!Array.isArray(posts)) return content;
  return { ...content, posts: posts.filter((p) => (p as { published?: unknown } | null)?.published === true) };
}

/**
 * Reads the published content with an anonymous token. Throws on any failure. The database function
 * leaves drafts out (db/migrations/0004), because anonymous callers can't read the table itself.
 */
export async function fetchContent(): Promise<{ data: unknown; updatedAt: string }> {
  const tok = await fetch(`${NEON.auth}/token/anonymous`, { signal: AbortSignal.timeout(20_000) });
  if (!tok.ok) throw new Error(`anonymous token: HTTP ${tok.status}`);
  const { token } = (await tok.json()) as { token?: string };
  if (!token) throw new Error("anonymous token: empty response");

  const res = await fetch(`${NEON.dataApi}/rpc/published_content`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: "{}",
    // A suspended compute wakes on the first query; give it time.
    signal: AbortSignal.timeout(30_000)
  });
  if (!res.ok) throw new Error(`published_content: HTTP ${res.status} ${await res.text()}`);
  const [row] = (await res.json()) as { data: unknown; updated_at: string }[];
  if (!row) throw new Error("published_content: no row");
  return { data: withoutDrafts(row.data), updatedAt: row.updated_at };
}
