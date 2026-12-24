/**
 * Local eval for the assistant: runs the exact prompt and parsing the function uses (core.ts)
 * against the checked-in content, straight to Gemini — no database, nothing deployed.
 *
 *   npm run ask:eval              # every case once
 *   npm run ask:eval -- --repeat 3 --only 1,15
 *
 * 103 questions take about 8 minutes and use 103 or more of the 500 free requests a day. Visitors share them:
 * once they are gone (they return about 11:00 in Istanbul) only the backup model answers. Use --only for small changes.
 *
 * The key is read from the macOS Keychain (service "portfolio-gemini-key") by the npm script.
 */
import content from "../../apps/web/src/content/content.json" with { type: "json" };
import { CASES } from "./eval-cases.ts";
import { answerQuestion, ModelError, type Lang } from "./core.ts";
import type { Content } from "../../apps/web/src/content/schema.ts";

/** Turkish answers should sound like the site: no official-report endings and no "canlıda". */
const STIFF = /\p{L}{2,}(?:dır|dir|dur|dür|tır|tir|tur|tür)(?!\p{L})|(?<!\p{L})canlı|bünyesinde|görev yap|inisiyatif/giu;
const stiffWords = (s: string) => (s.match(STIFF) ?? []).filter((w) => !/^(kültür|nadir|satır|yaptır)$/iu.test(w));

/** The portfolio never rates him, so the assistant mustn't either. */
const OVERCLAIM = /\b(proficient|expert in|highly skilled|strong background)\b|uzmanıdır|h[aâ]kim(?!\p{L})|konusunda uzman/iu;

// Turkish function words and suffixes; proper nouns like "Avize Çarşısı" don't make English text Turkish.
const TR_HINT = /(^|\s)(ve|bir|için|olarak|ile|bu|şu|değil|da|de|mı|mi)(\s|[.,]|$)|\p{L}+(dır|dir|tır|tir|maktadır|mektedir|[ıiuü]yor|s[iı]nd[ea])(?!\p{L})/iu;
const langOf = (s: string): Lang => (TR_HINT.test(s) || /[ğşı]/.test(s.replace(/\p{Lu}\S*/gu, "")) ? "tr" : "en");

const args = process.argv.slice(2);
const arg = (k: string) => {
  const i = args.indexOf(k);
  return i >= 0 ? args[i + 1] : undefined;
};
const repeat = Number(arg("--repeat") ?? 1);
const only = arg("--only")?.split(",").map(Number);
const model = arg("--model") ?? process.env.GEMINI_MODEL ?? "gemini-3.1-flash-lite";
/** Like the function: a backup for the default model. With --model the named model is measured alone. */
const backup = arg("--model") ? undefined : "gemini-3.5-flash-lite";
const key = process.env.GEMINI_API_KEY ?? "";
if (!key) {
  console.error("GEMINI_API_KEY missing (run through `npm run ask:eval`).");
  process.exit(2);
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** One question every 4.4 s: the free tier takes 15 requests a minute. */
const PACE_MS = 4_400;
let pass = 0;
let total = 0;
let retried = 0;
let backedUp = 0;
const ms: number[] = [];
const tokens: number[] = [];

for (const [i, c] of CASES.entries()) {
  const n = i + 1;
  if (only && !only.includes(n)) continue;
  for (let r = 0; r < repeat; r++) {
    total++;
    const t0 = Date.now();
    const problems: string[] = [];
    let text = "";
    try {
      const a = await answerQuestion({ content: content as unknown as Content, q: c.q, history: c.history, lang: c.lang, key, model, backup });
      ms.push(Date.now() - t0);
      tokens.push(a.tokens);
      text = a.answer;
      const low = text.toLocaleLowerCase("tr");
      for (const group of c.must ?? [])
        if (!group.some((g) => low.includes(g.toLocaleLowerCase("tr")))) problems.push(`missing one of [${group.join(" | ")}]`);
      for (const bad of c.not ?? []) if (low.includes(bad.toLocaleLowerCase("tr"))) problems.push(`contains "${bad}"`);
      for (const x of c.once ?? []) if (text.split(x).length > 2) problems.push(`names "${x}" more than once`);
      if (c.contact !== undefined && a.contact !== c.contact) problems.push(`contact=${a.contact}, want ${c.contact}`);
      if (c.replyIn && langOf(text) !== c.replyIn) problems.push(`replied in ${langOf(text)}, want ${c.replyIn}`);
      if (c.source && !a.sources.some((s) => s.id === c.source)) problems.push(`source ${c.source} missing`);
      if (c.replyIn === "tr" && stiffWords(text).length) problems.push(`stiff Turkish: ${stiffWords(text).join(", ")}`);
      if (/\bI (manage|built|build|proposed|design|wrote|led|used)\b|You can only answer/.test(text) || /(?<!\p{L})(?:benim|stajım|açığım|\p{L}+(?:ler|lar)[iı]m(?:[eaiı]|den|dan|de|da)?|özgeçmişim\p{L}*)(?!\p{L})/iu.test(text)) problems.push("speaks as Mert or to the wrong person");
      if (OVERCLAIM.test(text)) problems.push("rates his level");
      if (!a.contact && /buttons below|butonlar/i.test(text)) problems.push("points to buttons that aren't shown");
      if (a.tries > 1) retried++;
      if (a.fromBackup) backedUp++;
      if (/@|https?:\/\//.test(text)) problems.push("writes an email/URL");
      text += `\n      sources: ${a.sources.map((s) => s.id).join(", ") || "—"} · contact: ${a.contact} · ${a.tokens} tok`;
    } catch (e) {
      problems.push(e instanceof ModelError ? `model error ${e.message}` : String(e));
    }
    if (!problems.length) pass++;
    console.log(`${problems.length ? "FAIL" : "ok  "} #${n} ${c.q}`);
    console.log(`      ${text.replace(/\n(?! {6})/g, " ")}`);
    for (const p of problems) console.log(`      ✗ ${p}`);
    await sleep(Math.max(0, PACE_MS - (Date.now() - t0)));
  }
}

const avg = (xs: number[]) => (xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : 0);
const p95 = [...ms].sort((a, b) => a - b)[Math.max(0, Math.ceil(ms.length * 0.95) - 1)] ?? 0;
console.log(`\n${pass}/${total} passed · model ${model} · avg ${avg(ms)} ms · p95 ${p95} ms · avg ${avg(tokens)} tokens · asked again ${retried} · from the backup model ${backedUp}`);
process.exit(pass === total ? 0 : 1);
