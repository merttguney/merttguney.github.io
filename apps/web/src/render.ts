import * as C from "./content/content.ts";
import type { Job, Localized, Project, TextOrLocalized } from "./content/schema.ts";
import { chatMarkup } from "./ask-view.ts";
import { blogUrl, pageLabel, pageMain, pageMeta, projectUrl, publishedPosts, type Page } from "./pages.ts";
import { esc, flowDiagram, flowLine, pointList, questionButton, tx, whoLine, type Lang } from "./parts.ts";

export type { Lang } from "./parts.ts";

/** Vite's base path; scripts/prerender.ts sets __BASE__ when this module runs at build time in Node. */
const BASE: string = import.meta.env?.BASE_URL ?? (globalThis as { __BASE__?: string }).__BASE__ ?? "/";
/** Set on project and blog pages by scripts/prerender.ts; absent on the home page. */
const PAGE: Page | null = (() => {
  const { page, slug } = document.body.dataset;
  if (page === "project" && slug) return { kind: "project", slug };
  if (page === "post" && slug) return { kind: "post", slug };
  if (page === "blog") return { kind: "blog" };
  return null;
})();

let lang: Lang = "tr";

/** { tr, en } → string for the current language; plain strings pass through. */
const t = (v: TextOrLocalized): string => tx(v, lang);

const bind = (key: string, html: string): void => {
  const el = document.querySelector<HTMLElement>(`[data-bind="${key}"]`);
  if (el) el.innerHTML = html;
};
const href = (key: string, url: string): void => {
  const el = document.querySelector<HTMLAnchorElement>(`[data-bind="${key}"]`);
  if (el) el.href = url;
};

const ui = (key: string): string => {
  const v = C.uiText(key);
  return v ? t(v) : key;
};

