/**
 * Project pages and the blog, as pure string functions: scripts/prerender.ts calls them at build time
 * (so every page is real HTML for search engines and link previews), and the browser calls the same
 * functions to switch language in place.
 */
import type { Content, Localized, Post, Project } from "./content/schema.ts";
import { md, mdText } from "./md.ts";
import { esc, flowDiagram, pointList, questionButton, whoLine, type Lang } from "./parts.ts";

export type { Lang } from "./parts.ts";
export type Page =
  | { kind: "project"; slug: string }
  | { kind: "blog" }
  | { kind: "post"; slug: string };

const T = {
  projects: { tr: "Projeler", en: "Projects" },
  crumbs: { tr: "Sayfa yolu", en: "Breadcrumb" },
  blog: { tr: "Yazılar", en: "Writing" },
  blogLead: {
    tr: "Yapay zekâ, RAG ve geliştirdiğim projeler üzerine kısa teknik notlar.",
    en: "Short technical notes on AI, RAG and the projects I build."
  },
  noPosts: { tr: "Yakında ilk yazı burada.", en: "The first post is coming soon." },
  period: { tr: "Dönem", en: "Period" },
  role: { tr: "Rolüm", en: "My role" },
  stack: { tr: "Teknolojiler", en: "Stack" },
  problem: { tr: "Problem", en: "Problem" },
  solution: { tr: "Ne yaptım", en: "What I built" },
  architecture: { tr: "Mimari", en: "Architecture" },
  results: { tr: "Sonuç", en: "Outcome" },
  links: { tr: "Bağlantılar", en: "Links" },
  prev: { tr: "Önceki proje", en: "Previous project" },
  next: { tr: "Sonraki proje", en: "Next project" },
  allPosts: { tr: "Tüm yazılar", en: "All posts" },
  readTime: { tr: "dk okuma", en: "min read" }
} as const satisfies Record<string, Localized>;

export const projectPages = (c: Content): (Project & { slug: string })[] =>
  c.projects.filter((p): p is Project & { slug: string } => !!p.slug && !!p.detail);

export const publishedPosts = (c: Content): Post[] =>
  (c.posts ?? []).filter((p) => p.published).sort((a, b) => b.date.localeCompare(a.date));

export const projectUrl = (base: string, slug: string) => `${base}projects/${slug}/`;
export const postUrl = (base: string, slug: string) => `${base}blog/${slug}/`;
export const blogUrl = (base: string) => `${base}blog/`;

