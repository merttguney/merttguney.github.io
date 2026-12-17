/**
 * Public Neon endpoints for the portfolio project (young-hall-52283017, branch main, db neondb).
 * None of these are secrets: reads use a short-lived anonymous token and RLS allows only SELECT;
 * writes need a signed-in admin session.
 */
export const NEON = {
  dataApi: "https://ep-aged-violet-bhnwdqwq.apirest.c-10.eu-central-1.aws.neon.tech/neondb/rest/v1",
  auth: "https://ep-aged-violet-bhnwdqwq.neonauth.c-10.eu-central-1.aws.neon.tech/neondb/auth"
} as const;

/** Reads the published content row with an anonymous token. Throws on any failure. */
export async function fetchContent(): Promise<{ data: unknown; updatedAt: string }> {
  const tok = await fetch(`${NEON.auth}/token/anonymous`, { signal: AbortSignal.timeout(20_000) });
  if (!tok.ok) throw new Error(`anonymous token: HTTP ${tok.status}`);
  const { token } = (await tok.json()) as { token?: string };
  if (!token) throw new Error("anonymous token: empty response");

  const res = await fetch(`${NEON.dataApi}/site_content?id=eq.main&select=data,updated_at`, {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.pgrst.object+json" },
    // A suspended compute wakes on the first query; give it time.
    signal: AbortSignal.timeout(30_000)
  });
  if (!res.ok) throw new Error(`site_content: HTTP ${res.status} ${await res.text()}`);
  const row = (await res.json()) as { data: unknown; updated_at: string };
  return { data: row.data, updatedAt: row.updated_at };
}
