/**
 * Runs after `vite build` and turns the built index.html into finished pages, so search engines and
 * link previews see real content without running JavaScript. The browser then takes over (language
 * switch, theme, assistant).
 *
 * - Home: the page is rendered at build time with the same render() the browser uses (on a DOM from
 *   linkedom), so its headline, lead, projects and experience are in the HTML.
 * - Every project page and published post, and the blog index, get their own <main>.
 * - Every page gets its own title, description, canonical, Open Graph / Twitter tags and JSON-LD
 *   (Person + WebSite + ProfilePage on home, BreadcrumbList everywhere else, BlogPosting on posts).
 * - sitemap.xml and robots.txt.
 *
 *   tsx scripts/prerender.ts      (part of `npm run build`; DRAFTS=1 also builds unpublished posts)
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseHTML } from "linkedom";
import content from "../apps/web/src/content/content.json" with { type: "json" };
import { contentSchema, type Post } from "../apps/web/src/content/schema.ts";
import { pageMain, pageMeta, pageLabel, projectPages, publishedPosts, type Page } from "../apps/web/src/pages.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "apps/web/dist");
const BASE = process.env.VITE_BASE ?? "/";
const SITE = (process.env.SITE_URL ?? "https://mertguney.dev").replace(/\/$/, "");
const HOME = `${SITE}${BASE}`;
const LANG = "tr" as const;

const c = contentSchema.parse(content);
const p = c.profile;
const attr = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const json = (v: unknown) => JSON.stringify(v).replace(/</g, "\\u003c");

/* ── 1. render the home page with the browser's own render() ── */

const built = readFileSync(join(dist, "index.html"), "utf8");
const { document } = parseHTML(built);
Object.assign(globalThis, { document, __BASE__: BASE });
const { render } = await import("../apps/web/src/render.ts");
render(LANG);
document.querySelector("[data-year]")!.textContent = String(new Date().getFullYear());
// Stale tags from index.html; each page writes its own set below.
document.querySelectorAll('meta[property^="og:"], meta[name^="twitter:"]').forEach((m) => m.remove());
const template = "<!doctype html>\n" + document.documentElement.outerHTML;

/* ── 2. per-page head and body ── */

const PERSON_ID = `${HOME}#person`;
const person = {
  "@type": "Person",
  "@id": PERSON_ID,
  name: p.name,
  alternateName: p.name.normalize("NFKD").replace(/[̀-ͯ]/g, ""),
  url: HOME,
  image: `${HOME}${p.photo}`,
  jobTitle: p.role.en,
  description: p.lead.en,
  address: { "@type": "PostalAddress", addressLocality: "Istanbul", addressCountry: "TR" },
  sameAs: [p.linkedin, p.github],
  knowsAbout: ["Artificial intelligence", "Large language models", "Retrieval-augmented generation", "Text-to-SQL", "Model Context Protocol"]
};
const author = { "@id": PERSON_ID, name: p.name };
const crumbs = (...items: [name: string, url: string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: [[p.name, HOME] as [string, string], ...items].map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item }))
});

type Head = { title: string; description: string; url: string; type: "website" | "profile" | "article"; ld: object[] };

function head(html: string, h: Head): string {
  const tags = [
    `<meta property="og:site_name" content="${attr(p.name)}" />`,
    `<meta property="og:type" content="${h.type}" />`,
    `<meta property="og:locale" content="tr_TR" />`,
    `<meta property="og:locale:alternate" content="en_GB" />`,
    `<meta property="og:title" content="${attr(h.title)}" />`,
    `<meta property="og:description" content="${attr(h.description)}" />`,
    `<meta property="og:url" content="${h.url}" />`,
    `<meta property="og:image" content="${HOME}${p.photo}" />`,
    `<meta property="og:image:alt" content="${attr(p.name)}" />`,
    `<meta name="twitter:card" content="summary" />`,
    `<script type="application/ld+json">${json({ "@context": "https://schema.org", "@graph": h.ld })}</script>`
  ];
  return html
    .replace(/<title>[^<]*<\/title>/, `<title>${attr(h.title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*(")/, `$1${attr(h.description)}$2`)
    .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${h.url}$2`)
    .replace("</head>", `  ${tags.join("\n    ")}\n  </head>`);
}

