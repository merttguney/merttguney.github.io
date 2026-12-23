/**
 * Prepares the answers to the questions the site offers, so visitors get them at once even while Gemini is slow.
 * Run by the content sync workflow; by hand after deploying `ask`:  npm run ask:warm
 * The function prepares a few per call to stay inside Gemini's per-minute quota.
 */
const url = process.env.ASK_URL ?? "https://br-weathered-wave-bhaxpk2a-ask.compute.c-10.eu-central-1.aws.neon.tech/";
const PAUSE_MS = 20_000;

for (let call = 1; ; call++) {
  const res = await fetch(url, {
    method: "POST",
    headers: { Origin: "https://mertguney.dev", "Content-Type": "application/json" },
    body: JSON.stringify({ warm: true }),
    signal: AbortSignal.timeout(90_000)
  });
  const r = (await res.json()) as { total?: number; prepared?: number; left?: number; error?: string };
  if (!res.ok) {
    console.error(`✗ HTTP ${res.status} ${r.error ?? ""}`);
    process.exit(1);
  }
  console.log(`${r.total! - r.left!}/${r.total} answers ready (${r.prepared} prepared now)`);
  if (!r.left) break;
  if (call === 6) {
    console.error("✗ some answers could not be prepared; the next run tries again");
    process.exit(1);
  }
  await new Promise((ok) => setTimeout(ok, PAUSE_MS));
}
export {};
