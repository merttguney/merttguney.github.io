/**
 * Small HTML pieces shared by the home page (render.ts) and the project pages (pages.ts). Pure string
 * functions, so they also run in Node at build time. Everything from the content is escaped here.
 */
import type { Localized, Project, TextOrLocalized } from "./content/schema.ts";

export type Lang = "tr" | "en";

export const esc = (s: string): string =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c);
export const tx = (v: TextOrLocalized, l: Lang): string => (typeof v === "string" ? v : v[l]);

const T = {
  then: { tr: "sonra", en: "then" },
  flow: { tr: "Nasıl çalışıyor", en: "How it works" },
  ask: { tr: "Asistana sor:", en: "Ask the assistant:" }
} as const satisfies Record<string, Localized>;

/** Lowercases a leading capital unless the word is an abbreviation or a name in mixed case ("PoC"). */
const lower = (s: string, l: Lang): string =>
  /^\p{Lu}\p{Ll}*(?=\s|$)/u.test(s) ? s.charAt(0).toLocaleLowerCase(l) + s.slice(1) : s;

/** "Freelance, müşteriler kullanıyor": who the project was for and where it stands, as one phrase. */
export const whoLine = (p: Project, l: Lang): string =>
  [tx(p.org, l), ...tx(p.badge, l).split(" · ").map((s) => lower(s, l))].join(", ");

export const pointList = (p: Project, l: Lang): string =>
  p.points ? `<ul class="points">${p.points.map((b) => `<li>${esc(tx(b, l))}</li>`).join("")}</ul>` : "";

const ARROW = `<svg class="arrow" viewBox="0 0 16 10" aria-hidden="true"><path d="M0 5h14M10 1l4 4-4 4" /></svg>`;

/** The steps on one line, or as a vertical diagram that explains the key step. */
export function flowLine(p: Project, l: Lang): string {
  if (!p.flow) return "";
  const steps = p.flow.steps.map((s, i) => `<li>${i ? `${ARROW}<span class="sr">${T.then[l]} </span>` : ""}${esc(s[l])}</li>`);
  return `<ol class="flow-line" aria-label="${T.flow[l]}">${steps.join("")}</ol>`;
}
export function flowDiagram(p: Project, l: Lang): string {
  if (!p.flow) return "";
  const { steps, key, note } = p.flow;
  const li = (s: Localized, i: number) =>
    i === key ? `<li class="is-key"><b>${esc(s[l])}</b>${note ? `<span>${esc(note[l])}</span>` : ""}</li>` : `<li>${esc(s[l])}</li>`;
  return `<ol class="flow" aria-label="${T.flow[l]}">${steps.map(li).join("")}</ol>`;
}

/** What the button below asks: the function prepares answers for the same text (functions/ask/ready.ts). */
export const questionText = (p: Project, l: Lang): string => (p.question ? `${tx(p.title, l)}: ${p.question[l]}` : "");

/** A question the assistant answers in place (see ask.ts). Works only with JavaScript, so it is hidden without it. */
export const questionButton = (p: Project, l: Lang): string =>
  p.question
    ? `<div class="q"><button type="button" class="q__btn" data-q="${esc(questionText(p, l))}" aria-expanded="false"><span>${T.ask[l]}</span> ${esc(p.question[l])}</button><div class="q__answer" aria-live="polite" hidden></div></div>`
    : "";