function write(path: string, html: string): void {
  const file = join(dist, path, "index.html");
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}

function ldFor(page: Page, url: string, title: string, description: string): object[] {
  const work: [string, string] = [pageLabel("projects", LANG), `${HOME}#work`];
  const blog: [string, string] = [pageLabel("blog", LANG), `${HOME}blog/`];
  if (page.kind === "blog") return [crumbs([title, url])];
  if (page.kind === "post") {
    const post = (c.posts ?? []).find((x) => x.slug === page.slug) as Post;
    return [
      crumbs(blog, [post.title[LANG], url]),
      {
        "@type": "BlogPosting",
        headline: post.title[LANG],
        description,
        datePublished: post.date,
        inLanguage: "tr",
        keywords: post.tags.join(", "),
        url,
        mainEntityOfPage: url,
        image: `${HOME}${p.photo}`,
        author
      }
    ];
  }
  const pr = projectPages(c).find((x) => x.slug === page.slug)!;
  return [
    crumbs(work, [pr.title[LANG], url]),
    { "@type": "CreativeWork", name: pr.title[LANG], description, url, keywords: pr.stack.join(", "), inLanguage: "tr", author }
  ];
}

function build(page: Page, path: string): void {
  const meta = pageMeta(c, page, LANG);
  const url = `${HOME}${path}`;
  const body = page.kind === "blog" ? `<body data-page="blog">` : `<body data-page="${page.kind}" data-slug="${page.slug}">`;
  const html = head(template, {
    title: meta.title,
    description: meta.description,
    url,
    type: page.kind === "post" ? "article" : "website",
    ld: ldFor(page, url, meta.title.split(" — ")[0]!, meta.description)
  })
    // Home-page anchors point back to the home page from here.
    .replace(/href="#(?!main")/g, `href="${BASE}#`)
    .replace(/<body>/, body)
    .replace(/<main id="main" class="wrap">[\s\S]*?<\/main>/, `<main id="main" class="wrap page" data-page-main>${pageMain(c, page, LANG, BASE)}</main>`);
  if (!html.includes("data-page-main")) throw new Error(`prerender: <main> not found in index.html (${path})`);
  write(path, html);
}

/* ── 3. pages ── */

const homeTitle = `${p.name} — ${p.role[LANG]}`;
const homeDesc = document.querySelector('meta[name="description"]')?.getAttribute("content") ?? p.lead[LANG];
write(
  "",
  head(template, {
    title: homeTitle,
    description: homeDesc,
    url: HOME,
    type: "profile",
    ld: [
      { "@type": "WebSite", "@id": `${HOME}#website`, url: HOME, name: p.name, inLanguage: ["tr", "en"], publisher: { "@id": PERSON_ID } },
      { "@type": "ProfilePage", url: HOME, name: homeTitle, mainEntity: { "@id": PERSON_ID }, isPartOf: { "@id": `${HOME}#website` } },
      person
    ]
  })
);

const urls: { loc: string; lastmod?: string }[] = [{ loc: HOME }];
for (const pr of projectPages(c)) {
  build({ kind: "project", slug: pr.slug }, `projects/${pr.slug}/`);
  urls.push({ loc: `${HOME}projects/${pr.slug}/` });
}
build({ kind: "blog" }, "blog/");
const posts = publishedPosts(c);
if (process.env.DRAFTS === "1")
  for (const d of (c.posts ?? []).filter((x) => !x.published)) build({ kind: "post", slug: d.slug }, `blog/${d.slug}/`);
if (posts.length) urls.push({ loc: `${HOME}blog/`, lastmod: posts[0]!.date });
for (const post of posts) {
  build({ kind: "post", slug: post.slug }, `blog/${post.slug}/`);
  urls.push({ loc: `${HOME}blog/${post.slug}/`, lastmod: post.date });
}

writeFileSync(
  join(dist, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `  <url><loc>${u.loc}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ""}</url>`)
    .join("\n")}\n</urlset>\n`
);
writeFileSync(join(dist, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${HOME}sitemap.xml\n`);

console.log(`prerendered home, ${projectPages(c).length} project pages, ${posts.length} posts, blog index, sitemap (${urls.length} URLs)`);