/** Prefixes site-relative asset paths with Vite's base so they work under a sub-path too. */
export function publicUrl(url: string): string {
  if (/^https?:\/\//i.test(url)) return url;
  return BASE + url.replace(/^\//, "");
}

/** Interface labels that are part of the page chrome, not of the content in Neon. */
const LABELS = {
  skip: { tr: "İçeriğe geç", en: "Skip to content" },
  primary: { tr: "Ana menü", en: "Main menu" },
  menu: { tr: "Menü", en: "Menu" },
  ask: { tr: "Asistanıma sor", en: "Ask my assistant" },
  email: { tr: "E-posta", en: "Email" },
  sendMail: { tr: "E-posta gönder", en: "Send an email" },
  details: { tr: "Projenin ayrıntıları", en: "Project details" },
  location: { tr: "Yer", en: "Location" },
  toLight: { tr: "Açık temaya geç", en: "Switch to light theme" },
  toDark: { tr: "Koyu temaya geç", en: "Switch to dark theme" }
} as const satisfies Record<string, Localized>;
type LabelKey = keyof typeof LABELS;

/** The theme button says what it will do, in the current language. Also called after a theme change. */
export function labelThemeToggle(): void {
  const dark = document.documentElement.dataset.theme !== "light";
  document.querySelector("[data-theme-toggle]")?.setAttribute("aria-label", LABELS[dark ? "toLight" : "toDark"][lang]);
}

/** The language button is written in the language it switches to. */
function labelLangToggle(): void {
  const next: Lang = lang === "tr" ? "en" : "tr";
  const btn = document.querySelector<HTMLElement>("[data-lang-toggle]");
  if (!btn) return;
  btn.lang = next;
  btn.querySelector(".nav__lang-full")!.textContent = next === "en" ? "English" : "Türkçe";
  btn.setAttribute("aria-label", next === "en" ? "English" : "Türkçe"); // on phones only the short "EN" / "TR" is shown
  btn.querySelector(".nav__lang-short")!.textContent = next.toUpperCase();
}

/** The project's place on the home page. */
const anchor = (p: Project): string => `p-${p.slug ?? C.projects.indexOf(p)}`;

export function render(nextLang: Lang): void {
  lang = nextLang;
  document.documentElement.lang = lang;
  document.querySelectorAll<HTMLElement>("[data-l]").forEach((el) => {
    const v = LABELS[el.dataset.l as LabelKey];
    if (v) el.textContent = v[lang];
  });
  document.querySelectorAll<HTMLElement>("[data-l-aria]").forEach((el) => {
    const v = LABELS[el.dataset.lAria as LabelKey];
    if (v) el.setAttribute("aria-label", v[lang]);
  });
  labelThemeToggle();
  labelLangToggle();

  document.querySelectorAll<HTMLElement>("[data-i18n]").forEach((el) => {
    const v = C.uiText(el.getAttribute("data-i18n") ?? "");
    if (v) el.textContent = t(v);
  });

  const p = C.profile;
  bind("name", esc(p.name));
  bind("lead", esc(t(p.lead)));
  bind("heroWork", C.projects.filter((x) => x.hero).map(renderHeroRow).join(""));
  // The chat is drawn once; after that ask.ts keeps its labels in step, so a conversation survives a language switch.
  if (!document.querySelector("[data-chat]")) bind("ask", chatMarkup(lang));

  bind("projects", C.projects.map(renderProject).join(""));
  bind("experience", C.experience.map(renderJob).join(""));

  bind("aboutBody", C.about.body.map((b) => `<p>${esc(t(b))}</p>`).join(""));
  const info = (label: string, value: string) => `<div><dt>${esc(label)}</dt><dd>${value}</dd></div>`;
  bind(
    "info",
    info(ui("sec.education"), C.education.map((e) => `${esc(t(e.t))}<br>${esc(t(e.o))}`).join("<br>")) +
      info(t(p.now.label), esc(t(p.now.t))) +
      info(ui("languagesT"), esc(t(C.about.languages))) +
      info(LABELS.location[lang], esc(t(p.location)))
  );

  bind(
    "skills",
    C.skills.map((s) => `<div><dt>${esc(t(s.g))}</dt><dd>${s.items.map((i) => esc(t(i))).join(", ")}</dd></div>`).join("")
  );
  bind(
    "certificates",
    C.certificates.map((e) => `<li><b>${esc(t(e.t))}</b><span>${esc(e.o)}, ${esc(e.date.slice(3))}</span></li>`).join("")
  );

  bind("mail", esc(p.email));
  for (const key of ["mail", "mailLink", "mailBtn"]) href(key, `mailto:${p.email}`);
  for (const key of ["linkedin", "linkedin2"]) href(key, p.linkedin);
  for (const key of ["github", "github2"]) href(key, p.github);
  document.querySelectorAll<HTMLAnchorElement>("[data-cv-link]").forEach((a) => (a.href = publicUrl(p.cvUrl)));

  // Blog link in the nav, only once there is something to read.
  document.querySelectorAll<HTMLAnchorElement>("[data-blog-link]").forEach((a) => {
    a.href = blogUrl(BASE);
    a.textContent = pageLabel("blog", lang);
    a.hidden = publishedPosts(C.content).length === 0 && PAGE?.kind !== "blog";
  });

  if (PAGE) {
    const main = document.querySelector<HTMLElement>("main[data-page-main]");
    if (main) main.innerHTML = pageMain(C.content, PAGE, lang, BASE);
    const meta = pageMeta(C.content, PAGE, lang);
    document.title = meta.title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", meta.description);
  } else {
    document.title = `${p.name} — ${t(p.role)}`;
  }
}

const renderHeroRow = (p: Project): string =>
  `<li><a href="#${anchor(p)}"><b>${esc(t(p.hero!.title))}</b><span>${esc(t(p.hero!.note))}</span></a></li>`;

function renderProject(p: Project): string {
  const big = p.size === "wide";
  const details = p.slug && p.detail ? `<a href="${projectUrl(BASE, p.slug)}">${LABELS.details[lang]}</a>` : "";
  const repo = p.link ? `<a href="${esc(p.link)}" target="_blank" rel="noopener">${esc(ui("repo"))}</a>` : "";
  return `
  <article class="grid row project${big ? " project--big" : ""} reveal" id="${anchor(p)}">
    <div class="project__text">
      <h3>${esc(t(p.title))}</h3>
      <p class="project__who">${esc(whoLine(p, lang))}</p>
      <p>${esc(t(p.desc))}</p>
      ${big ? "" : flowLine(p, lang)}
      ${pointList(p, lang)}
      ${questionButton(p, lang)}
    </div>
    <div class="project__side">
      ${big ? flowDiagram(p, lang) : ""}
      <p class="project__stack">${p.stack.map(esc).join(", ")}</p>
      ${details || repo ? `<p class="links">${details}${repo}</p>` : ""}
    </div>
  </article>`;
}

function renderJob(j: Job): string {
  return `
  <li class="grid row job reveal">
    <h3>${esc(t(j.title))}</h3>
    <div class="job__side"><p class="job__org">${esc(t(j.org))}</p><p class="job__when">${esc(t(j.period).replace(" — ", " – "))}</p></div>
    ${j.d ? `<p class="job__text">${esc(t(j.d))}</p>` : ""}
  </li>`;
}

export const getLang = (): Lang => lang;
export { ui as uiString };