const date = (iso: string, l: Lang) =>
  new Intl.DateTimeFormat(l === "tr" ? "tr-TR" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${iso}T00:00:00Z`)
  );
const minutes = (text: string) => Math.max(1, Math.round(mdText(text).split(" ").length / 200));

/* ── project page ── */

export function projectMain(c: Content, slug: string, l: Lang, base: string): string {
  const list = projectPages(c);
  const i = list.findIndex((p) => p.slug === slug);
  const p = list[i];
  if (!p?.detail) return "";
  const d = p.detail;
  // Fields left empty in the admin are simply not shown.
  const has = (v?: Localized): v is Localized => !!v && v[l].trim() !== "";
  const fact = (label: Localized, value: string) => `<div><dt>${esc(label[l])}</dt><dd>${value}</dd></div>`;
  const section = (label: Localized, body?: Localized) =>
    has(body) ? `<section class="prose reveal"><h2>${esc(label[l])}</h2>${md(body[l])}</section>` : "";
  const links = (d.links ?? [])
    .map((x) => `<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.label[l])}</a>`)
    .join("<br>");
  const nav = (q: (typeof list)[number] | undefined, label: Localized, cls: string) =>
    q ? `<a class="${cls}" href="${projectUrl(base, q.slug)}"><small>${esc(label[l])}</small><b>${esc(q.title[l])}</b></a>` : "";

  return `
  <nav class="crumbs" aria-label="${esc(T.crumbs[l])}"><a href="${base}#work">← ${esc(T.projects[l])}</a></nav>
  <header class="page__head">
    <h1>${esc(p.title[l])}</h1>
    <p class="project__who">${esc(whoLine(p, l))}</p>
    <p class="page__lead">${esc(p.desc[l])}</p>
  </header>
  <div class="grid page__body">
    <div class="page__side">
      ${flowDiagram(p, l)}
      <dl class="info">
        ${has(d.period) ? fact(T.period, esc(d.period[l].replace(" — ", " – "))) : ""}
        ${has(d.role) ? fact(T.role, esc(d.role[l])) : ""}
        ${fact(T.stack, p.stack.map(esc).join(", "))}
        ${links ? fact(T.links, links) : ""}
      </dl>
    </div>
    <div class="page__text">
      ${pointList(p, l)}
      ${questionButton(p, l)}
      ${section(T.problem, d.problem)}
      ${section(T.solution, d.solution)}
      ${section(T.architecture, d.architecture)}
      ${section(T.results, d.results)}
    </div>
  </div>
  <nav class="page__nav" aria-label="${esc(T.projects[l])}">${nav(list[i - 1], T.prev, "is-prev")}${nav(list[i + 1], T.next, "is-next")}</nav>`;
}

/* ── blog ── */

const postMeta = (p: Post, l: Lang) =>
  `<p class="post-meta"><time datetime="${p.date}">${esc(date(p.date, l))}</time>, ${minutes(p.body[l])} ${esc(T.readTime[l])}</p>`;
const tags = (p: Post) => (p.tags.length ? `<p class="project__stack">${p.tags.map(esc).join(", ")}</p>` : "");

const postRow = (p: Post, l: Lang, base: string): string => `
  <article class="grid row reveal">
    <div class="project__text">
      <h2><a href="${postUrl(base, p.slug)}">${esc(p.title[l])}</a></h2>
      <p>${esc(p.summary[l])}</p>
    </div>
    <div class="project__side">${postMeta(p, l)}${tags(p)}</div>
  </article>`;

export function blogMain(c: Content, l: Lang, base: string): string {
  const posts = publishedPosts(c);
  return `
  <header class="page__head">
    <h1>${esc(T.blog[l])}</h1>
    <p class="page__lead">${esc(T.blogLead[l])}</p>
  </header>
  ${posts.length ? posts.map((p) => postRow(p, l, base)).join("") : `<p class="soft">${esc(T.noPosts[l])}</p>`}`;
}

export function postMain(c: Content, slug: string, l: Lang, base: string): string {
  const p = (c.posts ?? []).find((x) => x.slug === slug);
  if (!p) return "";
  return `
  <nav class="crumbs" aria-label="${esc(T.crumbs[l])}"><a href="${blogUrl(base)}">← ${esc(T.allPosts[l])}</a></nav>
  <article>
    <header class="page__head">
      <h1>${esc(p.title[l])}</h1>
      <p class="page__lead">${esc(p.summary[l])}</p>
      ${postMeta(p, l)}
      ${tags(p)}
    </header>
    <div class="prose post__body">${md(p.body[l])}</div>
  </article>`;
}

/* ── shared ── */

export function pageMain(c: Content, page: Page, l: Lang, base: string): string {
  if (page.kind === "project") return projectMain(c, page.slug, l, base);
  if (page.kind === "post") return postMain(c, page.slug, l, base);
  return blogMain(c, l, base);
}

/** <title> and meta description for a page. */
export function pageMeta(c: Content, page: Page, l: Lang): { title: string; description: string } {
  const name = c.profile.name;
  if (page.kind === "project") {
    const p = projectPages(c).find((x) => x.slug === page.slug);
    return { title: `${p?.title[l] ?? ""} — ${name}`, description: p ? p.desc[l] : "" };
  }
  if (page.kind === "post") {
    const p = (c.posts ?? []).find((x) => x.slug === page.slug);
    return { title: `${p?.title[l] ?? ""} — ${name}`, description: p ? p.summary[l] : "" };
  }
  return { title: `${T.blog[l]} — ${name}`, description: T.blogLead[l] };
}

export const pageLabel = (key: "blog" | "projects", l: Lang) => T[key][l];
