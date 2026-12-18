import * as C from "./content/content.ts";
import type { Job, Localized, Project, TextOrLocalized } from "./content/schema.ts";
import { blogUrl, pageLabel, pageMain, pageMeta, projectUrl, publishedPosts, type Page } from "./pages.ts";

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

export type Lang = "tr" | "en";
let lang: Lang = "tr";

/** { tr, en } → string for the current language; plain strings pass through. */
export const t = (v: TextOrLocalized): string => (typeof v === "string" ? v : v[lang]);

const esc = (s: string): string =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c);

const bind = (key: string, html: string): void => {
  const el = document.querySelector<HTMLElement>(`[data-bind="${key}"]`);
  if (el) el.innerHTML = html;
};
const href = (key: string, url: string): void => {
  const el = document.querySelector<HTMLAnchorElement>(`[data-bind="${key}"]`);
  if (el) el.href = url;
};

const lookup = C.uiText;
const ui = (key: string): string => {
  const v = lookup(key);
  return v ? t(v) : key;
};

/** Prefixes site-relative asset paths with Vite's base so they work under a sub-path too. */
export function publicUrl(url: string): string {
  if (/^https?:\/\//i.test(url)) return url;
  return BASE + url.replace(/^\//, "");
}

const ICONS = {
  agent: '<rect x="4" y="7" width="16" height="12" rx="3"/><path d="M12 3v4M9 12h.01M15 12h.01M9.5 15.5h5"/>',
  plug: '<path d="M9 2v5M15 2v5M6 7h12v4a6 6 0 0 1-12 0zM12 17v5"/>',
  terminal: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m7 9 3 3-3 3M13 15h4"/>',
  search: '<circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/>'
} as const;
const icon = (k: keyof typeof ICONS): string => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[k]}</svg>`;

/** Interface labels that are part of the page chrome, not of the content in Neon. */
const LABELS = {
  skip: { tr: "İçeriğe geç", en: "Skip to content" },
  primary: { tr: "Ana menü", en: "Main menu" },
  lang: { tr: "Dil", en: "Language" },
  menu: { tr: "Menü", en: "Menu" },
  email: { tr: "E-posta", en: "Email" },
  toLight: { tr: "Açık temaya geç", en: "Switch to light theme" },
  toDark: { tr: "Koyu temaya geç", en: "Switch to dark theme" }
} as const satisfies Record<string, Localized>;
type LabelKey = keyof typeof LABELS;

/** The theme button says what it will do, in the current language. Also called after a theme change. */
export function labelThemeToggle(): void {
  const dark = document.documentElement.dataset.theme !== "light";
  document.querySelector("[data-theme-toggle]")?.setAttribute("aria-label", LABELS[dark ? "toLight" : "toDark"][lang]);
}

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

  document.querySelectorAll<HTMLElement>("[data-i18n]").forEach((el) => {
    const v = lookup(el.dataset.i18n ?? "");
    if (v) el.textContent = t(v);
  });
  document.querySelectorAll<HTMLElement>("[data-lang-btn]").forEach((b) => {
    b.setAttribute("aria-pressed", String(b.dataset.langBtn === lang));
  });

  const p = C.profile;
  bind("available", esc(t(p.available)));
  bind("role", esc(t(p.role)));
  const [h1, h2, h3] = p.headline[lang];
  bind("headline", `${esc(h1)} <span class="accent">${esc(h2)}</span> ${esc(h3)}`);
  bind("lead", esc(t(p.lead)));
  bind("nowLabel", esc(t(p.now.label)));
  bind("nowT", esc(t(p.now.t)));
  bind("nowD", esc(t(p.now.d)));
  bind("studyLabel", esc(t(p.study.label)));
  bind("studyT", esc(t(p.study.t)));
  bind("studyD", esc(t(p.study.d)));

  const I = C.interests;
  bind("interestsIntro", esc(t(I.intro)));
  bind("mcpAgent", esc(t(I.diagram.agent)));
  bind("mcpTools", I.diagram.tools.map((x, i) => `<span style="--i:${i}">${esc(x)}</span>`).join(""));
  bind(
    "interests",
    I.items
      .map(
        (it) =>
          `<article class="tile tile--interest reveal"><span class="ico">${icon(it.icon)}</span><h3>${esc(t(it.t))}</h3><p>${esc(t(it.d))}</p></article>`
      )
      .join("")
  );

  bind("aboutBody", C.about.body.map((b) => `<p>${esc(t(b))}</p>`).join(""));
  bind("facts", C.about.facts.map((f) => `<li class="tile"><b>${esc(f.n)}</b><span>${esc(t(f.l))}</span></li>`).join(""));
  bind("languages", esc(t(C.about.languages)));

  bind("projects", C.projects.map(renderProject).join(""));
  bind("experience", C.experience.map(renderJob).join(""));

  bind(
    "skills",
    C.skills
      .map(
        (s) =>
          `<div class="skill"><p>${esc(t(s.g))}</p><ul class="chips">${s.items.map((i) => `<li>${esc(t(i))}</li>`).join("")}</ul></div>`
      )
      .join("")
  );
  bind(
    "education",
    C.education
      .map((e) => `<li><span>${esc(e.period)}</span><div><b>${esc(t(e.t))}</b><small>${esc(t(e.o))}</small></div></li>`)
      .join("")
  );
  bind(
    "certificates",
    C.certificates
      .map((e) => `<li><span>${esc(e.date)}</span><div><b>${esc(t(e.t))}</b><small>${esc(e.o)}</small></div></li>`)
      .join("")
  );

  bind("mail", `${esc(p.email)} <span aria-hidden="true">↗</span>`);
  href("mail", `mailto:${p.email}`);
  href("mailLink", `mailto:${p.email}`);
  href("linkedin", p.linkedin);
  href("linkedin2", p.linkedin);
  href("github", p.github);
  href("github2", p.github);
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
  }
}

function renderProject(f: Project): string {
  const link = f.link
    ? `<a class="proj__link" href="${esc(f.link)}" target="_blank" rel="noopener">${esc(ui("repo"))} ↗</a>`
    : "";
  const points = f.points ? `<ul class="proj__points">${f.points.map((b) => `<li>${esc(t(b))}</li>`).join("")}</ul>` : "";
  const live = /canl|live/i.test(t(f.badge)) ? " is-live" : "";
  return `
  <article class="tile proj reveal${f.size === "wide" ? " proj--wide" : ""}">
    <div class="proj__top">
      <span class="badge${live}">${esc(t(f.badge))}</span>
      <span class="proj__org">${esc(t(f.org))}</span>
    </div>
    <h3>${esc(t(f.title))}</h3>
    <p class="proj__desc">${esc(t(f.desc))}</p>
    ${points}
    <div class="proj__foot">
      <ul class="chips">${f.stack.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
      ${link}
    </div>
    ${f.slug && f.detail ? `<a class="proj__more" href="${projectUrl(BASE, f.slug)}">${lang === "tr" ? "Proje detayı" : "Project details"} <span aria-hidden="true">→</span></a>` : ""}
  </article>`;
}

function renderJob(j: Job): string {
  const badge = j.current ? `<span class="badge is-live">${esc(ui("current"))}</span>` : "";
  const d = j.d ? `<p>${esc(t(j.d))}</p>` : "";
  return `
  <li class="job reveal${j.current ? " is-current" : ""}">
    <span class="job__dot" aria-hidden="true"></span>
    <div class="job__head">
      <h3>${esc(t(j.title))} <span>· ${esc(t(j.org))}</span></h3>
      <span class="job__when">${badge}${esc(t(j.period))}</span>
    </div>
    ${d}
  </li>`;
}

export const getLang = (): Lang => lang;
export { ui as uiString };
